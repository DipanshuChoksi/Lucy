# Lucy — Developer Assistant Platform

A full-stack developer learning and knowledge-management platform with a Next.js web client and an Express/BullMQ backend. Lucy ingests YouTube videos, extracts transcripts, generates structured markdown notes using LLMs, and stores them in your GitHub repository (e.g., an Obsidian vault) or AWS S3 bucket, with a built-in dashboard and note reader/editor.

## Features

- **YouTube Video Ingestion:** Submit a YouTube URL to fetch its transcript and asynchronously generate structured markdown notes via a Redis-backed BullMQ worker.
- **Configurable LLM & Prompts:** Choose between Gemini or a local LLM endpoint, customize your tech stack context and system prompt, and store per-user encrypted API keys.
- **Flexible Storage:** Automatically push generated notes to a configured GitHub repository or AWS S3 bucket.
- **Note Reader & Editor:** Browse, read, and edit generated notes directly in the web client using BlockNote and Markdown.
- **Authentication & Security:** Email/password (Argon2) and Google OAuth authentication, JWT sessions, CSRF protection, and Redis-backed rate limiting.

## Architecture & Tech Stack

- **Client (`client/`):** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, BlockNote, React Hook Form, Zod
- **Server (`server/`):** Node.js, Express, TypeScript, Prisma ORM, Pino, Zod, Jest
- **Database & Queue:** PostgreSQL, Redis, BullMQ
- **Integrations:** Google Gemini (`@google/generative-ai`), GitHub API, AWS S3 (`@aws-sdk/client-s3`)

### Project Structure

```text
Lucy/
├── client/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages & layouts
│   │   ├── components/      # Shared UI and auth components
│   │   ├── context/         # React context (UserContext)
│   │   ├── features/        # Feature modules (dashboard, reader, settings, youtube)
│   │   └── lib/             # API client utilities
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/          # Redis configuration
│   │   ├── constants/       # Env, HTTP status, and LLM constants
│   │   ├── controllers/     # Request handling (auth, notes, settings, youtube)
│   │   ├── errors/          # Custom application errors
│   │   ├── lib/             # Prisma client and Pino logger
│   │   ├── middlewares/     # Auth, CSRF, rate limiting, validation, error handling
│   │   ├── prisma/          # Prisma schema and migrations
│   │   ├── queues/          # BullMQ queue definitions (video.queue.ts)
│   │   ├── routes/          # Express API routes (/api/auth, /api/notes, /api/settings, /api/youtube)
│   │   ├── services/        # Business logic (auth, content, LLM, notes, storage, youtube, usage)
│   │   ├── utils/           # Auth, encryption, response, and async helpers
│   │   ├── validators/      # Zod request validators
│   │   ├── workers/         # BullMQ worker processors (video.worker.ts)
│   │   ├── app.ts           # Express app setup
│   │   ├── server.ts        # HTTP server entry point
│   │   └── worker.ts        # Background worker entry point
│   ├── .env.example
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v20+)
- PostgreSQL
- Redis

### Server Setup

1. Navigate to the server directory and install dependencies:
   ```bash
   cd server
   npm install
   ```

2. Configure environment variables by copying `.env.example` to `.env` and filling in your values:
   ```bash
   cp .env.example .env
   ```
   Key variables include `DATABASE_URL`, `REDIS_HOST`/`REDIS_PORT` (or `REDIS_URL`), `JWT_SECRET_KEY`, `CSRF_SECRET`, `ENCRYPTION_KEY`, `GEMINI_API_KEY`, and `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`.

3. Push the Prisma schema to your PostgreSQL database:
   ```bash
   npx prisma db push
   ```

4. Start the API server and the background worker (in separate terminals):
   ```bash
   npm run dev
   ```
   ```bash
   npm run dev:worker
   ```

### Client Setup

1. Navigate to the client directory and install dependencies:
   ```bash
   cd client
   npm install
   ```

2. Start the Next.js development server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.
