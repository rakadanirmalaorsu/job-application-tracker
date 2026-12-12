# 📋 Job Application Tracker

A full-stack **MERN** application that helps students and job seekers keep track of every job and internship application in one place — which company, which role, what stage it is at, and when to follow up.

## Problem it solves

When you apply to 20–50 companies, applications get lost across emails, LinkedIn and spreadsheets. You forget which ones replied, which interview is next, and when to follow up. This app gives each user a private dashboard with a clear status pipeline (**Wishlist → Applied → Interview → Offer / Rejected**) and reminders for follow-ups due this week.

---

## ✨ Features

- **User accounts:** register and log in with JWT authentication; passwords are hashed with bcrypt.
- **Private data:** each user only sees and edits their own applications (checked on the server).
- **CRUD:** add, view, edit and delete applications (company, role, status, location, job link, applied date, follow-up date, notes).
- **Quick status change:** change an application's status straight from the list.
- **Dashboard stats:** count per status; click a stat card to filter.
- **Follow-up reminders:** shows applications with a follow-up date in the next 7 days.
- **Search, sort and pagination:** search by company, role or location (debounced); sort by date, company or follow-up date.
- **Validation everywhere:** client-side checks for instant feedback, and server-side validation with `express-validator` plus Mongoose schema rules.
- **Consistent error handling:** one central Express error handler returns clean JSON for validation errors, bad IDs, duplicates, malformed JSON, 401/404 and unexpected errors.
- **Responsive UI:** works on mobile and desktop.

## 🛠 Technologies used

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router, Axios, Vite, plain CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Validation | express-validator, Mongoose schema validators |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI tool | Code0 VS Code extension |

## 🏗 Application architecture

```
┌──────────────┐   HTTP/JSON (Axios + JWT)   ┌─────────────────────────────┐   Mongoose   ┌──────────┐
│ React client │ ──────────────────────────▶ │ Express API                 │ ───────────▶ │ MongoDB  │
│ (Vite, 5173) │ ◀────────────────────────── │ routes → validate → auth →  │ ◀─────────── │          │
└──────────────┘                             │ controllers → errorHandler  │              └──────────┘
                                             └─────────────────────────────┘
```

**Request flow on the server:** `route` → `express-validator rules` → `validate` middleware → `protect` (JWT) middleware → `controller` → Mongoose model. Any thrown error goes to `errorHandler`, which always responds with `{ success: false, message, errors? }`.

```
job-tracker/
├── server/
│   ├── src/
│   │   ├── app.js                  # Express app (exported for tests)
│   │   ├── server.js               # Loads .env, connects DB, starts server
│   │   ├── config/db.js            # MongoDB connection
│   │   ├── models/                 # User, Application (Mongoose schemas)
│   │   ├── controllers/            # authController, applicationController
│   │   ├── routes/                 # authRoutes, applicationRoutes (+ validation rules)
│   │   ├── middleware/             # auth (JWT), validate, errorHandler
│   │   └── utils/                  # AppError, asyncHandler
│   └── tests/                      # Jest + Supertest API tests
├── client/
│   └── src/
│       ├── api/client.js           # Axios instance, JWT interceptor, API functions
│       ├── context/AuthContext.jsx # Logged-in user state
│       ├── pages/                  # AuthPage (login/register), Dashboard
│       └── components/             # Navbar, StatsBar, ApplicationForm, ApplicationList, ProtectedRoute
└── docs/screenshots/
```

### API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | – | Health check |
| POST | `/api/auth/register` | – | Create account → `{ token, user }` |
| POST | `/api/auth/login` | – | Log in → `{ token, user }` |
| GET | `/api/auth/me` | ✅ | Current user |
| GET | `/api/applications` | ✅ | List; query: `status`, `search`, `sort`, `page`, `limit` |
| GET | `/api/applications/stats` | ✅ | Counts by status + follow-ups due in 7 days |
| GET | `/api/applications/:id` | ✅ | Get one |
| POST | `/api/applications` | ✅ | Create |
| PUT | `/api/applications/:id` | ✅ | Update (partial) |
| DELETE | `/api/applications/:id` | ✅ | Delete |

### Data model

- **User:** `name`, `email` (unique), `password` (hashed, never returned), timestamps
- **Application:** `user` (ref), `company`, `role`, `status` (enum), `location`, `jobLink`, `appliedDate`, `followUpDate`, `notes`, timestamps

---

## ⚙️ Setup and installation

