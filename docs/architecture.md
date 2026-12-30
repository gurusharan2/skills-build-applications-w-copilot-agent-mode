# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep routing and page components thin; use the shared API client for `/api/*` requests and render loading, empty, success, and accessible error states consistently.
- Logic tier decision: Implement API behavior in Express services behind the existing `/api/*` routes, with deliberate 4xx responses for invalid input and missing references.
- Data tier decision: Complete Mongoose schemas and seed data first so required fields, references, points, dates, and seeded relationships satisfy the data contract.
- Activity tracking approach: Validate identifiers and existing user/team references before creating an activity; reject malformed or missing references with 4xx, then store computed points and `occurredAt`.
- Team management approach: Require `name` and `mascot`, default `members` to an empty array, and preserve submitted members when creating teams.
- Leaderboard approach: Aggregate activity points by team, sort highest first, and add 1-based ranks in the API response.
- Workout suggestions approach: Resolve the seeded user by email, derive the matching goal or recent activity pattern, select an appropriate workout, and return a deliberate 4xx for an unknown email.

## Test plan

Run the smallest relevant test after each tier is implemented, then verify both builds.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Current result: 1 passed, 4 failed. Required-field validation is missing for `User`, `Team`, `Activity`, and `Workout`; seed/idempotency behavior passes.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Current result: 4 failed. Activity/team creation returns `501`, leaderboard is empty, and workout suggestions do not match the requested user's activity pattern.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Current result: 15 failed. Pages do not render the mocked API data correctly, workout requests do not target Mona's email, and loading/empty/error states are absent.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`

Implementation order:

1. Complete the data schemas and seed relationships, then run the data-tier tests.
2. Implement activity/team validation and creation, leaderboard aggregation, and user-specific workout suggestions, then run the API tests.
3. Update the shared API client and presentation pages for data rendering plus loading, empty, and accessible error states, then run the frontend tests.
4. Run both build commands and re-run the affected test suites after any fix.
