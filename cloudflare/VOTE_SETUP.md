# Miftah vote API deployment — provisional self-declared votes
1. Keep VOTING_ENABLED unset or false until testing and authorization checks are complete.
2. Run database/vote-integrity.sql in miftah-vote-db.
3. Deploy cloudflare/miftah-vote-api-with-ballots.js to miftah-vote-api (not miftah-admin-api).
4. Set a new random 32+ byte Worker Secret VOTE_ID_SECRET. Never change it after ballots are recorded without a migration.
5. Turnstile must be configured; the vote form needs its own fresh Turnstile token for each submission.
6. Only set VOTING_ENABLED=true after end-to-end testing, rate limits and authorization policy review.
7. Identity is self-declared. A name and apartment number do NOT verify ownership. Ballots are provisional, and voter eligibility_status stays pending.
8. The admin election dashboard counts ballots and candidates but these are not verified election results. Ties at fourth place need a defined rule.
9. Never expose the HMAC secret, session tokens or applicant addresses publicly.
