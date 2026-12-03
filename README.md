# AlreadyHave — Household Inventory Management

WAF-I Project | PES University | React + Node.js + Express + MongoDB

---

## Prerequisites (Install these first)

1. **Node.js** → https://nodejs.org  (download LTS version)
2. **MongoDB** → Already installed at `C:\Program Files\MongoDB\Server\6.0\bin`

---

## First-Time Setup

1. Create `server\.env` by copying `server\.env.example` and updating `MONGO_URI` / `JWT_SECRET` if needed.
2. Open two terminals in PowerShell:

### Terminal 1 — Backend
```
cd D:\@project\server
npm install
npm run dev
```
Server runs at: http://localhost:5000

### Terminal 2 — Frontend
```
cd D:\@project\client
npm install
npm run dev
```
App opens at: http://localhost:5173

---

## Make sure MongoDB is running
```
net start MongoDB
```
Or open MongoDB Compass and connect to `mongodb://localhost:27017`

---

## Project Structure

```
D:\@project\
├── server\               ← Node.js + Express backend
│   ├── models\           ← Mongoose models (User, Item, Household)
│   ├── routes\           ← API routes (auth, items, household)
│   ├── middleware\       ← JWT auth middleware
│   ├── server.js         ← Express entry point
│   └── .env              ← Environment variables (PORT, MONGO_URI, JWT_SECRET)
│
└── client\               ← React (Vite) frontend
    └── src\
        ├── context\      ← AuthContext (global auth state)
        ├── components\   ← Navbar, ProtectedRoute
        └── pages\        ← Landing, Auth, Dashboard, Inventory,
                              AddItem, Alerts, DontBuyList, Settings
```

## API Endpoints

| Method | Route                     | Description              |
|--------|---------------------------|--------------------------|
| POST   | /api/auth/register        | Register new user        |
| POST   | /api/auth/login           | Login                    |
| GET    | /api/auth/me              | Get current user         |
| GET    | /api/items                | Get all household items  |
| GET    | /api/items/expiring       | Items expiring in 7 days |
| GET    | /api/items/dont-buy       | Items above min stock    |
| POST   | /api/items                | Add new item             |
| PUT    | /api/items/:id            | Update item              |
| PATCH  | /api/items/:id/consume    | Decrement quantity by 1  |
| DELETE | /api/items/:id            | Delete item              |
| POST   | /api/household/create     | Create household         |
| POST   | /api/household/join       | Join via invite code     |
| GET    | /api/household/me         | Get household info       |
| POST   | /api/household/leave      | Leave household          |
