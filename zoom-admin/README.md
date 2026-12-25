# zoom-admin

Admin and analytics portal for the Netcast Meeting Portal, built with **React 18** and **Vite**.

## What it does

- Admin login (`/admin/login`)
- Dashboard with virtual and physical meeting counts, client/department filters, and Excel downloads
- Summary report with search, meeting details modal, and Excel export
- Client and department management (`/group`, available to super admins)

## Setup

1. Install packages:
   ```bash
   npm install
   ```
2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Set the API address in `.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```

## Environment variables

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Base URL of `zoom-server` without a trailing slash (defaults to `http://localhost:5000`) |

## Scripts

```bash
npm run dev       # Start local dev server (use -- --port 5174 if zoom-frontend uses 5173)
npm run build     # Build production files into dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

## Admin roles

| Role ID | Access |
|---------|--------|
| `200` | Super admin: all clients/departments, plus Client Management (`/group`) |
| `201` | Client admin: dashboard and reports for their assigned `clientId` |
| `202` | Department admin: dashboard and reports for their assigned `clientId` and `departmentId` |
