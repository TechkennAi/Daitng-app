import nodemailer from 'nodemailer';

export type EmailProvider = 'sendgrid' | 'resend' | 'gmail' | 'ethereal';

export interface EmailConfig {
  provider: EmailProvider;
  transporter: nodemailer.Transporter;
  name: string;
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  from?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider?: string;
  previewUrl?: string;
}

// SendGrid configuration
export const createSendGridTransporter = (): nodemailer.Transporter => {
  if (!process.env.SENDGRID_API_KEY) {
    throw new Error('SENDGRID_API_KEY is required for SendGrid');
  }

  return nodemailer.createTransporter({
    service: 'SendGrid',
    auth: {
      user: 'apikey',
      pass: process.env.SENDGRID_API_KEY,
    },
  });
};

// Resend configuration
export const createResendTransporter = (): nodemailer.Transporter => {
  if (!process.env.RESEND_API_KEY) {
    throw new Error('RESEND_API_KEY is required for Resend');
  }

  return nodemailer.createTransporter({
    host: 'smtp.resend.com',
    port: 587,
    secure: false,
    auth: {
      user: 'resend',
      pass: process.env.RESEND_API_KEY,
    },
  });
};

// Gmail configuration (improved)
export const createGmailTransporter = (): nodemailer.Transporter => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('EMAIL_USER and EMAIL_PASS are required for Gmail');
  }

  return nodemailer.createTransporter({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    // Additional Gmail-specific options
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
    rateDelta: 1000,
    rateLimit: 5,
  });
};

// Ethereal (development) configuration
export const createEtherealTransporter = async (): Promise<nodemailer.Transporter> => {
  const testAccount = await nodemailer.createTestAccount();
  
  return nodemailer.createTransporter({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });
};

// Get available email providers based on environment variables
export const getAvailableProviders = (): EmailProvider[] => {
  const providers: EmailProvider[] = [];

  // Check SendGrid
  if (process.env.SENDGRID_API_KEY) {
    providers.push('sendgrid');
  }

  // Check Resend
  if (process.env.RESEND_API_KEY) {
    providers.push('resend');
  }

  // Check Gmail
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    providers.push('gmail');
  }

  // Ethereal is always available as fallback
  providers.push('ethereal');

  return providers;
};

// Create email configuration for a specific provider
export const createEmailConfig = async (provider: EmailProvider): Promise<EmailConfig> => {
  let transporter: nodemailer.Transporter;
  let name: string;

  try {
    switch (provider) {
      case 'sendgrid':
        transporter = createSendGridTransporter();
        name = 'SendGrid';
        break;
      
      case 'resend':
        transporter = createResendTransporter();
        name = 'Resend';
        break;
      
      case 'gmail':
        transporter = createGmailTransporter();
        name = 'Gmail SMTP';
        break;
      
      case 'ethereal':
        transporter = await createEtherealTransporter();
        name = 'Ethereal (Development)';
        break;
      
      default:
        throw new Error(`Unsupported email provider: ${provider}`);
    }

    // Verify the connection
    await transporter.verify();
    console.log(`✅ ${name} email service configured successfully`);

    return { provider, transporter, name };
  } catch (error) {
    console.error(`❌ Failed to configure ${provider}:`, error);
    throw error;
  }
};

// Get the preferred email provider based on environment
export const getPreferredProvider = (): EmailProvider => {
  const envProvider = process.env.EMAIL_PROVIDER?.toLowerCase() as EmailProvider;
  const availableProviders = getAvailableProviders();

  // If a specific provider is set in environment and available, use it
  if (envProvider && availableProviders.includes(envProvider)) {
    return envProvider;
  }

  // Otherwise, use the first available provider in order of preference
  const preferenceOrder: EmailProvider[] = ['sendgrid', 'resend', 'gmail', 'ethereal'];
  
  for (const provider of preferenceOrder) {
    if (availableProviders.includes(provider)) {
      return provider;
    }
  }

  // Fallback to ethereal
  return 'ethereal';
};

// Send email with automatic fallback to other providers
export const sendEmailWithFallback = async (options: EmailOptions): Promise<EmailResult> => {
  const availableProviders = getAvailableProviders();
  const preferredProvider = getPreferredProvider();

  // Try preferred provider first
  const orderedProviders = [
    preferredProvider,
    ...availableProviders.filter(p => p !== preferredProvider)
  ];

  for (const provider of orderedProviders) {
    try {
      console.log(`📧 Attempting to send email via ${provider}...`);
      
      const config = await createEmailConfig(provider);
      const fromAddress = options.from || process.env.EMAIL_FROM || 
        `"African Uniform Dating" <noreply@africanuniform.com>`;

      const info = await config.transporter.sendMail({
        from: fromAddress,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      console.log(`✅ Email sent successfully via ${config.name}`);
      console.log(`📧 Message ID: ${info.messageId}`);

      // Get preview URL for development
      let previewUrl: string | undefined;
      if (provider === 'ethereal' && info.messageId) {
        previewUrl = nodemailer.getTestMessageUrl(info);
        if (previewUrl) {
          console.log(`🔗 Preview URL: ${previewUrl}`);
        }
      }

      return {
        success: true,
        messageId: info.messageId,
        provider: config.name,
        previewUrl,
      };

    } catch (error) {
      console.error(`❌ Failed to send email via ${provider}:`, error);
      
      // If this is the last provider, return the error
      if (provider === orderedProviders[orderedProviders.length - 1]) {
        return {
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
          provider,
        };
      }
      
      // Otherwise, continue to next provider
      console.log(`🔄 Trying next email provider...`);
    }
  }

  return {
    success: false,
    error: 'All email providers failed',
  };
};