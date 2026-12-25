# zoom-server

Backend API for the Netcast Meeting Portal, built with **Node.js**, **Express**, and **Microsoft SQL Server (`mssql`)**.

## Features

- Virtual meeting creation, rescheduling, deletion, and invitations via **Zoom Server-to-Server OAuth**
- Physical meeting management
- Client and department management
- Speaker profiles and poster template mapping
- Dynamic registration form field and webcast host configuration
- Email notifications (`nodemailer`) and calendar links (`.ics`, Google, Yahoo)
- Admin analytics and report queries
- JWT authentication (`Bearer` token) and automatic bcrypt password hashing on login

## Prerequisites

- Node.js 18+
- Reachable Microsoft SQL Server database (`NetcastDbNew` or equivalent)

## Setup

1. Install packages:
   ```bash
   npm install
   ```
2. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Fill in `.env` values (never commit real secrets).

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | HTTP port (default `5000`) |
| `DB_USER` | Yes | SQL Server username |
| `DB_PASSWORD` | Yes | SQL Server password |
| `DB_SERVER` | Yes | SQL Server host or IP |
| `DB_NAME` | Yes | Database name |
| `DB_PORT` | No | SQL Server port (default `1433`) |
| `DB_ENCRYPT` | No | `true` or `false` (default `true`) |
| `DB_TRUST_SERVER_CERTIFICATE` | No | `true` or `false` (default `true`) |
| `JWT_SECRET` | Yes | Long random string used to sign login tokens |
| `JWT_EXPIRES_IN` | No | Token lifetime (default `8h`) |
| `CORS_ORIGINS` | No | Comma-separated allowed frontend URLs (empty allows all) |
| `BODY_LIMIT` | No | Max JSON / form body size (default `10mb`) |
| `SMTP_USER` | Yes | SMTP username for sending meeting emails |
| `SMTP_PASS` | Yes | SMTP password / Gmail app password |
| `MAIL_FROM` | Yes | Sender email address |
| `ZOOM_ACCOUNTS` | Yes | Single-line JSON map of Zoom host IDs to `{ clientId, clientSecret, accountId }` |
| `ZOOM_DEFAULT_HOST_ID` | Yes | Fallback host ID key in `ZOOM_ACCOUNTS` |

## Running

```bash
# Start with nodemon
npm start

# Start directly with node
node index.js

# Run automated phase verification tests
npm test
```

## Roles enforced on the server

- **User tokens (`POST /auth/login`)**: `role = 101` sees all coordinator meetings; other user roles are scoped to their own `userId`. User tokens cannot access `/admin/*` or client/department write routes.
- **Admin tokens (`POST /admin/login`)**:
  - `200` (Super Admin): full access, including client and department create/update/delete
  - `201` (Client Admin): scoped to their `clientId`
  - `202` (Department Admin): scoped to their `clientId` and `departmentId`
