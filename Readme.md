# LeadNest CRM

LeadNest is a full-stack lead management application. Visitors can submit a
lead without creating an account, and the administrator can review and manage
those leads from a protected dashboard.

## Features

- **Public lead form**: submit a name, email, optional phone number, source,
  and message without signing in. The form confirms that the admin received
  the request.
- **Single administrator account**: only one admin can exist at a time.
  Admin signup requires an invite code and is blocked while an admin account
  exists. The signed-in admin can delete their own account from the dashboard
  profile before a replacement is created.
- **Lead management**: view, search, filter, sort, update, and delete leads.
- **Lead pipeline**: track leads as `new`, `contacted`, or `converted`.
- **Follow-ups**: set follow-up dates and add or delete admin notes.
- **Dashboard analytics**: view lead totals, conversion rate, overdue
  follow-ups, and charts grouped by status and source.
- **Request protection**: input validation, JWT authentication for protected
  routes, Helmet, configured CORS, request-size limits, and rate limits for
  API, authentication, and lead-submission requests.

## Tech stack

| Layer | Technologies |
|---|---|
| Client | React 19, Vite, Tailwind CSS 4, React Router, Axios, Recharts |
| Server | Node.js, Express 5 |
| Database | MongoDB with Mongoose |
| Authentication | JWT and bcryptjs |

## Project structure

```text
client/
  components/       Shared UI components
  context/          Authentication context
  pages/            Login, admin dashboard, and public lead form
  services/         API clients
  src/              App and entry point
server/
  src/
    config/         Database connection
    controllers/    Request handlers
    middlewares/    Authentication, validation, and error handling
    models/         Admin, user, and lead schemas
    routes/         Auth and lead API routes
    scripts/        Admin bootstrap script
  test/             Node.js API smoke tests
```

## Requirements

- Node.js and npm (use a Node.js release supported by the installed Vite 8
  version)
- MongoDB, either local or MongoDB Atlas

## Setup

### 1. Configure the server

```powershell
cd server
npm install
Copy-Item .env.example .env
```

On macOS/Linux, use `cp .env.example .env` instead of `Copy-Item`.

Edit `server/.env` and set the values:

| Variable | Required for | Description |
|---|---|---|
| `PORT` | Optional | API port; defaults to `5000` |
| `MONGODB_URI` | Server and admin bootstrap | MongoDB connection string |
| `JWT_SECRET` | Server | Secret used to sign and verify tokens |
| `CLIENT_URL` | Server | Allowed client origin, typically `http://localhost:5173` |
| `ADMIN_SIGNUP_CODE` | Admin signup | Invite code for creating an admin through the signup page |
| `ADMIN_NAME` | `npm run create-admin` | Name for the initial admin account |
| `ADMIN_EMAIL` | `npm run create-admin` | Email for the initial admin account |
| `ADMIN_PASSWORD` | `npm run create-admin` | Password for the initial admin account |

The server requires `MONGODB_URI` and `JWT_SECRET` to start. Either create the
first admin with the script below or start the server and use the admin signup
page with `ADMIN_SIGNUP_CODE`.

To create the initial admin from the configured `ADMIN_*` values:

```powershell
npm run create-admin
```

Start the API in its own terminal:

```powershell
npm run dev
```

The API listens on port `5000` by default.

### 2. Configure and run the client

In another terminal:

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

On macOS/Linux, use `cp .env.example .env`. The provided client example points
to `http://localhost:5000/api`. The Vite development server also proxies `/api`
to `http://localhost:5000` when `VITE_API_URL` is unset.

| Variable | Description |
|---|---|
| `VITE_API_URL` | API base URL; defaults to `/api` (proxied by Vite during development) |

Open `http://localhost:5173`.

### Using the app

- Select **Create Public Lead** on the login page to open the public form at
  `/public-lead`. No account is needed.
- Sign in as the administrator to open the dashboard.
- To create an admin through the app, use **Create admin account** on the login
  page. Admin signup requires `ADMIN_SIGNUP_CODE` and is available only when no
  admin exists.
- To replace an admin, use **Delete administrator** in the dashboard profile.
  After deletion, create the replacement through the signup page or the admin
  bootstrap script.

## API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/signup` | Public; admin invite code required | Create the single admin account |
| `POST` | `/auth/login` | Public; admin only | Sign in and receive a JWT |
| `GET` | `/auth/me` | Authenticated | Get the current account |
| `DELETE` | `/auth/me` | Admin | Delete the signed-in admin account |
| `POST` | `/leads/public` | Public | Submit a lead without an account |
| `POST` | `/leads` | Authenticated | Submit a lead as an authenticated account |
| `GET` | `/leads/my` | User token | List leads associated with the current user |
| `GET` | `/leads` | Admin | List leads; supports `search`, `status`, `source`, `page`, `limit`, `sortBy`, and `order` |
| `GET` | `/leads/stats` | Admin | Get dashboard totals and chart data |
| `GET` | `/leads/:id` | Admin | Get a lead |
| `PATCH` | `/leads/:id` | Admin | Update the lead status and follow-up date |
| `DELETE` | `/leads/:id` | Admin | Delete a lead |
| `POST` | `/leads/:id/notes` | Admin | Add a note with `{ "text": "..." }` |
| `DELETE` | `/leads/:id/notes/:noteId` | Admin | Delete a note |

Protected endpoints require an `Authorization: Bearer <token>` header. New
user signup and user login are disabled; the public lead endpoint is the
unauthenticated submission flow. The `/leads/my` route remains for existing
user accounts.

Example public submission:

```bash
curl -X POST http://localhost:5000/api/leads/public \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","phone":"","source":"Website","message":"I need a website"}'
```

The supported lead sources are `Website`, `Social Media`, `Referral`, and
`Other`.

## Scripts

| Directory | Command | Purpose |
|---|---|---|
| `server` | `npm run dev` | Start the API with nodemon |
| `server` | `npm run create-admin` | Create the initial admin from environment variables |
| `server` | `npm test` | Run server tests |
| `client` | `npm run dev` | Start the Vite development server |
| `client` | `npm run build` | Create the production client bundle |
| `client` | `npm run preview` | Preview the production bundle |
| `client` | `npm run lint` | Run ESLint |

## License

The server package declares the ISC license in `server/package.json`.
