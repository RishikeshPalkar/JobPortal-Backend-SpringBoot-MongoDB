# TalentGrid — Simple Job Portal UI

A **simple React + Vite UI** built for the Spring Boot + MongoDB Atlas backend (`../backend`). This project was created to learn and experiment with **MongoDB Atlas** and **Atlas Full-Text Search**.

![Simple React Frontend UI](docs/ui-preview.png)

## Backend Endpoints Integrated

- `GET /allPosts` — Fetches all job postings from MongoDB (`JobPost` collection).
- `GET /posts/{text}` — Runs MongoDB Atlas `$search` full-text search across `profile`, `desc`, and `techs` (sorted by `exp` ascending, max 5 results).
- `POST /addPost` — Publishes a new job post (`{ profile, desc, exp, techs }`) and handles the plain-text `"Post added successfully!"` response.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server (runs on port `3000` to match the backend's `@CrossOrigin(origins = "http://localhost:3000")`):**
   ```bash
   npm run dev
   ```

3. **Backend URL configuration:**
   - Defaults to `http://localhost:8013` (matching `server.port = 8013` in the Spring Boot backend).
   - Override via `.env` using `VITE_API_BASE_URL` (see `.env.example`), or update it directly in the UI from the status pill in the top navbar.
   - If the backend is not currently running, you can enable **Demo Preview** from the navbar or offline banner to explore the UI with sample job listings.

## Scripts

- `npm run dev` — Start Vite dev server at `http://localhost:3000`
- `npm run build` — Build production assets to `dist/`
- `npm run preview` — Preview production build on port `3000`
- `npm test` — Run Vitest unit and integration tests
