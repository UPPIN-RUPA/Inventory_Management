# Inventory Management Frontend

Inventory Management Frontend is a React + Vite dashboard for interacting with the companion inventory management backend.

It gives users a clear browser interface for viewing products, stock levels, sales, and stock movement history, while also supporting authenticated admin actions such as product updates, inventory creation, restocks, and sales recording.

## What The App Does

The frontend connects directly to the backend API and provides one place to:

- view inventory-related datasets
- filter products and sales
- monitor low-stock and out-of-stock states
- create and update products
- create inventory records
- restock existing inventory
- record product sales
- review stock movement history

It turns the backend into a usable operational dashboard instead of requiring direct API calls.

## How The App Helps

This frontend helps by making inventory operations faster and easier to understand.

It:

- gives immediate visibility into product and inventory data
- reduces the need to test write flows manually in Swagger or curl
- keeps common actions close to the data they affect
- shows health, operational data, and audit information in one UI
- makes the backend more presentation-ready as a complete full-stack project

## Core Features

- backend health check
- products list with name and category filtering
- inventory views for all, low-stock, and out-of-stock items
- sales list with date filters
- stock movement history
- create product
- update product
- delete product
- create inventory
- restock inventory
- delete inventory
- record sale
- inline product actions
- inline inventory actions
- saved backend URL and credentials in `localStorage`
- loading indicators and inline error handling

## User Experience Highlights

### Config Panel

The app allows the user to point the UI at a backend URL and store local credentials.

This is useful for:

- local development
- switching environments
- keeping repeated testing convenient between page reloads

### Command Deck

The command area exposes write actions directly in the UI.

Instead of leaving the dashboard to call APIs manually, users can:

- create products
- update products
- create inventory
- record sales
- restock stock levels

### Dataset Panels

The dataset panels surface the main operational views:

- products
- inventories
- sales
- stock movements

This keeps read operations and write actions in the same application flow.

### Inline Table Actions

Products and inventory rows include inline actions so the most common workflows do not require hunting through forms.

Examples:

- edit or delete a product from its row
- restock or delete inventory from its row

## Tech Stack

- React
- TypeScript
- Vite
- CSS

## Project Structure

```text
src/
  components/
    CommandDeck.tsx
    ConfigPanel.tsx
    DatasetPanels.tsx
    HeroSection.tsx
    MetricsPanel.tsx
    PaginationControls.tsx
    ToastLayer.tsx
  App.tsx
  lib.ts
  main.tsx
  styles.css
  types.ts
```

## Backend Dependency

This app is built to work with the companion inventory backend.

Expected local backend:

- API base URL: `http://localhost:8080`

It also aligns with the backend’s local CORS configuration for `http://localhost:5173`.

## Default Local Settings

The frontend starts with these defaults:

- backend URL: `http://localhost:8080`
- username: `admin`
- password: `admin123`

These match the backend’s local development defaults.

The app stores these values in browser `localStorage` so they persist across refreshes. The UI also provides a reset action to restore defaults.

## Environment Configuration

To set a default backend target for local development:

```bash
cp .env.example .env
```

Then set:

```bash
VITE_API_BASE_URL=http://localhost:8080
```

## Run Locally

Start the backend first. For the companion backend, the simplest option is:

```bash
sh ./run-dev.sh
```

Then start the frontend:

```bash
npm install
npm run dev
```

Open:

- `http://localhost:5173`

## Build

```bash
npm run build
```

## Why This Frontend Is Useful

This project is useful as:

- a practical admin dashboard
- a frontend counterpart to the backend API
- a better local testing surface than manual API calls
- a portfolio example of full-stack alignment
- a React app with real CRUD, filtering, auth handling, and operational UI states

## Summary

Inventory Management Frontend turns the inventory backend into a usable browser application. It helps users monitor stock, manage products, perform operational write actions, and review inventory history without leaving the UI.
