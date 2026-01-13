# Multi-Provider Email Setup Guide

This guide explains how to set up and configure multiple email providers for the African Uniform Dating app's OTP system using nodemailer.

## 🎯 Overview

The email system now supports multiple providers with automatic fallback:

1. **Gmail SMTP** - Primary option using App Passwords
2. **SendGrid** - Professional email service with high deliverability
3. **Resend** - Modern email API with excellent developer experience
4. **Ethereal** - Development/testing fallback

## 🔧 Provider Configuration

### 1. Gmail SMTP Setup

**Pros:** Free, easy to set up, good for development
**Cons:** Daily sending limits, may be blocked by some email providers

#### Steps:
1. **Enable 2-Factor Authentication** on your Google account
2. Go to [Google Account Security](https://myaccount.google.com/security)
3. Click **App passwords** (under "Signing in to Google")
4. Select **Mail** as the app
5. Copy the 16-character password

#### Environment Variables:
```env
EMAIL_USER=your-gmail-address@gmail.com
EMAIL_PASS=your-16-character-app-password
EMAIL_FROM="Your App Name <noreply@yourdomain.com>"
```

### 2. SendGrid Setup

**Pros:** High deliverability, detailed analytics, scalable
**Cons:** Requires account verification, paid service

#### Steps:
1. Sign up at [SendGrid](https://sendgrid.com/)
2. Verify your account and domain (recommended)
3. Go to **Settings > API Keys**
4. Create a new API key with **Mail Send** permissions
5. Copy the API key

#### Environment Variables:
```env
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM="Your App Name <noreply@yourdomain.com>"
```

### 3. Resend Setup

**Pros:** Modern API, excellent documentation, good pricing
**Cons:** Newer service, requires account setup

#### Steps:
1. Sign up at [Resend](https://resend.com/)
2. Verify your domain (recommended for production)
3. Go to **API Keys** section
4. Create a new API key
5. Copy the API key

#### Environment Variables:
```env
RESEND_API_KEY=your-resend-api-key
EMAIL_FROM="Your App Name <noreply@yourdomain.com>"
```

## 📋 Complete .env.local Configuration

```env
# Gmail Configuration (Primary)
EMAIL_USER=africanuniformdating@gmail.com
EMAIL_PASS=your-gmail-app-password
EMAIL_FROM="African Uniform Dating <noreply@africanuniform.com>"

# SendGrid Configuration (Alternative)
SENDGRID_API_KEY=your-sendgrid-api-key-here

# Resend Configuration (Alternative)
RESEND_API_KEY=your-resend-api-key-here

# Email Provider Priority (optional)
EMAIL_PROVIDER_PRIORITY=gmail,sendgrid,resend,ethereal
```

## 🚀 How It Works

### Provider Priority
The system tries providers in this order:
1. **Gmail** (if EMAIL_USER and EMAIL_PASS are set)
2. **SendGrid** (if SENDGRID_API_KEY is set)
3. **Resend** (if RESEND_API_KEY is set)
4. **Ethereal** (fallback for development)

### Automatic Fallback
- If a provider fails due to authentication issues, it's marked as unavailable
- The system automatically tries the next available provider
- Failed providers can be reset using the `resetEmailProviders()` function

### Error Handling
- Authentication errors mark providers as temporarily unavailable
- Network errors trigger immediate fallback to next provider
- All attempts are logged for debugging

## 🧪 Testing

### Test Script
Run the included test script:
```bash
node test-email-multi-provider.js
```

### Manual Testing
1. **API Endpoint Test:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/send-otp \
     -H "Content-Type: application/json" \
     -d '{"email":"test@example.com","name":"Test User"}'
   ```

2. **Check Server Logs:**
   Look for provider initialization messages:
   ```
   ✅ Gmail SMTP configured for: your-email@gmail.com
   📧 Primary email provider: gmail
   📊 Available providers: gmail, sendgrid, resend
   ```

## 🔍 Troubleshooting

### Common Issues

#### Gmail Authentication Failed
```
❌ Gmail configuration failed: Invalid login
```
**Solution:** 
- Ensure 2FA is enabled
- Generate a new App Password
- Check EMAIL_USER and EMAIL_PASS in .env.local

#### SendGrid API Key Invalid
```
❌ SendGrid configuration failed: Unauthorized
```
**Solution:**
- Verify API key has "Mail Send" permissions
- Check SENDGRID_API_KEY in .env.local
- Ensure account is verified

#### No Providers Available
```
❌ No email providers could be configured!
```
**Solution:**
- Set up at least one provider (Gmail is easiest)
- Check .env.local file exists and has correct variables
- Restart the development server

### Debug Information

#### Check Provider Status
The system logs provider status on startup:
```
📧 Primary email provider: gmail
📊 Available providers: gmail, sendgrid, resend
```

#### Email Sending Logs
Each email attempt is logged:
```
📤 Attempting to send email via gmail...
✅ Email sent successfully via gmail: <message-id>
```

#### Fallback Logs
When fallback occurs:
```
❌ gmail failed: Invalid login
⚠️ gmail marked as unavailable due to auth error
🔄 Trying next provider...
📤 Attempting to send email via sendgrid...
```

## 🔒 Security Best Practices

1. **Never commit API keys** to version control
2. **Use environment variables** for all sensitive data
3. **Rotate API keys** regularly
4. **Use domain verification** for production email providers
5. **Monitor email sending** for suspicious activity

## 📈 Production Recommendations

### For High Volume
1. **Use SendGrid or Resend** as primary provider
2. **Verify your domain** with the email provider
3. **Set up proper SPF/DKIM records**
4. **Monitor bounce rates** and deliverability

### For Development
1. **Use Gmail** for quick setup
2. **Use Ethereal** for testing without sending real emails
3. **Check preview URLs** in console logs

### For Reliability
1. **Configure multiple providers** for redundancy
2. **Monitor provider status** in application logs
3. **Set up alerts** for email failures
4. **Test fallback scenarios** regularly

## 🆘 Support

If you encounter issues:

1. **Check the logs** for detailed error messages
2. **Verify environment variables** are set correctly
3. **Test with the provided script** to isolate issues
4. **Check provider documentation** for specific requirements
5. **Restart the server** after changing .env.local

## 📚 Additional Resources

- [Nodemailer Documentation](https://nodemailer.com/)
- [Gmail App Passwords Guide](https://support.google.com/accounts/answer/185833)
- [SendGrid Documentation](https://docs.sendgrid.com/)
- [Resend Documentation](https://resend.com/docs)