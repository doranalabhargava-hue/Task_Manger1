# Team Task Manager

A full-stack team task management application with Admin/Member roles, project and task tracking, JWT authentication, and a React frontend.

## Tech stack

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, JWT auth, bcryptjs
- Data store: file-based JSON persistence
- Deployment: Railway-ready via `nixpacks.toml`

## Local setup

1. Install dependencies

```bash
npm install --prefix backend
npm install --prefix frontend
```

2. Run backend

```bash
npm start
```

3. Run frontend

```bash
npm run dev:frontend
```

4. Open the app in your browser

```bash
http://localhost:5173
```

## Available scripts

From the repository root:

- `npm start` - start the backend server
- `npm run build` - build the frontend
- `npm run dev:backend` - run the backend in development
- `npm run dev:frontend` - run the frontend dev server

## Deployment

This project is ready for deployment on Railway and other Node hosting providers.

### Railway / GitHub deployment

1. Push the repository to GitHub.
2. Open https://railway.app and create a new project.
3. Select "Deploy from GitHub" and connect this repository.
4. Railway will detect the app and use `nixpacks.toml`.
5. The app build commands are:
   - `npm install --prefix backend`
   - `npm install --prefix frontend`
   - `npm run build --prefix frontend`
6. The start command is:
   - `node backend/server.js`
7. Railway will provide a live URL once deployment succeeds.

### Notes

- The backend serves the built frontend from `frontend/dist`.
- `Procfile` is included for compatibility with Railway and Heroku-style deployments.
- No extra environment variables are required for basic local deployment.

## If you want Vercel support

This repository is currently configured for a full Node backend server, which is best deployed on Railway or Render.
If you want, I can also convert the backend into a Vercel-compatible serverless setup with `vercel.json` and a function wrapper.
