# API Endpoint Testing

How to test every WatchHub API endpoint with `curl`, Swagger UI, Postman and Selenium, locally or against the deployed site.

## Base URLs

| Where | Base URL | API root | Swagger |
|---|---|---|---|
| Local | `http://localhost:4000` | `http://localhost:4000/api` | http://localhost:4000/api/docs |
| Render (backend) | `https://venkat-hml3.onrender.com` | `https://venkat-hml3.onrender.com/api` | https://venkat-hml3.onrender.com/api/docs |
| Vercel (frontend, forwards `/api` to Render) | `https://venkat-mocha.vercel.app` | `https://venkat-mocha.vercel.app/api` | https://venkat-mocha.vercel.app/api/docs |

Render's free tier can sleep. If the first request takes about a minute, that's the server waking up.

## Endpoints at a glance

| # | Method | Path | Auth | Purpose |
|---|---|---|---|---|
| 1 | GET | `/api/health` | – | Server is up |
| 2 | POST | `/api/auth/register` | – | Create account, returns token |
| 3 | POST | `/api/auth/login` | – | Log in, returns token |
| 4 | GET | `/api/products?category=&q=` | – | List, filter, search |
| 5 | GET | `/api/products/:id` | – | One product |
| 6 | POST | `/api/orders` | Bearer | Place order |
| 7 | GET | `/api/orders` | Bearer | My orders |
| 8 | GET | `/api/openapi.json` | – | OpenAPI spec |
| 9 | GET | `/api/docs` | – | Swagger UI |

## Setup (curl)

```bash
npm install
npm run dev:api            # API on http://localhost:4000
```

In a second terminal, pick a base URL from the table above:

```bash
B=http://localhost:4000/api                 # local
# B=https://venkat-hml3.onrender.com/api    # Render
# B=https://venkat-mocha.vercel.app/api     # Vercel
```

All responses are JSON. Errors always look like `{"error": "<message>"}`.

> Data lives in memory. Restarting the server wipes registered users, orders and login tokens. The demo user `demo@watchhub.com` / `123456` always exists.

## Getting a token

`/api/orders` needs a token. Log in once and keep it in a variable:

```bash
TOKEN=$(curl -s -X POST $B/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"demo@watchhub.com","password":"123456"}' \
  | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')
echo $TOKEN
```

Tip: add `-w '\n[HTTP %{http_code}]\n'` to any `curl` below to see the status code.

---

## 0. Health: `GET /api/health`

```bash
curl -s $B/health     # 200 {"ok":true}
```

## 1. Register: `POST /api/auth/register`

Body: `{ name, email, password }`. Email is stored lowercase. Password needs at least 6 characters.

```bash
curl -s -X POST $B/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Asha","email":"asha@example.com","password":"pass123"}'
```

| Case | Input | Status | Response |
|---|---|---|---|
| Success | valid body | `201` | `{"token":"…","user":{"name":"Asha","email":"asha@example.com"}}` |
| Email already used | same email again | `409` | `An account with this email already exists.` |
| Missing name | `"name":" "` | `400` | `Name is required.` |
| Bad email | `"email":"bad"` | `400` | `A valid email is required.` |
| Short password | `"password":"123"` | `400` | `Password must contain at least 6 characters.` |

## 2. Login: `POST /api/auth/login`

Body: `{ email, password }`. Email is case-insensitive.

```bash
curl -s -X POST $B/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"demo@watchhub.com","password":"123456"}'
```

| Case | Status | Response |
|---|---|---|
| Correct credentials | `200` | `{"token":"…","user":{"name":"Demo User","email":"demo@watchhub.com"}}` |
| Wrong password or unknown email | `401` | `Invalid email or password.` |

The response never includes the password or its hash.

## 3. List products: `GET /api/products`

Optional query parameters:
- `category`: `all`, `Men`, `Women`, `Smart`, `Sports` or `Luxury`.
- `q`: a case-insensitive search across name, brand and category.

```bash
curl -s "$B/products"                      # all 12
curl -s "$B/products?category=Smart"       # only Smart
curl -s "$B/products?q=rose"               # Rose Elegance, …
curl -s "$B/products?category=Men&q=luna"  # [] (no match)
```

