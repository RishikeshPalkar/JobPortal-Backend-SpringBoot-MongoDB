# JobPortal — Learning MongoDB Atlas with Spring Boot & React

This project was built to understand **MongoDB Atlas**—connecting a Spring Boot backend to a cloud MongoDB Atlas cluster, persisting documents, and implementing full-text search using the **MongoDB Atlas Search** (`$search`) aggregation pipeline.

It includes a **simple React UI** (`frontend/`) on top of the Spring Boot REST API (`backend/`) for browsing, searching, and publishing job posts.

## Frontend Preview (Simple UI)

![Simple React Frontend UI](frontend/docs/ui-preview.png)

## Repository Structure

```text
.
├── backend/    # Spring Boot REST API + MongoDB Atlas & Atlas Search
└── frontend/   # Simple React + Vite UI for interacting with the API
```

## What This Project Explores in MongoDB Atlas

- Connecting Spring Boot to MongoDB Atlas (`Rishikesh` database, `JobPost` collection)
- Storing and retrieving `Post` documents (`profile`, `desc`, `exp`, `techs`) via `MongoRepository`
- Running **Atlas Full-Text Search** (`$search` stage using the `default` search index across `profile`, `desc`, and `techs`, sorted by `exp` ascending and limited to 5 matches)

> **Note:** For `/posts/{text}` search queries to work, ensure an Atlas Search index named `default` exists on the `JobPost` collection covering `profile`, `desc`, and `techs`.

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/allPosts` | Fetch all job posts from MongoDB Atlas |
| `GET` | `/posts/{text}` | Full-text Atlas `$search` across `profile`, `desc`, and `techs` |
| `POST` | `/addPost` | Add a new job post to MongoDB Atlas |

## Quick Start

### 1. Run Backend (`backend/`)

Configure `MONGO_URI` in `backend/.env` (see [backend/.env.example](backend/.env.example) and [backend/README.md](backend/README.md)), then start Spring Boot on port `8013`:

```shell
cd backend
# Windows
mvnw.cmd spring-boot:run

# macOS/Linux
./mvnw spring-boot:run
```

### 2. Run Frontend (`frontend/`)

Start the simple React UI on port `3000` (see [frontend/README.md](frontend/README.md)):

```shell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
