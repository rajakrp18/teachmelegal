# TeachMeLegal Platform

> **Indian Law Learning Platform, Digital Study Storefront & Chambers Admin Portal**  
> Founded & Led by Advocate Prashant Jha (Supreme Court of India & High Court of Delhi)

TeachMeLegal is a unified **Next.js 16 (App Router) + React 19** full-stack platform inside [`TeachMeLegal-frontend/`](TeachMeLegal-frontend/). It serves the public legal education website, 3D interactive hero, legal blog, study notes/course storefront, Scholar Library dashboard, Razorpay checkout, and a protected Chambers Admin portal from a single codebase and container deployment.

---

## Key Features

### Public Platform & Scholar Experience
- **Interactive Legal Storefront (`/courses`, `/books`, `/books/[id]`)**: Filterable video courses, Bare Act notes, question banks, and revision charts with live cart drawer state (`CartDrawer`) and an automatic **10% Scholar Bundle discount** when ordering 3+ eligible study notes (verified server-side in [`catalogPricing.js`](TeachMeLegal-frontend/src/lib/catalogPricing.js)).
- **3D Interactive Hero & Dual Editorial Theme**: Real-time 3D revolving scales canvas (`three`, `@react-three/fiber`, `@react-three/drei`, `gsap`) paired with dual **Dark** (`#060b13` / `#0c1626` deep navy) and **Light** (`#FAF9F6` warm cream / `#FFFFFF` editorial surfaces) themes powered by `next-themes` (`defaultTheme="dark"`) and semantic `--ed-*` tokens in [`globals.css`](TeachMeLegal-frontend/src/app/globals.css).
- **Legal Articles & Case Studies (`/blog`, `/blog/[slug]`)**: Category/tag search, inline legal glossary popovers (`LegalGlossary`), view-count tracking with throttling, formatted statutory tables/callouts, and persisted reader comments.
- **Scholar Library & Account Portal (`/account`, `/login`, `/signup`, `/forgot-password`)**: Unlocks purchased PDFs and Google Drive links inside an embedded PDF preview modal, tracks past orders, updates academic/exam profile goals, and manages active session security.
- **Chambers Info & Support (`/about`, `/contact`, `/privacy`, `/refund`)**: Responsive contact inquiry form persisted directly to the Admin Enquiries queue and legal policies.
- **SEO, GEO & AI Discovery**: Dynamic `sitemap.xml`, `robots.txt`, JSON-LD `EducationalOrganization` structured data, branded `not-found.js` (`404`) and `error.js`, plus LLM index feeds at [`/llms.txt`](TeachMeLegal-frontend/src/app/llms.txt/route.js) and [`/llms-full.txt`](TeachMeLegal-frontend/src/app/llms-full.txt/route.js).

### Protected Chambers Admin Portal (`/admin`)
- **Catalog Management (`/admin/books`, `/admin/courses`)**: Create, edit, toggle active status, preview covers, and upload cover images or gated PDF/DOC/DOCX materials (`<= 50 MB`).
- **WordPress-Style Legal Blog Editor (`/admin/blogs`, `/admin/blogs/new`, `/admin/blogs/edit/[id]`)**: Rich HTML authoring with server-side XSS sanitization (`htmlSanitizer.js`) before storage.
- **Comments & Homepage Highlights (`/admin/comments`)**: Moderate student blog comments (hide/unhide/delete) and manage up to 6 curated homepage video/article testimonial cards.
- **Enquiries, Scholars & Analytics (`/admin/enquiries`, `/admin/users`, `/admin/analytics`)**: Triage contact submissions, view registered scholars and generate one-time password reset links, and monitor tracked traffic metrics.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & UI** | Next.js `16.3.5` (App Router, Turbopack), React `19.2.8`, Tailwind CSS v4 (`@tailwindcss/postcss`), `next-themes` `0.4.6` |
| **3D & Motion** | `three` `0.188.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`, `gsap` `3.15.1`, `@gsap/react`, `framer-motion` |
| **Database & File Storage** | Supabase PostgreSQL (`@supabase/supabase-js` `2.121.0`) + Supabase Storage (`teachmelegal-media` public bucket, `teachmelegal-documents` private bucket), with local JSON fallback (`DATA_DIR`) for offline/dev testing |
| **Payments** | Razorpay Standard Web Checkout (`razorpay` `2.9.8`) with server-side HMAC-SHA256 verification |
| **Container Runtime** | Multi-stage Docker (`node:24-slim`), standalone Next.js output (`BUILD_STANDALONE=true`), Render Blueprint ready |

