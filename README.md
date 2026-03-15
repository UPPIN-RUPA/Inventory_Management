# Inventory Management

This is a Vite + React app for the Spring Boot inventory backend in:

`/Users/rupa_uppin/Documents/New project/Inventory_Management_backend`

It talks directly to the backend API and works with the backend's default local CORS settings for `http://localhost:5173`.

## Run Locally

Start the backend first. The H2 dev profile is the easiest option:

```bash
cd /Users/rupa_uppin/Documents/New\ project/Inventory_Management_backend
sh ./run-dev.sh
```

Then install dependencies and run the frontend:

```bash
cd /Users/rupa_uppin/Documents/New\ project/Inventory_Management_frontend
cp .env.example .env
npm install
npm run dev
```

Open:

- `http://localhost:5173`

## Default Local Settings

The app starts with:

- backend URL: `http://localhost:8080`
- username: `admin`
- password: `admin123`

These match the backend's local `dev` defaults.

If you want the frontend to start with a different backend target, set `VITE_API_BASE_URL` in `.env`:

```bash
VITE_API_BASE_URL=http://localhost:8080
```

The frontend saves the backend URL, username, and password in browser `localStorage`, so they persist across page reloads. Use the `Reset defaults` button in the UI to restore the local defaults.

## Features

- backend health check
- product list with name/category filters
- inventory views for all, low-stock, and out-of-stock
- sales list with date filters
- stock movement audit history
- create product
- create inventory
- record sale
- restock inventory
- update product
- delete product
- delete inventory
- autofill update and sale forms from the selected product
- autofill restock reason text from the selected inventory context
- inline product row actions for edit and delete
- inline inventory row actions for restock and delete
- Vite-based React structure with TypeScript entrypoints
- componentized React structure instead of a single large `App.tsx`
- per-panel loading indicators and inline error banners for API failures

Write actions use HTTP Basic authentication.
