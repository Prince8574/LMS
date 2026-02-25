import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import OTP from '@/lib/models/OTP';
import { formatPhoneNumber } from '@/lib/utils/smsService';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { newPhone, otp } = await req.json();

    if (!newPhone || !otp) {
      return NextResponse.json({ error: 'Phone and OTP are required' }, { status: 400 });
    }

    // Validate OTP format
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: 'Invalid OTP format' }, { status: 400 });
    }

    const formattedPhone = formatPhoneNumber(newPhone);

    await connectDB();

    // Hash the provided OTP
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    // Find OTP record
    const otpRecord = await OTP.findOne({
      email: formattedPhone, // Phone stored in email field
      userId: decoded.userId,
      purpose: 'phone_change',
      verified: false
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return NextResponse.json({ error: 'OTP not found or already used' }, { status: 400 });
    }

    // Check expiry
    if (new Date() > otpRecord.expiresAt) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return NextResponse.json({ error: 'OTP has expired. Please request a new one.' }, { status: 400 });
    }

    // Check attempts
    if (otpRecord.attempts >= 3) {
      await OTP.deleteOne({ _id: otpRecord._id });
      return NextResponse.json({ 
        error: 'Maximum verification attempts exceeded. Please request a new OTP.' 
      }, { status: 400 });
    }

    // Verify OTP
    if (otpRecord.otp !== hashedOTP) {
      otpRecord.attempts += 1;
      await otpRecord.save();

      const remainingAttempts = 3 - otpRecord.attempts;
      return NextResponse.json({ 
        error: `Invalid OTP. ${remainingAttempts} attempt(s) remaining.` 
      }, { status: 400 });
    }

    // OTP is valid - Update phone
    const student = await Student.findOneAndUpdate(
      { userId: decoded.userId },
      { phone: formattedPhone },
      { new: true }
    );

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Delete all phone OTPs for this user
    await OTP.deleteMany({ 
      userId: decoded.userId,
      purpose: 'phone_change'
    });

    return NextResponse.json({
      success: true,
      message: 'Phone number updated successfully',
      newPhone: formattedPhone
    });

  } catch (error: any) {
    console.error('Verify Phone OTP error:', error);
    return NextResponse.json({ 
      error: 'Failed to verify OTP. Please try again.' 
    }, { status: 500 });
  }
}
