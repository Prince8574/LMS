import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Student from '@/lib/models/Student';
import OTP from '@/lib/models/OTP';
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

    const { newEmail, otp } = await req.json();

    if (!newEmail || !otp) {
      return NextResponse.json({ error: 'Email and OTP are required' }, { status: 400 });
    }

    // Validate OTP format (6 digits)
    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json({ error: 'Invalid OTP format' }, { status: 400 });
    }

    await connectDB();

    // Hash the provided OTP
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    // Find OTP record
    const otpRecord = await OTP.findOne({
      email: newEmail.toLowerCase(),
      userId: decoded.userId,
      verified: false
    }).sort({ createdAt: -1 }); // Get the latest OTP

    if (!otpRecord) {
      return NextResponse.json({ error: 'OTP not found or already used' }, { status: 400 });
    }

    // Check if OTP is expired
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
      // Increment attempts
      otpRecord.attempts += 1;
      await otpRecord.save();

      const remainingAttempts = 3 - otpRecord.attempts;
      return NextResponse.json({ 
        error: `Invalid OTP. ${remainingAttempts} attempt(s) remaining.` 
      }, { status: 400 });
    }

    // OTP is valid - Update email
    const user = await User.findByIdAndUpdate(
      decoded.userId,
      { email: newEmail.toLowerCase() },
      { new: true }
    ).select('-password');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update student email as well
    await Student.findOneAndUpdate(
      { userId: decoded.userId },
      { email: newEmail.toLowerCase() }
    );

    // Mark OTP as verified
    otpRecord.verified = true;
    await otpRecord.save();

    // Delete all OTPs for this user
    await OTP.deleteMany({ userId: decoded.userId });

    return NextResponse.json({
      success: true,
      message: 'Email updated successfully',
      newEmail: newEmail.toLowerCase()
    });

  } catch (error: any) {
    console.error('Verify OTP error:', error);
    return NextResponse.json({ 
      error: 'Failed to verify OTP. Please try again.' 
    }, { status: 500 });
  }
}
