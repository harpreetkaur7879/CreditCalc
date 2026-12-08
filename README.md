# CreditCalc – Loan EMI Calculator

**Live Demo:** https://credit-calc-one.vercel.app/

A full-stack **Loan EMI Calculator** built with **React, Node.js, Express, and PostgreSQL**. The backend is the single source of truth for all financial calculations using exact decimal arithmetic (`decimal.js`), input validation (`zod`), and persistent storage (`knex` + PostgreSQL).

---

## Tech Stack

- **Frontend:** React 19, Vite 8, CSS
- **Backend:** Node.js, Express 4, Zod 4, `decimal.js`
- **Database:** PostgreSQL, Knex.js
- **Security & Tooling:** Helmet, CORS, `express-rate-limit`, Jest, Supertest, Vitest

---

## Features

- Calculate **Monthly EMI**, **Total Interest**, and **Total Amount Payable** (tenure in months or years)
- Exact base-10 arithmetic with `decimal.js` (no floating-point rounding errors)
- Client-side & server-side input validation
- Paginated calculation history stored in PostgreSQL
- Security middleware: Helmet, CORS allow-list, rate limiting, and 10 KB JSON body limit

---

## Project Structure

```text
creditcalc-loan-emi-calculator/
├── backend/          # Express REST API, Knex migrations, Jest tests
├── frontend/         # React + Vite SPA
├── docs/             # Postman collection & screenshots
└── docker-compose.yml
```

---

## API Endpoints

Base path: `/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | API & PostgreSQL health check |
| `POST` | `/emi/calculate` | Validate input, calculate EMI, and save to DB |
| `GET` | `/emi/history` | Get paginated calculation history |
| `GET` | `/emi/history/:id` | Get a single calculation by UUID |

---

## Local Setup

### 1. Backend
```bash
cd backend
cp .env.example .env
# Update DATABASE_URL in .env with your PostgreSQL connection string
npm install
npm run db:migrate
npm run dev
```
Runs on `http://localhost:4000`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.

---

## Running Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test
```
