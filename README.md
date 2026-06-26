# 🐷 PiggyBank — Personal Savings Tracker

A playful, colorful savings tracker built with React + Firebase. Track multiple savings goals, plan monthly contributions, log transactions, and stay motivated with charts and progress bars.

---

## ✨ Features

- 🔐 **Auth** — Email/password login & signup
- 🎯 **Goals** — Create, edit, delete savings goals with emoji icons
- 📊 **Dashboard** — Total savings, active goals, charts, monthly overview
- 📅 **Monthly Planner** — Plan vs actual tracking per goal per month
- 💸 **Transactions** — Log, edit, delete savings entries
- 📈 **Charts** — Bar, line, and donut charts via Recharts
- 🔔 **Notifications** — Monthly reminders + goal near-completion alerts (FCM)
- 💱 **Multi-currency** — Choose your currency in settings
- 📱 **Responsive** — Works on mobile, tablet, and desktop

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Routing | React Router v6 |
| Auth | Firebase Authentication |
| Database | Firebase Firestore |
| Notifications | Firebase Cloud Messaging |
| Deployment | Vercel |

---

## 🚀 Setup Guide

### Step 1: Clone and install

```bash
git clone <your-repo-url>
cd savings-tracker
npm install
```

### Step 2: Create a Firebase project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **"Add project"** → give it a name (e.g. `piggybank`) → Continue
3. Disable Google Analytics if you don't need it → Create project

### Step 3: Enable Firebase Authentication

1. In Firebase Console → **Build → Authentication**
2. Click **"Get started"**
3. Under **Sign-in method**, enable **Email/Password**
4. Save

### Step 4: Create Firestore Database

1. In Firebase Console → **Build → Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in test mode"** (we'll add rules in Step 8)
4. Select a region → Enable

### Step 5: Get your Firebase config

1. In Firebase Console → **Project Settings** (gear icon)
2. Scroll to **"Your apps"** → Click **"</> Web"**
3. Register the app (e.g. `piggybank-web`)
4. Copy the `firebaseConfig` object values

### Step 6: Create your `.env` file

```bash
cp .env.example .env
```

Fill in your values:

```env
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
VITE_FIREBASE_VAPID_KEY=your-vapid-key
```

### Step 7: Get your VAPID key (for push notifications)

1. Firebase Console → **Project Settings → Cloud Messaging**
2. Scroll to **"Web configuration"**
3. Click **"Generate key pair"** under Web Push certificates
4. Copy the key → paste it as `VITE_FIREBASE_VAPID_KEY`

### Step 8: Update the service worker with your Firebase config

Open `public/firebase-messaging-sw.js` and replace the placeholder values with your actual Firebase config. This file cannot use `.env` variables since it runs outside Vite's build context.

```js
firebase.initializeApp({
  apiKey: 'YOUR_ACTUAL_API_KEY',
  authDomain: 'YOUR_PROJECT.firebaseapp.com',
  // ... etc
});
```

### Step 9: Apply Firestore Security Rules

1. Firebase Console → **Firestore → Rules**
2. Replace the content with the rules from `firestore.rules`
3. Click **Publish**

### Step 10: Run locally

```bash
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173)

---

## 🌐 Deploy to Vercel

### Option A: GitHub (recommended)

1. Push your project to GitHub (don't commit `.env`!)
2. Go to [https://vercel.com](https://vercel.com) → Import project
3. Connect your GitHub repo
4. Under **Environment Variables**, add all your `VITE_FIREBASE_*` keys
5. Click **Deploy**

### Option B: Vercel CLI

```bash
npm install -g vercel
vercel
# Follow prompts, then add env vars in Vercel dashboard
```

---

## 📬 Email Notifications (Advanced Setup)

For email notifications (monthly reminders & goal alerts), you need **Firebase Cloud Functions** + **SendGrid**:

1. Install Firebase CLI: `npm install -g firebase-tools`
2. `firebase login && firebase init functions`
3. In `functions/index.js`, write scheduled Cloud Functions that:
   - Run on the 1st of each month to email users a reminder
   - Trigger when a goal document's `savedAmount / targetAmount >= 0.9`
4. Use [SendGrid](https://sendgrid.com) free tier (100 emails/day) for email delivery
5. Deploy: `firebase deploy --only functions`

> 💡 This is optional for the initial launch. Push notifications via FCM work without extra setup.

---

## 📁 Project Structure

```
savings-tracker/
├── public/
│   ├── piggy.svg                    # Favicon
│   └── firebase-messaging-sw.js    # FCM service worker
├── src/
│   ├── components/
│   │   ├── charts/
│   │   │   └── Charts.jsx          # Recharts components
│   │   ├── layout/
│   │   │   └── Layout.jsx          # Sidebar + navigation
│   │   └── ui/
│   │       ├── GoalCard.jsx        # Individual goal card
│   │       ├── GoalForm.jsx        # Create/edit goal form
│   │       ├── Modal.jsx           # Reusable modal
│   │       ├── ProgressBar.jsx     # Animated progress bar
│   │       └── TransactionForm.jsx # Log savings form
│   ├── context/
│   │   ├── AuthContext.jsx         # Firebase auth state
│   │   └── DataContext.jsx         # Goals/transactions/plans state
│   ├── firebase/
│   │   ├── config.js               # Firebase initialization
│   │   └── firestore.js            # All Firestore CRUD operations
│   ├── pages/
│   │   ├── AuthPage.jsx            # Login/signup
│   │   ├── Dashboard.jsx           # Main overview
│   │   ├── Goals.jsx               # Goals management
│   │   ├── MonthlyPlanner.jsx      # Monthly planning
│   │   ├── Transactions.jsx        # Transaction history
│   │   └── Settings.jsx            # User preferences
│   ├── utils/
│   │   └── helpers.js              # Currency, dates, colors
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── firestore.rules
├── index.html
├── package.json
├── tailwind.config.js
└── vercel.json
```

---

## 🔒 Security Notes

- Never commit `.env` to Git
- Firestore rules restrict each user to their own data only
- Firebase API keys are safe to expose client-side (they identify the project, not grant admin access)
- The real security comes from Firestore rules + Firebase Auth

---

## 📄 License

MIT
