// Email Service for sending OTPs
// For production, use Nodemailer or SendGrid

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // For development: Log to console
  console.log('='.repeat(50));
  console.log('📧 EMAIL SENT');
  console.log('To:', to);
  console.log('Subject:', subject);
  console.log('Content:', html);
  console.log('='.repeat(50));

  // TODO: For production, uncomment and configure:
  /*
  import nodemailer from 'nodemailer';
  
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    }
  });

  await transporter.sendMail({
    from: 'LearnSync <noreply@learnsync.com>',
    to,
    subject,
    html
  });
  */

  return { success: true };
}

export async function sendOTPEmail(email: string, otp: string, purpose: string = 'email verification') {
  const subject = `LearnSync - Your OTP for ${purpose}`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
        .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 15px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎓 LearnSync</h1>
          <p>Email Verification</p>
        </div>
        <div class="content">
          <h2>Hello!</h2>
          <p>You requested to change your email address. Please use the OTP below to verify your new email:</p>
          
          <div class="otp-box">
            <p style="margin: 0; color: #666; font-size: 14px;">Your OTP Code</p>
            <div class="otp-code">${otp}</div>
            <p style="margin: 10px 0 0 0; color: #666; font-size: 12px;">Valid for 5 minutes</p>
          </div>

          <div class="warning">
            <strong>⚠️ Security Notice:</strong> Never share this OTP with anyone. LearnSync will never ask for your OTP via phone or email.
          </div>

          <p>If you didn't request this, please ignore this email or contact support if you have concerns.</p>
        </div>
        <div class="footer">
          <p>© 2024 LearnSync. All rights reserved.</p>
          <p>This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({ to: email, subject, html });
}

// Generate 6-digit OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
