import nodemailer from 'nodemailer';

// Email provider types
type EmailProvider = 'gmail' | 'sendgrid' | 'resend' | 'ethereal';

interface EmailProviderConfig {
  name: EmailProvider;
  transporter: nodemailer.Transporter;
  available: boolean;
}

// Email configuration
let emailProviders: EmailProviderConfig[] = [];
let primaryProvider: EmailProviderConfig | null = null;

// Create Gmail transporter
const createGmailTransporter = (): EmailProviderConfig | null => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      console.log('✅ Gmail SMTP configured for:', process.env.EMAIL_USER);
      return {
        name: 'gmail',
        transporter,
        available: true
      };
    } catch (error) {
      console.error('❌ Gmail configuration failed:', error);
      return null;
    }
  }
  return null;
};

// Create SendGrid transporter
const createSendGridTransporter = (): EmailProviderConfig | null => {
  if (process.env.SENDGRID_API_KEY) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: process.env.SENDGRID_API_KEY
        }
      });
      console.log('✅ SendGrid SMTP configured');
      return {
        name: 'sendgrid',
        transporter,
        available: true
      };
    } catch (error) {
      console.error('❌ SendGrid configuration failed:', error);
      return null;
    }
  }
  return null;
};

// Create Resend transporter
const createResendTransporter = (): EmailProviderConfig | null => {
  if (process.env.RESEND_API_KEY) {
    try {
      const transporter = nodemailer.createTransport({
        host: 'smtp.resend.com',
        port: 587,
        secure: false,
        auth: {
          user: 'resend',
          pass: process.env.RESEND_API_KEY
        }
      });
      console.log('✅ Resend SMTP configured');
      return {
        name: 'resend',
        transporter,
        available: true
      };
    } catch (error) {
      console.error('❌ Resend configuration failed:', error);
      return null;
    }
  }
  return null;
};

// Create Ethereal transporter (fallback for development)
const createEtherealTransporter = async (): Promise<EmailProviderConfig | null> => {
  try {
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
    console.log('✅ Ethereal test account created:', testAccount.user);
    console.log('⚠️  Using Ethereal Email - emails won\'t reach real inboxes');
    return {
      name: 'ethereal',
      transporter,
      available: true
    };
  } catch (error) {
    console.error('❌ Ethereal configuration failed:', error);
    return null;
  }
};

// Initialize all available email providers
const initializeEmailProviders = async () => {
  emailProviders = [];
  
  // Try to configure providers in order of preference
  const gmail = createGmailTransporter();
  if (gmail) emailProviders.push(gmail);
  
  const sendgrid = createSendGridTransporter();
  if (sendgrid) emailProviders.push(sendgrid);
  
  const resend = createResendTransporter();
  if (resend) emailProviders.push(resend);
  
  // If no production providers are available, use Ethereal for development
  if (emailProviders.length === 0) {
    const ethereal = await createEtherealTransporter();
    if (ethereal) emailProviders.push(ethereal);
  }
  
  // Set primary provider (first available)
  primaryProvider = emailProviders.length > 0 ? emailProviders[0] : null;
  
  if (primaryProvider) {
    console.log(`📧 Primary email provider: ${primaryProvider.name}`);
    console.log(`📊 Available providers: ${emailProviders.map(p => p.name).join(', ')}`);
  } else {
    console.error('❌ No email providers could be configured!');
  }
};

// Initialize providers on module load
initializeEmailProviders();

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

// Send email with automatic fallback between providers
export async function sendEmail(options: EmailOptions) {
  // Ensure providers are initialized
  if (emailProviders.length === 0) {
    await initializeEmailProviders();
  }

  if (!primaryProvider) {
    console.error('❌ No email providers available');
    return { success: false, error: 'No email providers configured' };
  }

  // Try each provider in order until one succeeds
  for (let i = 0; i < emailProviders.length; i++) {
    const provider = emailProviders[i];
    if (!provider.available) continue;

    try {
      console.log(`📤 Attempting to send email via ${provider.name}...`);
      
      const info = await provider.transporter.sendMail({
        from: process.env.EMAIL_FROM || '"African Uniform Dating" <africanuniformdating@gmail.com>',
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        headers: {
          'X-Mailer': 'African Uniform Dating App',
          'X-Priority': '3',
          'X-MSMail-Priority': 'Normal',
          'Importance': 'Normal',
          'List-Unsubscribe': '<mailto:unsubscribe@africanuniform.com>',
          'Reply-To': 'support@africanuniform.com'
        }
      });

      console.log(`✅ Email sent successfully via ${provider.name}:`, info.messageId);
      
      // For Ethereal, capture the preview URL to return for easier debugging
      let previewUrl: string | undefined;
      if (provider.name === 'ethereal' && info.messageId) {
        previewUrl = nodemailer.getTestMessageUrl(info) || undefined;
        if (previewUrl) {
          console.log('🔗 Preview URL:', previewUrl);
          console.log('⚠️  This is a test email - it won\'t reach real inboxes');
        }
      }
      
      return { 
        success: true, 
        messageId: info.messageId,
        provider: provider.name,
        previewUrl
      };
    } catch (error) {
      console.error(`❌ ${provider.name} failed:`, error instanceof Error ? error.message : error);
      
      // Mark provider as temporarily unavailable if it's a persistent error
      if (error instanceof Error && (
        error.message.includes('Invalid login') ||
        error.message.includes('Authentication failed') ||
        error.message.includes('EAUTH')
      )) {
        provider.available = false;
        console.log(`⚠️  ${provider.name} marked as unavailable due to auth error`);
      }
      
      // If this is the last provider, return the error
      if (i === emailProviders.length - 1) {
        return { 
          success: false, 
          error: error instanceof Error ? error.message : 'Unknown error',
          attemptedProviders: emailProviders.map(p => p.name)
        };
      }
      
      // Otherwise, continue to next provider
      console.log(`🔄 Trying next provider...`);
    }
  }
  
  return { 
    success: false, 
    error: 'All email providers failed',
    attemptedProviders: emailProviders.map(p => p.name)
  };
}

