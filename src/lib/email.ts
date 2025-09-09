import nodemailer from 'nodemailer';

// Email configuration
let transporter: nodemailer.Transporter;

// Initialize transporter with Gmail SMTP
const initializeTransporter = async () => {
  // Check if Gmail credentials are provided
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    // Use Gmail SMTP for real email delivery
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER, // Your Gmail address
        pass: process.env.EMAIL_PASS  // Your Gmail App Password
      }
    });
    console.log('Gmail SMTP configured for:', process.env.EMAIL_USER);
  } else {
    // Fallback to Ethereal for development/testing
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
      console.log('Ethereal test account created:', testAccount.user);
      console.log('⚠️  Using Ethereal Email - emails won\'t reach real inboxes');
      console.log('💡 To use Gmail: Set EMAIL_USER and EMAIL_PASS in .env.local');
    } catch (error) {
      console.error('Failed to create Ethereal test account:', error);
      // Final fallback to console logging
      transporter = nodemailer.createTransport({
        streamTransport: true,
        newline: 'unix',
        buffer: true
      });
    }
  }
};

// Initialize transporter on module load
initializeTransporter();

// For production, you would use a real email service like:
// Gmail, SendGrid, AWS SES, etc.
// Example for Gmail:
// const transporter = nodemailer.createTransport({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS // Use App Password for Gmail
//   }
// });

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions) {
  try {
    // Ensure transporter is initialized
    if (!transporter) {
      await initializeTransporter();
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"African Uniform Dating" <noreply@africanuniform.com>',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text
    });

    console.log('Email sent:', info.messageId);
    
    // For development with Ethereal, log the preview URL
    if (process.env.NODE_ENV === 'development' && info.messageId) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log('Preview URL:', previewUrl);
      }
    }
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email sending failed:', error);
    
    // If Gmail fails, try to fallback to Ethereal for development
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS && error instanceof Error && error.message.includes('Invalid login')) {
      console.log('Gmail authentication failed, falling back to Ethereal Email...');
      try {
        const testAccount = await nodemailer.createTestAccount();
        const etherealTransporter = nodemailer.createTransport({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
          auth: {
            user: testAccount.user,
            pass: testAccount.pass
          }
        });
        
        const info = await etherealTransporter.sendMail({
          from: process.env.EMAIL_FROM || '"African Uniform Dating" <noreply@africanuniform.com>',
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text
        });
        
        console.log('Email sent via Ethereal fallback:', info.messageId);
        const previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
          console.log('Preview URL:', previewUrl);
          console.log('⚠️  Gmail credentials invalid - using Ethereal fallback');
        }
        
        return { success: true, messageId: info.messageId };
      } catch (fallbackError) {
        console.error('Ethereal fallback also failed:', fallbackError);
        return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
      }
    }
    
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generatePasswordResetEmail(otp: string, userEmail: string) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Password Reset - African Uniform Dating</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          background-color: #f4f4f4;
        }
        .container {
          background: white;
          padding: 30px;
          border-radius: 10px;
          box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 24px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 10px;
        }
        .otp-code {
          background: #f8fafc;
          border: 2px dashed #2563eb;
          padding: 20px;
          text-align: center;
          margin: 20px 0;
          border-radius: 8px;
        }
        .otp-number {
          font-size: 32px;
          font-weight: bold;
          color: #2563eb;
          letter-spacing: 4px;
          margin: 10px 0;
        }
        .warning {
          background: #fef2f2;
          border-left: 4px solid #ef4444;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer {
          text-align: center;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 14px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">🎖️ African Uniform Dating</div>
          <h1>Password Reset Request</h1>
        </div>
        
        <p>Hello,</p>
        
        <p>We received a request to reset the password for your account associated with <strong>${userEmail}</strong>.</p>
        
        <p>Please use the following One-Time Password (OTP) to reset your password:</p>
        
        <div class="otp-code">
          <div>Your OTP Code:</div>
          <div class="otp-number">${otp}</div>
          <div style="font-size: 14px; color: #6b7280;">This code expires in 15 minutes</div>
        </div>
        
        <div class="warning">
          <strong>⚠️ Security Notice:</strong>
          <ul style="margin: 10px 0; padding-left: 20px;">
            <li>Never share this OTP with anyone</li>
            <li>Our team will never ask for your OTP</li>
            <li>If you didn't request this reset, please ignore this email</li>
          </ul>
        </div>
        
        <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
        
        <div class="footer">
          <p>Best regards,<br>The African Uniform Dating Team</p>
          <p>This is an automated message, please do not reply to this email.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    African Uniform Dating - Password Reset
    
    Hello,
    
    We received a request to reset the password for your account (${userEmail}).
    
    Your OTP Code: ${otp}
    
    This code expires in 15 minutes.
    
    Security Notice:
    - Never share this OTP with anyone
    - Our team will never ask for your OTP
    - If you didn't request this reset, please ignore this email
    
    Best regards,
    The African Uniform Dating Team
  `;

  return { html, text };
}