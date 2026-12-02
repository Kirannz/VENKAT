// Selenium tests for every API endpoint. Each request runs inside Chrome on the app's own
// origin, so it goes through the same path a real user's browser does (on Vercel that includes
// the /api rewrite to Render). Same commands and BASE_URL option as shop.e2e.test.js.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { By, start, TIMEOUT, until } from "./setup.js";

let app, driver;

before(async () => {
    app = await start(4174);
    driver = app.driver;
    await driver.manage().setTimeouts({ script: TIMEOUT });
    await driver.get(app.url);
});

after(() => app?.stop());

// fetch() from inside the browser page; returns { status, data }.
async function call(path, { method = "GET", body } = {}) {
    return driver.executeAsyncScript(async (path, method, body, done) => {
        try {
            const res = await fetch("/api" + path, {
                method,
                headers: { "Content-Type": "application/json" },
                body: body && JSON.stringify(body),
            });
            done({ status: res.status, data: await res.json() });
        } catch (err) {
            done({ status: 0, data: { error: String(err) } });
        }
    }, path, method, body ?? null);
}

const customer = {
    name: "Selenium Check", phone: "9876543210", address: "12 MG Road", city: "Bengaluru", pincode: "560001", payment: "UPI",
};

describe("GET /api/health", () => {
    it("200 { ok: true }", async () => {
        assert.deepEqual(await call("/health"), { status: 200, data: { ok: true } });
    });
});

describe("GET /api/products", () => {
    it("200 with all 12 watches", async () => {
        const { status, data } = await call("/products");
        assert.equal(status, 200);
        assert.equal(data.length, 12);
    });

    it("filters by category", async () => {
        const { data } = await call("/products?category=Smart");
        assert.ok(data.length > 0 && data.every(p => p.category === "Smart"));
    });

    it("searches by text", async () => {
        const { data } = await call("/products?q=rose");
        assert.ok(data.some(p => p.name === "Rose Elegance"));
    });

    it("returns [] when nothing matches", async () => {
        assert.deepEqual((await call("/products?q=zzzz")).data, []);
    });
});

describe("GET /api/products/:id", () => {
    it("200 for an existing id", async () => {
        const { status, data } = await call("/products/1");
        assert.equal(status, 200);
        assert.equal(data.name, "Classic Chronograph X1");
    });

    it("404 for an unknown id", async () => {
        assert.equal((await call("/products/999")).status, 404);
    });
});

describe("POST /api/orders and GET /api/orders", () => {
    let orderId;

    it("POST 400 for an invalid phone number", async () => {
        const { status, data } = await call("/orders", {
            method: "POST", body: { items: [{ id: 1, quantity: 1 }], customer: { ...customer, phone: "123" } },
        });
        assert.equal(status, 400);
        assert.match(data.error, /10-digit/);
    });

    it("POST 400 for an empty cart", async () => {
        const { status } = await call("/orders", { method: "POST", body: { items: [], customer } });
        assert.equal(status, 400);
    });

    it("POST 201 places the order with server-side prices", async () => {
        const { status, data } = await call("/orders", {
            method: "POST", body: { items: [{ id: 1, quantity: 2, price: 1 }], customer },
        });
        assert.equal(status, 201);
        assert.match(data.orderId, /^WH[0-9A-F]{8}$/);
        assert.equal(data.total, 2 * 8999 + 99);
        orderId = data.orderId;
    });

    it("GET 200 lists the order just placed", async () => {
        const { status, data } = await call("/orders");
        assert.equal(status, 200);
        assert.ok(data.some(o => o.orderId === orderId));
    });
});

describe("unknown routes and docs", () => {
    it("404 JSON for an unknown API route", async () => {
        assert.deepEqual(await call("/nope"), { status: 404, data: { error: "Not found." } });
    });

    it("GET /api/openapi.json returns the spec", async () => {
        const { status, data } = await call("/openapi.json");
        assert.equal(status, 200);
        assert.equal(data.openapi, "3.0.3");
    });

    it("GET /api/docs renders Swagger UI with every endpoint", async () => {
        await driver.get(app.url + "api/docs/");
        await driver.wait(until.elementLocated(By.css(".opblock")), TIMEOUT);
        const paths = await Promise.all((await driver.findElements(By.css(".opblock-summary-path"))).map(e => e.getText()));
        for (const p of ["/health", "/products", "/products/{id}", "/orders"]) {
            assert.ok(paths.includes(p), `${p} missing from Swagger UI`);
        }
    });
});
