# CSE 340 Service Network

Joseph Lawal's Week 06 project volunteering follows the [Service Network v2 assignment](https://byui-cse.github.io/cse340-ww-course-v2/week06/assignment.html). Signup and both withdrawal paths were verified on the hosted site after applying the additive migration to the existing database. The Week 05 hosted registration repair is recorded separately.

Live site: <https://cse340-course-repo-lvip.onrender.com>

Repository: <https://github.com/Sanose23/cse340-course-repo>

## Run locally

Use Node 22. Copy `.env.sample` to `.env` and set `DB_URL` to the intended application database. `DATABASE_URL` is also supported. Keep `.env` private. Production requires a random `SESSION_SECRET` of at least 32 characters; development and tests generate an ephemeral secret if it is absent.

```bash
npm install
# Run this only when creating a new, empty application database:
npm run db:setup
npm run dev
```

Open <http://127.0.0.1:3000>. In another terminal, run `npm run verify`. The existing course database has already been initialized; do not run setup again against it.

Run `npm run verify:w06` with `DB_URL` pointing to disposable loopback PostgreSQL. It checks volunteer signup, account isolation, both withdrawal paths, form protection, migration safety, and database error recovery. `npm run verify:w05`, `npm run verify:w04`, and `npm run verify:w03` remain regression suites. Never use the hosted database for these tests. The older W02 suite has a stale fixed-date upcoming-project expectation.

Production runs with `npm start` and requires the database URL and a private `SESSION_SECRET`. The Week 05 migration added the auth tables to Joseph's hosted database without replacing records. For Week 06, confirm that the auth tables are present, then apply `src/migrations/w06-volunteers.sql` before pushing code that could auto-deploy. Do not rerun the full setup against an existing database. Verify Joseph's isolated GitHub and Render identities through `cse340-joseph status` before publishing.

## Pages

- `/`: Home and the service-network mission.
- `/organizations`: database-backed partners linked to `/organization/:id` detail pages.
- `/projects`: the next five upcoming projects linked to `/project/:id` detail pages.
- `/categories`: database-backed categories linked to `/category/:id` detail pages.
- Detail pages connect organizations, projects, and categories through parameterized model queries.
- Custom 404 and 500 pages provide centralized error handling.
- `/new-organization`, `/new-project`, and `/new-category` display validated create forms linked from the directory pages.
- `/edit-organization/:id`, `/edit-project/:id`, and `/edit-category/:id` display prepopulated update forms linked from the detail pages.
- `/assign-categories/:projectId` edits checkbox assignments. `/project/:projectId/assign-categories` supports the alternate route named in the lesson.
- `/register` and `/login` are public. `/dashboard` requires authentication. `/users` and all directory management forms require the admin role.
- Signed-in users can volunteer or withdraw on `/project/:id`. The dashboard lists their own projects and supports withdrawal from each one.

The organizations and public images come from the official learning activities. Project dates, locations and additional events are sample data. Every seeded project has a sponsor and at least one category. Newly created projects can receive categories afterward; selecting none intentionally clears a project's category assignments.

## Implementation and verification

- [W06 assignment review](docs/w06-assignment-review.md)
- [W06 status update draft](docs/w06-status-update.txt)
- [W06 deployment and submission checklist](docs/w06-submission-checklist.md)
- [W06 hosted deployment evidence](docs/evidence/w06/deployment.json)
- [W06 desktop and mobile browser evidence](docs/evidence/w06/browser-results.json)
- [W05 completion summary](docs/w05-completion-summary.md)
- [W05 rubric evidence](docs/w05-assignment-review.md)
- [W05 team activity responses](docs/w05-team-activity.md)
- [W05 coaching rehearsal, not an actual session](docs/w05-coaching-transcript.txt)
- [W05 original coaching prompt](docs/w05-coaching-prompt.txt)
- [W05 status update draft](docs/w05-status-update.txt)
- [W05 submission checklist](docs/w05-submission-checklist.md)
- [W05 hosted verification evidence](docs/evidence/w05/deployment.json)
- [W05 grader-account evidence](docs/evidence/w05/grader-account.json)
- [W05 mock-account results](docs/evidence/w05/mock-account-results.md)
- [W04 completion summary](docs/w04-completion-summary.md)
- [W04 rubric evidence and lesson discrepancies](docs/w04-assignment-review.md)
- [W04 team activity discussion responses](docs/w04-team-activity.md)
- [W04 coaching rehearsal, not an actual session](docs/w04-coaching-transcript.txt)
- [W04 original coaching prompt](docs/w04-coaching-prompt.txt)
- [W04 status update draft](docs/w04-status-update.txt)
- [W04 deployment and submission checklist](docs/w04-submission-checklist.md)
- [W04 hosted deployment evidence](docs/evidence/w04/deployment.json)
- [W03 rubric evidence](docs/w03-assignment-review.md)
- [W03 completion summary](docs/w03-completion-summary.md)
- [W03 coaching transcript](docs/w03-coaching-transcript.txt)
- [W03 status update](docs/w03-status-update.txt)
- [W03 team activity responses](docs/w03-team-activity.md)
- [W02 completion summary](docs/w02-completion-summary.md)
- [Code and request-flow guide](docs/code-guide.md)

EJS views are in `src/views`, with shared partials and dedicated error templates. The stylesheet is `public/css/main.css`. JavaScript uses ESM imports/exports, arrow functions, and async/await. `<%- %>` is used only for trusted partial includes; template data uses `<%= %>`.

`src/setup.sql` creates the directory, account, and volunteering tables. It seeds the directory and roles, not users or signups. Parameterized query functions live in `src/models`; request coordination lives in `src/controllers`; route declarations live in `src/routes.js`; and `server.js` handles application setup and middleware. Async controllers forward failures to centralized error middleware. Missing routes and resources return HTTP 404, while unexpected failures return HTTP 500.
