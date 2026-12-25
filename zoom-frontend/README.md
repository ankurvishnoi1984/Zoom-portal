# zoom-frontend

Coordinator web app for the Netcast Meeting Portal, built with **React 18** and **Vite**.

## What it does

- Coordinator login (`/auth/login`)
- Dashboard with virtual and physical meeting tabs, date/status filters, and Excel export
- Multi-step wizard to create and edit **virtual (Zoom)** and **physical** meetings
- Speaker management with photo uploads
- Poster template selection, preview, and PNG download
- Registration form field and webcast host credential setup
- Email invites and calendar export (Google, Yahoo, `.ics`)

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
npm run dev       # Start local dev server (default http://localhost:5173)
npm run build     # Build production files into dist/
npm run preview   # Preview production build locally
npm run lint      # Run ESLint
```

## User roles

- **`101` (Super coordinator)**: sees all meetings and picks client + department on the dashboard.
- **Other role codes**: sees meetings created by the logged-in user and clients mapped to that user.
