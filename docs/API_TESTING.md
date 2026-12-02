# API Endpoint Testing

How to test every WatchHub API endpoint with `curl`, Swagger UI, Postman and Selenium, locally or against the deployed site.

**No login, no token.** Every endpoint is open: just send the request.

## Base URLs

| Where | Base URL | API root | Swagger |
|---|---|---|---|
| Local | `http://localhost:4000` | `http://localhost:4000/api` | http://localhost:4000/api/docs |
| Render (backend) | `https://venkat-hml3.onrender.com` | `https://venkat-hml3.onrender.com/api` | https://venkat-hml3.onrender.com/api/docs |
| Vercel (frontend, forwards `/api` to Render) | `https://venkat-mocha.vercel.app` | `https://venkat-mocha.vercel.app/api` | https://venkat-mocha.vercel.app/api/docs |

Render's free tier can sleep. If the first request takes about a minute, that's the server waking up.

## Endpoints at a glance

| # | Method | Path | Purpose |
|---|---|---|---|
| 1 | GET | `/api/health` | Server is up |
| 2 | GET | `/api/products?category=&q=` | List, filter, search |
| 3 | GET | `/api/products/:id` | One product |
| 4 | POST | `/api/orders` | Place order |
| 5 | GET | `/api/orders` | All orders |
| 6 | GET | `/api/openapi.json` | OpenAPI spec |
| 7 | GET | `/api/docs` | Swagger UI |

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

> Data lives in memory. Restarting the server wipes all orders.

Tip: add `-w '\n[HTTP %{http_code}]\n'` to any `curl` below to see the status code.

---

## 1. Health: `GET /api/health`

```bash
curl -s $B/health     # 200 {"ok":true}
```

## 2. List products: `GET /api/products`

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

## 3. Get one product: `GET /api/products/:id`

```bash
curl -s $B/products/1
curl -s $B/products/999
```

| Case | Status | Response |
|---|---|---|
| Existing id | `200` | The product object |
| Unknown id | `404` | `Product not found.` |

## 4. Place an order: `POST /api/orders`

Body:
- `items`: an array of `{ id, quantity }`. Quantity must be a whole number from 1 to 99.
- `customer`:
  - `name`, `address` and `city`: required.
  - `phone`: exactly 10 digits.
  - `pincode`: exactly 6 digits.
  - `payment`: one of `Cash on Delivery`, `Credit / Debit Card` or `UPI`.

```bash
curl -s -X POST $B/orders -H 'Content-Type: application/json' \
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
| Bad phone | `"phone":"123"` | `400` | `Please enter a valid 10-digit phone number.` |
| Bad pincode | `"pincode":"56A001"` | `400` | `Please enter a valid 6-digit pincode.` |
| Bad payment | `"payment":"Bitcoin"` | `400` | `Please select a payment method.` |
| Empty cart | `"items":[]` | `400` | `Cart is empty.` |
| Unknown product | `{"id":999,"quantity":1}` | `400` | `Unknown product 999.` |
| Bad quantity | `"quantity":0` or `1.5` | `400` | `Invalid quantity.` |
| Price tampering | `{"id":1,"quantity":2,"price":1}` | `201` | `total` is still `18097`, because the server ignores client prices |

## 5. List orders: `GET /api/orders`

```bash
curl -s $B/orders
```

| Case | Status | Expect |
|---|---|---|
| Any time | `200` | Array of every order placed since the server started (`[]` after a restart) |

## 6. Unknown route

```bash
curl -s $B/nope     # 404 {"error":"Not found."}
```

---

## Testing with Swagger UI

Open `/api/docs` on any base URL above, for example https://venkat-mocha.vercel.app/api/docs.

Open any endpoint, click **Try it out**, then **Execute**. Example bodies are pre-filled. No **Authorize** step is needed.

The spec lives in [`backend/src/openapi.json`](../backend/src/openapi.json). Postman can import it directly: **Import**, then paste `http://localhost:4000/api/openapi.json`. An integration test fails if a route exists in the app but is missing from the spec.

