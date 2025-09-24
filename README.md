FB Auth Tutorial
================

Overview
--------
FB Auth Tutorial is a working proof-of-concept demonstrating Facebook authentication with:

- Backend: Django REST Framework (JWT via SimpleJWT), CORS, CSRF, drf-yasg (Swagger), WhiteNoise, Docker
- Frontend: Next.js App Router, Auth.js (NextAuth), Tailwind CSS, react-icons, protected routes via middleware

It exchanges Facebook OAuth tokens for Django JWTs and persists comprehensive Facebook profile data.

Repository
----------
- GitHub: [NoManNayeem/FB-Auth](https://github.com/NoManNayeem/FB-Auth)

Monorepo Layout
---------------
- backend/ — Django project (DRF API, accounts app)
- frontend/ — Next.js app (Auth.js Facebook provider)

Quick Start
-----------
1) Backend

- Copy backend/.env.example to backend/.env and fill values if needed.
- Install dependencies and run:

```
cd backend
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

2) Frontend

- Copy frontend/.env.example to frontend/.env.local and fill values.
- Install and run:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:3000 and sign in with Facebook.

Environment Variables
---------------------
See backend/.env.example and frontend/.env.example. Do not commit real secrets.

- NEXT_PUBLIC_API_URL should typically be http://127.0.0.1:8000 to avoid IPv6 (::1) issues on Windows.

Facebook App Setup
------------------
Configure via Facebook Developer Console:

- App Mode: Development for local; Live for production
- Valid OAuth Redirect URIs:
  - http://localhost:3000/api/auth/callback/facebook
- App Domains: localhost
- Enable: Client OAuth Login, Web OAuth Login

API Endpoints
-------------
- POST /api/accounts/facebook/token/ — Exchange FB token for DRF JWTs and persist profile
- GET /api/accounts/me/ — Authenticated user details + linked FB profile
- Swagger: /api/docs/
- Redoc: /api/redoc/

Docker (Backend)
----------------
For local dev:

```
cd backend
docker compose up --build
```

Branding
--------
The app is branded as FB Auth Tutorial across UI and API docs.

Notes
-----
- Some Facebook fields require extra permissions and App Review (e.g., birthday, gender, location). Empty fields are expected in Development mode.
- This POC logs helpful debug info; remove or lower log levels for production.

CI
--
GitHub Actions workflow runs basic backend checks and a frontend build.


