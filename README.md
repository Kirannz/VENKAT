# WatchHub

Watch store with an Express API and a React (Vite) frontend.

## Run

```bash
npm install
npm run dev:api     # API on http://localhost:4000
npm run dev:web     # React app on http://localhost:5173 (proxies /api to the API)
```

Production-style: `npm run build && npm start`, then open http://localhost:4000.

Demo login: `demo@watchhub.com` / `123456`

## Deploy

**Backend on Render** (Web Service)
- Root Directory: `backend`
- Build Command: `npm install --omit=dev`
- Start Command: `npm start`
- Check: `https://<service>.onrender.com/api/products` and `/api/docs`

**Frontend on Vercel**
- Import the repo with Root Directory left as the repo root. `vercel.json` sets the build (`npm run build`) and the output (`frontend/dist`).
- `vercel.json` forwards `/api/*` to the Render backend, so the browser never calls Render directly and CORS isn't needed.

Render's free tier sleeps after 15 minutes idle. `.github/workflows/keep-alive.yml` pings `/api/health` every 14 minutes to prevent that; set a repo Actions variable `RENDER_URL` (Settings → Secrets and variables → Actions → Variables) to enable it. Because data is in memory, each restart also clears users, orders and logins. Use a database if that matters.

## API

Interactive docs (Swagger UI):

| Where | Swagger URL |
|---|---|
| Live (backend on Render) | https://venkat-hml3.onrender.com/api/docs |
| Live (via the Vercel site) | https://venkat-mocha.vercel.app/api/docs |
| Local | http://localhost:4000/api/docs |

Raw OpenAPI spec: `/api/openapi.json` on any of these. To try order endpoints, run **POST /auth/login**, copy the `token`, and paste it into **Authorize**.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/health` | – | Server is up, returns `{ok: true}` |
| POST | `/api/auth/register` | – | Create account `{name, email, password}`, returns `{token, user}` |
| POST | `/api/auth/login` | – | Log in `{email, password}`, returns `{token, user}` |
| GET | `/api/products?category=&q=` | – | List / filter / search watches |
| GET | `/api/products/:id` | – | One watch |
| POST | `/api/orders` | Bearer | Place order `{items: [{id, quantity}], customer}`; prices are computed on the server |
| GET | `/api/orders` | Bearer | Your orders |

Data is kept in memory and resets when the server restarts. Passwords are hashed with scrypt.

## Tests

```bash
npm run test:unit          # pure logic: validation, pricing, password hashing, cart helpers
npm run test:integration   # real API over HTTP
npm run test:e2e           # Selenium: every endpoint + UI flows (HEADLESS=0 to watch)
BASE_URL=https://venkat-mocha.vercel.app npm run test:e2e:live   # Selenium against the deployed site
npm test                   # all three
```

API testing guide: [docs/API_TESTING.md](docs/API_TESTING.md)
