# Job Application Tracker

Full-stack job application pipeline tracker built with **React.js**, **Express.js**, **MySQL**, and **Docker**.

## Features

- **Kanban & Table Views**: Track applications across Wishlist, Applied, Interview, Offer, and Rejected stages with drag-and-drop and mobile-friendly layouts.
- **Search, Filter & Sort**: Filter roles by company, title, location, notes, or pipeline stage.
- **Media Attachments**: Attach company images or PDF/DOC/TXT files (local disk or private AWS S3 bucket with presigned URLs).
- **JSON & CSV Import/Export**: Back up or import application lists with merge or replace modes.
- **Light & Dark Theme**: Toggleable Editorial Stationery theme saved across sessions.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js 19, Vite 6, Tailwind CSS v4 |
| Backend | Node.js 22, Express.js 5, `mysql2`, `multer`, AWS SDK v3 |
| Database | MySQL 8 (auto-initialized schema on startup) |
| Containers | Docker & Docker Compose (multi-stage Nginx + Node 22 Alpine + MySQL 8) |
| Testing | Vitest (frontend & backend unit tests) |

## Quick Start

### Option 1: Docker (Recommended)

```bash
docker compose up --build
```

- **App**: `http://localhost:8081` (Nginx serves React and proxies `/api/*` to Express)
- **MySQL (optional DBeaver port)**: `localhost:3308` (`root` / `devpassword`)
- **Stop containers** (keeps data): `docker compose down`

### Option 2: Local Development

1. Start MySQL on `localhost:3306`, copy `server/.env.example` to `server/.env`, and fill in your DB credentials.
2. Install dependencies and start both frontend and backend:

```bash
npm run install:all
npm run dev
```

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:4000`

## Project Overview

```text
├── client/             # React.js UI + multi-stage Nginx Dockerfile
├── server/             # Express.js REST API + MySQL pool + local/S3 storage
└── docker-compose.yml  # Runs MySQL, Express API, and Nginx frontend together
```

## Tests & Production Build

```bash
npm test       # Run frontend and backend Vitest suites
npm run build  # Build production frontend bundle in client/dist/
```

## Cloud Architecture (AWS 3-Tier)

Pre-configured for deployment on AWS: **CloudFront + S3** (React UI), **EC2** (Dockerized Express.js API), **RDS MySQL** (TLS/SSL enabled), and a **private S3 bucket** (EC2 IAM Role + presigned URLs for media attachments).
