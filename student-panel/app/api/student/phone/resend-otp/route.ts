import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import Student from '@/lib/models/Student';
import OTP from '@/lib/models/OTP';
import { generateOTP } from '@/lib/utils/emailService';
import { sendOTPSMS, validatePhoneNumber, formatPhoneNumber } from '@/lib/utils/smsService';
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

    const { newPhone } = await req.json();

    if (!newPhone || !validatePhoneNumber(newPhone)) {
      return NextResponse.json({ error: 'Valid phone number is required' }, { status: 400 });
    }

    const formattedPhone = formatPhoneNumber(newPhone);

    await connectDB();

    // Check if phone already exists
    const existingStudent = await Student.findOne({ phone: formattedPhone });
    if (existingStudent && existingStudent.userId.toString() !== decoded.userId) {
      return NextResponse.json({ error: 'Phone number already in use' }, { status: 400 });
    }

    // Check rate limiting
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentOTPs = await OTP.countDocuments({
      userId: decoded.userId,
      purpose: 'phone_change',
      createdAt: { $gte: oneHourAgo }
    });

    if (recentOTPs >= 5) {
      return NextResponse.json({ 
        error: 'Too many OTP requests. Please try again after an hour.' 
      }, { status: 429 });
    }

    // Generate new OTP
    const otp = generateOTP();
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    // Delete existing unverified OTPs
    await OTP.deleteMany({
      userId: decoded.userId,
      email: formattedPhone,
      purpose: 'phone_change',
      verified: false
    });

    // Create new OTP record
    await OTP.create({
      email: formattedPhone,
      otp: hashedOTP,
      userId: decoded.userId,
      purpose: 'phone_change',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    // Send OTP via SMS
    await sendOTPSMS(formattedPhone, otp);

    return NextResponse.json({
      success: true,
      message: 'New OTP sent successfully'
    });

  } catch (error: any) {
    console.error('Resend Phone OTP error:', error);
    return NextResponse.json({ 
      error: 'Failed to resend OTP. Please try again.' 
    }, { status: 500 });
  }
}
