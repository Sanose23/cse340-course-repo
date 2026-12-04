# W06 Assignment Review: Project Volunteering

Student: Joseph Lawal

Course source: [W06 Additional Feature](https://byui-cse.github.io/cse340-ww-course-v2/week06/assignment.html).

| Requirement | Implementation and evidence |
| --- | --- |
| Database | `src/setup.sql` creates `project_volunteer` for new installs. `src/migrations/w06-volunteers.sql` adds the same table to the existing application schema. Foreign keys link volunteers to accounts and projects, and the composite primary key prevents duplicate signups. |
| Model functions | `src/models/volunteers.js` retrieves the current user's projects, checks signup status, inserts signups without duplicates, and deletes a signup using both the account ID and the project ID. The model uses parameterized queries. |
| Project details | A guest sees no volunteer controls. A signed-in account can volunteer or withdraw and see the saved result on the project page. Route middleware requires login and verifies the submitted session token before the controller changes data. |
| Dashboard | The private dashboard lists the signed-in account's projects, partners, dates, and locations. Removing one signup returns to the dashboard and leaves the user's other projects and other volunteers' signups intact. |
| Code organization | Routes apply middleware, controllers derive the account from the session and pick redirects, models own database queries, and EJS displays escaped values. The existing error pages handle missing projects and database failures. |
| Deployment and professional style | Local Chrome checks passed on 1280px desktop and 375px mobile. Week 06 was deployed after the additive migration. Live signup, withdrawal from both pages, and guest protection passed. See [hosted evidence](evidence/w06/deployment.json). |

`npm run verify:w06` passed against disposable PostgreSQL. It covers the two sides of the many-to-many relationship, duplicate requests, role and account isolation, rejected form tokens and IDs, both withdrawal paths, migration reapplication, foreign-key cleanup, and recovery after a database error. W03, W04, and W05 regressions also passed in Joseph's repository.

Local browser evidence: [results](evidence/w06/browser-results.json), [project page](evidence/w06/project-volunteering-desktop.png), and [mobile dashboard](evidence/w06/dashboard-volunteers-mobile.png).
