# W06 Deployment and Submission Checklist

Student: Joseph Lawal

Repository: <https://github.com/Sanose23/cse340-course-repo>

Render site: <https://cse340-course-repo-lvip.onrender.com>

## Completed locally

- The volunteer feature and its additive migration are implemented in Joseph's repository.
- W06 integration tests, W03 through W05 regressions, and desktop/mobile browser tests passed.
- The [rubric evidence](w06-assignment-review.md) and [status update draft](w06-status-update.txt) are ready for review.

## Verified on Render

- Week 06 commit `403422b` is live on Joseph's existing Render service. See [deployment evidence](evidence/w06/deployment.json).
- `src/migrations/w06-volunteers.sql` added the volunteer table to the existing PostgreSQL database before deployment. The directory, accounts, and roles were preserved. The database was not replaced or reseeded.
- Live registration, login, two persisted volunteer signups, both withdrawal paths, guest protection, and logout passed. The temporary account and its signup data were removed.
- Render lists December 11, 2026 as the free database expiry. Export any needed data before that date.

## Submission

Submit the repository and verified Render URL in Canvas. Review the reflection draft against your own experience and submit the status update separately. Canvas submission was not performed.

Course source: [W06 Additional Feature](https://byui-cse.github.io/cse340-ww-course-v2/week06/assignment.html).
