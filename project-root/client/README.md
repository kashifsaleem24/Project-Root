# Client

Minimal React (Vite) frontend for the Tasks API.

## Run

Start the server first (defaults to `http://localhost:3001`).

```zsh
cd server
npm install
npm run start
```

Then start the client:

```zsh
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

Server persistence: data is stored in `server/data/db.json` by default.

- Non-admin demo login: any username/password is accepted.
- Admin login: `admin` / `admin@091`.

- Login uses `POST /auth/login`.
- Tasks use `GET/POST/DELETE /tasks` with Bearer token.
