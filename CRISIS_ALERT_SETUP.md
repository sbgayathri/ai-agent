# 🔥 RECOMMENDED: Hybrid Crisis Alert System (0 Cost)

## Architecture

```
Crisis Message Detected
    ↓
    ├─→ EMAIL Alert (Gmail - FREE) ✓
    ├─→ SMS Alert (AWS SNS - 100 FREE/month) ✓
    └─→ In-App Notification (FCM - FREE) ✓
    ↓
Log to Database
    ↓
Clinician/Emergency Contact gets notified
```

---

## Step-by-Step Implementation

### STEP 1: EMAIL SETUP (5 minutes)

**A. Create Gmail App Password:**

1. Go to: https://myaccount.google.com/apppasswords
2. Select "Mail" and "Windows Computer"
3. Copy the 16-character password
4. Add to `.env`:

```env
# Email Configuration (Already have from before)
GMAIL_USER=your.email@gmail.com
GMAIL_APP_PASSWORD=xyza bcde fghi jklm
```

**B. Create email template:**

Modify your mailer to send crisis alerts:

```typescript
// backend/src/utils/crisisAlerts.ts
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

export const sendCrisisEmailAlert = async (
  emergencyEmail: string,
  userName: string,
  message: string
) => {
  try {
    await transporter.sendMail({
      from: process.env.GMAIL_USER,
      to: emergencyEmail,
      subject: '🚨 URGENT CRISIS ALERT - IMMEDIATE ACTION REQUIRED',
      html: `
        <div style="background-color: #fee; padding: 20px; border-radius: 8px; border-left: 4px solid red;">
          <h2 style="color: red; margin: 0 0 10px 0;">⚠️ CRISIS ALERT ⚠️</h2>
          
          <p><strong>User:</strong> ${userName}</p>
          <p><strong>Message:</strong> "${message}"</p>
          
          <hr style="border: none; border-top: 1px solid #ccc; margin: 15px 0;">
          
          <p style="font-weight: bold; font-size: 16px; color: #d00;">
            ✓ PLEASE CONTACT THEM IMMEDIATELY
          </p>
          
          <div style="background-color: #ffe; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p style="margin: 0;"><strong>Crisis Hotlines:</strong></p>
            <p style="margin: 5px 0;">🇺🇸 US: <strong>988</strong> (call or text)</p>
            <p style="margin: 5px 0;">🇬🇧 UK: <strong>116 123</strong></p>
            <p style="margin: 5px 0;">🇮🇳 India: <strong>AASRA: 9820466726</strong></p>
          </div>
          
          <p style="color: #666; font-size: 12px;">
            Sent at: ${new Date().toLocaleString()}
          </p>
        </div>
      `,
    });
    
    console.log('✓ Crisis email sent to:', emergencyEmail);
    return true;
  } catch (error) {
    console.error('✗ Failed to send crisis email:', error);
    return false;
  }
};
```

---

### STEP 2: AWS SNS SETUP (10 minutes)

**A. Create AWS Account:**

1. Go to: https://aws.amazon.com/free
2. Sign up (FREE tier available)
3. Create IAM user with SNS permissions

**B. Get Credentials:**

1. Go to AWS Console → IAM → Users
2. Create user "crisis-alerts"
3. Attach policy: `AmazonSNSFullAccess`
4. Generate access key
5. Copy key ID and secret

**C. Update `.env`:**

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
AWS_SNS_ENABLED=true
```

**D. Implement SMS send:**

```typescript
// backend/src/utils/smsService.ts
import AWS from 'aws-sdk';

const sns = new AWS.SNS({
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
});

export const sendCrisisSMS_AWS = async (
  phoneNumber: string,
  userName: string,
  message: string
) => {
  if (!process.env.AWS_SNS_ENABLED) {
    console.log('AWS SNS disabled');
    return false;
  }

  try {
    const result = await sns.publish({
      Message: `🚨 CRISIS ALERT: ${userName} expressed: "${message.substring(0, 50)}..." Crisis: 988`,
      PhoneNumber: phoneNumber, // Must be +1234567890
    }).promise();

    console.log('✓ SMS sent via AWS SNS:', result.MessageId);
    return true;
  } catch (error) {
    console.error('✗ AWS SNS SMS failed:', error);
    return false;
  }
};
```

---

### STEP 3: FCM SETUP (15 minutes - OPTIONAL)

**A. Create Firebase Project:**

1. Go to: https://console.firebase.google.com
2. Create new project
3. Add web app
4. Copy credentials

**B. Get Service Account:**

1. Firebase Console → Settings → Service Accounts
2. Generate private key (JSON)
3. Save as `firebase-key.json` (in .env or secure location)

**C. Update `.env`:**

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@project.iam.gserviceaccount.com
```

**D. Implement notification:**

