# 📱 FREE SMS Alternatives for Crisis Alerts

## Problem
Twilio has costs (~$0.0075/SMS). We need FREE alternatives!

---

## 🎯 Best FREE Options

### Option 1: **AWS SNS (Amazon Simple Notification Service)** ⭐ BEST
- **Cost**: First 100 SMS FREE per month
- **Best for**: Low volume (crisis alerts)
- **Setup time**: 10 minutes

**How it works:**
```
User message → Crisis detected → AWS SNS → SMS sent to phone
```

**Implementation:**
```typescript
// Install: npm install aws-sdk
import AWS from 'aws-sdk';

const sns = new AWS.SNS({
  region: 'us-east-1',
  accessKeyId: process.env.AWS_ACCESS_KEY,
  secretAccessKey: process.env.AWS_SECRET_KEY,
});

export const sendCrisisSMS = async (phoneNumber: string, userName: string) => {
  const params = {
    Message: `URGENT: ${userName} has expressed suicidal thoughts. Crisis: 988`,
    PhoneNumber: phoneNumber, // Must include country code: +1234567890
  };
  
  try {
    const result = await sns.publish(params).promise();
    console.log('SMS sent:', result.MessageId);
    return true;
  } catch (error) {
    console.error('SMS failed:', error);
    return false;
  }
};
```

**Pros:**
- 100 free SMS/month ✓
- Very reliable
- Easy to scale
- Good documentation

**Cons:**
- Need AWS account
- After 100 SMS, costs money (~$0.0645/SMS)

---

### Option 2: **Firebase Cloud Messaging (FCM)** ⭐ COMPLETELY FREE
- **Cost**: FREE forever
- **Best for**: App notifications
- **Catch**: Works on installed app, not SMS

**How it works:**
```
User opens app → Register device token → Store in DB
Crisis detected → Send FCM notification → Phone notification
```

**Implementation:**
```typescript
// Install: npm install firebase-admin
import admin from 'firebase-admin';

// Initialize Firebase
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export const sendCrisisNotification = async (deviceToken: string, userName: string) => {
  const message = {
    notification: {
      title: '⚠️ URGENT ALERT',
      body: `${userName} may be in crisis. Check on them immediately.`,
    },
    data: {
      priority: 'high',
      type: 'crisis_alert',
    },
    token: deviceToken,
  };
  
  try {
    const response = await admin.messaging().send(message);
    console.log('Notification sent:', response);
    return true;
  } catch (error) {
    console.error('Failed to send notification:', error);
    return false;
  }
};
```

**Pros:**
- Completely FREE ✓
- Reliable
- Works on any device
- Can include data

**Cons:**
- Only works if app is installed
- User must have granted notification permission
- Not SMS (but instant on phone)

---

### Option 3: **WhatsApp Business API** ⭐ SUPER CHEAP
- **Cost**: $0.0035 per message (Trial: Free 1000 messages)
- **Best for**: WhatsApp is more reliable than SMS in many countries

**How it works:**
```
Crisis detected → WhatsApp API → Message to phone via WhatsApp
```

**Implementation:**
```typescript
// Install: npm install axios
import axios from 'axios';

export const sendCrisisWhatsApp = async (phoneNumber: string, userName: string) => {
  try {
    const response = await axios.post(
      `https://graph.instagram.com/v18.0/${process.env.WHATSAPP_BUSINESS_ACCOUNT_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phoneNumber.replace('+', ''), // Remove +
        type: 'template',
        template: {
          name: 'crisis_alert',
          language: {
            code: 'en_US',
          },
          components: [
            {
              type: 'body',
              parameters: [
                { type: 'text', text: userName },
              ],
            },
          ],
        },
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
        },
      }
    );
    return true;
  } catch (error) {
    console.error('WhatsApp message failed:', error);
    return false;
  }
};
```

**Pros:**
- Very cheap trial
- WhatsApp is reliable
- Supports templates
- Good for international

**Cons:**
- Need WhatsApp Business Account
- Small cost after trial
- User must have WhatsApp installed

---

### Option 4: **Google Firebase + Email** ⭐ EASY & FREE
- **Cost**: FREE (Using Gmail SMTP)
- **Best for**: Not SMS, but email is instant and free

**How it works:**
```
Crisis detected → Email API → Email to emergency contact
```

**Implementation:**
```typescript
// Already implemented in your code!
// Just modify to trigger on crisis

export const sendCrisisEmail = async (userEmail: string, emergencyEmail: string, userName: string) => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.GMAIL_USER,
    to: emergencyEmail,
    subject: '⚠️ URGENT: Crisis Alert - Action Required',
    html: `
      <h2 style="color: red;">🚨 CRISIS ALERT 🚨</h2>
      <p><strong>${userName}</strong> has expressed thoughts of self-harm/suicide.</p>
      <p>Please contact them immediately.</p>
      <p><strong>Crisis Hotline: 988</strong></p>
      <p>Timestamp: ${new Date().toLocaleString()}</p>
    `,
  };

  return transporter.sendMail(mailOptions);
};
```

**Pros:**
- Completely FREE ✓
- Instant delivery
- Works everywhere
- Reliable

**Cons:**
- Not SMS (but email is instant)
- Requires email setup
- User needs to check email

---

### Option 5: **Vonage (Nexmo)** ⭐ $2 FREE CREDIT
- **Cost**: $2 free trial credit
- **Best for**: Low volume, pay-as-you-go

**How it works:**
```
Crisis detected → Vonage API → SMS via their network
```

**Implementation:**
```typescript
// Install: npm install @vonage/server-sdk
import { Vonage } from '@vonage/server-sdk';

