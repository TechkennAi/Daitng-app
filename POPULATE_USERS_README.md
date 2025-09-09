# African Military Users Population Script

This script populates your dating app database with 50 generated African military users using photos from Unsplash.

## Setup Instructions

### 1. Get Unsplash API Key

1. Go to [Unsplash Developers](https://unsplash.com/developers)
2. Sign up or log in to your account
3. Click "New Application"
4. Fill out the application form:
   - **Application name**: African Military Dating App
   - **Description**: Generating sample users for dating app development
   - Accept the API Guidelines
5. Copy your **Access Key**

### 2. Configure the Script

1. Open `populate-african-military-users.js`
2. Replace `YOUR_UNSPLASH_ACCESS_KEY` with your actual Unsplash Access Key:
   ```javascript
   const UNSPLASH_ACCESS_KEY = 'your_actual_access_key_here';
   ```

### 3. Run the Script

```bash
# Populate database with 50 African military users
node populate-african-military-users.js

# To clean up generated users later (when scaling)
node populate-african-military-users.js cleanup
```

## What the Script Does

✅ **Creates 50 diverse African military users** with:
- Authentic African names (male and female)
- Military ranks, branches, and occupations
- Realistic ages (25-44), locations, and bios
- Military service details (years, deployments, education)
- Personality traits and interests
- Profile photos from Unsplash

✅ **Marks all users as generated** (`isGenerated: true`) for easy cleanup

✅ **Fetches military/uniform photos** from Unsplash using search terms:
- "african soldier military uniform"
- "black military officer"
- "army uniform portrait"
- "military professional"
- "soldier portrait"

## Features

### Generated User Data Includes:
- **Personal Info**: African names, ages 25-44, African countries
- **Military Profile**: Ranks from Private to Colonel, various branches
- **Photos**: Professional military/uniform photos from Unsplash
- **Interests**: 3-7 interests per user (fitness, travel, music, etc.)
- **Personality**: Big Five personality traits with percentages
- **Verification**: 70% of users marked as verified

### Cleanup Feature:
```bash
# Remove all generated users when ready to scale
node populate-african-military-users.js cleanup
```

## API Rate Limits

- **Unsplash**: 50 requests/hour (demo), 5000/hour (production)
- The script includes delays between requests to respect limits
- For production use, consider upgrading your Unsplash plan

## Security Notes

- Generated users have password: `GeneratedUser123!`
- All emails end with `@military.generated` domain
- Users are clearly marked as generated in the database
- Easy to identify and remove when scaling

## Troubleshooting

**Error: "Unsplash API error: 401"**
- Check your API key is correct
- Ensure you've replaced `YOUR_UNSPLASH_ACCESS_KEY`

**Error: "Rate limit exceeded"**
- Wait an hour and try again
- Consider upgrading your Unsplash plan

**Photos not loading**
- Check your internet connection
- Verify Unsplash API key permissions

---

🎯 **Ready to populate your app with diverse African military singles!**