import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
    DELIVERY_FEE, filterProducts, priceOrder, validateCustomer,
} from "../../backend/src/lib.js";

const products = [
    { id: 1, name: "Classic Chronograph", brand: "WatchHub", category: "Men", price: 1000 },
    { id: 2, name: "Rose Elegance", brand: "Luna", category: "Women", price: 2500 },
    { id: 3, name: "Fit Pro", brand: "Pulse", category: "Smart", price: 4000 },
];

const customer = {
    name: "Asha", phone: "9876543210", address: "12 MG Road", city: "Bengaluru", pincode: "560001", payment: "UPI",
};

describe("filterProducts", () => {
    it("returns everything for 'all' or no filter", () => {
        assert.equal(filterProducts(products, { category: "all" }).length, 3);
        assert.equal(filterProducts(products).length, 3);
    });

    it("filters by category", () => {
        assert.deepEqual(filterProducts(products, { category: "Smart" }).map(p => p.id), [3]);
    });

    it("searches name, brand and category, case-insensitive", () => {
        assert.deepEqual(filterProducts(products, { q: "ROSE" }).map(p => p.id), [2]);
        assert.deepEqual(filterProducts(products, { q: "pulse" }).map(p => p.id), [3]);
        assert.deepEqual(filterProducts(products, { q: " men " }).map(p => p.id), [1, 2]); // "Women" contains "men"
    });

    it("combines category and search", () => {
        assert.deepEqual(filterProducts(products, { category: "Men", q: "luna" }), []);
    });
});

describe("validateCustomer", () => {
    it("accepts a complete customer", () => assert.equal(validateCustomer(customer), null));

    for (const [field, value, message] of [
        ["phone", "12345", /10-digit/],
        ["pincode", "56A001", /6-digit/],
        ["payment", "Bitcoin", /payment method/],
        ["address", "  ", /address/],
    ]) {
        it(`rejects bad ${field}`, () => assert.match(validateCustomer({ ...customer, [field]: value }), message));
    }
});

describe("priceOrder", () => {
    it("prices from the catalog and adds delivery", () => {
        const result = priceOrder([{ id: 1, quantity: 2 }, { id: 2, quantity: 1 }], products);
        assert.equal(result.subtotal, 4500);
        assert.equal(result.total, 4500 + DELIVERY_FEE);
    });

    it("ignores a price sent by the client", () => {
        assert.equal(priceOrder([{ id: 3, quantity: 1, price: 1 }], products).subtotal, 4000);
    });

    for (const [label, items] of [
        ["empty cart", []],
        ["unknown product", [{ id: 99, quantity: 1 }]],
        ["zero quantity", [{ id: 1, quantity: 0 }]],
        ["fractional quantity", [{ id: 1, quantity: 1.5 }]],
    ]) {
        it(`rejects ${label}`, () => assert.ok(priceOrder(items, products).error));
    }
});
