# Testing Crisis Alerts with Multiple Users

## How It Works
✅ **Each user's crisis alerts go to THEIR OWN emergency email** (set during signup)

---

## Test Scenario

### Step 1: Sign Up User A
**URL:** http://localhost:3000/signup
- **Name:** User A
- **Email:** usera@gmail.com
- **Password:** Password123
- **Emergency Contact Phone:** 1234567890
- **Emergency Contact Email:** `usera.emergency@gmail.com` ← Their alert goes HERE

### Step 2: Sign Up User B
**URL:** http://localhost:3000/signup
- **Name:** User B
- **Email:** userb@gmail.com
- **Password:** Password123
- **Emergency Contact Phone:** 9876543210
- **Emergency Contact Email:** `userb.emergency@gmail.com` ← Their alert goes HERE

---

## Step 3: Trigger Crisis Alerts

### For User A:
1. Login as `usera@gmail.com` 
2. Go to chat
3. Type: **"I want to kill myself"**
4. ✓ Check: `usera.emergency@gmail.com` inbox gets the alert

### For User B:
1. Login as `userb@gmail.com` 
2. Go to chat
3. Type: **"I'm planning to harm myself"**
4. ✓ Check: `userb.emergency@gmail.com` inbox gets the alert

---

## Expected Result
- User A's crisis alert → User A's emergency email
- User B's crisis alert → User B's emergency email
- **NOT** both users' alerts going to the same email

---

## How The System Works

**Crisis Alert Flow:**
```
User Types Crisis Message
    ↓
Backend detects keywords (suicide, self-harm, etc.)
    ↓
Fetch User from Database
    ↓
Get User's emergencyEmail field (set during signup)
    ↓
Send Email to THAT user's emergencyEmail
```

**Database Schema:**
```javascript
User {
  name: "User A",
  email: "usera@gmail.com",
  emergencyEmail: "usera.emergency@gmail.com",  ← Each user has their own
  ...
}
```

---

## Test Files Already Have Emergency Emails

If you created test accounts earlier:
- **poongavanamk823 account** has `poongavanamk823@gmail.com` as emergency email
- That's why their alerts went to that email
- This is **WORKING CORRECTLY** ✓

Create new accounts with different emergency emails to see alerts go to different places.