| Case | Status | Expect |
|---|---|---|
| No filters | `200` | Array of 12 products |
| `category=Smart` | `200` | Every item has `"category":"Smart"` |
| `q=rose` | `200` | Includes `"name":"Rose Elegance"` |
| No match | `200` | `[]` |

Product shape:

```json
{ "id": 1, "name": "Classic Chronograph X1", "brand": "WatchHub", "category": "Men",
  "price": 8999, "rating": 4.7, "image": "https://…", "description": "…", "specs": "…" }
```

## 4. Get one product: `GET /api/products/:id`

```bash
curl -s $B/products/1
curl -s $B/products/999
```

| Case | Status | Response |
|---|---|---|
| Existing id | `200` | The product object |
| Unknown id | `404` | `Product not found.` |

## 5. Place an order: `POST /api/orders` (login required)

Header: `Authorization: Bearer $TOKEN`

Body:
- `items`: an array of `{ id, quantity }`. Quantity must be a whole number from 1 to 99.
- `customer`:
  - `name`, `address` and `city`: required.
  - `phone`: exactly 10 digits.
  - `pincode`: exactly 6 digits.
  - `payment`: one of `Cash on Delivery`, `Credit / Debit Card` or `UPI`.

```bash
curl -s -X POST $B/orders \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "items": [{"id": 1, "quantity": 2}],
    "customer": {"name":"Asha Rao","phone":"9876543210","address":"12 MG Road",
                 "city":"Bengaluru","pincode":"560001","payment":"UPI"}
  }'
```

Success (`201`):

```json
{
  "orderId": "WH1AB89DDD",
  "email": "demo@watchhub.com",
  "customer": { "...": "as sent" },
  "lines": [{ "id": 1, "name": "Classic Chronograph X1", "price": 8999, "quantity": 2 }],
  "subtotal": 17998,
  "delivery": 99,
  "total": 18097,
  "createdAt": "2026-12-01T16:17:30.776Z"
}
```

| Case | Change from the valid request | Status | Response |
|---|---|---|---|
| No token | drop the `Authorization` header | `401` | `Please log in again.` |
| Bad or expired token | `Bearer abc` | `401` | `Please log in again.` |
| Bad phone | `"phone":"123"` | `400` | `Please enter a valid 10-digit phone number.` |
| Bad pincode | `"pincode":"56A001"` | `400` | `Please enter a valid 6-digit pincode.` |
| Bad payment | `"payment":"Bitcoin"` | `400` | `Please select a payment method.` |
| Empty cart | `"items":[]` | `400` | `Cart is empty.` |
| Unknown product | `{"id":999,"quantity":1}` | `400` | `Unknown product 999.` |
| Bad quantity | `"quantity":0` or `1.5` | `400` | `Invalid quantity.` |
| Price tampering | `{"id":1,"quantity":2,"price":1}` | `201` | `total` is still `18097`, because the server ignores client prices |

## 6. My orders: `GET /api/orders` (login required)

```bash
curl -s $B/orders -H "Authorization: Bearer $TOKEN"
```

| Case | Status | Expect |
|---|---|---|
| Logged in | `200` | Array of this user's orders only |
| New user with no orders | `200` | `[]` |
| No token | `401` | `Please log in again.` |

## 7. Unknown route

```bash
curl -s $B/nope     # 404 {"error":"Not found."}
```

---

## Testing with Swagger UI

Open `/api/docs` on any base URL above, for example https://venkat-mocha.vercel.app/api/docs.

1. Open **POST /auth/login**, click **Try it out**, then **Execute**. The demo credentials are pre-filled.
2. Copy the `token` from the response, click **Authorize** (top right) and paste it.
3. Every endpoint, including the order endpoints, can now be run from the page.

The spec lives in [`backend/src/openapi.json`](../backend/src/openapi.json). Postman can import it directly: **Import**, then paste `http://localhost:4000/api/openapi.json`. An integration test fails if a route exists in the app but is missing from the spec.

