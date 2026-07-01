# Our Archive

A cozy full-stack personal archive for movies, TV shows, and books. It is inspired by Letterboxd, but designed to feel more personal: a soft place to save what you watched or read, rate it, write down memories, and come back to them later.

The product direction is intentionally warm and romantic rather than heavy or overly dark, because this version is being made as a thoughtful archive experience for someone special.

## Features

- Register, log in, and log out with JWT authentication.
- Passwords are hashed with bcrypt.
- Add, edit, delete, and view archive entries.
- Save movies, TV shows, and books in one shared archive system.
- Store title, cover image, release year, rating, thoughts, completed date, and status.
- Search TMDB for movies and TV metadata.
- Search Google Books for book metadata.
- View a dashboard with totals, average rating, recently added items, recently finished items, and highest-rated memories.
- Responsive React UI with a soft blush, cream, and cocoa visual style.
- REST API with controllers, routes, middleware, services, repositories, schemas, and shared types.

## Tech Stack

Frontend:

- React
- TypeScript
- React Router
- TanStack Query
- Tailwind CSS
- Framer Motion
- Lucide React

Backend:

- Node.js
- Express
- TypeScript
- Zod validation
- JWT authentication
- bcrypt password hashing

Persistence:

- Local JSON file storage
- No hosted database required
- Data saved under `apps/api/.data`

External APIs:

- TMDB API for movies and TV shows
- Google Books API for books

## Monorepo Structure

```text
apps/
  api/              Express API, local file repositories, services
  web/              React/Vite frontend
packages/
  shared/           Shared TypeScript types and constants
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Environment Files

Copy the example environment files:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

On Windows PowerShell:

```powershell
Copy-Item apps/api/.env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env
```

### 3. Configure the API Environment

Edit `apps/api/.env`:

```env
NODE_ENV=development
PORT=4000
CLIENT_ORIGIN=http://localhost:5173

JWT_SECRET=replace-with-a-long-random-secret-at-least-32-characters
JWT_EXPIRES_IN=7d

TMDB_API_KEY=your-tmdb-api-key
GOOGLE_BOOKS_API_KEY=your-google-books-api-key
```

The app is configured for local-only storage. Data is saved in:

```text
apps/api/.data/users.json
apps/api/.data/entries.json
```

That folder is ignored by Git, so your personal archive data will stay on your machine and will not be pushed to GitHub.

### 4. Configure the Web Environment

Edit `apps/web/.env`:

```env
VITE_API_URL=http://localhost:4000/api
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p
```

### 5. Start Development

Run the frontend and backend together:

```bash
npm run dev
```

Default local URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:4000/api`

## Useful Scripts

- `npm run dev`: run the web and API apps together.
- `npm run build`: build shared types, API, and web app.
- `npm run lint`: lint all workspaces.
- `npm run typecheck`: type-check all workspaces.
- `npm run format`: format the repository with Prettier.

## API Overview

Health:

- `GET /api/health`

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Entries:

- `GET /api/entries`
- `POST /api/entries`
- `GET /api/entries/:id`
- `PATCH /api/entries/:id`
- `DELETE /api/entries/:id`
- `GET /api/entries/recent`
- `GET /api/entries/highest-rated`

Metadata search:

- `GET /api/search/movies?q=...`
- `GET /api/search/tv?q=...`
- `GET /api/search/books?q=...`

Archive and search routes require a JWT bearer token.

## Local Data Storage

The API stores local data in JSON files:

- `apps/api/.data/users.json`: account identity and hashed passwords.
- `apps/api/.data/entries.json`: movies, TV shows, books, ratings, thoughts, and metadata.

These files are created automatically when you register or add an archive item.

## Seeing Your Data

During local development, data can be viewed in two ways:

1. In the app after logging in.
2. By opening `apps/api/.data/users.json` or `apps/api/.data/entries.json`.

## Deployment Notes

This project is currently configured for local personal use. If it is deployed later, the persistence layer should be revisited because local JSON files are not suitable for multi-device production hosting.

Possible future deployment targets:

- Frontend: Vercel
- Backend: Railway or Render

Production environment variables should be configured in the hosting dashboards. Do not commit real `.env` files or API keys.

For production, set:

```env
NODE_ENV=production
JWT_SECRET=your-production-jwt-secret
TMDB_API_KEY=your-tmdb-api-key
GOOGLE_BOOKS_API_KEY=your-google-books-api-key
CLIENT_ORIGIN=your-frontend-url
```

## Project Status

Completed so far:

- Monorepo setup
- Express API structure
- Authentication
- Local JSON persistence
- Archive CRUD API
- Metadata search API
- React app shell
- Cute responsive visual redesign
- Dashboard
- Movies, TV shows, and books archive flows
