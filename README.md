# Frigga CloudOps Incident & Deployment Tracker

A MERN application for logging, triaging, searching, and resolving service incidents across production, staging, and development environments.

## Features

- Create incidents with service, environment, severity, owner, and notes.
- View incident counts by open, investigating, and resolved status.
- Search by incident title, service, or owner.
- Filter by status and environment.
- Update incident status and delete incidents.
- Validate incident data in the UI and API.

## Tech stack

- Frontend: React, Vite, Tailwind CSS, Axios, Lucide React
- Backend: Node.js, Express
- Database: MongoDB with Mongoose

## Architecture

```text
React application (Vite)
        |
        | Axios /api/incidents
        v
Express REST API
        |
        | Mongoose
        v
MongoDB
```

## Setup and run

Requirements: Node.js 20.19+ and npm, plus a MongoDB instance or Atlas cluster.

### Backend

In PowerShell, from the project root:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and set `MONGO_URI` to your own MongoDB connection string. Keep credentials private and do not commit `.env`.

```powershell
npm run dev
```

The API listens on `http://localhost:5000` by default. Check `http://localhost:5000/api/health`.

### Frontend

Open another terminal at the project root:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The frontend API URL defaults to `http://localhost:5000/api` and can be changed with `VITE_API_URL` in `frontend/.env`.

## Screenshots

Add the screenshots to `docs/` using these exact filenames:

- [Dashboard](docs/dashboard.png)
- [Create incident form](docs/create-incident.png)
- [Validation error](docs/validation-error.png)

## Development tasks using `frigga.code0`

| Task | How Code0 helped | Independently verified or modified | Final outcome |
|---|---|---|---|
| Backend API and incident model | Assisted with developing the Express routes and Mongoose incident schema. | Reviewed model fields, route behavior, and error responses. | API supports incident listing, creation, updates, and deletion. |
| MongoDB configuration | Assisted with environment-based database configuration. | Moved configuration to `backend/.env`, added a credential-free example, and tested the configured Atlas connection. | Backend connects using a local environment variable rather than committed credentials. |
| Incident dashboard | Assisted with integrating the React form, API client, and dashboard. | Ran the frontend lint and production build. | The Vite starter page is replaced by the incident tracker UI. |
| Incident triage and search | Assisted with implementing status changes, filtering, and search. | Verified the frontend build and queried the incidents endpoint successfully. | Incidents can be searched, filtered, triaged, and removed from the dashboard. |

Code0 attribution is recorded as requested by the project owner; the verification column describes checks performed against the resulting project.

## Known limitations

- MongoDB must be reachable and configured before incident data can be loaded or changed.
- The application has no authentication or role-based access control.
- Incident lists are not paginated and do not update in real time.
- The health endpoint reports that the HTTP server is running; it does not verify database readiness.
- The screenshots listed above still need to be added to `docs/`.
