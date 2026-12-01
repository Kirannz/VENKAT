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

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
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
npm run test:e2e           # Selenium + Chrome through the full app (HEADLESS=0 to watch)
npm test                   # all three
```