---

## Repository Structure

```text
teachmelegal/
├── Dockerfile                      # Multi-stage production Docker build (Next.js standalone)
├── docker-compose.yml              # Local Docker setup with persistent volume (/app/data)
├── render.yaml                     # Render Web Service Blueprint (Docker + env declarations)
├── .env.example                    # Template for required and optional environment variables
├── HANDOFF_SETUP.md                # Client handoff & deployment runbook
├── README.md                       # Project documentation
├── package.json                    # Root npm scripts proxying TeachMeLegal-frontend
├── supabase/
│   ├── 001_schema_and_buckets.sql  # 13 RLS-protected tables + 2 Storage buckets
│   └── 002_seed_catalog_and_blogs.sql # Initial books, courses, blogs, testimonials & reviews
└── TeachMeLegal-frontend/
    ├── next.config.mjs             # Standalone toggle, remote images & security HTTP headers
    ├── package.json                # App dependencies and scripts
    ├── public/                     # Static images, founder portrait, favicons & sample assets
    └── src/
        ├── proxy.js                # Next.js 16 edge/request guard protecting /admin and /api/admin/*
        ├── data/                   # Fallback seed JSON stores (books, courses, blogs, users, etc.)
        ├── lib/                    # Auth, session registry, pricing, Supabase client, sanitizers
        ├── components/             # UI sections, Navbar, CartDrawer, WordPressEditor, 3D HeroCanvas
        └── app/                    # App Router pages & API route handlers
```

---

## Security & Payment Architecture

1. **Dual-Role Session Tracking ([`sessionRegistry.js`](TeachMeLegal-frontend/src/lib/sessionRegistry.js), [`proxy.js`](TeachMeLegal-frontend/src/proxy.js))**:
   - Both Student (`/login`) and Admin (`/admin/login`) use HTTP-only signed access tokens (`10 min` TTL) and rotating refresh tokens.
   - **Single-Session Segregation**: Concurrent logins from another browser fail (`409 Conflict`) while an active session exists.
   - **30-Minute Inactivity Timeout**: Client idle guards (`useInactivityGuard.js`) and server session checks automatically expire inactive sessions after 30 minutes without letting passive checks extend the idle clock.
   - Maximum session caps: `7 days` for students, `12 hours` for administrators.
2. **Password Security & Recovery**:
   - Passwords are hashed with **PBKDF2-HMAC-SHA256** (`100,000` iterations + random 16-byte salt).
   - Reset tokens are single-use SHA-256 hashes expiring in 15 minutes and immediately evict prior active sessions upon password change.
3. **Paid Document Gating ([`/api/uploads/[...path]`](TeachMeLegal-frontend/src/app/api/uploads/[...path]/route.js))**:
   - Public storefront APIs strip or omit protected document URLs until purchase.
   - Requests for `.pdf`, `.doc`, or `.docx` assets require an authenticated Admin session or an enrolled buyer account (`403` otherwise) and stream directly from the private `teachmelegal-documents` Supabase bucket or local protected storage.
4. **Authoritative Razorpay Checkout ([`/api/create-order`](TeachMeLegal-frontend/src/app/api/create-order/route.js), [`/api/verify-payment`](TeachMeLegal-frontend/src/app/api/verify-payment/route.js))**:
   - Requires a signed-in Scholar account so unlocked materials always persist to `/account`.
   - Prices and 10% multi-note discounts are computed strictly on the server from catalog stores (`calculateServerOrderQuote`), bound to a signed `orderQuoteToken`, verified via Razorpay HMAC-SHA256 signature, and guarded against payment replay (`409`).
