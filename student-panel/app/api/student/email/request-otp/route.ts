import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/utils/auth';
import connectDB from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Student from '@/lib/models/Student';
import OTP from '@/lib/models/OTP';
import { generateOTP, sendOTPEmail } from '@/lib/utils/emailService';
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

    const { newEmail } = await req.json();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    await connectDB();

    // Check if email already exists
    const existingUser = await User.findOne({ email: newEmail.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
    }

    // Check rate limiting (max 3 OTP requests in last hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentOTPs = await OTP.countDocuments({
      userId: decoded.userId,
      createdAt: { $gte: oneHourAgo }
    });

    if (recentOTPs >= 3) {
      return NextResponse.json({ 
        error: 'Too many OTP requests. Please try again later.' 
      }, { status: 429 });
    }

    // Generate OTP
    const otp = generateOTP();
    
    // Hash OTP before storing
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');

    // Delete any existing unverified OTPs for this user and email
    await OTP.deleteMany({
      userId: decoded.userId,
      email: newEmail.toLowerCase(),
      verified: false
    });

    // Create new OTP record
    await OTP.create({
      email: newEmail.toLowerCase(),
      otp: hashedOTP,
      userId: decoded.userId,
      purpose: 'email_change',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000) // 5 minutes
    });

    // Send OTP email
    await sendOTPEmail(newEmail, otp, 'email change');

    return NextResponse.json({
      success: true,
      message: 'OTP sent successfully to your new email address'
    });

  } catch (error: any) {
    console.error('Request OTP error:', error);
    return NextResponse.json({ 
      error: 'Failed to send OTP. Please try again.' 
    }, { status: 500 });
  }
}