**Prerequisites:** Node.js 18+ and MongoDB (local install, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/<your-username>/job-application-tracker.git
cd job-application-tracker
npm run install:all          # installs server and client dependencies
```

Create the backend env file:

```bash
cd server
cp .env.example .env         # on Windows: copy .env.example .env
```

Edit `server/.env`:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/job-tracker      # or your Atlas connection string
JWT_SECRET=some-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

## ▶️ Running the application

Open two terminals from the project root:

```bash
# Terminal 1 – backend (http://localhost:5000)
npm run server

# Terminal 2 – frontend (http://localhost:5173)
npm run client
```

Open **http://localhost:5173**, create an account and start adding applications. In development, Vite forwards `/api` calls to the backend, so no extra configuration is needed.

### Running tests

```bash
npm test
```

The tests start an in-memory MongoDB (`mongodb-memory-server`), so they never touch your real database. (The first run downloads a MongoDB binary, which takes a minute.) They cover:

- register, login, duplicate email, input validation, invalid/missing tokens, malformed JSON
- create, read, update, delete applications and confirm the changes in the database
- required fields, enum and URL validation, invalid IDs
- **authorization:** user B cannot read, edit or delete user A's data
- filtering, search, pagination, sort whitelist, and the stats endpoint

## 📸 Screenshots

> Add screenshots to `docs/screenshots/` and they will show here.

| Login | Dashboard | Add / Edit form |
|---|---|---|
| ![Login](docs/screenshots/login.jpeg) | ![Dashboard](docs/screenshots/dashboard.jpeg) | ![Form](docs/screenshots/form.jpeg) |

Demo video: N/A (see screenshots above)_

---

## 🤖 AI development experience (Code0)

>## 🤖 AI development experience (Code0)

I used the Code0 VS Code extension during development to assist with scaffolding MERN code, wiring API routes/validation, and troubleshooting issues. I always reviewed, ran, and tested the generated code myself—including running the 16 Jest tests and testing user flows in the browser—and adjusted or refined suggestions whenever edge cases or environment setups needed custom handling.

### Tasks where I used Code0

1. **Building Express API routes, controllers, and validation/error middleware**
   - **What I asked:** Helped structure authentication, application CRUD, filtering/search/pagination, and centralized error handling in the backend.
   - **How Code0 helped:** Generated initial route/controller boilerplate and validation/error-handling structure.
   - **What I verified:** Tested endpoints with Jest and Supertest and checked error responses for invalid/missing inputs and unauthorized access.
   - **Outcome:** Working backend API with consistent JSON error responses.

2. **Building React pages, API client, and auth context**
   - **What I asked:** Helped set up the Axios client with JWT token handling, protected routes, and UI components for login/register, dashboard, and application forms.
   - **How Code0 helped:** Drafted component structure, API request helpers, and status/filter UI logic.
   - **What I verified:** Manually tested registration, login, adding/editing/deleting applications, status changes, search/filters, and logout in the browser.
   - **Outcome:** End-to-end client connected cleanly to the Express backend.

3. **Setting up Jest tests and debugging test/environment behavior**
   - **What I asked:** Helped write backend test suites and troubleshoot test/database setup issues.
   - **How Code0 helped:** Suggested test cases for auth, CRUD, authorization, and query/stats behavior, plus setup adjustments.
   - **What I verified:** Ran the full test suite and confirmed all 16 Jest tests passed cleanly.
   - **Outcome:** Verified test coverage across auth and application endpoints.

### Tasks where I used Code0

For each one: **what I asked**, **how it helped**, **what I independently verified**, **final outcome**.

1. **_<Task, e.g. designing the Mongoose schemas>_**
   - How Code0 helped: …
   - What I verified: …
   - Outcome: …
2. **_<Task, e.g. writing the error-handling middleware>_**
   - How Code0 helped: …
   - What I verified: …
   - Outcome: …
3. **_<Task, e.g. debugging a bug>_**
   - How Code0 helped: …
   - What I verified: …
   - Outcome: …
4. _(optional)_
5. _(optional)_

---

## ⚠️ Known limitations

- JWT is stored in `localStorage` for simplicity; a production app would use httpOnly cookies and refresh tokens.
- No password reset or email verification.
- Reminders show in the app only; there are no email or push notifications.
- Search uses a case-insensitive regex, which is fine for a personal dataset but would need a text index at scale.
- Frontend has no automated tests yet; the UI was tested manually (register → login → add → edit → change status → filter/search → delete → logout).

## 🚀 Possible improvements

Kanban drag-and-drop board, file upload for resumes per application, email reminders, charts of application outcomes over time, and deployment (Render + Vercel + MongoDB Atlas).