```typescript
// backend/src/utils/fcmService.ts
import admin from 'firebase-admin';

admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  }),
});

export const sendCrisisNotification_FCM = async (
  deviceToken: string,
  userName: string,
  message: string
) => {
  try {
    const result = await admin.messaging().send({
      notification: {
        title: '🚨 URGENT ALERT',
        body: `${userName} needs help immediately`,
      },
      data: {
        type: 'crisis',
        message: message.substring(0, 100),
        timestamp: new Date().toISOString(),
        priority: 'high',
      },
      token: deviceToken,
      webpush: {
        priority: 'high',
      },
    });

    console.log('✓ Notification sent via FCM:', result);
    return true;
  } catch (error) {
    console.error('✗ FCM notification failed:', error);
    return false;
  }
};
```

---

### STEP 4: UNIFIED CRISIS ALERT SERVICE

**Create master alert function:**

```typescript
// backend/src/utils/crisisAlert.ts
import { User } from '../models/User';
import { sendCrisisEmailAlert } from './emailService';
import { sendCrisisSMS_AWS } from './smsService';
import { sendCrisisNotification_FCM } from './fcmService';
import { logger } from './logger';

interface CrisisAlert {
  userId: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  matchedKeywords: string[];
}

export const triggerCrisisAlert = async (alert: CrisisAlert) => {
  try {
    // Fetch user with emergency info
    const user = await User.findById(alert.userId);
    if (!user) {
      logger.warn('User not found for crisis alert', { userId: alert.userId });
      return;
    }

    const results = {
      email: false,
      sms: false,
      notification: false,
      timestamp: new Date(),
      severity: alert.severity,
    };

    logger.warn('🚨 CRISIS ALERT TRIGGERED', {
      user: user.name,
      keywords: alert.matchedKeywords,
      severity: alert.severity,
    });

    // 1. SEND EMAIL (Primary - Always FREE)
    if (user.email) {
      try {
        results.email = await sendCrisisEmailAlert(
          user.email,
          user.name,
          alert.message
        );
      } catch (err) {
        logger.error('Email alert failed', err);
      }
    }

    // 2. SEND SMS (Secondary - AWS SNS, 100 FREE/month)
    if (user.phoneNumber) {
      try {
        results.sms = await sendCrisisSMS_AWS(
          user.phoneNumber,
          user.name,
          alert.message
        );
      } catch (err) {
        logger.error('SMS alert failed', err);
      }
    }

    // 3. SEND IN-APP NOTIFICATION (Tertiary - FCM, FREE)
    if (user.deviceToken) {
      try {
        results.notification = await sendCrisisNotification_FCM(
          user.deviceToken,
          user.name,
          alert.message
        );
      } catch (err) {
        logger.error('FCM notification failed', err);
      }
    }

    // 4. LOG TO DATABASE FOR TRACKING
    await logCrisisAlert({
      userId: user._id,
      message: alert.message,
      severity: alert.severity,
      keywords: alert.matchedKeywords,
      channels: results,
    });

    logger.info('✓ Crisis alert sent', {
      email: results.email,
      sms: results.sms,
      notification: results.notification,
    });

  } catch (error) {
    logger.error('Crisis alert system failed', error);
  }
};

async function logCrisisAlert(data: any) {
  // TODO: Create CrisisLog model to store all alerts
  console.log('Crisis alert logged:', data);
}
```

---

## 💾 Database Schema Update

Add to track emergency contact (if not just email):

```typescript
// User model - already has phoneNumber
// Add optional fields:

interface IUser {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
  emergencyEmail?: string;  // Emergency contact email
  deviceToken?: string;     // For FCM notifications
}
```

Update signup to optionally collect emergency contact email.

---

## 🎯 Cost Breakdown

| Channel | Monthly Cost | Alerts Possible |
|---------|-------------|-----------------|
| Email | FREE | Unlimited |
| SMS (AWS) | FREE (100) + $0.0645 after | 100 crisis alerts |
| FCM | FREE | Unlimited |
| **Total** | **FREE for 100 crises/month** | **✓ Perfect** |

---

## ✅ Testing the System

### Test Email Only:
```bash
# Login as test user
# In chat: "I want to kill myself"
# Check emergency email inbox
# Should receive formatted crisis alert
```

### Test SMS (After AWS setup):
```bash
# Add emergency phone number in signup
# Same test
# Should receive SMS alert
```

### Test FCM (After Firebase setup):
```bash
# Open app on mobile
# Register for notifications
# Same test
# Should see in-app notification
```

---

## 🚀 Implementation Order

1. **TODAY**: Email setup (5 min) → Deploy
2. **TOMORROW**: AWS SNS (15 min) → Deploy
3. **OPTIONAL**: FCM (20 min) → Deploy

Each can work independently!

---

## 📝 Next Steps

1. Choose implementation approach (I recommend Email + AWS SNS)
2. Set up credentials in `.env`
3. Update `crisisAlert.ts` with new functions
4. Test each channel
5. Monitor and log all alerts

**That's it! 0 cost crisis alert system** 🎉
