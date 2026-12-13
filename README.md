# UniPath

**Your future university, discovered intelligently.**

UniPath is an AI-powered university discovery, scholarship matching, side-by-side comparison, and admission tracking web application built primarily for students in Pakistan, with an expandable structure for international universities.

Everything works locally on a Windows 11 laptop in **Offline Demo Mode** (persisting student profiles, saved items, checklists, and counselling threads in browser `localStorage`) without requiring Firebase, a paid subscription, or an external email server for demo exploration—while also supporting full **Backend Email OTP Verification** when SMTP or Resend credentials are configured in `.env`.

---

## Key Features Included

- **Strict Email Authentication & 6-Digit OTP Verification (`server/auth.ts`, `src/pages/AuthPage.tsx`)**:
  - Validates email syntax, rejects disposable/temporary email domains (60+ domains + subdomain checks), and verifies active DNS **MX records** before accepting registration.
  - Generates a cryptographically random 6-digit OTP (`10-minute` expiry), stores only salted HMAC-SHA256 OTP hashes and `scrypt` password hashes, enforces a **5-attempt** lockout, enforces a **60-second** Resend cooldown, and blocks unverified accounts from opening dashboards or saving preferences.
  - Dispatches real verification emails via **Nodemailer (SMTP)** or **Resend** (`RESEND_API_KEY`). Never fakes delivery when unconfigured; offers a separate **Offline Demo Mode** guest button for local testing.
- **2025–2026 Verified University Directory (`src/pages/ExplorerPage.tsx`, `src/data/universities.ts`)**: 35 institutions (29 Pakistani + 6 international) with verified 2025–2026 per-semester / per-credit-hour tuition, one-time admission fees, refundable security deposits, enrollment, student-faculty ratios, official portal links, and clickable Google Maps campus coordinates & **Directions** links.
- **Authentic Campus Photography (`src/components/SharedUI.tsx`)**: Uses verified Wikimedia Commons campus photographs with license attributions and descriptive `alt` text; renders a clean institutional monogram card whenever no verified campus photo exists or when offline (zero AI-generated or generic stock images).
- **7-Factor Smart University Fit Engine (`src/pages/FinderPage.tsx`, `src/utils/fitEngine.ts`)**: Evaluates student marks, aggregate percentage, target degree, preferred cities/countries, annual budget, and scholarship needs with customizable factor weights and transparent `Strong Matches`, `Possible Matches`, `Ambitious Options`, and `Currently Ineligible` tiers.
- **Scholarship Explorer (`src/pages/ScholarshipsPage.tsx`)**: 16 Pakistani and international scholarships across 9 categories with profile-match checks and coverage breakdowns.
- **University Comparison & Performance Intelligence (`ComparePage.tsx`, `PerformancePage.tsx`)**: Side-by-side comparisons (2–4 universities), cost/fit charts, enrollment & faculty capacity comparisons, and graduation/retention/employment records that strictly display **`"Not Disclosed"`** whenever official cohort metrics are not publicly disclosed.
- **UniPath AI Counsellor (`CounsellorPage.tsx`, `server.ts`)**: Grounded chat backed by `POST /api/counsellor` using `@google/genai`. When offline or when `GEMINI_API_KEY` is not set, it transparently falls back to direct database lookup links without fabricating AI replies.
- **Admission Tracker (`TrackerPage.tsx`)**: Application status stages, personal deadlines, editable document checklists, and notes.

---

## Requirements for Windows 11

Before running UniPath on a Windows 11 laptop, install:

