# STEGI Designs &amp; Construction — MERN Stack Website

A full-fledged, high-precision architectural and structural engineering website built with the MERN stack (MongoDB, Express.js, React 18, Node.js + Tailwind CSS), created from the Google Stitch prototype.

---

## Brand & Company Assets
- **Logo**: Official STEGI logo (`logo.png` / `logo.jpg`) with architectural house frame icon.
- **Company Name**: STEGI / STEGI Designs & Construction
- **Tagline**: *Plan Design Build* / *From first sketch to finished structure.*
- **Palette**: Architectural Vellum canvas (`#FBF9F5`), Deep Charcoal (`#191C1E`), Blueprint Steel Blue (`#2B5F8C`), WhatsApp Green (`#25D366`).
- **Typography**: Inter (Body), Plus Jakarta Sans (Headings), Newsreader (Italic Serif accent), Space Mono (Technical Badges).

---

## Applied Corrections & Specifications
1. **Removed Items**:
   - `Chennai practice` and `ISO num` removed from footer.
   - `TECTONIC PRACTICE & EXECUTION` removed from hero badge.
   - Floating `STEGI DESK · Chat on WhatsApp` button badge removed.
   - Street address removed from Contact section; section renamed from `Location` to `Contact`.
2. **Responsive Alignment**:
   - Navbar and all components calibrated for Desktop, Tablet, and Mobile screens.
   - Mobile hamburger drawer with full navigation and quick call/chat links.
   - Mobile bottom quick bar with direct phone dialer and WhatsApp chat.
3. **Connections**:
   - Phone link: redirects to phone dialer app with `+91 90251 36398` (`tel:+919025136398`).
   - WhatsApp symbol: redirects directly to WhatsApp chat (`https://wa.me/919025136398?text=...`).
   - Enquiry form & Career form: submissions are dispatched directly to `stegi.designs@gmail.com`.
   - Footer Instagram: linked to `https://www.instagram.com/stegi_designs?srtk=OG14eDlyMjNhYm01` with handle `stegi_designs`.

---

## Project Structure
```
stegi-designs/
├── client/                     # React 18 + Vite + Tailwind CSS frontend
│   ├── public/logo.png         # Official company logo
│   ├── src/
│   │   ├── components/         # Modular prototype sections
│   │   │   ├── Navbar.jsx      # Responsive header with Phone & WhatsApp
│   │   │   ├── Hero.jsx        # Headline, blueprint elevation schematic
│   │   │   ├── Services.jsx    # Section [ 01 ]: What We Do (MOD.01 - MOD.05)
│   │   │   ├── About.jsx       # Section [ 02 ]: How We Work (PHASE 01 - PHASE 05)
│   │   │   ├── CareerForm.jsx  # Section [ 03 ]: Careers at Stegi
│   │   │   ├── Projects.jsx    # Section [ 04 ]: Service Packages (3 Tiers)
│   │   │   ├── ContactSection.jsx # Section [ 05 ]: Tell Us Your Project
│   │   │   ├── Footer.jsx      # Footer with stegi_designs Instagram
│   │   │   └── FloatingMobileBar.jsx # Responsive mobile quick bar
│   │   ├── App.jsx
│   │   └── index.css
│   └── dist/                   # Production-compiled assets
├── server/                     # Express.js + Mongoose backend
│   ├── config/db.js            # Auto-fallback in-memory store if MongoDB offline
│   ├── models/                 # Mongoose schemas
│   ├── routes/                 # API endpoints for /api/enquiries and /api/careers
│   ├── services/emailService.js# Nodemailer dispatch to stegi.designs@gmail.com
│   └── index.js
├── index.html                  # Standalone zero-dependency prototype preview
├── styles.css                  # Custom styling and architectural grid
├── app.js                      # Standalone client script with live email fallback
├── logo.png / logo.jpg         # Official brand logos
└── start-mern.bat              # One-click Windows starter script
```

---

## How to Run

### Method 1: Instant Standalone Preview (No server needed)
Double-click `index.html` in the root folder to view the exact prototype in any browser.

### Method 2: Run Full MERN Stack
Double-click `start-mern.bat` or run:
```powershell
# In terminal:
cd C:\Users\dynam\.gemini\antigravity\scratch\stegi-designs\server
npm start
```
Then open [http://localhost:5000](http://localhost:5000) in your browser.
