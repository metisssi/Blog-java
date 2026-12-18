# Blog

A full-stack blog with user accounts: a REST API built with Spring Boot and a React client.
Users register and log in with JWT, write posts and comments, and manage their own content.
Administrators can moderate all content and manage users.

## Screenshots

| Posts | Post with comments |
|---|---|
| ![Posts list](docs/screenshots/home.png) | ![Post page](docs/screenshots/post.png) |

| New post | Log in |
|---|---|
| ![New post](docs/screenshots/new-post.png) | ![Login](docs/screenshots/login.png) |

## Features

- Registration and login, passwords hashed with BCrypt
- Stateless authentication with JWT (token lifetime: 1 hour)
- Posts: create, read, edit, delete
- Comments: add, read, delete
- Role-based access rules enforced on the server (see the table below)
- Admin panel: list users, change roles, delete a user together with their posts and comments
- Validation of input and a unified JSON error format (400, 401, 403, 404)

## Roles and permissions

| Action | Guest | User | Admin |
|---|---|---|---|
| Read posts and comments | yes | yes | yes |
| Create posts and comments | no | yes | yes |
| Edit or delete own post | no | yes | yes |
| Edit or delete **any** post | no | no | yes |
| Delete own comment | no | yes | yes |
| Delete comments under own post | no | yes | yes |
| Delete **any** comment | no | no | yes |
| Manage users (roles, deletion) | no | no | yes |

An admin cannot change the role of, or delete, their own account.

## Tech stack

- **Backend:** Java 21, Spring Boot 4, Spring Security, Spring Data JPA (Hibernate), jjwt
- **Database:** PostgreSQL 16 (Docker Compose)
- **Frontend:** React, TypeScript, Vite, React Router

## Architecture

```
src/main/java/com/example/blog
├── config        password encoder
├── controllers   REST endpoints and the global exception handler
├── dto           request and response records
├── entities      JPA entities (User, Post, Comment, Role)
├── exceptions    custom exceptions
├── mappers       entity -> DTO mappers
├── repositories  Spring Data JPA repositories
├── security      JWT filter and security configuration
└── services      business logic and the JWT service
frontend          React + TypeScript client
```

Entities never leave the service layer: controllers work with DTOs, so password hashes and
internal relations are never exposed.

## Getting started

Requirements: Java 21, Docker, Node.js 20+.

```bash
git clone https://github.com/metisssi/Blog-java.git
cd Blog-java

# 1. database (PostgreSQL on port 5433)
docker compose up -d

# 2. backend on http://localhost:8080
./mvnw spring-boot:run

# 3. frontend on http://localhost:5173 (in another terminal)
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 and sign up.

### Configuration

The JWT secret is read from the `JWT_SECRET` environment variable (at least 32 characters).
A development default is used when it is not set. Set your own value for any real deployment:

```bash
export JWT_SECRET="a-long-random-string-of-at-least-32-characters"
./mvnw spring-boot:run
```

The database credentials in `docker-compose.yml` and `application.properties` are for local
development only.

### Creating the first admin

Admins cannot be created through the API on purpose. Promote a user in the database, then log
out and log in again (the role is stored in the token):

```bash
docker exec -it blog-db psql -U postgres -d blog \
  -c "update users set role='ADMIN' where username='YOUR_USERNAME';"
```

## API

| Method | Endpoint | Access |
|---|---|---|
| GET | `/ping` | public |
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| GET | `/auth/me` | logged in |
| GET | `/posts`, `/posts/{id}` | public |
| POST | `/posts` | logged in |
| PUT, DELETE | `/posts/{id}` | author or admin |
| GET | `/posts/{id}/comments` | public |
| POST | `/posts/{id}/comments` | logged in |
| DELETE | `/comments/{id}` | comment author, post author or admin |
| GET | `/admin/users` | admin |
| PUT | `/admin/users/{id}/role` | admin |
| DELETE | `/admin/users/{id}` | admin |

Authenticated requests send the header `Authorization: Bearer <token>`.

## Testing

With the backend running, three shell scripts check the API end to end (status codes, access
rules, cascade deletes):

```bash
./test-api.sh
./test-comments.sh
./test-admin.sh
```

Each line is printed as `OK` or `FAIL`.

## Known limitations and next steps

- The role is stored in the JWT, so a role change applies after the next login.
- The token is kept in `localStorage`; httpOnly cookies would be safer.
- Planned: unit and integration tests (JUnit), pagination for posts, OpenAPI/Swagger
  documentation, deployment.
