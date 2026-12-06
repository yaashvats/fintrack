# FinTrack - Personal Finance & Expense Management System

A MERN full-stack app to record income and expenses, set monthly budgets, track savings goals and understand spending through charts and reports.

## Features
- Signup / login / logout (JWT + bcrypt), protected routes, role field (`user` / `admin`) with `requireRole` middleware
- Transactions: add, edit, delete, categorize (income / expense), search, filter by type / category / date, pagination
- Monthly budgets per category with progress bars and over-budget alerts
- Dashboard: income / expense / balance, spending-by-category pie chart, 6-month trend bar chart
- **Extra feature 1:** Savings goals with contributions and progress tracking
- **Extra feature 2:** CSV report export (respects the active filters)
- Frontend + backend validation, responsive UI, light/dark theme (follows system)

## Tech stack
React (Vite), React Router, Axios, Recharts - Node.js, Express 5 - MongoDB (Mongoose) - JWT auth

## Project structure
```
server/   Express API (models, routes, middleware)
client/   React app (pages, components, context)
```

## Database schema
- **User**: name, email (unique), password (hashed), role
- **Transaction**: user, type, amount, category, date, note
- **Budget**: user, month (YYYY-MM), category, limit (unique per user+month+category)
- **Goal**: user, title, targetAmount, savedAmount, deadline

## API endpoints (all except auth need `Authorization: Bearer <token>`)
| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | /api/auth/register, /api/auth/login | Signup, login |
| GET | /api/auth/me | Current user |
| GET/POST | /api/transactions | List (filters, pagination) / create |
| PUT/DELETE | /api/transactions/:id | Update / delete |
| GET | /api/transactions/export | CSV report |
| GET/POST | /api/budgets | List with spent amounts / create-or-update |
| DELETE | /api/budgets/:id | Delete |
| GET/POST | /api/goals | List / create |
| PUT/DELETE | /api/goals/:id | Update / delete |
| POST | /api/goals/:id/contribute | Add savings |
| GET | /api/analytics/summary?month=YYYY-MM | Totals, category split, 6-month trend |

## Run locally
Requirements: Node 18+, a MongoDB Atlas cluster (or local MongoDB).

```bash
# 1. Backend
cd server
npm install
cp .env.example .env        # then edit MONGO_URI and JWT_SECRET
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd client
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm run dev                 # http://localhost:5173
```

## Deploy
1. **Database** - MongoDB Atlas: create free M0 cluster, add a database user, allow network access `0.0.0.0/0`, copy the connection string.
2. **Backend** - Render: New > Web Service > connect the GitHub repo. Root Directory `server`, Build `npm install`, Start `npm start`. Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL, no trailing slash).
3. **Frontend** - Vercel: Import the repo. Root Directory `client`, Framework Vite. Env var: `VITE_API_URL` = your Render URL (no trailing slash). Deploy.
4. Update `CLIENT_URL` on Render with the final Vercel URL and redeploy the backend.
