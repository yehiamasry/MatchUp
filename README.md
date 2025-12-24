# ShiftSphere Web Portal

Next.js 14 portal for companies and admins to manage event staffing requests while sharing the same PostgreSQL database as the existing ShiftSphere mobile app.

## Tech Stack
- Next.js 14 (App Router) + TypeScript + TailwindCSS
- Prisma ORM (connects to shared Postgres database)
- NextAuth (Credentials) with RBAC
- Docker + docker-compose for local/production readiness

## Getting Started
1. Copy env file
```bash
cp .env.example .env
```
2. Install dependencies
```bash
npm install
```
3. Generate Prisma client & apply schema
```bash
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
```
If you already have an existing schema from the mobile app, run `npx prisma db pull` first and reconcile changes before `migrate`.

4. Run the app
```bash
npm run dev
```

### Quick visual preview (no Node.js install required)
If you just want to see the portal layout without running the Next.js stack, open the static preview:

```bash
cd static-preview
python -m http.server 3001
```

Then visit http://localhost:3001 in your browser for a read-only mock of the landing page, company dashboard, and admin queue.

## Docker
```bash
docker-compose up --build
```
This starts the Next.js app on `http://localhost:3000` and Postgres on port `5432`.

## Default Accounts
- Admin: `admin@shiftsphere.com` / `admin123`
- Company: `company@demo.com` / `company123`

## API Overview
- POST `/api/auth/register` — company self-registration
- POST `/api/requests` — create draft (Company)
- PUT `/api/requests/:id` — edit draft/rejected (Company)
- DELETE `/api/requests/:id` — delete draft (Company)
- POST `/api/requests/:id/submit` — submit for approval (Company)
- GET `/api/requests` — list company requests
- GET `/api/admin/requests?status=pending` — admin queue
- POST `/api/admin/requests/:id/approve` — approve (Admin)
- POST `/api/admin/requests/:id/reject` — reject with reason (Admin)
- GET `/api/public/events` — approved events for mobile app

## Testing
Minimal workflow tests are provided via Vitest. Run:
```bash
npm test
```
