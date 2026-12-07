# W05 Submission and Deployment Checklist

Student: Joseph Lawal

Course source: <https://byui-cse.github.io/cse340-ww-course-v2/week05/index.html>

## Completed locally

- Roles/users schema, bcrypt registration, login/logout, session rotation, dashboard, protected routes, admin link visibility, and admin-only registered users page.
- W05 integration verification plus W04 and W03 regressions.
- Exact coaching prompt, separate rehearsal, rubric evidence, team responses, and reflection draft.

## Completed on Render

- Week 5 is live at <https://cse340-course-repo-lvip.onrender.com> from commit `7482be2`.
- `src/migrations/w05-auth.sql` added the missing auth tables without replacing the database or changing existing directory records.
- Live HTTP checks passed for regular signup and login, temporary admin login, the protected user directory, and logout. Both temporary accounts were removed. See [hosted evidence](evidence/w05/deployment.json).

## Grader account configured

- The course requires `admin@example.com` with password `cse340!`. That account now exists on the hosted database. It was created through the site's `/register` form so bcrypt produced the stored hash, then promoted with the documented role update.
- Verify on the live site: sign in with those credentials, confirm the dashboard shows the `admin` role, and confirm `/users` lists the registered accounts. See [grader-account evidence](evidence/w05/grader-account.json).
- The pre-existing account and all directory records were left unchanged. No hashes or connection strings are recorded in the repository.
- Because the course publishes this password, replace it or remove the account once grading is complete.

## Remaining

- Render listed December 11, 2026 as the free database expiry during verification. Preserve course data if renewal or replacement is needed; do not reset the live database.
- Canvas resubmission and any outstanding quizzes, team participation, and actual coaching are separate from this repair.
