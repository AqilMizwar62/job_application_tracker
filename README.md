# Job Application Tracker

Full-stack app for tracking job applications across **Wishlist**, **Applied**, **Interview**, **Offer**, and **Rejected** stages using React.js, Express.js, and MySQL.

## Features

- **Kanban Board & Table View**: Drag-and-drop cards with keyboard/button stage moves, plus a sortable table view that stacks cleanly on mobile.
- **Search, Filter & Sort**: Filter applications by company, role, location, notes, or pipeline stage.
- **MySQL Persistence**: Automatic database and table creation on server startup through a Node.js and Express.js REST API.
- **JSON & CSV Import/Export**: Download backups or import spreadsheets using merge or replace mode.
- **Media & File Attachments**: Attach company images or PDF/DOC/TXT files to any application (stored locally in `server/uploads/` or in an AWS S3 private bucket with presigned URLs).
- **Light & Dark Theme**: Toggleable Editorial Stationery theme saved across sessions.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend (`client/`) | React.js 19, Vite 6, Tailwind CSS v4 |
| Backend (`server/`) | Node.js, Express.js 5, `mysql2` |
| Database | MySQL (`job_application_tracker.applications`) |
| Containers | Docker & Docker Compose (Nginx multi-stage frontend, Node.js 22 Alpine API, MySQL 8.0) |
| Testing | Vitest (frontend & backend unit tests) |

## Project Structure

```text
job application tracker/
├── client/                  # React.js + Vite + Tailwind CSS UI
│   ├── .dockerignore
│   ├── Dockerfile           # Multi-stage build (Node 22 + Nginx Alpine)
│   ├── nginx.conf           # Serves dist/ and proxies /api to server:4000
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js       # Proxies /api to http://localhost:4000
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── constants/stages.js
│       ├── hooks/useFocusTrap.js
│       ├── utils/           # api.js, storage.js, importExport.js, importExport.test.js
│       └── components/      # Header, Toolbar, KanbanBoard, ApplicationTable, modals, icons
├── server/                  # Node.js + Express.js + MySQL API
│   ├── .dockerignore
│   ├── .env                 # Local MySQL credentials (ignored by Git)
│   ├── .env.example
│   ├── Dockerfile           # Node 22 Alpine API container
│   ├── package.json
│   ├── schema.sql
│   └── src/
│       ├── index.js         # Server entry point
│       ├── app.js           # Express middleware & route mounting
│       ├── config.js        # Environment config
│       ├── db.js            # MySQL pool & auto-schema setup
│       ├── mappers.js       # Row mapper (snake_case to camelCase)
│       ├── validation.js    # Request validation helpers
│       ├── validation.test.js
│       └── routes/applications.js
├── .gitignore
├── docker-compose.yml       # Orchestrates MySQL, Express API, and Nginx frontend
├── package.json             # Root scripts to run client & server together
└── README.md
```

## Quick Start

### 1. Configure MySQL

Start MySQL Server on `localhost:3306`, then copy `server/.env.example` to `server/.env` (if not already present) and enter your credentials:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=job_application_tracker
CORS_ORIGIN=http://localhost:5173

# File storage: "local" saves to server/uploads/, "s3" uploads to AWS S3
STORAGE_DRIVER=local
AWS_REGION=ap-southeast-1
AWS_S3_BUCKET=
```

The API server runs `CREATE DATABASE IF NOT EXISTS` and `CREATE TABLE IF NOT EXISTS` automatically on startup. If you prefer creating the table manually first, run `server/schema.sql` in **DBeaver** or **MySQL Workbench**.

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Run the App

```bash
npm run dev
```

- **Frontend (React.js)**: `http://localhost:5173`
- **Backend (Express.js API)**: `http://localhost:4000`

## Run with Docker

You can run the full 3-container stack (MySQL 8.0, Express.js API, and React + Nginx) without installing MySQL locally.

### Start the Stack

```bash
docker compose up --build
```

Add `-d` (`docker compose up -d --build`) to run containers in the background.

- **App (Nginx + React)**: `http://localhost:8081` (proxies `/api/*` to the `server` container on port `4000`)
- **MySQL 8.0**: runs on the internal Docker network as `db:3306` (also mapped to host port `localhost:3308` for DBeaver / MySQL Workbench)
- **Persistence**: database rows are stored in the `mysql_data` volume and uploaded attachments in the `uploads_data` volume

### Handy Docker Commands

| Command | Description |
|---|---|
| `docker compose ps` | Check container status and healthchecks |
| `docker compose logs -f server` | Follow Express.js API logs |
| `docker compose down` | Stop and remove containers (keeps volumes/data) |
| `docker compose down -v` | Stop containers and wipe volumes (fresh empty DB) |

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start both Express.js API and React.js frontend together |
| `npm run dev:client` | Start only the React.js frontend |
| `npm run dev:server` | Start only the Express.js backend (`node --watch`) |
| `npm test` | Run frontend and backend Vitest unit tests |
| `npm run build` | Build the production frontend bundle in `client/dist/` |

## REST API Endpoints

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/health` | Check MySQL connection health |
| `GET` | `/api/applications` | List applications (supports `?stage=` and `?search=`) |
| `POST` | `/api/applications` | Create a new application |
| `PUT` | `/api/applications/:id` | Update an application |
| `PATCH` | `/api/applications/:id/stage` | Move an application to another stage |
| `DELETE` | `/api/applications/samples` | Delete all `[Sample]` entries |
| `DELETE` | `/api/applications/:id` | Delete an application |
| `POST` | `/api/applications/:id/media` | Upload up to 5 images/files (max 10 MB each) |
| `GET` | `/api/applications/:id/media/:mediaId` | View or download an attached file (local stream or S3 presigned URL) |
| `DELETE` | `/api/applications/:id/media/:mediaId` | Delete an attached media file |
| `POST` | `/api/applications/import` | Merge or replace applications from JSON/CSV |

## Deployment (AWS 3-Tier)

This project is pre-configured for **CloudFront + S3 (React UI) + EC2 (Express.js) + RDS (MySQL with SSL) + Private S3 Media Bucket (IAM Role + presigned URLs)**.

See [AWS_DEPLOY.md](AWS_DEPLOY.md) for the complete step-by-step deployment guide.
