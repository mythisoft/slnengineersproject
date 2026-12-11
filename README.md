# SLN Engineers Projects Pvt. Ltd. — Full-Stack Web Platform

A full-stack web application for **SLN Engineers Projects Pvt. Ltd.** (Waterproofing, Structural Restoration, Painting & False Ceiling Engineering), featuring a dynamic database-driven public website, QR-verified customer review system, and a role-based Staff & Super Admin CMS portal.

---

## Tech Stack

### Frontend (`client/`)
- **React 18** + **Vite 6**
- **React Router v6** (`react-router-dom`)
- **Tailwind CSS 3**
- **Lucide React** icons
- **Recharts** (admin analytics & charts)
- **Canvas Confetti** (review submission celebration)

### Backend (`server/`)
- **Node.js** + **Express 4**
- **MongoDB** + **Mongoose 8**
- **JWT (`jsonwebtoken`)** + **bcryptjs** + **cookie-parser** (Staff & Super Admin authentication)
- **Multer** + **Cloudinary** (media uploads with local fallback)
- **QRCode** (`qrcode`) for generating high-contrast scannable Customer & Google Review QR codes
- **Helmet**, **CORS**, **Morgan**, **Express Rate Limit**, **Validator**

---

## Key Features

### Public Website
- **Home (`/`)**:
  - Dual-mode rotating Hero Banner (Company Logo Showcase & Photo Showcase) + inline Inspection Enquiry form.
  - 8 Trust Metrics tiles, 4 Core Discipline Pillar Cards (with configurable glimpse intro video), Before/After Interactive Transformation Sliders, Featured Projects, and up to 3 pinned Homepage Client Reviews.
- **About Us (`/about`)**: Company heritage, engineering principles, and milestones.
- **Services (`/services`)**: Filterable catalog across all 4 civil engineering disciplines.
- **Projects & Case Studies (`/projects`, `/projects/:slug`)**:
  - Configurable Hero Banner (custom image/illustration + floating audit badge), discipline/service filters, search, and interactive Before/After case study modals.
- **Customer Reviews (`/reviews`) & QR Review Form (`/review`, `/scan-review/:token`)**:
  - 3D rotating QR card (Google Review QR & Customer Review QR) and database-backed verified reviews.
- **Contact Us (`/contact`)**: Site inspection booking form, direct engineering helplines, WhatsApp desk, headquarters map, operating hours, and searchable FAQs.
- **Legal (`/privacy-policy`, `/terms-of-service`)**: Privacy policy and terms of service pages.
- **Dynamic Header & Footer**: Admin-configured logo branding (image, color, font family, font size, weight, italic style), navbar link order (auto-synced with Footer Quick Links), operating hours, and footer specialized services.

### Staff & Super Admin Portal (`/staff/login`, `/admin/login`, `/superadmin/login`)
- **Role-Based Access**:
  - **Staff (`admin`)**: Dashboard metrics & Enquiries management.
  - **Super Admin (`superadmin`)**: Full CMS, branding, user management, and audit logs.
- **CMS & Operations Modules (`/admin/*`)**:
  - **Dashboard** (`/admin`): KPIs, rating distribution, and enquiry status charts.
  - **Enquiries** (`/admin/enquiries`): Manage site inspection bookings and statuses.
  - **Projects Manager** (`/admin/projects`): Full project CRUD + `/projects` Hero Banner image/copy CRUD.
  - **Services & Disciplines** (`/admin/services`): Manage services and 4 core pillars.
  - **Home, Banners, Pillar Cards & Trust Metrics** (`/admin/home`, `/admin/banners`, `/admin/pillar-cards`, `/admin/trust-metrics`).
  - **About & Contact Page Managers** (`/admin/about`, `/admin/contact`): Edit page copy, hotlines, HQ address, FAQs, and operating hours (synced to Footer & Contact page).
  - **Navbar Manager** (`/admin/navbar`): Reorder, rename, toggle, and add navigation links (synced to Header & Footer Quick Links) + announcement bar & header CTAs.
  - **QR Code Manager & Reviews Moderation** (`/admin/qr-codes`, `/admin/reviews`): Generate/replace Customer & Google Review QR codes; approve, unpublish, edit, mark spam, delete, and pin up to 3 ordered reviews to the homepage.
  - **Company Settings & Branding** (`/admin/settings`): Logo upload/URL, brand name lines, color picker, font size & font style CRUD, QR base domain, footer developer credit, and footer specialized service links.
  - **Customer Directory, Social Links, Admin Users & Audit Logs** (`/admin/customers`, `/admin/social`, `/admin/users`, `/admin/audit-logs`).

---

## Project Structure

```text
.
├── client/                  # React + Vite frontend
│   ├── public/              # Static assets (e.g. /sln-logo.png)
│   ├── src/
│   │   ├── components/      # Common (Header, Footer, PublicLayout, InspectionModal) & admin components
│   │   ├── layouts/         # AdminLayout
│   │   ├── pages/
│   │   │   ├── admin/       # Staff & Super Admin CMS pages
│   │   │   └── public/      # Public pages (Home, AboutUs, Services, Portfolio, CustomerReviews, ContactUs, etc.)
│   │   └── utils/           # API helper, branding helpers, default data schemas
│   ├── index.html
│   └── package.json
├── server/                  # Express + MongoDB backend API
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Route controllers (public, admin, auth, contact, discipline, trustMetric, etc.)
│   │   ├── middleware/      # Auth & error handling
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # API routes (/api/*)
│   │   └── utils/           # Cloudinary, Multer mediaStorage, QR service, audit logger, seed script
│   ├── server.js
│   └── package.json
├── package.json             # Root workspace scripts (Railway start/build)
├── Procfile                 # Process definition for deployment
├── railway.json             # Railway deployment configuration
└── README.md
```

---

## Getting Started (Local Development)

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 2. Install Dependencies
```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 3. Environment Variables

Create `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/sln_waterproofing
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
PUBLIC_DOMAIN=http://localhost:5173

# Optional: Cloudinary for cloud media uploads
CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
# Or individual credentials:
# CLOUDINARY_CLOUD_NAME=...
# CLOUDINARY_API_KEY=...
# CLOUDINARY_API_SECRET=...
```

Optional `client/.env` (if frontend and backend are hosted on separate domains):
```env
VITE_API_URL=http://localhost:5000/api
```
*(In local dev without `VITE_API_URL`, requests default to `/api`.)*

### 4. Seed Database (Optional)
```bash
cd server
npm run seed
```

### 5. Run Development Servers
```bash
# Terminal 1 — Backend API
cd server
npm run dev

# Terminal 2 — Frontend Vite Dev Server
cd client
npm run dev
```

---

## Available Scripts

### Frontend (`client/`)
- `npm run dev` — Start Vite development server
- `npm run build` — Build production bundle to `client/dist`
- `npm run preview` — Preview production build locally

### Backend (`server/`)
- `npm start` — Start Express server (`node server.js`)
- `npm run dev` — Start Express server with `nodemon`
- `npm run seed` — Run database seed script (`src/utils/seed.js`)
- `npm test` — Run backend test suite (`test_suite.js`)

---

## Deployment
- **Frontend**: Deployed on **Vercel** (`client/`, build command `npm run build`, output directory `dist`).
- **Backend**: Configured for **Railway** via [package.json](package.json), [Procfile](Procfile), and [railway.json](railway.json).