5. **Upload & Content Hardening ([`/api/admin/upload`](TeachMeLegal-frontend/src/app/api/admin/upload/route.js))**:
   - Enforces file extension allowlists (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`, `.doc`, `.docx`), `50 MB` max payload size, and binary magic-byte signature verification.
   - Global security headers configured in [`next.config.mjs`](TeachMeLegal-frontend/next.config.mjs): `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Content-Security-Policy: frame-ancestors 'self'`, and `Strict-Transport-Security`.

---

## Local Development Setup

### Prerequisites
- **Node.js `20+`** (Node `24` recommended, matching [`Dockerfile`](Dockerfile)) and **npm**
- Optional for live DB/payments/OAuth: **Supabase project**, **Razorpay keys**, and **Google Cloud OAuth 2.0 credentials**

### 1. Install Dependencies
```bash
npm install --prefix TeachMeLegal-frontend
```

### 2. Configure Environment Variables
Copy `.env.example` into `TeachMeLegal-frontend/.env.local` and fill in your credentials:

```bash
cp .env.example TeachMeLegal-frontend/.env.local
```

| Variable | Required | Purpose |
| :--- | :--- | :--- |
| `ADMIN_EMAIL` | Yes (Admin) | Admin login email (Blueprint default: `admin@teachmelegal.com`) |
| `ADMIN_PASSWORD` | Yes (Admin) | Strong admin login password |
| `ADMIN_AUTH_SECRET` | Yes | 32+ char (recommended 64-hex) HMAC secret for signing session & quote tokens |
| `SUPABASE_URL` | For Supabase | Supabase project URL (`https://<ref>.supabase.co`) |
| `SUPABASE_SERVICE_ROLE_KEY` | For Supabase | Server-only `sb_secret_...` / service role key (never prefix with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Optional | Public Supabase URL for client config |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Optional | Public Supabase `sb_publishable_...` key |
| `SUPABASE_MEDIA_BUCKET` | Optional | Public cover image bucket (default: `teachmelegal-media`) |
| `SUPABASE_DOCUMENTS_BUCKET` | Optional | Private paid PDF bucket (default: `teachmelegal-documents`) |
| `RAZORPAY_KEY_ID` | For Checkout | Razorpay key ID (`rzp_test_...` or `rzp_live_...`) |
| `RAZORPAY_KEY_SECRET` | For Checkout | Razorpay key secret for order creation & HMAC signature verification |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | For Checkout | Same Razorpay key ID exposed to browser checkout modal |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth 2.0 Client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth 2.0 Client Secret |
| `NEXT_PUBLIC_SITE_URL` | Prod SEO/OAuth | Canonical base URL (e.g., `https://yourdomain.com`) |
| `DATA_DIR` / `UPLOAD_DIR` | Optional | Local JSON & file storage paths (Docker uses `/app/data` and `/app/data/uploads`) |

> **Offline / Zero-DB Mode:** When `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are omitted locally, stores automatically fall back to JSON files in `DATA_DIR` (or `TeachMeLegal-frontend/src/data`). Check `GET /api/health` to see `"database": "supabase-connected"` vs `"local-json-fallback"`.

### 3. Run Locally
```bash
npm run dev
```
This runs `next dev -p 3000` inside `TeachMeLegal-frontend`:
- **Public Website:** [http://localhost:3000](http://localhost:3000)
- **Admin Portal:** [http://localhost:3000/admin](http://localhost:3000/admin)

### Production Build Check
Standard Next.js build:
```bash
npm run build
```
Standalone server build (matches Docker):
```powershell
# Windows PowerShell
$env:BUILD_STANDALONE="true"; npm run build --prefix TeachMeLegal-frontend
```
```bash
# macOS / Linux
BUILD_STANDALONE=true npm run build --prefix TeachMeLegal-frontend
```

---

## Supabase Database & Storage Setup

1. Create a Supabase project (Mumbai `ap-south-1` recommended for Indian traffic).
2. In **Supabase Dashboard → SQL Editor**, execute the scripts in order:
   1. [`supabase/001_schema_and_buckets.sql`](supabase/001_schema_and_buckets.sql) — Creates all **13 RLS-protected tables** (`books`, `courses`, `blogs`, `blog_comments`, `testimonials`, `book_reviews`, `users`, `orders`, `enrollments`, `sessions`, `password_resets`, `enquiries`, `analytics_events`) with `deny_public_api_access` policies (`service_role` only), plus both Storage buckets:
      - `teachmelegal-media` (`public: true`, `10 MB` limit, images only)
      - `teachmelegal-documents` (`public: false`, `50 MB` limit, PDF/DOC/DOCX/images)
   2. [`supabase/002_seed_catalog_and_blogs.sql`](supabase/002_seed_catalog_and_blogs.sql) — Seeds the initial books, courses, blogs, testimonials, and reviews.

> **Free-Tier Note:** Supabase Free projects pause after 7 days of inactivity. Schedule a lightweight cron ping to `GET https://yourdomain.com/api/health` every 2–3 days in production.

---

## Routes & API Endpoints

### Public Pages
`/` · `/about` · `/courses` · `/books` · `/books/[id]` · `/blog` · `/blog/[slug]` · `/contact` · `/privacy` · `/refund` · `/login` · `/signup` · `/forgot-password` · `/checkout` · `/account`

### Admin Portal Pages (Protected by `proxy.js`)
`/admin` · `/admin/login` · `/admin/books` · `/admin/courses` · `/admin/blogs` · `/admin/blogs/new` · `/admin/blogs/edit/[id]` · `/admin/comments` · `/admin/enquiries` · `/admin/users` · `/admin/analytics`

### API Routes
- **Public Catalog & Engagement:** `/api/courses`, `/api/books`, `/api/books/[id]/reviews`, `/api/blogs`, `/api/blogs/[slug]/comments`, `/api/blogs/track-view`, `/api/testimonials`, `/api/contact`, `/api/track`
- **Gated Downloads & System:** `/api/uploads/[...path]`, `/api/health`
- **Scholar Auth & Account:** `/api/auth/login`, `/api/auth/signup`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/refresh`, `/api/auth/profile`, `/api/auth/password`, `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/google`, `/api/auth/google/callback`
- **Payments:** `/api/create-order`, `/api/verify-payment`
- **Admin Endpoints (`/api/admin/*`):** `auth/{login,logout,me,refresh}`, `books`, `courses`, `blogs`, `comments`, `testimonials`, `enquiries`, `users`, `users/[id]/reset-link`, `upload`, `analytics`
- **SEO / LLM Feeds:** `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/llms-full.txt`

---

## Docker & Render Deployment

### Local Docker Compose
```bash
docker compose up --build
```
Starts the unified standalone production container on port `3000` with persistent storage mounted at `teachmelegal_data:/app/data`.

### Render Cloud Deployment (Blueprint)
This repository ships a ready-to-deploy multi-stage [`Dockerfile`](Dockerfile) and [`render.yaml`](render.yaml):
1. Connect this repository in **Render Dashboard → New + → Blueprint** (or create a **Web Service** with Runtime `Docker`).
2. Set Health Check Path to `/api/health`.
3. Provide all secrets listed in [`.env.example`](.env.example) / [`render.yaml`](render.yaml) under **Environment**.
4. For full custom domain, Hostinger DNS, Google OAuth redirect URI (`https://yourdomain.com/api/auth/google/callback`), and Razorpay Live website whitelisting steps, see [`HANDOFF_SETUP.md`](HANDOFF_SETUP.md).
