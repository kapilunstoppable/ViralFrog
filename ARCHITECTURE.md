# ViralForge AI | Architecture and delivery plan

The React client uses a same-origin /api gateway. Express authenticates an HttpOnly JWT against the current account session version, validates incoming fields, and scopes every private lookup by user ID. The browser receives provider availability flags and never receives secrets. Vite builds static assets. Vercel can proxy requests to Render, which connects to Atlas over TLS. A single-process JSON store is available only for development.

## Directory map

- src/main.tsx — workspace routing, authentication, forms and workflows
- src/Activity.tsx — deferred generation chart
- src/style.css — responsive theme and component styling
- server/db.js — Mongoose schemas and persistence boundary
- server/creative.js — structured generation and local writing exercises
- server/research.js — public video and trend sources
- server/app.js — transport, authentication, ownership and validation
- tests — API integration suite

## Data model

All IDs are UUID strings. Children reference User via owner. Query by owner and newest creation first. Unique owner keys for one-to-one settings and profile, unique owner + idea for bookmarks.

| Collection | Principal fields and purpose |
|---|---|
| User | unique normalized email, salted scrypt hash, session version, reset digest and expiry, cumulative generated count |
| CreatorProfile | name, channel, niche, audience, platform, language, format, reach and goal |
| UserPreferences | theme, model, reminders |
| GeneratedIdea | title, brief, packaging, scorecard, source, generator inputs and workflow notes |
| SavedIdea | idea reference, folder and tags |
| TrendingTopic | search term, retrieval time and public evidence snapshot |
| Competitor | public channel ID, statistics, recent and popular videos, optional analysis |
| ContentCalendar | optional idea reference, date, status, reminder, title and notes |
| AIConversation | user question and reply, recent context window |

## Delivery sequence and acceptance criteria

1. Define boundaries and ownership. Keep provider calls on the server.
2. Build responsive navigation and dashboard. Distinguish examples from user history.
3. Authenticate accounts and persist preferences. Reject unauthenticated or cross-account access.
4. Generate structured batches, validate each result, persist and support saving, packaging and comparison.
5. Fetch public evidence separately. Expose links and timestamps, never infer live rankings from creative output.
6. Resolve channel identifiers, summarize public uploads, keep AI analysis optional.
7. Organize bookmarks and calendar entries. Support drag and accessible date editing.
8. Supply the strategist with profile, recent ideas and conversation history.
9. Exercise routes with isolated storage and mock external boundaries. Check compiled browser flows.
10. Prepare Vercel, Render and Atlas configuration. Gate launch on real provider smoke tests, backups, load testing and production monitoring.
