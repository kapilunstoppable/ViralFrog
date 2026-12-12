# ViralFrog — ViralForge AI

Discover Ideas. Create Content. Grow Faster.

## Run on Windows

1. Install Node.js 24 LTS from https://nodejs.org/ with npm. Extract the entire ZIP to a writable folder.
2. Double-click Start-Windows.cmd. The first run downloads dependencies over the internet. Keep the terminal open. If your browser does not open, visit http://localhost:4000.
3. Try Idea Generator with “Building my own AI video tool” and 20 ideas. Open a title to see the brief, save it, or schedule a recording. Select the avatar to create an account. Sign in before creating work you want to retain. Sample work stays separate.
4. Stop the server with Ctrl+C. If you change PORT, use the new address manually.

Alternatively run these commands from the folder containing package.json.

~~~sh
npm ci
npm run build
npm start
~~~

For development, npm run dev serves Vite and Express together. Restart after server changes. Rebuild dist before using npm start with edited frontend code. Run npm test for the isolated API suite. Do not expose a development server to the public internet.

## Server configuration

Copy .env.example to .env in the project root. Restart after updates. Never prefix secrets with VITE_. Never commit .env, local storage, database connection strings or screenshots of keys. For a stable JWT_SECRET generate a random value locally using the following command.

~~~sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
~~~

Without a secret the development session expires on restart. Registered users can sign back in. Without MongoDB the local process stores data in .local.json. Keep it private. Switching databases does not migrate this file.

| Variable | Setup and expected result |
|---|---|
| OPENAI_API_KEY | Create a project key at https://platform.openai.com/api-keys and configure billing and spending limits. Select a supported model in Settings. This enables AI batches, titles, battle, plan, competitor analysis and chat. Without a key the generator offers illustrative English templates only. |
| YOUTUBE_API_KEY | In Google Cloud Console enable YouTube Data API v3, create a server key and restrict it to that API and appropriate outbound IPs. Test Trend Radar and an @handle. Searches use public uploads only. |
| SERPAPI_KEY | Obtain a key at https://serpapi.com/ and enable sufficient quota for Google Trends. A topic search can make two calls for interest and rising queries. Sparse queries may have no results. |
| MONGODB_URI | Create an Atlas cluster, restrict network access to server egress addresses and create a database user limited to read/write on viralforge. Copy the Node connection URI, set the database path to /viralforge and URL-encode the password. Mongoose creates indexes at startup. |
| APP_URL | Public frontend origin including scheme and no trailing slash. Used for CORS and email links. |
| SMTP_URL and MAIL_FROM | Use your email provider’s authenticated SMTP connection URL with encoded credentials and a verified sender. Set APP_URL too. Reset links expire in 15 minutes. |

Settings reports presence of configuration, not successful authorization. AI requests may send profile details, briefs, past messages and public video titles to OpenAI. Search providers receive the query or channel identifier. Never submit sensitive information. Reminders use local time and appear under the bell while using the app. Moving a video does not change a separately chosen reminder.

## Deployment

1. Fork or clone this GitHub repository. Review git status before committing. Include source, lockfile and deployment configuration. Do not commit generated dist, dependencies or private runtime files.
2. Connect Render to the repository using render.yaml. Set MONGODB_URI and APP_URL. Supply provider keys in the dashboard. The production server requires MongoDB, APP_URL and a JWT secret of at least 32 characters. Check /health, then verify database registration. Production disables guest creation.
3. Replace replace-with-your-render-service.onrender.com in vercel.json with the real Render host. Import the repository into Vercel using Node 24 and the Vite preset. Build with npm run build and publish dist. Keep provider secrets on Render only. Update APP_URL on Render to the final Vercel origin.
4. Use HTTPS. Check that /api requests through Vercel set and return the secure vf cookie. Verify registration, reset email, profile persistence, idea storage and provider quota handling on staging. Check host timeouts for long AI calls. An alternative is to build and serve both tiers on Render using npm ci --include=dev && npm run build and npm start.
5. Before public launch, test against Atlas and real providers, review provider data retention rules, set up backups and deletion jobs, monitor errors, apply per-account spending caps and load test. Current rate limits are process-local. Move them to shared storage before multiple replicas. Add pagination before large histories. The workspace fetches up to 5,000 ideas, 500 calendar items and 20 chat messages. Multi-record writes are not transactional. The app is a development release.

## API reference

Send JSON with X-ViralForge set to studio. Retain the HttpOnly vf cookie from login or registration. All routes below use the /api prefix. A failed request returns an error string under error. Expect 400 for invalid input, 401 for missing sessions, 404 for unknown private records, 429 for limits and 502 or 503 for provider failures.

| Method and path | Body or result |
|---|---|
| POST /auth/register | email, password (10–128 characters), name, channel, niche, audience, platform, language, format, reach, goal |
| POST /auth/login, POST /auth/logout, GET /auth/me | Email and password for login, empty logout, current identity and profile |
| POST /auth/forgot, POST /auth/reset | email for request, token and password for reset |
| GET /workspace | Dashboard data and provider availability flags |
| GET and PUT /profile | profile and prefs objects, including model, theme and notifications |
| POST /ideas/generate | niche, topic, audience, platform, format, language, tone, count as a string (5, 10, 20 or 30), goal. Returns ids. |
| GET /ideas, GET /ideas/:id | List with bookmark state or individual brief |
| PUT and DELETE /ideas/:id | Edit notes, completed, folder and tags or delete the brief. Calendar entries keep their titles. |
| POST /ideas/:id/save, POST /ideas/:id/plan | saved boolean or generate and persist script and SEO plan |
| GET /trends?q=topic, GET /trends/:id | Fetch a new snapshot or retrieve one |
| POST /competitors/analyze, GET /competitors | channel as @handle, UC ID or corresponding URL and optional analyze boolean. GET lists snapshots. |
| POST /titles, POST /battle | topic string or pair of two titles |
| GET and POST /calendar | List or create with title, date YYYY-MM-DD, status and optional idea ID, notes, UTC reminder |
| PUT and DELETE /calendar/:id | Partial calendar update or removal |
| POST /assistant/chat | question string. Includes recent conversation and idea titles. |

See ARCHITECTURE.md for the schema.
