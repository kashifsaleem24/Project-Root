# Server (Auth + Tasks)

Node.js + Express API with JWT Authentication/Authorization and simple task management.

## Requirements covered

- Predefined admin user:
  - Username: `admin`
  - Password: `admin@091`
- Normal users:
  - Can register + login
  - Can create tasks
  - Can view only their own tasks
- Admin user:
  - Can view all tasks
  - Can delete any task
- Task model:
  - `title` (required)
  - `description` (optional)
  - `createdBy` (username)

## Setup

```zsh
cd server
npm install
cp .env.example .env
npm run start
```

Server runs on `http://localhost:3001` by default.

Data is persisted to `server/data/db.json` by default (override with `DATA_DIR`).

## API

### Auth

- `POST /auth/register` `{ "username": "alice", "password": "pass123" }`
- `POST /auth/login` `{ "username": "alice", "password": "pass123" }`
- Demo note: for non-admin users, any username/password is accepted; if the user doesn't exist yet it is created on first login.
- Admin login:
  - `POST /auth/login` `{ "username": "admin", "password": "admin@091" }`

### Tasks (Bearer token required)

- `POST /tasks` `{ "title": "My task", "description": "optional" }`
- `GET /tasks`
  - Admin: returns all tasks
  - Normal: returns only own tasks
- `DELETE /tasks/:id` (optional)
  - Admin: can delete any task
  - Normal: can delete only own task

## Quick smoke test

