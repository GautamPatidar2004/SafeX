# SafeQR – AI-Powered Secure QR Code Scanner

SafeQR is a startup-ready cybersecurity MVP designed to protect users from malicious QR codes, phishing links, malware drops, and host redirection exploits. By intercepting decoded QR codes and executing parallel threat intelligence audits before any navigation, SafeQR acts as a secure firewall shield.

> [!IMPORTANT]
> **Status:** Production-Ready MVP. Integrates camera scanners, file upload QR decoders, multi-engine threat diagnostics (Google Safe Browsing, VirusTotal API, TLS SSL, WHOIS age), and natural language Gemini AI explanations.

---

## 💡 The Problem & The Solution

### The Problem
QR codes have become ubiquitous for payments, menu access, and registration forms. However, they are visually indistinguishable, making it easy for threat actors to cover legitimate QR codes with malicious stickers (**"quishing"** attacks) that lead users to unencrypted HTTP logins, credential-harvesting phishing portals, or automated malware downloads.

### The Solution
SafeQR acts as an intermediary sandbox shield. When a QR is scanned or uploaded:
1. **Redirection Isolation:** SafeQR prevents immediate browser routing.
2. **Aggregated Threat Analysis:** Routes the target through a multi-vector security engine.
3. **AI Safety Analyst:** Translates technical audit telemetry into clear, plain-English risks.
4. **Failsafe Controls:** Blocks navigation to identified threats and provides PDF safety audits.

---

## 🛠️ Technology Stack

### Frontend Client
* **React 19** & **Vite** (Optimized code-split pages via `React.lazy`)
* **Vanilla CSS** & Tailwind custom utilities (Cyberdark futuristic design)
* **html5-qrcode** (Device camera capture & image file QR parsing)
* **jsPDF** (Formatted client-side PDF document compiler)
* **Lucide React** (Structured security iconography)

### Backend API
* **Node.js** & **Express** (ES Module server architecture)
* **@google/generative-ai** (Google Gemini 1.5 Flash structured explanation model)
* **Axios** (Threat APIs parallel dispatcher)
* **tldts** & **whois-json** (Domain parsing and WHOIS registration age calculators)
* **Helmet** & **CORS** (API headers hardening and cross-origin resource validation)

---

## 📂 Folder Structure

```text
SAFEQR/
├── client/                     # Frontend Client Workspace
│   ├── src/
│   │   ├── assets/             # Branding logos & visual styles
│   │   ├── components/         # Atomic components (RiskGauge, SecurityTimeline, etc.)
│   │   ├── context/            # Global SecurityContext (localStorage, stats, demoMode)
│   │   ├── layouts/            # Layout wrappers (Sidebar, DashboardLayout)
│   │   ├── pages/              # Lazy-loaded views (Dashboard, Scanner, History, Settings)
│   │   ├── routes/             # AppRoutes SPA route controller
│   │   ├── services/           # Axios HTTP endpoints configurations
│   │   └── utils/              # PDF generator and offline mock datasets
│   └── package.json
│
├── backend/                    # Backend API Workspace
│   ├── config/                 # Static parameters and constants
│   ├── controllers/            # API Controllers (scanController)
│   ├── middlewares/            # Helmet configs, CORS filters, logger, errorHandlers
│   ├── routes/                 # Endpoint path routing
│   ├── services/               # Parallel audits (VirusTotal, Google Safe Browsing, SSL, WHOIS, Gemini)
│   ├── utils/                  # Response wrappers and inputs sanitizers
│   └── package.json
│
└── README.md                   # Project documentation
```

---

## ⚙️ Environment Variables

### Backend Server (`backend/.env`)
Create a `.env` file inside the `backend` directory using the provided `.env.example` template:
```env
PORT=5000
GOOGLE_SAFE_BROWSING_API_KEY=your_google_safe_browsing_key
VIRUSTOTAL_API_KEY=your_virustotal_v3_api_key
GEMINI_API_KEY=your_gemini_api_key
```

### Frontend Client (`client/.env`)
Create a `.env` file inside the `client` directory:
```env
VITE_API_URL=http://localhost:5000
```

---

## 🚀 Installation & Running Locally

### Prerequisites
* [Node.js (v18+)](https://nodejs.org)
* [npm (v9+)](https://npmjs.com)

### 1. Launch the Backend Server
```bash
cd backend
npm install
npm run dev
```
* Server will boot up on `http://localhost:5000`
* Test endpoint: `http://localhost:5000/api/health`

### 2. Launch the Client App
```bash
cd client
npm install
npm run dev
```
* Vite will launch the web application.
* Open your browser and navigate to: `http://localhost:5173`

---

## ⚡ API Documentation

### 1. Security Scan Analysis
Evaluates the URL using local engines, Google Safe Browsing, VirusTotal, TLS connections, and WHOIS registrations.

* **Endpoint:** `POST /api/scan`
* **Content-Type:** `application/json`
* **Request Payload:**
```json
{
  "url": "https://paypal-security-update.com/login"
}
```
* **Response Payload (HTTP 200 Success):**
```json
{
  "success": true,
  "analysis": {
    "url": "https://paypal-security-update.com/login",
    "domain": "paypal-security-update.com",
    "riskScore": 92,
    "riskLevel": "HIGH RISK",
    "confidence": 100,
    "googleSafeBrowsing": { "isSafe": false, "threatType": "SOCIAL_ENGINEERING" },
    "virusTotal": { "isSafe": false, "maliciousCount": 8, "suspiciousCount": 1 },
    "ssl": { "valid": true, "issuer": "Let's Encrypt", "daysRemaining": 56 },
    "domainInfo": { "domainAgeDays": 11, "registrar": "NameCheap Inc." },
    "reasons": [
      "Google Safe Browsing flagged the site as unsafe.",
      "VirusTotal engines flagged this site as malicious."
    ],
    "recommendation": "Redirection blocked."
  },
  "ai": {
    "summary": "This website is a credential harvesting phishing portal.",
    "details": "This page attempts to mimic the PayPal login screen. It has been flagged by multiple security engines.",
    "keyFindings": [
      "Blacklisted by Google Safe Browsing",
      "8 engines flagged phishing on VirusTotal",
      "Domain registered recently (11 days ago)"
    ],
    "recommendation": "Do Not Open",
    "educationTip": "Verify the URL spelling carefully before signing in."
  }
}
```

---

## 🎯 Offline Demo Mode (Hackathon Ready)
To run a presentation without active API keys or an internet connection:
1. Navigate to the **Scanner** page or **Settings** page.
2. Toggle the **Demo Mode** switch to **Active**.
3. Use the following URLs in the camera feed or image upload:
   * `https://google.com/safe` -> Simulates a **Safe** website.
   * `https://suspicious-airdrop.xyz` -> Simulates a **Suspicious** website.
   * `https://paypal-fake-login.net` -> Simulates a **High Risk** website.

---

## 🚢 Deployment Guide

### Frontend Deployment (Vercel)
1. Install Vercel CLI or import the repository to the Vercel Dashboard.
2. Configure environment variable: `VITE_API_URL` pointing to your deployed backend URL.
3. Configure build commands:
   * **Build Command:** `npm run build`
   * **Output Directory:** `dist`

### Backend Deployment (Render / Railway)
1. Add the project directory backend root.
2. Inject environment variables: `PORT`, `GOOGLE_SAFE_BROWSING_API_KEY`, `VIRUSTOTAL_API_KEY`, `GEMINI_API_KEY`.
3. Configure start command: `node server.js`.

---

## 🛡️ License & Contributors
* **License:** MIT License
* **Contributors:** Designed and engineered as a Hackathon MVP.
