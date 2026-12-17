# LeadNest CRM

LeadNest is a full-stack lead management application built with React, Express,
and MongoDB. It supports public lead submissions and a protected administrator
workspace for reviewing, updating, filtering, and converting leads.

## Features

- Public lead submission from `/public-lead`, with no account required
- Single-administrator accounts protected by an invite code
- JWT-based administrator sign-in and account deletion
- Lead management with search, status/source filters, sorting, pagination, and deletion
- Lead status pipeline: `new`, `contacted`, and `converted`
- Optional follow-up dates and overdue follow-up tracking
- Admin notes on lead detail pages
- Dashboard totals, conversion rate, and status/source charts
- Validation, Helmet security headers, CORS, request limits, and rate limiting
- Responsive React UI with loading, empty, and error states

## Technology

| Area | Technology |
|---|---|
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS 4, Axios, Recharts |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens and bcryptjs |

## Repository structure

```text
client/
  components/    Shared lead, authentication, and layout components
  context/       Frontend authentication state
  pages/         Authentication, dashboard, and lead pages
  services/      Axios API clients
  src/           App routes and React entry point
  public/        Static assets

server/
  src/
    config/      MongoDB connection
    controllers/ Auth and lead request handlers
    middlewares/ JWT authorization and request validation
    models/      Admin, user, and lead schemas
    routes/      REST API route definitions
    scripts/     Initial administrator creation script
  test/          Node.js API tests
```

## Prerequisites

- Node.js and npm
- MongoDB running locally or a MongoDB Atlas connection string

## Local setup

Run the API and client in separate terminals.

### 1. Configure and start the server

```powershell
cd server
npm install
Copy-Item .env.example .env
```

On macOS or Linux:

```bash
cp .env.example .env
```

Set these values in `server/.env`:

| Variable | Required | Purpose |
|---|---:|---|
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign and verify JWTs |
| `PORT` | No | API port; defaults to `5000` |
| `CLIENT_URL` | Recommended | Allowed browser origin; use `http://localhost:5173` locally |
| `ADMIN_SIGNUP_CODE` | For UI signup | Invite code required to create the sole administrator |
| `ADMIN_NAME` | For bootstrap script | Initial administrator name |
| `ADMIN_EMAIL` | For bootstrap script | Initial administrator email |
| `ADMIN_PASSWORD` | For bootstrap script | Initial administrator password |

ADMIN_SIGNUP_CODE=roshan123456789987654321


Create the initial administrator through the signup page by setting
`ADMIN_SIGNUP_CODE`, or bootstrap it from `ADMIN_NAME`, `ADMIN_EMAIL`, and
`ADMIN_PASSWORD`:

```powershell
npm run create-admin
```

Only one administrator may exist. If one already exists, the signup page and
bootstrap script will reject the creation attempt.

Start the API:

```powershell
npm run dev
```

The API root is `http://localhost:5000/`, and the REST API is under
`http://localhost:5000/api`.

### 2. Configure and start the client

In another terminal:

```powershell
cd client
npm install
Copy-Item .env.example .env
npm run dev
```

On macOS or Linux:

```bash
cp .env.example .env
```

The default `VITE_API_URL` in `.env.example` is
`http://localhost:5000/api`. The Vite configuration also proxies `/api` to
`http://localhost:5000` when `VITE_API_URL` is unset.

Open `http://localhost:5173`.

## Using the application

1. Open `/public-lead` to submit a lead without an account.
2. Open `/login` for administrator sign-in.
3. Create the administrator through `/signup` with the configured
   `ADMIN_SIGNUP_CODE`.
   
4. Use `/dashboard` for totals and charts.
5. Use `/leads` to search, filter, paginate, add, update, or delete leads.
6. Open `/leads/:id` to change status/follow-up date and manage notes.

The logged-in administrator can delete its own account from the dashboard
profile area. The existing administrator must be deleted before another one
can be created.

## API reference

Base URL:

```text
http://localhost:5000/api
```

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/auth/signup` | Public | Create the sole administrator; requires `adminCode` |
| `POST` | `/auth/login` | Public | Sign in as administrator and receive a JWT |
| `GET` | `/auth/me` | Authenticated | Return the current account |
| `DELETE` | `/auth/me` | Administrator | Delete the signed-in administrator |
| `POST` | `/leads/public` | Public | Submit a lead without authentication |
| `POST` | `/leads` | Authenticated | Submit a lead as an existing account |
| `GET` | `/leads/my` | Existing user account | Return leads created by that user |
| `GET` | `/leads` | Administrator | List, search, filter, and paginate leads |
| `GET` | `/leads/stats` | Administrator | Return dashboard metrics and chart data |
| `GET` | `/leads/:id` | Administrator | Return one lead |
| `PATCH` | `/leads/:id` | Administrator | Update `status` and/or `followUpDate` |
| `DELETE` | `/leads/:id` | Administrator | Delete a lead |
| `POST` | `/leads/:id/notes` | Administrator | Add `{ "text": "Note" }` |
| `DELETE` | `/leads/:id/notes/:noteId` | Administrator | Delete a note |

Protected endpoints require:

```text
Authorization: Bearer <jwt>
```

The lead list supports `search`, `status`, `source`, `page`, `limit`,
`sortBy`, and `order`. Supported values are:

- Status: `new`, `contacted`, `converted`
- Source: `Website`, `Social Media`, `Referral`, `Other`
- Sort field: `createdAt`, `updatedAt`, `name`, `email`
- Order: `asc`, `desc`

Example public lead submission:

```powershell
curl.exe -X POST http://localhost:5000/api/leads/public `
  -H "Content-Type: application/json" `
  -d '{\"name\":\"Jane Doe\",\"email\":\"jane@example.com\",\"phone\":\"\",\"source\":\"Website\",\"message\":\"I need a CRM website\"}'
```

## Security behavior

- Administrator signup and login requests are limited to 20 attempts per 15 minutes
- Public lead submissions are limited to 50 attempts per hour
- General `/api` requests are limited to 200 requests per 15 minutes
- JSON request bodies are limited to 10 KB
- Admin invite codes are compared in constant time
- Passwords are hashed with bcrypt before storage
- Lead update payloads accept only status and follow-up date

## Scripts

Run each command in the corresponding directory.

| Directory | Command | Purpose |
|---|---|---|
| `server` | `npm run dev` | Start the API with nodemon |
| `server` | `npm start` | Start the API with Node.js |
| `server` | `npm run create-admin` | Create the initial administrator from environment variables |
| `server` | `npm test` | Run Node.js API tests |
| `client` | `npm run dev` | Start the Vite development server |
| `client` | `npm run build` | Create the production bundle |
| `client` | `npm run preview` | Preview the production bundle |
| `client` | `npm run lint` | Run ESLint |

## License

The server package declares the ISC license in `server/package.json`.
