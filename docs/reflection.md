# Engineering reflection for candidate review

## Design and integration

The implementation follows one feature from a SQLite row to a restaurant card and back to a saved review. The frontend sends the same search, filter and sort parameters as the documented API examples. SQLite keeps local setup short and makes it possible to test the real data queries against a fresh database. Express serves the compiled React app and the API from the same origin. The applicant can run both with one command.

Search waits 300 milliseconds after typing. The generation counter in the list prevents a slow response for an earlier query from overwriting newer results. A virtualized list renders the visible portion of the results. Paging uses offsets with the restaurant ID as a stable tie-breaker. That is straightforward to inspect for 60 records. Deep pages get more expensive, and changes to the collection between requests can shift their contents.

## Growth and security

With one million restaurants and 100,000 daily users, the first measurement would be query latency for popular combinations of search, sort and filters. The current substring scan would be expensive, especially as the offset grows. An indexed search implementation, such as PostgreSQL full-text search with indexes matched to common filters, would be an early change. Cursor pagination over the selected sort field and ID would reduce repeated scanning. The app should retain its small page size and virtualized rendering. Reviews currently load together on the detail screen and would need independent pagination.

Passwords use scrypt with a unique salt. The database stores a digest of each random session token and an expiration time. The server obtains the review author from that session. It validates the stars and comment even when a caller bypasses the form. SQL parameters bind user input, and a fixed allowlist controls sorting. The client keeps tokens in memory. Before a public deployment, add HTTPS, rate limits for registration, sign-in and reviews, and moderation for abusive comments. Production traffic would also need monitoring and session cleanup.

## Scope and verification

The project uses fictional restaurants and initial-letter placeholders. Seeded discovery ratings represent sample catalog data. Newly posted reviews appear in the detail view and do not recalculate catalog ratings. Longer-term work would define how historical ratings and new reviews combine. Tests exercise search, multi-filter results, paging, credentials, validation, review persistence and debounce behaviour. Mobile browser verification covered filtering, fetching page two, creating an account and posting a review. Native device testing and production load testing remain outstanding.

## Debugging and AI disclosure

The actual cross-layer verification followed a scroll from the browser to an HTTP request for page two and a review from the form through authenticated storage to the detail view. During review, a separate frontend state inconsistency surfaced: returning from a detail screen could display an empty search field while the list still used the previous query. Initializing the search field from the retained filter fixes the mismatch.

**Personal example to complete before submission:** Describe a frontend/backend bug you personally investigated. Identify the symptom, the request and response you inspected, the cause, and how you verified the fix.

Codex generated the implementation, automated tests, screenshots, and initial documentation. The candidate should review the code, run the project and revise this reflection to describe their own decisions and experience accurately.
