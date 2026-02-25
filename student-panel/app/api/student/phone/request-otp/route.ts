import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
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

    // Validate phone format
    if (!validatePhoneNumber(newPhone)) {
      return NextResponse.json({ 
        error: 'Invalid phone number format. Use 10 digits or +91XXXXXXXXXX' 
      }, { status: 400 });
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

    if (recentOTPs >= 3) {
      return NextResponse.json({ 
        error: 'Too many OTP requests. Please try again later.' 
      }, { status: 429 });
    }

    // Generate OTP
    const otp = generateOTP();
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    // Delete existing unverified OTPs
    await OTP.deleteMany({
      userId: decoded.userId,
      email: formattedPhone, // Using email field for phone
      purpose: 'phone_change',
      verified: false
    });

    // Create new OTP record
    await OTP.create({
      email: formattedPhone, // Store phone in email field
      otp: hashedOTP,
      userId: decoded.userId,
      purpose: 'phone_change',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    // Send OTP via SMS
    await sendOTPSMS(formattedPhone, otp);

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully to your phone number'
    });

  } catch (error: any) {
    console.error('Request Phone OTP error:', error);
    return NextResponse.json({ 
      error: 'Failed to send OTP. Please try again.' 
    }, { status: 500 });
  }
}
