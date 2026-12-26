# HealthMate — Advanced AI Health Advisor

## Overview
Advanced demo app with:
- Multi-page frontend
- Secure Express backend with SQLite persistence
- JWT auth, bcrypt password hashing
- Admin role and tips management
- OpenAI proxy endpoint (server reads OPENAI_API_KEY from .env)

## Quick setup
1. Clone/copy project to folder.
2. `cd` into project root.
3. `npm install`
4. Copy `.env.example` to `.env` and fill:
   - `OPENAI_API_KEY=sk-...`
   - `JWT_SECRET` set to a strong random string
5. Start server:
   - `npm start` (or `npm run dev` with nodemon)
6. Open: `http://localhost:3000/`

## Security & production notes
- **Never** expose `OPENAI_API_KEY` in frontend.
- Protect admin endpoints further (rate limiting, IP allowlist).
- For production persist SQLite to a proper DB (Postgres).
- Use HTTPS and strong secrets (JWT_SECRET).
- Implement proper user deletion server-side if required.

## Extending
- Add email verification, password reset
- Add server-side account deletion endpoint
- Move to serverless functions (Vercel) and store key in environment variables
