# RegeneraX — The Intelligence of Living Cities

This repository contains a minimal, hackathon-ready MERN stack project that models a living digital twin of a city, runs lightweight simulations, and generates regenerative design proposals.

Services:
- Backend: Express.js + Node.js + MongoDB (Mongoose)
- Frontend: React (Vite) + TailwindCSS + react-leaflet

Quick Start

1. Copy `.env.example` to `.env` and set values (e.g., `JWT_SECRET`, `OPENAI_API_KEY`).
2. From the project root, run:

```powershell
# Start MongoDB + backend via Docker
docker-compose up --build
```

3. Install frontend dependencies and start dev server (in a new terminal):

```powershell
cd frontend
npm install
npm run dev
```

4. Install backend dependencies (if working locally without Docker):

```powershell
cd backend
npm install
npm run dev
```

Ports:
- Backend: `http://localhost:4000`
- Frontend: `http://localhost:5173`
- MongoDB: `mongodb://mongo:27017/regenerax`

Architecture Overview

- `backend/` — Express API, Mongoose models, simulation & proposal engines.
- `frontend/` — Vite React app, Map, Dashboard, Chat, Upload.
- `docker-compose.yml` — runs backend and MongoDB for quick local testing.

Notes

- This project does not include any ML microservices by default. All simulation and proposal logic is deterministic and runs in the backend.

License: MIT
