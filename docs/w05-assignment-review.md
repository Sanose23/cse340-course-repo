# W05 Authentication and Authorization Review

Student: Joseph Lawal

Course source: <https://byui-cse.github.io/cse340-ww-course-v2/week05/assignment.html>

| Published requirement | Local implementation evidence |
| --- | --- |
| Users and login functionality | Registration hashes passwords with bcrypt cost 10, assigns the default `user` role, handles duplicate emails, authenticates with generic failures, regenerates the session, and supports logout. The admin-only `/users` page displays name, email, and role without password hashes. |
| Protected access | `/dashboard` uses `requireLogin`. `/users` and every create/edit/category-assignment GET and POST route use `requireRole('admin')` before processing. Public lists and details remain public. |
| Link visibility | Guests see Register/Login; authenticated users see Dashboard/Logout. Management links and the registered-users link appear only for admins. Server middleware still enforces every restricted route. |
| Code organization | User SQL and bcrypt comparison are in `src/models/users.js`; request coordination and middleware factories are in `src/controllers/users.js`; routes stay in `src/routes.js`; EJS handles presentation. |
| Deployment and style | Account forms, dashboard, and the user table extend the responsive shared design. Week 5 is deployed. Live signup and role enforcement passed after the auth migration. |

## Security and implementation decisions

- Passwords are limited to 7 through 72 UTF-8 bytes, hashed before persistence, never retained in sticky form data, and never returned in the user list or session.
- Login errors do not reveal whether an email exists. Successful login regenerates the session ID before storing an allowlisted user object.
- Logout destroys the authenticated session and clears the session cookie.
- The `users.role_id` foreign key is required. `src/setup.sql` seeds only `user` and `admin` roles, never a plaintext or hashed user account.
- The required grader account `admin@example.com` was registered through the hosted site's form, giving bcrypt the password `cse340!`, and then promoted to `admin` with the documented role update. Live sign-in, the admin dashboard role, and the `/users` directory were verified. Because the course publishes that password, replace or remove the account after grading. See [grader-account evidence](evidence/w05/grader-account.json).
- The existing Render database was preserved. Render listed an expiry of December 11, 2026 during verification.

No grade, Canvas resubmission, or learner participation is claimed. See [hosted evidence](evidence/w05/deployment.json) for the registration repair and live checks, and [mock-account results](evidence/w05/mock-account-results.md) for the five isolated login and access checks.