// Function to reset provider availability (useful for retry logic)
export function resetEmailProviders() {
  emailProviders.forEach(provider => {
    provider.available = true;
  });
  console.log('🔄 Email provider availability reset');
}

// Function to get current email provider status
export function getEmailProviderStatus() {
  return {
    primary: primaryProvider?.name || 'none',
    available: emailProviders.filter(p => p.available).map(p => p.name),
    unavailable: emailProviders.filter(p => !p.available).map(p => p.name),
    total: emailProviders.length
  };
}

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function generateEmailVerificationEmail(otp: string, userEmail: string, userName?: string) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to African Uniform Dating</title>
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
          padding: 40px;
          border-radius: 10px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          background: linear-gradient(135deg, #ef4444, #ec4899);
          color: white;
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 24px;
          margin-bottom: 20px;
        }
        .title {
          color: #1f2937;
          font-size: 28px;
          font-weight: bold;
          margin: 0;
        }
        .subtitle {
          color: #6b7280;
          font-size: 16px;
          margin: 5px 0 0 0;
        }
        .otp-container {
          background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
          border: 2px dashed #d1d5db;
          border-radius: 12px;
          padding: 30px;
          text-align: center;
          margin: 30px 0;
        }
        .otp-code {
          font-size: 36px;
          font-weight: bold;
          color: #ef4444;
          letter-spacing: 8px;
          margin: 10px 0;
          font-family: 'Courier New', monospace;
        }
        .otp-label {
          color: #6b7280;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 1px;
          margin-bottom: 10px;
        }
        .message {
          color: #4b5563;
          font-size: 16px;
          line-height: 1.6;
          margin: 20px 0;
        }
        .warning {
          background: #fef3cd;
          border: 1px solid #fbbf24;
          border-radius: 8px;
          padding: 15px;
          margin: 20px 0;
          color: #92400e;
          font-size: 14px;
        }
        .footer {
          text-align: center;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #e5e7eb;
          color: #6b7280;
          font-size: 14px;
        }
        .footer a {
          color: #ef4444;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">U</div>
          <h1 class="title">Welcome to African Uniform Dating!</h1>
          <p class="subtitle">Complete your account setup to get started</p>
        </div>
        
        <div class="message">
          ${userName ? `Hello ${userName},` : 'Hello,'}
          <br><br>
          Thank you for joining African Uniform Dating! We're excited to have you as part of our community. To complete your account setup, please enter this confirmation code in the app:
        </div>
        
        <div class="otp-container">
          <div class="otp-label">Your Confirmation Code</div>
          <div class="otp-code">${otp}</div>
          <div style="color: #6b7280; font-size: 14px; margin-top: 10px;">This code is valid for 10 minutes</div>
        </div>
        
        <div class="message">
          Enter this 6-digit code in the verification screen to activate your account. This code will expire in 10 minutes for security purposes.
        </div>
        
        <div class="warning">
          <strong>Security Notice:</strong> If you didn't request this verification code, please ignore this email. Never share your verification code with anyone.
        </div>
        
        <div class="footer">
          <p>This email was sent by African Uniform Dating</p>
          <p>Questions? Contact us at <a href="mailto:support@africanuniformdating.com">support@africanuniformdating.com</a></p>
          <p style="font-size: 12px; color: #9ca3af; margin-top: 20px;">
            African Uniform Dating | 
            <a href="mailto:support@africanuniform.com" style="color: #9ca3af;">Contact Support</a> | 
            <a href="mailto:unsubscribe@africanuniform.com" style="color: #9ca3af;">Unsubscribe</a>
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
    African Uniform Dating - Email Verification
    
    ${userName ? `Hello ${userName},` : 'Hello,'}
    
    Thank you for joining African Uniform Dating! We're excited to have you as part of our community. To complete your account setup, please enter this confirmation code in the app:
    
    Your Confirmation Code: ${otp}
    
    This code is valid for 10 minutes.
    
    If you didn't request this verification code, please ignore this email.
    
    Questions? Contact us at support@africanuniformdating.com
  `;

  return { html, text };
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