1. **Node.js (LTS recommended: v20.x or v22.x / v24.x)**
   - Download from [https://nodejs.org](https://nodejs.org) (choose the **LTS** Windows Installer `.msi`).
   - During installation, keep **"Add to PATH"** checked.
2. **Visual Studio Code (VS Code)**
   - Download from [https://code.visualstudio.com](https://code.visualstudio.com).
   - Recommended VS Code extensions for hackathon editing: *ESLint*, *Tailwind CSS IntelliSense*, and *TypeScript* (built into VS Code).

> **Offline / USB Drive Tip:** Before copying the project onto a USB flash drive, you can skip or delete the `node_modules/` and `dist/` folders so copying takes seconds instead of several minutes. Once you copy the project folder onto your Windows 11 laptop (e.g., `C:\Projects\UniPath`), run `npm install` once while online, or keep a pre-installed `node_modules/` copy if your hackathon venue has no internet at all.

---

## Step-by-Step Setup on Windows 11 (VS Code + Terminal)

### 1. Open the Project in VS Code

1. Copy the **UniPath** folder from your USB drive onto your laptop (for example, `Desktop\UniPath` or `C:\Projects\UniPath`).
2. Open **VS Code**.
3. Click **File -> Open Folder...** and select the `UniPath` folder.
4. Open the integrated terminal in VS Code by pressing **`Ctrl + ~`** (or clicking **Terminal -> New Terminal** in the top menu).

### 2. Check Node.js and npm

In the VS Code terminal (PowerShell or Command Prompt), verify Node.js is installed:

```powershell
node -v
npm -v
```

### 3. Install Dependencies

Install all frontend and backend dependencies declared in `package.json`:

```powershell
npm install
```

### 4. Configure Environment Variables

Create a local `.env` file from `.env.example`:

- **PowerShell:**
  ```powershell
  Copy-Item .env.example .env
  ```
- **Command Prompt (CMD):**
  ```cmd
  copy .env.example .env
  ```

Open `.env` to configure optional AI and Email OTP credentials:

```env
PORT=3000
APP_URL="http://localhost:3000"
GEMINI_API_KEY="MY_GEMINI_API_KEY"
SESSION_SECRET="replace-with-a-long-random-secret"

# Option A: Resend API (https://resend.com)
RESEND_API_KEY=""
EMAIL_FROM="UniPath Verification <onboarding@resend.dev>"

# Option B: Nodemailer SMTP (Gmail App Password, Mailtrap, Outlook, etc.)
SMTP_HOST=""
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=""
SMTP_PASS=""
SMTP_FROM="UniPath Verification <no-reply@unipath.edu.pk>"
```

- **Running completely offline or without credentials:** Leave `GEMINI_API_KEY` and email variables blank. Use **Continue with Offline Demo Mode** on the sign-in screen to test every UniPath feature locally without email verification.
- **Enabling real Email OTP Verification:** Configure either **Resend** (`RESEND_API_KEY` + `EMAIL_FROM`) or **SMTP** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) and restart the server.
- **Enabling live Gemini AI Counsellor (Free Tier):** Obtain an API key from Google AI Studio, paste it into `.env` as `GEMINI_API_KEY="your-key-here"`, and restart the server. **Never** place secrets inside `src/` frontend files or commit `.env` to Git.

### 5. Start the Application Locally

Run the full-stack development server (Express API + Vite React frontend on port `3000`):

```powershell
npm run dev
```

Hold **`Ctrl`** and click `http://localhost:3000` in the VS Code terminal (or open it in Chrome/Edge).

---

## Available npm Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Starts the Express backend + Vite dev server on `http://localhost:3000`. |
| `npm test` | Runs unit tests for the Fit Engine, scholarship matcher, filters, and email OTP auth service (`node:test`). |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) with zero output if clean. |
| `npm run build` | Builds the production React bundle into `dist/`. |
| `npm run start:prod` | Serves the built `dist/` app + `/api/*` backend locally in production mode (Windows-compatible). |
| `npm start` | Production entrypoint (`node server.ts`, requires Node.js 22.18+ with native TS execution). |
| `npm run clean` | Cross-platform cleanup of `dist/` and temporary build files. |

---

## Project Structure & Hackathon Editing Guide

```text
UniPath/
├── server.ts                    # Express server (port 3000), /api/health, /api/auth/*, /api/counsellor
├── server/
│   ├── auth.ts                  # MX validation, disposable domain filter, hashed 6-digit OTP & sessions
│   └── auth.test.ts             # Unit tests for email auth, OTP expiry, 5-attempt lockout & cooldown
├── index.html                   # App title, meta tags, Google Fonts
├── package.json                 # Dependencies and Windows-compatible scripts
├── .env.example                 # Environment variable template (safe to share)
├── .gitignore                   # Excludes node_modules, dist, .env, and .unipath-auth.json
└── src/
    ├── types/unipath.ts         # Shared TypeScript interfaces for universities, programs, scholarships, profile
    ├── data/
    │   ├── universities.ts      # 35 universities with 2025–2026 fee schedules, Maps links & Wikimedia photos
    │   ├── programs.ts          # Degree programs aligned to university tuition records
    │   ├── scholarships.ts      # 16 Pakistani & international scholarship records
    │   └── statistics.ts        # Verified faculty counts & disclosed outcomes (null => "Not Disclosed")
    ├── utils/
    │   ├── fitEngine.ts         # 7-factor Fit Score formula, eligibility checks, tier classification
    │   ├── fitEngine.test.ts    # Unit tests verifying scoring, missing-criteria safety, and sponsored neutrality
    │   ├── scholarshipMatcher.ts# Scholarship eligibility indicator helper
    │   ├── filters.ts           # Multi-criteria directory filtering and sorting
    │   └── formatters.ts        # PKR/currency formatting, deadlines, and "Not Disclosed" formatters
    ├── context/
    │   └── UniPathContext.tsx   # Global React state, memory-only Bearer tokens & Offline Demo persistence
    ├── components/
    │   ├── AppShell.tsx         # Desktop sidebar, mobile drawer, top navigation bar
    │   └── SharedUI.tsx         # Logo, monograms, campus photo + fallback card, status indicators
    └── pages/
        ├── LandingPage.tsx      # Public landing page, quick search, NUST & LUMS Wikimedia photography
        ├── AuthPage.tsx         # Strict email OTP verification + Offline Demo Mode sign-in
        ├── DashboardPage.tsx    # Personalized student dashboard
        ├── ExplorerPage.tsx     # Searchable & filterable university directory with Maps & portal links
        ├── UniversityDetailsPage.tsx # Full 2025–2026 fee breakdown, campus Maps directions & official portal
        ├── FinderPage.tsx       # Interactive AI University Fit Engine
        ├── ScholarshipsPage.tsx
        ├── ScholarshipDetailsPage.tsx
        ├── ComparePage.tsx      # Side-by-side 2–4 university comparison + charts
        ├── PerformancePage.tsx  # Disclosed outcomes & verified institutional enrollment/faculty capacity
        ├── CounsellorPage.tsx   # AI Counsellor chat UI calling /api/counsellor
        ├── TrackerPage.tsx      # Application stage & document checklist tracker
        ├── SavedPage.tsx        # Bookmarked universities & scholarships
        ├── ProfilePage.tsx      # Student academic marks, budget, and privacy preferences
        └── SettingsPage.tsx     # JSON export, workspace reset, and verification/persistence architecture
```
