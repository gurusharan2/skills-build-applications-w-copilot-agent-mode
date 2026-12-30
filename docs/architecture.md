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

- Presentation tier decision: Keep routing and API rendering in React components, using the shared API client for `/api/*` calls. Each capability page should expose loading, successful data, meaningful empty, and accessible error states.
- Logic tier decision: Implement behavior in Express routes/services without moving data concerns into the presentation tier. Validate request input and map invalid references or unknown resources to deliberate 4xx responses rather than allowing Mongoose cast errors to become 500s.
- Data tier decision: Start by completing Mongoose model contracts and seed behavior, so downstream API and UI work receives consistently shaped, validated records.
- Activity tracking approach: Validate `userId`, `teamId`, `type`, and `minutes`; verify both references exist; compute `points` and set `occurredAt` during creation; expose list/create responses through the existing API contract.
- Team management approach: Require `name` and `mascot`, default `members` to an empty array, accept valid member IDs, and expose created/listed teams with their submitted fields.
- Leaderboard approach: Aggregate activity points by team, sort highest total points first, and assign 1-based ranks in the API response.
- Workout suggestions approach: Resolve the requested user email to a user, derive the recommendation focus from recent activities or the user's fitness goal, return an explanatory reason, and return a deliberate 4xx for an unknown email.

## Test plan

Run and interpret the contracts from the lowest tier upward:

1. Data tier: `npm run test:data --prefix octofit-tracker/backend`
   - Current result: 4 failed, 1 passed.
   - Missing required model validation currently fails for `User`, `Team`, `Activity`, and `Workout`.
   - The seed/idempotency contract already passes, so preserve that behavior while adding validation.
2. Logic/API tier: `npm run test:api --prefix octofit-tracker/backend`
   - Current result: 4 failed.
   - Activity and team creation are stubs returning `501`; leaderboard is empty; workout suggestions do not personalize or return the expected result.
3. Presentation tier: `npm test --prefix octofit-tracker/frontend`
   - Current result: 15 failed.
   - Components do not render the expected API data, do not request Mona's workout suggestions correctly, and omit loading, empty, and accessible error states.
4. Backend build: `npm run build --prefix octofit-tracker/backend`
5. Frontend build: `npm run build --prefix octofit-tracker/frontend`

Implementation order: data model contracts -> Express/API behavior -> frontend rendering and states -> backend and frontend builds. Re-run the data, API, and frontend contracts after each corresponding tier is implemented.
