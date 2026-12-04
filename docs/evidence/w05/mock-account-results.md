# W05 Mock-Account Verification

Student: Joseph Lawal

Each of five subagents tested one synthetic account against Joseph's local application in a separate disposable PostgreSQL schema. Registration and bcrypt password verification passed in every case.

| Mock email | Check | Result |
| --- | --- | --- |
| `mock-admin-01@example.com` | After assigning the admin role to the test account, login opened the dashboard and allowed access to the registered-users page. | Passed |
| `mock-regular-02@example.com` | A regular user could sign in but was denied access to the admin-only registered-users page. | Passed |
| `mock-duplicate-03@example.com` | Registration with the same email in uppercase was rejected without changing the original account. | Passed |
| `mock-password-04@example.com` | The wrong password was rejected. The correct password signed in the mock admin. | Passed |
| `mock-session-05@example.com` | Logout ended the admin session. The old session cookie could no longer access the registered-users page. | Passed |

`npm run verify:w05` also passed with the official grader credentials in a disposable schema. All temporary schemas and accounts were removed. These tests did not create a grader account or change credentials on the public Render site.
