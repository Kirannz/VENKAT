// Runs the real Express app on a random port and talks to it over HTTP.
import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../../backend/src/app.js";

let server, base;

before(async () => {
    server = createApp().listen(0);
    await new Promise(r => server.once("listening", r));
    base = `http://localhost:${server.address().port}/api`;
});

after(() => server.close());

async function call(path, { body } = {}) {
    const res = await fetch(base + path, {
        method: body ? "POST" : "GET",
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
    });
    return { status: res.status, data: await res.json() };
}

const customer = {
    name: "Asha", phone: "9876543210", address: "12 MG Road", city: "Bengaluru", pincode: "560001", payment: "UPI",
};

describe("products API", () => {
    it("lists all 12 products", async () => {
        const { status, data } = await call("/products");
        assert.equal(status, 200);
        assert.equal(data.length, 12);
    });

    it("filters by category and search query", async () => {
        const smart = await call("/products?category=Smart");
        assert.ok(smart.data.length > 0 && smart.data.every(p => p.category === "Smart"));
        const rose = await call("/products?q=rose");
        assert.ok(rose.data.some(p => p.name === "Rose Elegance"));
    });

    it("returns one product by id, and 404 for an unknown id", async () => {
        assert.equal((await call("/products/1")).data.name, "Classic Chronograph X1");
        assert.equal((await call("/products/999")).status, 404);
    });

    it("returns JSON 404 for unknown API routes", async () => {
        assert.equal((await call("/nope")).status, 404);
    });
});

describe("orders API", () => {
    it("needs no login", async () => {
        const { status } = await call("/orders", { body: { items: [{ id: 1, quantity: 1 }], customer } });
        assert.equal(status, 201);
    });

    it("rejects an invalid phone number", async () => {
        const { status, data } = await call("/orders", {
            body: { items: [{ id: 1, quantity: 1 }], customer: { ...customer, phone: "123" } },
        });
        assert.equal(status, 400);
        assert.match(data.error, /10-digit/);
    });

    it("places an order priced by the server, then lists it", async () => {
        const { status, data } = await call("/orders", {
            body: { items: [{ id: 1, quantity: 2, price: 1 }], customer },
        });
        assert.equal(status, 201);
        assert.match(data.orderId, /^WH[0-9A-F]{8}$/);
        assert.equal(data.total, 2 * 8999 + 99); // client-sent price of 1 is ignored

        const list = await call("/orders");
        assert.ok(list.data.some(o => o.orderId === data.orderId));
    });
});

describe("swagger docs", () => {
    it("serves the OpenAPI spec and the Swagger UI page", async () => {
        const spec = await call("/openapi.json");
        assert.equal(spec.status, 200);
        assert.equal(spec.data.openapi, "3.0.3");
        const page = await fetch(base + "/docs/");
        assert.equal(page.status, 200);
        assert.match(await page.text(), /swagger-ui/);
    });

    it("documents every API route the app exposes", async () => {
        const { data: spec } = await call("/openapi.json");
        const routes = createApp().router.stack
            .filter(l => l.route && l.route.path !== "/api/openapi.json")
            .flatMap(l => Object.keys(l.route.methods).map(m => [m, l.route.path.replace(/^\/api/, "").replace(/:(\w+)/g, "{$1}")]));
        for (const [method, path] of routes) {
            assert.ok(spec.paths[path]?.[method], `${method.toUpperCase()} ${path} is missing from openapi.json`);
        }
    });
});

describe("health", () => {
    it("reports the server is up", async () => {
        const { status, data } = await call("/health");
        assert.equal(status, 200);
        assert.deepEqual(data, { ok: true });
    });
});
