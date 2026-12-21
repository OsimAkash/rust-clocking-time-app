# CLOCKWISE

CLOCKWISE is a time-tracking and productivity app built with Laravel for Rust, Inertia, React, TypeScript, and Tailwind CSS.

## Features

- Account registration, login, and logout
- Project and task tracking
- Persistent start, pause, resume, and stop timer
- One active timer per user
- Timesheet submission and manager/admin review
- Weekly personal reports
- Timesheet review notifications
- Personal activity history, with admin-wide activity visibility

## Requirements

- Rust toolchain supported by the project
- Node.js `^22.18.0 || ^24.11.0 || >=26.0.0`
- A configured database (the local project setup defaults to SQLite)

## Run locally

Install frontend dependencies, then run migrations and start the application:

```powershell
npm install
cargo run -- migrate
npm run dev:vite
```

In another terminal:

```powershell
cargo run -- serve --port 8001
```

Open `http://127.0.0.1:8001`. If port 8000 is available, the server can use its default port instead. Configure `APP_URL` to match the server URL used by Vite.

## Verification

```powershell
cargo test
npm run types:check
npm run build
```
