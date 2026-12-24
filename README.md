# TeachMeLegal Platform

> **Indian Law Learning Platform, Digital Storefront & Chambers Admin**  
> Founded & Led by Advocate Prashant Jha (Supreme Court of India & Delhi HC)

---

## Architecture Overview (Unified Docker Deployment)

The platform runs as a **unified Next.js 16 + React 19 application** inside `TeachMeLegal-frontend`:

- **Public Website (`/`)**: Homepage, Courses (`/courses`), Study Notes & Books (`/books`), Legal Blog (`/blog`), About (`/about`), Contact (`/contact`), Student Login & Dashboard (`/login`, `/signup`, `/account`), Checkout (`/checkout`).
- **Protected Chambers Admin Portal (`/admin`)**: Secured behind HTTP-only signed session cookies (`src/proxy.js` + `/api/admin/auth/*` + route-level guards). Manage blogs, books, courses, file/PDF uploads, enrolled scholars, and analytics from the same deployment.
- **Unified API (`/api/*`)**: Same-origin public endpoints (`/api/blogs`, `/api/books`, `/api/courses`, `/api/track`, `/api/uploads/*`, `/api/health`) and authenticated admin endpoints (`/api/admin/*`).

---

## Deploying to Render with Docker

This repository includes a production multi-stage [Dockerfile](Dockerfile) and [render.yaml](render.yaml) Blueprint:

1. **Delete legacy split services** (if migrating from separate Vercel/Render services) so everything runs from one single Render Web Service.
2. In **Render Dashboard → New + → Web Service** (or **Blueprint** using `render.yaml`):
   - Connect `rajakrp18/teachmelegal` (`main` branch).
   - **Environment / Runtime**: `Docker` (uses root `Dockerfile`).
   - **Health Check Path**: `/api/health`.
3. **Set Environment Variables in Render**:
   - `ADMIN_EMAIL` (administrator login email; default: `admin@teachmelegal.com`)
   - `ADMIN_PASSWORD` (required; set a strong administrator password in Render Environment)
   - `ADMIN_AUTH_SECRET` (random 32+ character secret; auto-generated via `render.yaml`)
   - Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
4. **Data Persistence Note on Render Free Tier**:
   - Render Free instances reset ephemeral disk on redeploy/spin-down. For permanent persistence across redeploys, mount a Render Disk at `/app/data` (matching `DATA_DIR=/app/data` & `UPLOAD_DIR=/app/data/uploads`).

---

## Local Development & Local Docker

### Local Node Development
```bash
npm run dev:frontend
```
Open [http://localhost:3000](http://localhost:3000) for the main website and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Portal.

### Local Docker Compose
```bash
docker compose up --build
```
Maps port `3000:3000` with a named persistent Docker volume (`teachmelegal_data:/app/data`).
