import crypto from "node:crypto";
import fs from "node:fs";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { filterProducts, priceOrder, validateCustomer } from "./lib.js";

const products = JSON.parse(fs.readFileSync(new URL("./products.json", import.meta.url)));
const openapi = JSON.parse(fs.readFileSync(new URL("./openapi.json", import.meta.url)));

// ponytail: in-memory store, resets on restart. Swap for a database when data must survive restarts.
export function createApp({ staticDir } = {}) {
    const orders = [];

    const app = express();
    app.use(express.json({ limit: "20kb" }));

    app.get("/api/health", (req, res) => res.json({ ok: true }));

    app.get("/api/products", (req, res) => res.json(filterProducts(products, req.query)));

    app.get("/api/products/:id", (req, res) => {
        const product = products.find(p => p.id === Number(req.params.id));
        if (!product) return res.status(404).json({ error: "Product not found." });
        res.json(product);
    });

    app.post("/api/orders", (req, res) => {
        const error = validateCustomer(req.body?.customer);
        if (error) return res.status(400).json({ error });
        const priced = priceOrder(req.body.items, products);
        if (priced.error) return res.status(400).json({ error: priced.error });
        const order = {
            orderId: "WH" + crypto.randomUUID().slice(0, 8).toUpperCase(),
            customer: req.body.customer,
            ...priced,
            createdAt: new Date().toISOString(),
        };
        orders.push(order);
        res.status(201).json(order);
    });

    app.get("/api/orders", (req, res) => res.json(orders));

    app.get("/api/openapi.json", (req, res) => res.json(openapi));
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: "WatchHub API" }));

    app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));
    if (staticDir && fs.existsSync(staticDir)) app.use(express.static(staticDir));

    return app;
}
