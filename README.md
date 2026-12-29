# Pishin Fruit Market Online (پشین میوې بازار آنلاین)

A bilingual (Pashto RTL + English LTR) online fruit marketplace for **Pishin, Balochistan**, connected to **Firebase Authentication (Google Sign-In)** and **Cloud Firestore**.

## Key Features
- **Marketplace & Featured Harvest**: Animated fruit showcase cards with nutrition facts, origin valley, expiry countdown, storage tips, and quick comparison.
- **WhatsApp Automated Alerts**: Pre-formatted `wa.me` messages for orders, low stock alerts, expiring produce notices, daily rate broadcasts, and invoice sharing.
- **Expiry Date & Stock Alerts**: Automated countdown tracking days left before expiry and low-stock threshold alerts.
- **Daily Market Rates (Mandi Board)**: Wholesale and retail PKR pricing with live change indicators and Firestore updates.
- **PDF & Excel Reports**: One-click downloads via `jsPDF` and `SheetJS (xlsx)` for inventory, market rates, orders, and alerts.
- **QR Code Verifiable Invoices**: Offline-generated scannable QR codes embedded directly inside order receipts and downloadable PDF invoices.
- **Product Compare System**: Side-by-side comparison across price, wholesale rate, village, grade, expiry days, nutrition, and verification status.
- **Dedicated Farmer Profiles**: Verified orchard profiles with contact info, trust score, years active, and live listings.
- **Sales & Price History**: Interactive Recharts trends per fruit with new rate recording.
- **Anti-Fake Account & Fraud Guard**: Google email verification, admin orchard verification workflow, and fraud flagging stored in Firestore.
- **Data Backup & Restore**: Full JSON/Excel export and validated restore into Firestore.
- **Contact, Complaint & Fraud Tickets**: Tracked support tickets saved in Firestore with admin status updates.
- **Interactive Sitemap (`نقشه`)**: Complete visual map of every page and feature.

## Deploy to GitHub & Vercel
1. Export or push this repository to GitHub.
2. Import the GitHub repository into [Vercel](https://vercel.com/new):
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
3. `vercel.json` is already configured with SPA rewrites so all routes resolve cleanly.
4. In **Firebase Console → Authentication → Settings → Authorized domains**, add your deployed Vercel domain (`your-app.vercel.app`) so Google Sign-In works in production.
5. Deploy `firestore.rules` via Firebase CLI if modifying rules locally:
   ```bash
   firebase deploy --only firestore:rules
   ```

## Local Development
```bash
npm install
npm run dev
```
