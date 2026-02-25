// SMS Service for sending OTPs
// For production, use Twilio, AWS SNS, or similar service

export async function sendSMS(phone: string, message: string) {
  // For development: Log to console
  console.log('='.repeat(50));
  console.log('📱 SMS SENT');
  console.log('To:', phone);
  console.log('Message:', message);
  console.log('='.repeat(50));

  // TODO: For production, uncomment and configure Twilio:
  /*
  import twilio from 'twilio';
  
  const client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );

  await client.messages.create({
    body: message,
    from: process.env.TWILIO_PHONE_NUMBER,
    to: phone
  });
  */

  return { success: true };
}

export async function sendOTPSMS(phone: string, otp: string) {
  const message = `Your LearnSync verification code is: ${otp}. Valid for 5 minutes. Do not share this code with anyone.`;
  return sendSMS(phone, message);
}

// Validate phone number format
export function validatePhoneNumber(phone: string): boolean {
  // Indian phone number format: +91XXXXXXXXXX or 10 digits
  const phoneRegex = /^(\+91)?[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

// Format phone number
export function formatPhoneNumber(phone: string): string {
  // Remove spaces and ensure +91 prefix
  const cleaned = phone.replace(/\s/g, '');
  if (cleaned.startsWith('+91')) {
    return cleaned;
  }
  if (cleaned.length === 10) {
    return `+91${cleaned}`;
  }
  return cleaned;
}
