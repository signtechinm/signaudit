# SignTech Deployment Guide

## Required Environment

- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: long random secret for session signing
- `NEXTAUTH_URL`: production app URL
- `AUTOMATION_BASE_URL`: app URL used by scheduled automation
- `AUTOMATION_SECRET`: secret sent to `/api/automation/run`

## Build and Database

```bash
npm install
npx prisma migrate deploy
npx prisma generate
npm run build
npm run start
```

## Health Check

Use this route for hosting checks and uptime monitoring:

```text
/api/health
```

It returns JSON with app status, database connectivity, timestamp, and response time.

## Automation

Run reminder automation manually:

```bash
npm run automation:run
```

For cron, set `AUTOMATION_BASE_URL` and `AUTOMATION_SECRET`, then schedule the same command daily.

## First Admin Login

Seed or create at least one active `SUPER_ADMIN` or `ADMIN` user before handoff. The local seed script is:

```bash
npm run seed:admin
```

## Production Checklist

- Configure company and bank details in `/settings`
- Confirm `/settings/deployment` readiness checks
- Confirm `/api/health` returns `status: ok`
- Confirm invoice/document print pages use the correct SignTech logo
- Confirm automated reminders generate from `/automation`
- Change all temporary staff passwords
