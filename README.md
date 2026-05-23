# 💳 LoanPro AI: Enterprise Fintech SaaS Loan Onboarding Platform

LoanPro AI is a production-grade, highly secure React, TypeScript, and Firebase multi-step loan application and underwriting management platform. Architected to mirror digital workflows in top-tier private banks (HDFC, ICICI, SBI), it supports strict state persistence, regulatory validation, secure file cabinets, and a fully featured administrative analytics console.

---

## 🌟 Key Features

### 🔐 1. Multi-Role Identity & Session Management
- **Firebase Auth Security**: Multi-session onboarding flows backed by email/password registration.
- **Role Isolation**: Strictly isolated views. Standard users land on the Applicant Dashboard; accounts flagged as `admin` route to the Underwriter Operations desk.
- **Route Guards**:
  - `ProtectedRoute`: Block unauthorized entry to applicant spaces.
  - `AdminRoute`: Protect critical operational metrics.
  - `FormStepGuard`: Stop user bypass of step validation (e.g. going to E-Signature without KYC verification).

### 📝 2. Scalable State Management & Persistent Drafts
- **Zustand Persistence**: Session-backed memory. Local drafts survive reloads, browser crashes, or dropouts.
- **Firestore Real-time Sync**: On completing any step, the active state automatically syncs to a document draft in the cloud, allowing applicants to resume sessions from any machine.

### 🛡️ 3. Zod-Validated Multi-Step Form System
- Complete type safety mapping standard schemas.
- **Cross-Field Refinement**: Dynamic validation logic checking conditions in real-time.
  - *Salaried*: Demands Employer name, net pay details, and corporate email.
  - *Business*: Demands Business name, Gross Turnover, and strict alphanumeric GSTIN checks.
  - *Self-Employed*: Demands specific profession descriptions.
- **Interactive Stepper Roadmap**: Custom progress milestones tracking onboarding health.

### 📡 4. Federal API Lookups & Simulated Handshakes
- **Indian Postal Pincode API**: Auto-queries government directories on 6-digit PIN inputs to resolve City and State, eliminating human typing error.
- **Simulated Verification Gateways**: High-fidelity async consoles that simulate UIDAI (Aadhaar) and NSDL (PAN) security handshakes with step-by-step audit logs.

### 📂 5. Client Image Compressors & Secure Storage
- **Canvas Image Rescaling**: Client-side canvas logic compresses and optimizes large image files down to 70% quality, reducing data footprints.
- **Secure File Upload Cabinets**: Multi-file dropzones for Aadhaar, PAN, and Income proof uploading to Firebase Storage with a **live progress indicator** (0-100%).
- **Local Sandbox Fallback**: Fallback system to safely buffer uploads if Firebase Storage encounters permission restrictions.

### ✍️ 6. Digital E-Signatures
- Canvas stroke tracker. Stores trimmed digital signatures as high-resolution PNG base64 strings directly in applicant files.

### 📊 7. Admin Underwriting & Analytics Suite
- **Analytics KPIs**: Aggregates sanctioned amount volume, audit workloads, approval ratios, and draft registers.
- **Dynamic Vector Charts**: High-performance SVG bar charts and pie charts mapping status distributions and product popularities.
- **Worksheet Drawer**: Open applicant files, review PDFs, inspect signatures, and make instant credit decisions.
- **Credit Sanction Configurator**: Custom approved limits, interest rates, and month tenures. Approvals trigger a cascade of celebration confetti.

---

## 📁 Project Directory Structure

```
src/
├── assets/             # Vector icons, branding assets
├── components/         # Reusable global UI atoms (ThemeToggle, ProgressBar, RouteGuards)
├── contexts/           # Unified React Context structures
├── hooks/              # Custom hook abstractions (pincodes, clipboard)
├── layouts/            # Page templates (AuthLayout, FormLayout, DashboardLayout)
├── pages/              # Onboarding Steps & Dashboards
│   ├── admin/          # Admin Dashboard & Audit detail worksheet
│   ├── auth/           # Login & Register views
│   ├── user/           # User status timeline tracker
│   └── apply/          # LoanType, PersonalInfo, KYC, Address, Employment, Documents, Signature, Review
├── schemas/            # Zod validation schemas for forms
├── store/              # Zustand global state (loanStore, useAuthStore)
├── types/              # Unified TypeScript definitions (LoanApplication, UserProfile)
├── utils/              # Help abstractions (compressors, pincodes, simulators)
├── firebase.ts         # Firebase Auth, Storage, and Firestore exports
├── App.tsx             # Application router
└── main.tsx            # DOM mounting
```

---

## 🚀 Setup & Execution

### 1. Install Dependencies
Verify you have [Node.js](https://nodejs.org) installed. Clone the repository and execute:
```bash
npm install
```

### 2. Configure Environment variables
Create a `.env` file in the root directory and copy the variables from `.env.example`:
```bash
cp .env.example .env
```

### 3. Launch Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Quick Test Credentials

For quick evaluation, use the credentials injector buttons on the Login page, or enter:

| Role | Email Credentials | Password |
| :--- | :--- | :--- |
| **Standard Applicant** | `applicant@loanpro.com` | `user123` |
| **Administrator** | `admin@loanpro.com` | `admin123` |

---

## 🔒 Security Configuration

### Firestore Rules (`firestore.rules`)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() { return request.auth != null; }
    function isAdmin() { return isAuthenticated() && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'; }
    match /users/{userId} { allow read, write: if isAuthenticated() && (request.auth.uid == userId || isAdmin()); }
    match /loanApplications/{applicationId} {
      allow create: if isAuthenticated() && (request.resource.data.userId == request.auth.uid || isAdmin());
      allow read, update, delete: if isAuthenticated() && (resource.data.userId == request.auth.uid || isAdmin());
    }
  }
}
```

### Storage Rules (`storage.rules`)
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /applications/{appId}/{allPaths=**} {
      allow read, write: if request.auth != null
        && request.resource == null
        || (
          request.resource.size < 5 * 1024 * 1024 &&
          request.resource.contentType.matches('image/png|image/jpeg|application/pdf')
        );
    }
  }
}
```

---

## 🌐 Production Deployment (Vercel)

1. Make sure all changes are committed and pushed to your GitHub Repository.
2. Visit [Vercel Dashboard](https://vercel.com) and click **Add New Project**.
3. Import your repository.
4. Expand **Environment Variables** and add all credentials matching `.env.example`.
5. Click **Deploy**. Vercel will build and provision your edge routing instantly!
