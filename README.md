# Spring with MongoDB

A Spring Boot REST API for creating, listing, and searching job posts stored in MongoDB.

## Requirements

- Java 21
- MongoDB connection string (for example, from MongoDB Atlas)

## Configuration

Copy `.env.example` to `.env` in the project root and replace the placeholder values in `MONGO_URI` with your MongoDB connection string. Keep `.env` private; it is excluded from Git.

The application uses the `Rishikesh` database and stores documents in the `JobPost` collection.

## Run

From the project root, start the application with the Maven wrapper:

```shell
# Windows
mvnw.cmd spring-boot:run

# macOS/Linux
./mvnw spring-boot:run
```

The API listens on `http://localhost:8013`.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/allPosts` | Return all job posts |
| `POST` | `/addPost` | Save a job post |
| `GET` | `/posts/{text}` | Search post profile, description, and technologies |

Example request to create a post:

```shell
curl -X POST http://localhost:8013/addPost \
  -H "Content-Type: application/json" \
  -d '{
    "profile": "Java Developer",
    "desc": "Build and maintain backend services",
    "exp": 3,
    "techs": ["Java", "Spring Boot", "MongoDB"]
  }'
```

List posts with `GET http://localhost:8013/allPosts`. Search with a URL-encoded term, for example `GET http://localhost:8013/posts/Spring%20Boot`.

Search uses a MongoDB Atlas Search index named `default` on the `profile`, `desc`, and `techs` fields. Create that index in Atlas for search requests to work.

## Tests

```shell
# Windows
mvnw.cmd test

# macOS/Linux
./mvnw test
```
