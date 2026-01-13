# Email Setup Guide for African Uniform Dating

## Issue Identified
The OTP emails are not being sent because the Gmail App Password is invalid or expired. The error message indicates:
```
Invalid login: 535-5.7.8 Username and Password not accepted
```

## Solution: Generate New Gmail App Password

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings: https://myaccount.google.com/
2. Click on "Security" in the left sidebar
3. Under "How you sign in to Google", click on "2-Step Verification"
4. Follow the prompts to enable 2-Factor Authentication if not already enabled

### Step 2: Generate App Password
1. Go to Google Account settings: https://myaccount.google.com/
2. Click on "Security" in the left sidebar
3. Under "How you sign in to Google", click on "App passwords"
4. You may need to sign in again
5. Select "Mail" from the dropdown
6. Click "Generate"
7. Copy the 16-character app password (it will look like: `abcd efgh ijkl mnop`)

### Step 3: Update Environment Variables
1. Open the `.env.local` file in the project root
2. Update the following lines:
   ```
   EMAIL_USER=africanuniformdating@gmail.com
   EMAIL_PASS=your-new-16-character-app-password
   EMAIL_FROM="African Uniform Dating <africanuniformdating@gmail.com>"
   ```
3. Replace `your-new-16-character-app-password` with the password from Step 2
4. Save the file

### Step 4: Restart the Development Server
1. Stop the current development server (Ctrl+C in the terminal)
2. Start it again with: `npm run dev`

### Step 5: Test Email Functionality
Run the test script to verify emails are working:
```bash
node test-email-direct.js
```

## Current Configuration
- **Email Service**: Gmail SMTP
- **Email Address**: africanuniformdating@gmail.com
- **Status**: App Password needs to be regenerated

## Troubleshooting

### If you still get authentication errors:
1. Make sure 2-Factor Authentication is enabled
2. Generate a new App Password (old ones may expire)
3. Double-check the email address is correct
4. Ensure there are no extra spaces in the password

### If emails go to spam:
1. Check the spam/junk folder
2. Add the sender to your contacts
3. Mark the email as "Not Spam"

### Alternative: Use a Different Email Service
If Gmail continues to have issues, you can switch to other services:
- **SendGrid**: Professional email service
- **Mailgun**: Developer-friendly email API
- **Amazon SES**: AWS email service

## Security Notes
- Never commit the actual App Password to version control
- The `.env.local` file is already in `.gitignore`
- Regenerate App Passwords periodically for security
- Use different App Passwords for different applications

## Testing
After setup, you can test email functionality with:
1. The registration form on the website
2. The test script: `node test-email-direct.js`
3. The API test: `node test-email-sending.js`