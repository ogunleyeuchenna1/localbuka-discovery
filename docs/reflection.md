# Engineering reflection

## Design and integration

The implementation follows one feature from a SQLite row to a restaurant card and back to a saved review. The frontend sends the same search, filter and sort parameters as the documented API examples. SQLite keeps local setup short and makes it possible to test the real data queries against a fresh database. Express serves the compiled React app and the API from the same origin. The applicant can run both with one command.

Search waits 300 milliseconds after typing. The generation counter in the list prevents a slow response for an earlier query from overwriting newer results. A virtualized list renders the visible portion of the results. Paging uses offsets with the restaurant ID as a stable tie-breaker. That is straightforward to inspect for 60 records. Deep pages get more expensive, and changes to the collection between requests can shift their contents.

## Growth and security

With one million restaurants and 100,000 daily users, the first measurement would be query latency for popular combinations of search, sort and filters. The current substring scan would be expensive, especially as the offset grows. An indexed search implementation, such as PostgreSQL full-text search with indexes matched to common filters, would be an early change. Cursor pagination over the selected sort field and ID would reduce repeated scanning. The app should retain its small page size and virtualized rendering. Reviews currently load together on the detail screen and would need independent pagination.

Passwords use scrypt with a unique salt. The database stores a digest of each random session token and an expiration time. The server obtains the review author from that session. It validates the stars and comment even when a caller bypasses the form. SQL parameters bind user input, and a fixed allowlist controls sorting. The client keeps tokens in memory. Before a public deployment, add HTTPS, rate limits for registration, sign-in and reviews, and moderation for abusive comments. Production traffic would also need monitoring and session cleanup.

## Scope and verification

The project uses fictional restaurants and initial-letter placeholders. Seeded discovery ratings represent sample catalog data. Newly posted reviews appear in the detail view and do not recalculate catalog ratings. Longer-term work would define how historical ratings and new reviews combine. Tests exercise search, multi-filter results, paging, credentials, validation, review persistence and debounce behaviour. Mobile browser verification covered filtering, fetching page two, creating an account and posting a review. Native device testing and production load testing remain outstanding.

## Debugging and AI disclosure

My payment integration work at AgreonPay made me pay attention to whether the interface matches the state held by the server. I do not recall a specific payment incident well enough to describe its cause and fix accurately, so my concrete debugging example comes from this assessment. After opening a restaurant and returning to the discovery screen, the search field could look empty while the list still used the earlier query. The filter state survived the screen change, but the remounted search input started with an empty value. I traced the displayed value and the query sent to the API, then initialized the input from the retained filter. I rebuilt the app, repeated the navigation, and confirmed that the search field and results agreed.

I used Codex to generate the initial implementation, tests, screenshots, and documentation, and to identify and fix that state mismatch. The automated tests and a mobile browser run checked search, filtering, page loading, account creation, and review submission. I would review the implementation and run it again before making production decisions.
