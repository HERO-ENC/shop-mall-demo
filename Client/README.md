# Shop Mall Client

Shopping mall demo frontend built with **Vite + React**, connected to the `Server` backend (Express + MongoDB).

## Tech Stack

- React 19
- Vite
- React Router
- Axios

## Project Structure

```
Client/
├── src/
│   ├── api/           # API client and endpoints
│   ├── components/    # Shared UI components
│   ├── context/       # Auth context
│   ├── pages/         # Route pages
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── .env / .env.example
└── vite.config.js     # /api → http://localhost:5000 proxy
```

## Getting Started

### 1. Install dependencies

```bash
cd Client
npm install
```

### 2. Run dev server

```bash
npm run dev
```

Runs at `http://localhost:5173`.

> Start the `Server` first for product and auth data: `cd Server && npm run dev`

### 3. Build / preview

```bash
npm run build
npm run preview
npm run lint
```

## Environment Variables

| Variable       | Default | Description                          |
| -------------- | ------- | ------------------------------------ |
| `VITE_API_URL` | `/api`  | API base path (proxied in dev mode) |
