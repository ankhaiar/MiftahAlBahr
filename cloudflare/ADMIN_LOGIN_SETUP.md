# Miftah private admin login — deployment

**Prepared, not deployed.** This is a separate Worker from the public vote API.

1. In Cloudflare Workers create a NEW Worker named `miftah-admin-api` (do not overwrite `miftah-vote-api`).
2. Bind D1 `miftah-vote-db` under variable name `DB`.
3. Run `database/admin-auth.sql` in the same D1 database.
4. In the new Worker, add secrets `BOOTSTRAP_USERNAME` and `BOOTSTRAP_PASSWORD`. Choose a unique username and a strong password of at least 16 characters. **Do not share them or commit them to GitHub.**
5. Deploy the contents of `cloudflare/miftah-admin-login-worker.js`.
6. Open `https://miftah-admin-api.YOUR-SUBDOMAIN.workers.dev/admin/`. On the first login, the Worker creates the first admin user only if no admin user exists, using the two bootstrap secrets. After successful first login, remove the bootstrap secrets from the Worker to avoid unintended reinitialization if the database is reset.
7. Test incorrect password, correct password, logout, session expiry, application list and approve/reject with a test candidate. Verify unauthorized requests are rejected.
8. Keep the GitHub-hosted `vote-admin.html` preview read-only. The real private dashboard is hosted at the Worker `/admin/` route on the same origin as its session cookie.
9. Public candidate submission is **not enabled** by this Worker. Continue using the separate public `miftah-vote-api` after proper Turnstile verification, privacy notice and rate limits.

Security: PBKDF2-SHA256 with a random salt, short-lived HttpOnly Secure SameSite=Strict cookie, SHA-256 hashed session tokens in D1, same-origin POST checks, CSRF header and basic login throttling. Additional production review is recommended (Cloudflare WAF rate limiting, backup/recovery, stronger password policy, MFA, audit retention and privacy policy). Do not publish private applicant data on GitHub Pages.