## Testing with Postman

A ready-made collection with checks on every request is in [`docs/postman/`](postman/):

| File | What it is |
|---|---|
| `WatchHub.postman_collection.json` | 20 requests covering every endpoint, success and error cases, with 40 checks |
| `WatchHub-local.postman_environment.json` | `baseUrl` = `http://localhost:4000` |
| `WatchHub-render.postman_environment.json` | `baseUrl` = `https://venkat-hml3.onrender.com` |
| `WatchHub-vercel.postman_environment.json` | `baseUrl` = `https://venkat-mocha.vercel.app` |

### Postman online (web.postman.co): import by link

No download, terminal or API key needed. Anyone can do this in their own account, because the files are public on GitHub.

1. **Sign in** at **https://web.postman.co** (a free account works). You land in **My Workspace**.
2. **Import the collection:** click **Import** (top left), paste this link, press **Enter**, then click **Import**:
   ```
   https://raw.githubusercontent.com/Kirannz/VENKAT/main/docs/postman/WatchHub.postman_collection.json
   ```
   **WatchHub API** appears under **Collections**, with 5 folders and 20 requests.
3. **Import the environments:** repeat step 2 with each of these links:
   ```
   https://raw.githubusercontent.com/Kirannz/VENKAT/main/docs/postman/WatchHub-vercel.postman_environment.json
   https://raw.githubusercontent.com/Kirannz/VENKAT/main/docs/postman/WatchHub-render.postman_environment.json
   ```
   Skip `WatchHub-local` on the website, because Postman's cloud can't reach `localhost`. For local testing, install the **Postman Agent** (the web app offers the download) or use [Newman](#from-the-command-line-no-postman-app).
4. **Choose an environment:** in the top-right dropdown that says **No environment**, pick **WatchHub vercel** or **WatchHub render**.

### Run everything

1. In the sidebar, open the **⋯** menu on **WatchHub API** and choose **Run collection**.
2. Leave every request ticked and keep the default order, because later requests use values saved by earlier ones:
   - **Register: success** creates a new email each run and saves it as `{{email}}`. The duplicate-email check reuses it.
   - **Login: demo user** saves `{{token}}`. Every order request sends it as a Bearer token.
   - **Place order: success** saves `{{orderId}}`. **My orders** checks that the order appears.
3. Click **Run WatchHub API**. Expect **20 requests and 40 tests passed**.

If the first request times out, Render was asleep. Wait a minute and click **Run Again**.

### Run one request by hand

1. Open **Auth → Login: demo user (saves token)** and click **Send**. The token is saved automatically.
2. Open any other request (for example **Orders → Place order: success**) and click **Send**.
3. See the response in the **Body** tab and the checks in **Test Results**. Edit the request's **Body** to try other values.

If order requests return `401`, open the collection's **Variables** tab. If `token` is empty, send **Login: demo user** again.

### Upload from the terminal (Postman API)

This puts the same files into your online Postman account without using the website's Import button.

1. In Postman, go to **Settings → API keys → Generate API Key**, and copy the key.
2. Store it for this terminal session. It's hidden while you type and isn't saved:
   ```bash
   read -s "POSTMAN_API_KEY?Postman API key: "; export POSTMAN_API_KEY   # zsh; in bash: read -sp "Key: " POSTMAN_API_KEY
   ```
3. Upload the collection:
   ```bash
   node -e 'console.log(JSON.stringify({collection: require("./docs/postman/WatchHub.postman_collection.json")}))' |
   curl -s -X POST https://api.getpostman.com/collections \
     -H "X-Api-Key: $POSTMAN_API_KEY" -H "Content-Type: application/json" --data-binary @-
   ```
4. Upload the environments:
   ```bash
   for f in docs/postman/*.postman_environment.json; do
     node -e 'const e=require(process.argv[1]); console.log(JSON.stringify({environment:{name:e.name,values:e.values}}))' "./$f" |
     curl -s -X POST https://api.getpostman.com/environments \
       -H "X-Api-Key: $POSTMAN_API_KEY" -H "Content-Type: application/json" --data-binary @-
     echo
   done
   ```

Both commands print the new `uid`. Notes:
- **Specific workspace:** list workspaces with `curl -s https://api.getpostman.com/workspaces -H "X-Api-Key: $POSTMAN_API_KEY"`, then add `?workspace=<id>` to the end of the `/collections` and `/environments` URLs.
- **Updating:** running step 3 again creates a duplicate. To replace the collection, send the same data with `curl -X PUT https://api.getpostman.com/collections/<uid>`.

### Sharing with someone else

Collections in **My Workspace** are private. If someone else opens your link, they get **"collection not found"**.

- **Each person has their own copy (simplest):** they follow [Postman online](#postman-online-webpostmanco-import-by-link) in their own account.
- **Everyone works on the same copy:**
  1. Click **Workspaces → Create Workspace** and choose **Team** (free for up to 3 people) or **Public**.
  2. Invite the others by email.
  3. On **WatchHub API** and on each environment, open the **⋯** menu, choose **Move**, and pick the new workspace.
  4. The others open that workspace in Postman.

### Postman desktop app

Click **Import** and drop in all four files from `docs/postman/`, or paste the links above. The desktop app can also run **WatchHub local** against `http://localhost:4000`.

### Every request in the collection

URLs are `{{baseUrl}}` + the path.

| Folder | Request | Method and path | Auth | Body | Expect |
|---|---|---|---|---|---|
| Health | Health check | `GET /api/health` | – | – | `200` `{"ok":true}` |
| Auth | Register: success | `POST /api/auth/register` | – | `{"name":"Postman User","email":"{{email}}","password":"pass123"}` | `201`, `token` |
| Auth | Register: duplicate email | `POST /api/auth/register` | – | same as above | `409` `already exists` |
| Auth | Register: short password | `POST /api/auth/register` | – | `{"name":"X","email":"x@example.com","password":"123"}` | `400` `6 characters` |
| Auth | Login: demo user | `POST /api/auth/login` | – | `{"email":"demo@watchhub.com","password":"123456"}` | `200`, saves `token` |
| Auth | Login: wrong password | `POST /api/auth/login` | – | `{"email":"demo@watchhub.com","password":"wrong"}` | `401` |
| Products | List all | `GET /api/products` | – | – | `200`, 12 items |
| Products | Filter by category | `GET /api/products?category=Smart` | – | – | `200`, all `Smart` |
| Products | Search | `GET /api/products?q=rose` | – | – | `200`, includes Rose Elegance |
| Products | Search: no match | `GET /api/products?q=zzzz` | – | – | `200` `[]` |
| Products | Get by id | `GET /api/products/1` | – | – | `200` Classic Chronograph X1 |
| Products | Get by id: not found | `GET /api/products/999` | – | – | `404` |
| Orders | Place order: no token | `POST /api/orders` | – | valid order | `401` |
| Orders | Place order: bad phone | `POST /api/orders` | Bearer `{{token}}` | `"phone":"123"` | `400` `10-digit` |
| Orders | Place order: empty cart | `POST /api/orders` | Bearer `{{token}}` | `"items":[]` | `400` `Cart is empty.` |
| Orders | Place order: success | `POST /api/orders` | Bearer `{{token}}` | `{"items":[{"id":1,"quantity":2,"price":1}],"customer":{…}}` | `201`, `total` `18097` (client price ignored), saves `orderId` |
| Orders | My orders | `GET /api/orders` | Bearer `{{token}}` | – | `200`, includes `{{orderId}}` |
| Orders | My orders: no token | `GET /api/orders` | – | – | `401` |
| Docs and errors | OpenAPI spec | `GET /api/openapi.json` | – | – | `200`, `openapi` `3.0.3` |
| Docs and errors | Unknown route | `GET /api/nope` | – | – | `404` |

The valid `customer` body is:
```json
{ "name": "Asha Rao", "phone": "9876543210", "address": "12 MG Road",
  "city": "Bengaluru", "pincode": "560001", "payment": "UPI" }
```

### From the command line (no Postman app)

Newman runs the same collection in a terminal:

```bash
npx newman run docs/postman/WatchHub.postman_collection.json \
  -e docs/postman/WatchHub-vercel.postman_environment.json
```

### Building requests yourself

Postman can also generate requests from the OpenAPI spec: click **Import** and paste `{{baseUrl}}/api/openapi.json`, for example `https://venkat-hml3.onrender.com/api/openapi.json`. It creates the requests without the checks.

## Testing with Selenium

The Selenium tests are in [`tests/e2e/`](../tests/e2e/) and drive a real Chrome browser. Chrome must be installed; Selenium downloads the matching driver itself.

| File | What it tests |
|---|---|
| `api.e2e.test.js` | **Every API endpoint** (21 tests). Each request is a `fetch` run inside the browser page, so it takes the same path as a real user's browser. On Vercel that includes the `/api` forwarding to Render. |
| `shop.e2e.test.js` | **User flows in the UI** (14 tests): login, register, browse, search, cart, checkout, logout. |
| `setup.js` | Shared setup: starts the local server or uses `BASE_URL`, and opens Chrome. |

### Run

```bash
npm run test:e2e                                                              # local: builds the app and starts the server itself
BASE_URL=https://venkat-mocha.vercel.app      npm run test:e2e:live          # deployed frontend + backend
BASE_URL=https://venkat-hml3.onrender.com     npm run test:e2e:live          # backend directly
HEADLESS=0 npm run test:e2e                                                   # watch the browser
node --test --test-name-pattern="POST /api/orders" tests/e2e/api.e2e.test.js  # one endpoint only (local)
```

Live runs wait up to 60 seconds per step in case Render is waking up. They create real accounts (`selenium<timestamp>@example.com`) and orders on the server, which disappear when Render restarts.

### Endpoint → Selenium tests

| Endpoint | API tests (`api.e2e.test.js`) | UI tests that call it (`shop.e2e.test.js`) |
|---|---|---|
| `GET /api/health` | 200 `{ok:true}` | – (used to wait until the server is up) |
| `POST /api/auth/register` | 201 with token · 409 duplicate · 400 short password | registers a new account · rejects a short password |
| `POST /api/auth/login` | 200, no password in response · 401 wrong password | logs in with the demo account · wrong-password error · session kept after refresh |
| `GET /api/products` | 12 watches · category filter · search · `[]` for no match | lists 12 watches · nav-bar category filter · search · no-results message |
| `GET /api/products/:id` | 200 existing · 404 unknown | – (the product popup reuses the list data) |
| `POST /api/orders` | 401 no token · 400 bad phone · 400 empty cart · 201 with server-side prices | validation error shown, then the order is placed |
| `GET /api/orders` | 200 includes the new order · 401 no token | – |
| Unknown `/api/*` | 404 JSON | – |
| `GET /api/openapi.json` | 200, OpenAPI 3.0.3 | – |
| `GET /api/docs` | Swagger UI page lists every endpoint | – |

### Adding a Selenium API test

In `api.e2e.test.js`, use the `call(path, { method, body, token })` helper. It runs `fetch` in the browser and returns `{ status, data }`:

```js
it("GET /api/products/2 returns Royal Silver Classic", async () => {
    const { status, data } = await call("/products/2");
    assert.equal(status, 200);
    assert.equal(data.name, "Royal Silver Classic");
});
```

## Automated integration tests

Unlike Selenium and Postman, this suite needs no browser and no running server. Every case above is checked in [`tests/integration/api.test.js`](../tests/integration/api.test.js). The suite starts the real Express app on a random port and calls it over HTTP, so no server needs to be running:

```bash
npm run test:integration
```

| Test group | Covers |
|---|---|
| auth API | Demo login, password never returned, wrong password 401, register then login (case-insensitive email), duplicate 409, invalid 400 |
| products API | List all 12, filter by category, search, get by id, unknown id 404, unknown route 404 |
| orders API | No token 401, invalid phone 400, successful order with server-side pricing, order listed afterwards, users only see their own orders |

To add a case, copy an `it(...)` block in that file and use the `call(path, { body, token })` helper.