const vonage = new Vonage({
  apiKey: process.env.VONAGE_API_KEY,
  apiSecret: process.env.VONAGE_API_SECRET,
});

export const sendCrisisSMS = async (phoneNumber: string, userName: string) => {
  try {
    const messageUuid = await vonage.sms.sendSms(
      'HealMe',
      phoneNumber,
      `URGENT: ${userName} expressed crisis thoughts. Contact 988 immediately.`
    );
    
    console.log('Message sent with ID:', messageUuid);
    return true;
  } catch (error) {
    console.error('SMS failed:', error);
    return false;
  }
};
```

**Pros:**
- $2 free trial
- Good pricing ($0.04-0.09/SMS)
- Reliable

**Cons:**
- Trial credit expires
- Requires payment after

---

### Option 6: **EmailJS + Email** ⭐ SUPER SIMPLE
- **Cost**: FREE (up to 200 emails/month)
- **Best for**: Zero backend setup

**How it works:**
```
Frontend → EmailJS → Email sent directly (no backend needed!)
```

**Implementation (Frontend only):**
```typescript
// Install: npm install @emailjs/browser
import emailjs from '@emailjs/browser';

emailjs.init('YOUR_PUBLIC_KEY'); // Free from emailjs.com

export const sendCrisisAlert = async (emergencyEmail: string, userName: string) => {
  const templateParams = {
    to_email: emergencyEmail,
    user_name: userName,
    crisis_message: 'Expressed thoughts of self-harm/suicide',
    timestamp: new Date().toLocaleString(),
  };

  try {
    await emailjs.send('SERVICE_ID', 'TEMPLATE_ID', templateParams);
    console.log('Crisis alert sent via email');
    return true;
  } catch (error) {
    console.error('Failed to send alert:', error);
    return false;
  }
};
```

**Pros:**
- Completely FREE ✓
- No backend setup
- Easy to implement
- Works immediately

**Cons:**
- Not SMS (but email is fine)
- Limited to 200/month

---

## 📊 Comparison Table

| Option | Cost | Speed | Reliability | Setup | SMS or Email |
|--------|------|-------|-------------|-------|-------------|
| AWS SNS | 100 FREE/mo, then $0.0645 | Fast | Very High | 15 min | SMS |
| FCM | FREE ✓ | Instant | Very High | 10 min | In-app notification |
| WhatsApp | Free trial 1000, then $0.0035 | Fast | Very High | 20 min | WhatsApp |
| Email (Gmail) | FREE ✓ | Instant | High | 5 min | Email |
| Vonage | $2 trial, then $0.04-0.09 | Fast | Very High | 10 min | SMS |
| EmailJS | FREE ✓ (200/mo) | Instant | High | 2 min | Email |

---

## 🎯 RECOMMENDED APPROACH (Hybrid)

**Use MULTIPLE services for reliability:**

```typescript
export const sendCrisisAlert = async (user: any) => {
  const results = {
    sms: false,
    email: false,
    notification: false,
  };

  try {
    // 1. Try SMS via AWS SNS (100 free/month)
    if (user.phoneNumber) {
      results.sms = await sendCrisisSMS_AWS(user.phoneNumber, user.name);
    }

    // 2. Always send email (FREE)
    if (user.email) {
      results.email = await sendCrisisEmail(user.email, user.name);
    }

    // 3. Send FCM notification if app is installed (FREE)
    if (user.deviceToken) {
      results.notification = await sendCrisisNotification_FCM(user.deviceToken, user.name);
    }

    // 4. Log to database for follow-up
    await logCrisisAlert(user._id, results);

    return results;
  } catch (error) {
    console.error('Crisis alert failed:', error);
    return results;
  }
};
```

**Why this works:**
- SMS fails? Email will get through ✓
- No email? In-app notification fires ✓
- Multiple channels increase chance of contact ✓
- All FREE or nearly FREE ✓

---

## 🚀 Quick Implementation Guide

### Step 1: EMAIL (Fastest, FREE)
```env
# .env
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
EMERGENCY_EMAIL_TEMPLATE=crisis-alert
```

### Step 2: AWS SNS (100 SMS FREE)
```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY=your-access-key
AWS_SECRET_KEY=your-secret-key
```

### Step 3: FCM (In-app notification, FREE)
```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
```

---

## 🎓 Recommended Path for Your Project

1. **Start with EMAIL** (Easiest, FREE)
   - No credentials needed (already have Gmail SMTP)
   - Instant delivery
   - Very reliable

2. **Add AWS SNS** (SMS, 100 free/month)
   - For urgent SMS backup
   - Free first 100
   - Good fallback

3. **Add FCM** (In-app notification, FREE)
   - For users who have app installed
   - Completely FREE
   - Real-time alerts

**Result:** Multi-channel crisis alerts with ZERO cost (or minimal cost after trial)

---

## 💡 My Recommendation

**Don't use Twilio for crisis alerts!**

**Instead:**
1. Use **EMAIL** for primary alert (FREE) ✓
2. Add **AWS SNS** for SMS backup (100 FREE/month) ✓
3. Add **FCM** for in-app notification (FREE) ✓

This gives you:
- ✓ Email alert (instant)
- ✓ SMS alert (when available)
- ✓ In-app notification (when app is open)
- ✓ ZERO cost for emergency cases

Much better than relying on a single paid SMS service!
