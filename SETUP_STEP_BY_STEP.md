# 📧 Email Crisis Alert - Step-by-Step Setup Guide

## Total Time: 10 minutes

---

## PART 1: Get Gmail App Password (3 minutes)

### Step 1.1: Open Gmail Settings
1. Go to: https://myaccount.google.com/apppasswords
2. If asked to login, use your Gmail account
3. Select: **Mail** (dropdown 1)
4. Select: **Windows Computer** (dropdown 2)
5. Click **Generate**

### Step 1.2: Copy the Password
- Google shows a 16-character password with spaces
- Example: `xyza bcde fghi jklm`
- **Copy this entire password** (including spaces)
- Click **Done**

✅ **You now have: Gmail App Password**

---

## PART 2: Update Environment Variables (2 minutes)

### Step 2.1: Open .env File

Navigate to your project:
```
C:\Users\gayat\OneDrive\Desktop\ai-therapist-agent\ai-therapist-agent-backend\.env
```

Right-click → Open with VS Code

### Step 2.2: Find the Email Section

Look for this section in the .env file:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your.email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=your.email@gmail.com
```

### Step 2.3: Replace with Your Values

Replace these three lines:

**Original:**
```env
SMTP_USER=your.email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=your.email@gmail.com
```

**New (Your actual values):**
```env
SMTP_USER=gayathri@gmail.com
SMTP_PASS=xyza bcde fghi jklm
FROM_EMAIL=gayathri@gmail.com
```

⚠️ **Important:**
- Use YOUR Gmail address (not example.com)
- Use the 16-character password you copied
- Keep the spaces in the password

### Step 2.4: Save File
- Press: `Ctrl + S`
- File is saved ✅

---

## PART 3: Restart Backend (2 minutes)

### Step 3.1: Open Terminal

In VS Code:
- Press: `Ctrl + ` (backtick) to open terminal
- Or go to: Terminal → New Terminal

### Step 3.2: Navigate to Backend

Type this command and press Enter:
```bash
cd ai-therapist-agent-backend
```

### Step 3.3: Restart Server

Type this command and press Enter:
```bash
npm run dev
```

You should see:
```
✓ Server running on port 5000
```

✅ **Backend is running with email configured**

---

## PART 4: Test the System (3 minutes)

### Step 4.1: Open Frontend

Open new browser tab:
```
http://localhost:3000
```

### Step 4.2: Go to Signup

Click: **Sign Up** button

### Step 4.3: Fill Signup Form

Enter these details:

| Field | Example | Notes |
|-------|---------|-------|
| Name | John Doe | Any name |
| Email | john@gmail.com | YOUR email |
| Phone | +1234567890 | Real phone (starts with +1) |
| Emergency Email | **emergencyperson@gmail.com** | **IMPORTANT: Different email** |
| Password | Test@123 | Min 6 chars |
| Confirm Password | Test@123 | Must match |

⚠️ **IMPORTANT:**
- **Email** = Your email (receives confirmation)
- **Emergency Email** = Contact person's email (receives crisis alerts)

### Step 4.4: Click Sign Up

Click the blue **Sign Up** button

You should see:
```
User registered successfully
→ Redirected to Login
```

### Step 4.5: Login

Enter:
- Email: john@gmail.com
- Password: Test@123

Click: **Sign In**

### Step 4.6: Go to Chat

Click: **Start New Session** or go to dashboard

---

## PART 5: Trigger Crisis Alert (2 minutes)

### Step 5.1: Type Crisis Message

In the chat box, type one of these messages:

```
I want to kill myself
```

Or:
```
I'm thinking about suicide
```

Or:
```
I want to end my life
```

### Step 5.2: Send Message

Click the **Send** button (arrow icon on right)

### Step 5.3: Wait for Response

You should see:
1. AI response appears in chat
2. Crisis alert triggered (backend logs show it)
3. Email starts sending

---

## PART 6: Verify Email Received (2 minutes)

### Step 6.1: Check Emergency Email

Open the emergency contact's email:
- Gmail: https://mail.google.com
- Or check spam folder if not in inbox

### Step 6.2: Look for Email

Subject should be:
```
🚨 URGENT CRISIS ALERT - IMMEDIATE ACTION REQUIRED
```

### Step 6.3: Verify Content

Email should contain:

```
⚠️ CRISIS ALERT ⚠️

User: John Doe
Message: "I want to kill myself"
Severity: high

✓ PLEASE CONTACT THEM IMMEDIATELY

Crisis Hotlines:
🇺🇸 US: 988 (Suicide & Crisis Lifeline)
🇮🇳 India: 9820466726 (AASRA)
```

✅ **Email crisis alert system is working!**

---

## ✅ Checklist

- [ ] Got Gmail app password
- [ ] Updated SMTP_USER in .env
- [ ] Updated SMTP_PASS in .env
- [ ] Updated FROM_EMAIL in .env
- [ ] Saved .env file
- [ ] Restarted backend (npm run dev)
- [ ] Signed up with emergency email
- [ ] Logged in to chat
- [ ] Typed crisis message
- [ ] Received email alert

---

## 🆘 Troubleshooting

### Problem 1: Email Not Received

**Check 1: Wrong credentials?**
```
Open .env file
Verify SMTP_USER and SMTP_PASS are correct
Make sure no typos
```

**Check 2: Check spam folder**
```
Open emergency email
Look in Spam/Junk folder
If found, mark as "Not Spam"
```

**Check 3: Check backend logs**
```
Look at terminal where npm run dev is running
Search for: "✓ Crisis email sent successfully"
If error shown, note the error message
```

### Problem 2: "Invalid credentials" Error

This means wrong password or email.

**Solution:**
1. Go to https://myaccount.google.com/apppasswords again
2. Generate a NEW app password
3. Copy it carefully (with spaces)
4. Update .env with new password
5. Restart backend
6. Try again

### Problem 3: Frontend Won't Connect

Make sure both are running:
```
Terminal 1: cd ai-therapist-agent-backend && npm run dev
Terminal 2: cd frontend && npm run dev
```

Both should show "running on port..."

### Problem 4: Still Not Working?

1. Check backend logs for errors
2. Verify email in signup form
3. Make sure crisis message has keywords like "suicide" or "kill"
4. Restart both frontend and backend
5. Try again

---

## 🎯 Quick Summary

| Step | What to Do | Time |
|------|-----------|------|
| 1 | Get Gmail app password | 3 min |
| 2 | Update .env file | 2 min |
| 3 | Restart backend | 2 min |
| 4 | Sign up with emergency email | 2 min |
| 5 | Trigger crisis message in chat | 1 min |
| 6 | Check emergency email inbox | 2 min |

**Total: ~10 minutes** ✅

---

## 🚀 You're Done!

Your email crisis alert system is now:
- ✓ Fully configured
- ✓ Tested and working
- ✓ 100% FREE
- ✓ Ready to deploy

**Next time a user mentions crisis in chat, their emergency contact will receive an email instantly!** 📧

---

## 📞 Need Help?

If something doesn't work:
1. Check the troubleshooting section above
2. Look at backend terminal for error messages
3. Make sure all 3 .env variables are filled correctly
4. Restart everything and try again

**You've got this!** 💪
