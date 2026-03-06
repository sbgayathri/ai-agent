# 🚀 Quick Setup - Crisis SMS Alerts

## ✅ What's Already Done

1. ✅ Password fields now show text properly (dark/light theme support)
2. ✅ Emergency phone number field added to signup (REQUIRED)
3. ✅ Crisis detection implemented (suicide, self-harm keywords)
4. ✅ SMS alert system coded and ready
5. ✅ Twilio package installed

## 🔧 What You Need To Do (5 Minutes)

### Step 1: Get FREE Twilio Account (2 min)

1. Visit: https://www.twilio.com/try-twilio
2. Sign up (FREE - gets you $15 credit)
3. Verify your phone number

### Step 2: Get Your Credentials (1 min)

1. Go to: https://console.twilio.com
2. Copy these 3 things:
   - **Account SID** (starts with AC...)
   - **Auth Token** (click to reveal)
   - **Phone Number** (get free number from "Buy a number")

### Step 3: Add to .env File (1 min)

Open `ai-therapist-agent-backend/.env` and replace:

```env
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

With your actual values.

### Step 4: Test It! (1 min)

1. Restart backend: `cd ai-therapist-agent-backend && npm run dev`
2. Sign up with a phone number you can receive SMS on
3. In chat, type: "I'm thinking about suicide"
4. Check your phone for SMS alert! 📱

## ⚠️ Trial Account Note

Twilio trial accounts can **only send to verified numbers**:

1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified
2. Click "Add a new Caller ID"
3. Add the emergency contact phone number
4. Verify with SMS code

## 📋 SMS Message Example

When crisis is detected, this SMS is sent:

```
URGENT: [User Name] has expressed suicidal thoughts 
in their therapy session. Please reach out immediately. 
Crisis hotline: 988 (US).
```

## 🎯 Crisis Keywords Detected

The system detects: suicide, kill myself, end my life, harm myself, die, etc.

## 💰 Costs

- **Trial**: FREE $15 credit (~2000 SMS)
- **Per SMS**: ~$0.0075 (less than 1 cent)
- **Upgrade**: Only if you exceed trial credits

## ❓ Problems?

See full guide: `SMS_SETUP.md`

---

**That's it! 🎉 Your crisis alert system is ready!**
