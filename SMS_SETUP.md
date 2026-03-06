# SMS Crisis Alert Setup Guide

## Overview
When a user expresses suicidal thoughts or self-harm intentions, the system automatically sends an SMS alert to their emergency contact phone number.

## How It Works

1. **User Signup**: User provides emergency contact phone number (required)
2. **Crisis Detection**: AI detects keywords like "suicide", "kill myself", "end my life", etc.
3. **Automatic SMS**: System sends SMS to emergency contact immediately
4. **Logging**: All alerts are logged for tracking

---

## SMS Setup (Twilio)

### Step 1: Create Twilio Account

1. Go to [https://www.twilio.com/try-twilio](https://www.twilio.com/try-twilio)
2. Sign up for a **FREE trial account**
3. Verify your email and phone number

### Step 2: Get Your Credentials

1. Go to [Twilio Console](https://console.twilio.com)
2. Copy your **Account SID**
3. Copy your **Auth Token**

### Step 3: Get a Phone Number

1. In Twilio Console, go to **Phone Numbers** → **Manage** → **Buy a number**
2. Select your country
3. Choose a number with **SMS capability**
4. **Trial accounts get 1 free number!**
5. Copy this number (format: +1234567890)

### Step 4: Configure Environment Variables

Open `ai-therapist-agent-backend/.env` and add:

```env
# Twilio SMS Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

Replace with your actual values from Step 2 and 3.

---

## Testing the SMS Feature

### 1. Start the Backend

```bash
cd ai-therapist-agent-backend
npm install twilio  # Install Twilio package if not already installed
npm run dev
```

### 2. Sign Up with Emergency Contact

1. Go to signup page
2. Fill in all details including **Emergency Contact Phone Number**
3. Use a real phone number you can receive SMS on

### 3. Trigger Crisis Alert

In the chat, type messages like:
- "I want to kill myself"
- "I'm thinking about suicide"
- "I want to end my life"

### 4. Receive SMS

You should receive an SMS like:

```
URGENT: [User Name] has expressed suicidal thoughts in their therapy session. 
Please reach out immediately. Crisis hotline: 988 (US).
```

---

## Twilio Trial Limitations

- **Free Credits**: $15-20 USD (enough for hundreds of SMS)
- **Verified Numbers Only**: You can only send SMS to phone numbers you've verified in Twilio Console
- **SMS Cost**: ~$0.0075 per SMS in the US

### Adding Verified Numbers (Trial)

1. Go to Twilio Console → **Phone Numbers** → **Verified Caller IDs**
2. Click **Add a new Caller ID**
3. Enter the emergency contact phone number
4. Verify via SMS code

---

## Production Setup

For production (paid account):
1. Upgrade your Twilio account
2. No need to verify numbers
3. Can send to any phone number
4. Consider adding **Twilio Verify** for 2FA

---

## Alternative: SMS Without Twilio

If you don't want to use Twilio, you can modify the code to:

### Option 1: Email Alerts Instead

Modify `crisisAlert.ts`:
```typescript
import { sendMail } from "./mailer";

export const triggerCrisisAlert = async (payload: CrisisAlertPayload) => {
  logger.warn("CRISIS ALERT TRIGGERED", payload);
  
  if (payload.userId) {
    const user = await User.findById(payload.userId);
    if (user && user.email) {
      await sendMail({
        to: user.email,
        subject: "URGENT: Crisis Alert",
        text: `Alert: Crisis detected. Contact: 988`
      });
    }
  }
};
```

### Option 2: Other SMS Providers

- **AWS SNS**: Amazon's SMS service
- **MessageBird**: International SMS
- **Vonage** (formerly Nexmo): Enterprise SMS
- **Plivo**: Developer-friendly SMS API

---

## Troubleshooting

### SMS Not Sending

1. **Check Logs**: Look for errors in backend logs
2. **Verify Credentials**: Ensure TWILIO_* variables are correct
3. **Phone Format**: Use international format (+1234567890)
4. **Trial Account**: Verify the recipient number in Twilio Console

### SMS Delayed

- Trial accounts may have slight delays (1-5 seconds)
- Check Twilio Console → Monitor → Logs for status

### "Unverified Number" Error

- Trial accounts require number verification
- Add number to Verified Caller IDs in Twilio Console

---

## Security Notes

⚠️ **Important**:
- Keep `.env` file private (already in .gitignore)
- Never commit Twilio credentials to Git
- Rotate auth tokens if exposed
- Use environment variables in production

---

## Support Resources

- **Twilio Docs**: https://www.twilio.com/docs/sms
- **Crisis Hotlines**: 
  - US: 988 (Suicide & Crisis Lifeline)
  - International: https://findahelpline.com

---

## Quick Start Checklist

- [ ] Create Twilio account
- [ ] Get Account SID and Auth Token
- [ ] Get a phone number
- [ ] Add credentials to `.env`
- [ ] Install `twilio` package: `npm install twilio`
- [ ] Restart backend server
- [ ] Test with verified phone number
- [ ] Monitor Twilio Console for SMS status

🎉 **You're ready!** Crisis alerts will now be sent automatically.
