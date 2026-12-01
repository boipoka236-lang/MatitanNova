# MatitanNova — Digital Platform, Founder Portfolio & Full-Stack Backend

Official web platform for **MatitanNova** (`https://matitannova.com`), founded by **Nilothpol Koner**.

> **Innovating Today. Engineering Tomorrow.**

---

## 1. Architecture Overview

- **Frontend (React + TypeScript + Vite + Tailwind CSS + Framer Motion + React Router):**
  - Public routes: `/`, `/about`, `/services`, `/services/:slug`, `/projects`, `/projects/:slug`, `/founder`, `/contact`, `/get-a-quote`, `/privacy-policy`, `/terms-and-conditions`
  - Protected Admin routes: `/admin/login`, `/admin/dashboard`, `/admin/projects`, `/admin/enquiries`, `/admin/services`, `/admin/settings`
- **Backend (`server/src/`):**
  - Node.js + Express.js + MongoDB Atlas (Mongoose)
  - JWT + HttpOnly cookie authentication + `bcryptjs` password hashing (no public admin registration endpoint)
  - Zod request validation, Helmet security headers, CORS allowlist, express-rate-limit, Multer 2.x validated image uploads
  - Nodemailer SMTP company notification + client acknowledgement email integration

---

## 2. Local Development Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure `.env`:**
   ```bash
   cp .env.example .env
   ```
   Fill in `MONGODB_URI`, a strong 64+ character `JWT_SECRET`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, and your SMTP credentials.

3. **Seed initial admin user & default services/projects/settings:**
   ```bash
   npm run seed:admin
   ```

4. **Run frontend & backend together:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000` (proxied automatically via `/api` and `/uploads`)

5. **Run verification checks:**
   ```bash
   npm run lint
   npm run build
   npm run test:api
   ```

---

## 3. Professional Domain Email Setup (`matitannova.com`)

Recommended company addresses:
- `info@matitannova.com` (Primary public email)
- `contact@matitannova.com`
- `projects@matitannova.com`
- `support@matitannova.com`

**Setup checklist (Google Workspace, Zoho Mail, Proton Mail, or Resend/SES):**
1. Create the mailboxes or aliases above with your email provider.
2. Add your provider's **MX records** in your `matitannova.com` DNS panel.
3. Configure **SPF** (`TXT` record at `@`, e.g., `v=spf1 include:_spf.yourprovider.com ~all`) to authorize outbound mail servers.
4. Enable **DKIM** (`TXT` records supplied by your provider) for cryptographic message signing.
5. Add **DMARC** (`TXT` record at `_dmarc`, e.g., `v=DMARC1; p=quarantine; rua=mailto:info@matitannova.com`) to protect domain reputation.
6. Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, and `COMPANY_NOTIFICATION_EMAIL` in your Render/server environment variables.

---

## 4. Production Deployment Guide

### Database (MongoDB Atlas)
1. Create an M0/dedicated cluster in MongoDB Atlas.
2. Restrict Network Access to your Render outbound IPs (or TLS-authenticated user with least-privilege DB role).
3. Enable **Continuous Cloud Backup / Automated Snapshots** in Atlas and periodically export critical collections (`enquiries`, `projects`, `sitesettings`) via `mongodump`.

### Backend (Render)
1. Create a Web Service pointing to this repository (`npm install` build command, `npm start` start command).
2. Add environment variables from `.env.example` (`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN=https://matitannova.com,https://www.matitannova.com`, SMTP variables).
3. Run `npm run seed:admin` once via Render Shell to create the initial superadmin account.

### Frontend (Vercel)
1. Import this repository in Vercel (Framework: Vite, Output: `dist`).
2. Set `VITE_API_URL` to your Render backend URL (e.g., `https://api.matitannova.com`).
3. Connect custom domains `matitannova.com` and `www.matitannova.com` in Vercel DNS.
