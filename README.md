# Netcast Meeting Portal

Internal platform for planning, running, and reporting on **virtual Zoom meetings** and **physical events** across clients and departments.

## How the 3 apps connect

| App | Folder | Default port | Purpose |
|-----|--------|--------------|---------|
| **zoom-server** | `zoom-server/` | `5000` | Node.js + Express API, SQL Server, Zoom OAuth, email, image uploads |
| **zoom-frontend** | `zoom-frontend/` | `5173` (Vite) | Coordinator portal: create/edit virtual & physical meetings, speakers, posters, form fields, invites |
| **zoom-admin** | `zoom-admin/` | `5174` (Vite) | Admin portal: KPIs, summary reports, Excel export, client & department management |

Both frontends talk to `zoom-server` using `VITE_API_URL` and send a `Bearer` JWT returned at login.

## Quick start (local)

1. **Backend (`zoom-server`)**
   ```bash
   cd zoom-server
   cp .env.example .env   # fill in DB, JWT_SECRET, SMTP, and ZOOM_ACCOUNTS
   npm install
   npm start
   ```
2. **Coordinator app (`zoom-frontend`)**
   ```bash
   cd zoom-frontend
   cp .env.example .env   # sets VITE_API_URL=http://localhost:5000
   npm install
   npm run dev
   ```
3. **Admin app (`zoom-admin`)**
   ```bash
   cd zoom-admin
   cp .env.example .env   # sets VITE_API_URL=http://localhost:5000
   npm install
   npm run dev -- --port 5174
   ```

Make sure `CORS_ORIGINS` in `zoom-server/.env` includes both local frontend URLs (`http://localhost:5173,http://localhost:5174`).

## User roles

### Coordinator app (`zoom-frontend`, `user_mst` + `User_Role_Mapping`)
| Role code | Meaning |
|-----------|---------|
| `101` | Super coordinator: sees all meetings and can choose any client and department |
| Other codes | Scoped coordinator: sees meetings created by their own user account and assigned clients |

### Admin app (`zoom-admin`, `admin_mst`)
| Role ID | Meaning |
|---------|---------|
| `200` | Super admin: full dashboard, reports across all clients, and Client / Department CRUD |
| `201` | Client admin: dashboard and reports scoped to their `clientId`, can filter by department |
| `202` | Department admin: dashboard and reports scoped to their `clientId` and `departmentId` |

## Phase test scripts

Every improvement phase has an automated Node.js verification script in `tests/`:

```bash
# Run all completed phases (currently Phases 1 and 2)
node tests/run.js

# Or run from zoom-server
cd zoom-server && npm test

# Run a single phase (1 to 5) or inspect upcoming phases
node tests/phase1-safety.test.js
node tests/phase2-config-docs.test.js
node tests/phase3-speed.test.js
node tests/phase4-cleanup.test.js
node tests/phase5-polish.test.js
```

See [PHASES.md](PHASES.md) for the step-by-step roadmap and [IMPROVEMENTS.html](IMPROVEMENTS.html) for the visual overview.
