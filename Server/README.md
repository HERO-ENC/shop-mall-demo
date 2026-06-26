# Shop Mall Server

Shopping mall demo backend built with **Node.js + Express + MongoDB (Mongoose)**.

## Tech Stack

- Node.js (ES Modules)
- Express 5
- MongoDB / Mongoose
- JWT authentication
- bcryptjs password hashing

## Getting Started

### 1. Install dependencies

```bash
cd Server
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and adjust as needed.

### 3. Seed sample products (optional)

```bash
npm run seed
```

### 4. Run server

```bash
npm run dev    # development with nodemon
npm start      # production mode
```

Server runs at `http://localhost:5000`.

## API Endpoints

| Method | Endpoint              | Description              |
| ------ | --------------------- | ------------------------ |
| GET    | `/api/health`         | Health check             |
| GET    | `/api/products`       | List products            |
| GET    | `/api/products/:id`   | Get product              |
| POST   | `/api/products`       | Create product           |
| PUT    | `/api/products/:id`   | Update product           |
| DELETE | `/api/products/:id`   | Delete product           |
| POST   | `/api/users`          | Register user            |
| PATCH  | `/api/users/:id/role` | Update user role (admin) |
| POST   | `/api/auth/login`     | Login                    |
| GET    | `/api/auth/me`        | Get current user (JWT)   |

## Promote User to Admin

```bash
npm run promote-admin -- "User Name"
npm run promote-admin -- --email user@example.com
```

Or in MongoDB:

```javascript
db.users.updateOne({ email: "user@example.com" }, { $set: { user_type: "admin" } })
```
