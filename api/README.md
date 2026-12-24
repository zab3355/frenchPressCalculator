# French Press Calculator API

Spring Boot service providing Google OAuth login, per-user drink-event
tracking, dashboard aggregation, and saved preferences for the French
Press Calculator.

## Running locally

Requires Docker.

1. Create a `.env` in the repo root (git-ignored, so it never reaches the
   repository) with:

   ```bash
   DB_NAME=frenchpress
   DB_USERNAME=frenchpress
   DB_PASSWORD=          # any local value
   GOOGLE_CLIENT_ID=     # see "Google OAuth credentials" below
   GOOGLE_CLIENT_SECRET= # see "Google OAuth credentials" below
   OAUTH_REDIRECT_URI=http://localhost:8090/login/oauth2/code/google
   SPRING_PROFILES_ACTIVE=dev
   ```

   The API fails fast if `OAUTH_REDIRECT_URI` is unset, and
   `OAUTH_REDIRECT_URI` must match an authorized redirect URI on the Google
   OAuth client exactly.
2. From the repo root: `docker-compose up db api`
3. The API is available at `http://localhost:4202/api/*`, and OpenAPI UI
   (dev profile only) at `http://localhost:4202/swagger-ui.html`.

## Running tests

```bash
cd api
mvn verify
```

Tests use Testcontainers and require Docker to be running locally / in CI.

## API docs

`GET /swagger-ui.html` (dev profile only) — interactive OpenAPI UI for
every endpoint documented in this service.
