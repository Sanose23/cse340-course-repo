# W06 Deployment and Submission Checklist

Student: Joseph Lawal

Repository: <https://github.com/Sanose23/cse340-course-repo>

Render site: <https://cse340-course-repo-lvip.onrender.com>

## Completed locally

- The volunteer feature and its additive migration are implemented in Joseph's repository.
- W06 integration tests, W03 through W05 regressions, and desktop/mobile browser tests passed.
- The [rubric evidence](w06-assignment-review.md) and [status update draft](w06-status-update.txt) are ready for review.

## Before turning in the live URLs

1. Use `cse340-joseph status` to confirm Joseph's GitHub and Render accounts and repository, and use the isolated wrapper for publishing and deployment. Check that the intended database is still available and preserve its existing project and account records.
2. Confirm the Week 05 auth tables and roles still exist on the intended database. If they are missing on an existing directory database, apply `src/migrations/w05-auth.sql` before the volunteer migration. Do not re-run the full setup against an existing database.
3. Apply `src/migrations/w06-volunteers.sql` before deploying. The Week 06 commit skips Render auto-deployment so that the migration can run first. Confirm the table exists and then deploy `main` when authorized.
4. Verify the hosted project and dashboard flows with a disposable account: sign up for two projects, withdraw from both entry points, confirm the guest controls are hidden, and confirm logout still works. Remove the disposable account and its signup data.
5. Submit Joseph's repository and verified hosted site URL in Canvas. Review and submit the reflection separately.

Hosted database migration, deployment, and Canvas submission remain outstanding.

Course source: [W06 Additional Feature](https://byui-cse.github.io/cse340-ww-course-v2/week06/assignment.html).
