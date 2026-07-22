# Deployment Guide

## Local development (no Docker)

**Backend**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cd ..
uvicorn backend.app:app --reload
```
This creates a local SQLite file (`urban_aqi.db`) automatically on first run —
no separate database setup needed for local dev.

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env.local   # set VITE_API_URL if backend isn't on localhost:8000
npm run dev
```

## Docker (recommended for deployment)

1. Copy `backend/.env.example` to `.env` in the project root and fill in real
   values — **`SECRET_KEY` in particular must be set** to a long random value
   (`python -c "import secrets; print(secrets.token_hex(32))"`), or the
   backend will refuse to start in production.
2. Set `CORS_ORIGINS` to your actual deployed frontend URL.
3. Run:
   ```bash
   docker compose up --build
   ```
   - Backend: http://localhost:8000
   - Frontend: http://localhost:5173

The SQLite database persists in a named Docker volume (`aqi-db`) across
restarts. For a real production deployment, set `DATABASE_URL` to a managed
Postgres instance instead — no code changes are required, only the
environment variable.

## Production checklist

- [ ] `SECRET_KEY` set to a unique random value (never the generated default)
- [ ] `CORS_ORIGINS` restricted to your actual frontend domain(s)
- [ ] `ENVIRONMENT=production` set (disables `/docs`, hides internal error details)
- [ ] `DATABASE_URL` pointed at a real database if you need durability beyond
      a single container's disk
- [ ] `ADMIN_SIGNUP_CODE` either set to a value you control and share only
      with intended admins, or left unset to disable admin self-signup
      entirely (admins can then only be created directly in the database)
- [ ] HTTPS terminated in front of both services (e.g. via a reverse proxy /
      load balancer) — this app does not handle TLS itself
- [ ] Regular backups of the database if using SQLite/local Postgres

## What this project does *not* handle for you

- TLS/HTTPS termination — put this behind a reverse proxy (nginx, Caddy,
  a cloud load balancer) or platform (Render, Railway, Fly.io, etc.)
- Horizontal scaling / multi-instance login rate limiting — the built-in
  rate limiter is in-memory per-process; behind multiple backend replicas
  you'd want a shared store (e.g. Redis) instead
- Automated database backups
