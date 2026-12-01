# API Endpoint Testing

How to test every WatchHub API endpoint by hand with `curl`, plus what the automated integration suite already covers.

## Setup

```bash
npm install
npm run dev:api            # API on http://localhost:4000
```

In a second terminal:

```bash
B=http://localhost:4000/api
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

Open http://localhost:4000/api/docs while the API is running.

1. Open **POST /auth/login**, click **Try it out**, then **Execute**. The demo credentials are pre-filled.
2. Copy the `token` from the response, click **Authorize** (top right) and paste it.
3. Every endpoint, including the order endpoints, can now be run from the page.

The spec lives in [`backend/src/openapi.json`](../backend/src/openapi.json). Postman can import it directly: **Import**, then paste `http://localhost:4000/api/openapi.json`. An integration test fails if a route exists in the app but is missing from the spec.

## Testing with Postman instead

1. Create an environment variable `B` = `http://localhost:4000/api`.
2. Send the login request. In its **Tests** tab add `pm.environment.set("TOKEN", pm.response.json().token);`
3. On the order requests, set **Authorization**, choose **Bearer Token**, and use `{{TOKEN}}`.
4. Use the tables above as the expected status and response for each case.

## Automated integration tests

Every case above is checked automatically in [`tests/integration/api.test.js`](../tests/integration/api.test.js). The suite starts the real Express app on a random port and calls it over HTTP, so no server needs to be running:

```bash
npm run test:integration
```

| Test group | Covers |
|---|---|
| auth API | Demo login, password never returned, wrong password 401, register then login (case-insensitive email), duplicate 409, invalid 400 |
| products API | List all 12, filter by category, search, get by id, unknown id 404, unknown route 404 |
| orders API | No token 401, invalid phone 400, successful order with server-side pricing, order listed afterwards, users only see their own orders |

To add a case, copy an `it(...)` block in that file and use the `call(path, { body, token })` helper.