## Testing with Postman

A ready-made collection with checks on every request is in [`docs/postman/`](postman/):

| File | What it is |
|---|---|
| `WatchHub.postman_collection.json` | 13 requests covering every endpoint, success and error cases, with 27 checks |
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
   **WatchHub API** appears under **Collections**, with 4 folders and 13 requests.
3. **Import the environments:** repeat step 2 with each of these links:
   ```
   https://raw.githubusercontent.com/Kirannz/VENKAT/main/docs/postman/WatchHub-vercel.postman_environment.json
   https://raw.githubusercontent.com/Kirannz/VENKAT/main/docs/postman/WatchHub-render.postman_environment.json
   ```
   Skip `WatchHub-local` on the website, because Postman's cloud can't reach `localhost`. For local testing, install the **Postman Agent** (the web app offers the download) or use [Newman](#from-the-command-line-no-postman-app).
4. **Choose an environment:** in the top-right dropdown that says **No environment**, pick **WatchHub vercel** or **WatchHub render**.

### Run everything

1. In the sidebar, open the **⋯** menu on **WatchHub API** and choose **Run collection**.
2. Leave every request ticked and keep the default order. **Place order: success** saves `{{orderId}}`, and **List orders** checks that the order appears.
3. Click **Run WatchHub API**. Expect **13 requests and 27 tests passed**.

If the first request times out, Render was asleep. Wait a minute and click **Run Again**.

### Run one request by hand

Open any request (for example **Orders → Place order: success**) and click **Send**. See the response in the **Body** tab and the checks in **Test Results**. Edit the request's **Body** to try other values.

### Getting 404 "Not found"?

The API itself works, so a 404 comes from how the request is set up:

| You see | Cause | Fix |
|---|---|---|
| `{"error":"Not found."}` | `/api` appears twice (`baseUrl` set to `…vercel.app/api`) | `baseUrl` must be exactly `https://venkat-mocha.vercel.app`, with no `/api` and no `/` at the end |
| `The page could not be found` / `NOT_FOUND` | `/api` missing from the path, e.g. `…vercel.app/products` | Paths start with `/api/…` |
| `{"error":"Not found."}` on place order | Method is GET | Use **POST**, Body → **raw** → **JSON** |
| `Could not send request` / `{{baseUrl}}` in the URL | No environment selected | Pick **WatchHub vercel** in the top-right dropdown |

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
  1. Click **Workspaces → Create Workspace** and choose **Team** or **Public**.
  2. Invite the others by email.
  3. On **WatchHub API** and on each environment, open the **⋯** menu, choose **Move**, and pick the new workspace.
  4. The others open that workspace in Postman.

### Postman desktop app

Click **Import** and drop in all four files from `docs/postman/`, or paste the links above. The desktop app can also run **WatchHub local** against `http://localhost:4000`.

### Every request in the collection

URLs are `{{baseUrl}}` + the path.

| Folder | Request | Method and path | Body | Expect |
|---|---|---|---|---|
| Health | Health check | `GET /api/health` | – | `200` `{"ok":true}` |
| Products | List all | `GET /api/products` | – | `200`, 12 items |
| Products | Filter by category | `GET /api/products?category=Smart` | – | `200`, all `Smart` |
| Products | Search | `GET /api/products?q=rose` | – | `200`, includes Rose Elegance |
| Products | Search: no match | `GET /api/products?q=zzzz` | – | `200` `[]` |
| Products | Get by id | `GET /api/products/1` | – | `200` Classic Chronograph X1 |
| Products | Get by id: not found | `GET /api/products/999` | – | `404` |
| Orders | Place order: bad phone | `POST /api/orders` | `"phone":"123"` | `400` `10-digit` |
| Orders | Place order: empty cart | `POST /api/orders` | `"items":[]` | `400` `Cart is empty.` |
| Orders | Place order: success | `POST /api/orders` | `{"items":[{"id":1,"quantity":2,"price":1}],"customer":{…}}` | `201`, `total` `18097` (client price ignored), saves `orderId` |
| Orders | List orders | `GET /api/orders` | – | `200`, includes `{{orderId}}` |
| Docs and errors | OpenAPI spec | `GET /api/openapi.json` | – | `200`, `openapi` `3.0.3` |
| Docs and errors | Unknown route | `GET /api/nope` | – | `404` |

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
| `api.e2e.test.js` | **Every API endpoint** (14 tests). Each request is a `fetch` run inside the browser page, so it takes the same path as a real user's browser. On Vercel that includes the `/api` forwarding to Render. |
| `shop.e2e.test.js` | **User flows in the UI** (10 tests): open the shop, browse, filter, search, product details, cart, checkout. |
| `setup.js` | Shared setup: starts the local server or uses `BASE_URL`, and opens Chrome. |

### Run

```bash
npm run test:e2e                                                              # local: builds the app and starts the server itself
BASE_URL=https://venkat-mocha.vercel.app      npm run test:e2e:live          # deployed frontend + backend
BASE_URL=https://venkat-hml3.onrender.com     npm run test:e2e:live          # backend directly
HEADLESS=0 npm run test:e2e                                                   # watch the browser
node --test --test-name-pattern="POST /api/orders" tests/e2e/api.e2e.test.js  # one endpoint only (local)
```

**Windows PowerShell** doesn't support `NAME=value command`. Set the variables first:

```powershell
npm run test:e2e                                                                                  # local
$env:BASE_URL="https://venkat-mocha.vercel.app"; npm run test:e2e:live                            # deployed site
$env:HEADLESS="0"; $env:BASE_URL="https://venkat-mocha.vercel.app"; node --test tests/e2e/shop.e2e.test.js   # watch the UI tests
Remove-Item Env:HEADLESS, Env:BASE_URL                                                            # back to defaults
```

Live runs wait up to 60 seconds per step in case Render is waking up. They create real orders on the server, which disappear when Render restarts.

### Endpoint → Selenium tests

| Endpoint | API tests (`api.e2e.test.js`) | UI tests that call it (`shop.e2e.test.js`) |
|---|---|---|
| `GET /api/health` | 200 `{ok:true}` | – (used to wait until the server is up) |
| `GET /api/products` | 12 watches · category filter · search · `[]` for no match | opens straight into the shop · lists 12 watches · nav-bar category filter · search · no-results message |
| `GET /api/products/:id` | 200 existing · 404 unknown | – (the product popup reuses the list data) |
| `POST /api/orders` | 400 bad phone · 400 empty cart · 201 with server-side prices | validation error shown, then the order is placed |
| `GET /api/orders` | 200 includes the new order | – |
| Unknown `/api/*` | 404 JSON | – |
| `GET /api/openapi.json` | 200, OpenAPI 3.0.3 | – |
| `GET /api/docs` | Swagger UI page lists every endpoint | – |

### Adding a Selenium API test

In `api.e2e.test.js`, use the `call(path, { method, body })` helper. It runs `fetch` in the browser and returns `{ status, data }`:

```js
it("GET /api/products/2 returns Royal Silver Classic", async () => {
    const { status, data } = await call("/products/2");
    assert.equal(status, 200);
    assert.equal(data.name, "Royal Silver Classic");
});
```

## Automated integration tests

Unlike Selenium and Postman, this suite needs no browser and no running server. [`tests/integration/api.test.js`](../tests/integration/api.test.js) starts the real Express app on a random port and calls it over HTTP:

```bash
npm run test:integration
```

| Test group | Covers |
|---|---|
| products API | List all 12, filter by category, search, get by id, unknown id 404, unknown route 404 |
| orders API | No login needed, invalid phone 400, successful order with server-side pricing, order listed afterwards |
| swagger docs | Spec and UI served, every route documented |
| health | `{ok:true}` |

To add a case, copy an `it(...)` block in that file and use the `call(path, { body })` helper.
