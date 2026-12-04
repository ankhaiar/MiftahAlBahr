# Miftah Vote API — deployment checklist

This Worker source is prepared but **not deployed to Cloudflare**.

1. In Cloudflare create/open Worker `miftah-vote-api`, bind D1 database `miftah-vote-db` as `DB`.
2. Run the full `database/schema.sql` in the correct D1 database (tables candidates, audit_logs, etc). The initial `commissions` and `candidates` tables already exist according to user tests.
3. Install `cloudflare/miftah-vote-api.js` as Worker code.
4. Create a Cloudflare Turnstile widget with allowed hostname `ankhaiar.github.io`. Store its secret as Worker secret `TURNSTILE_SECRET`. The public page needs its site key and form integration before submissions can work.
5. Configure Cloudflare Access to protect the Worker administrative API routes; verify it injects a valid `Cf-Access-Jwt-Assertion`. Configure Worker variables/secrets `ACCESS_TEAM_DOMAIN` (e.g. `team.cloudflareaccess.com`), `ACCESS_AUD` (Access application audience), and `ADMIN_EMAIL` (verified administrator email). Restrict Access policy to this account. Do not use a public token or hardcode secrets in HTML.
6. Admin page must call API with a Cloudflare Access authenticated session. Cross-origin browser authentication requires extra configuration/testing. Do not enable sensitive dashboard functions until tested.
7. Test GET /health, /api/commissions, /api/candidates. Test invalid POST requests, Turnstile verification, admin authentication, pending-only review, and data visibility before connecting public forms.
8. No vote submission API is implemented. Voting remains disabled.

Security notes: This starter enforces Turnstile, origin checks, input validation, and signed Access JWT validation. Turnstile is not a full abuse prevention system; add rate limits, anti-duplicate review, retention policies, and a privacy notice before collecting personal information. Cloudflare Access JWT verification is performed against the Access team's JWKS. Ensure D1 schema is fully initialized before enabling review routes. A separate authenticated origin/proxy may be needed for admin browser sessions.
