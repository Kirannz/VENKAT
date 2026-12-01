import crypto from "node:crypto";
import fs from "node:fs";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { filterProducts, hashPassword, priceOrder, validateCustomer, validateRegistration, verifyPassword } from "./lib.js";

const products = JSON.parse(fs.readFileSync(new URL("./products.json", import.meta.url)));
const openapi = JSON.parse(fs.readFileSync(new URL("./openapi.json", import.meta.url)));

// ponytail: in-memory store, resets on restart. Swap for a database when data must survive restarts.
export function createApp({ staticDir } = {}) {
    const users = new Map([["demo@watchhub.com", { name: "Demo User", email: "demo@watchhub.com", password: hashPassword("123456") }]]);
    const sessions = new Map(); // token -> email
    const orders = [];

    const app = express();
    app.use(express.json({ limit: "20kb" }));

    const startSession = user => {
        const token = crypto.randomBytes(24).toString("hex");
        sessions.set(token, user.email);
        return { token, user: { name: user.name, email: user.email } };
    };

    const requireAuth = (req, res, next) => {
        const email = sessions.get((req.get("authorization") || "").replace(/^Bearer /, ""));
        if (!email) return res.status(401).json({ error: "Please log in again." });
        req.user = users.get(email);
        next();
    };

    app.post("/api/auth/register", (req, res) => {
        const error = validateRegistration(req.body);
        if (error) return res.status(400).json({ error });
        const email = req.body.email.trim().toLowerCase();
        if (users.has(email)) return res.status(409).json({ error: "An account with this email already exists." });
        const user = { name: req.body.name.trim(), email, password: hashPassword(req.body.password) };
        users.set(email, user);
        res.status(201).json(startSession(user));
    });

    app.post("/api/auth/login", (req, res) => {
        const user = users.get(String(req.body?.email || "").trim().toLowerCase());
        if (!user || !verifyPassword(String(req.body?.password || ""), user.password)) {
            return res.status(401).json({ error: "Invalid email or password." });
        }
        res.json(startSession(user));
    });

    app.get("/api/health", (req, res) => res.json({ ok: true }));

    app.get("/api/products", (req, res) => res.json(filterProducts(products, req.query)));

    app.get("/api/products/:id", (req, res) => {
        const product = products.find(p => p.id === Number(req.params.id));
        if (!product) return res.status(404).json({ error: "Product not found." });
        res.json(product);
    });

    app.post("/api/orders", requireAuth, (req, res) => {
        const error = validateCustomer(req.body?.customer);
        if (error) return res.status(400).json({ error });
        const priced = priceOrder(req.body.items, products);
        if (priced.error) return res.status(400).json({ error: priced.error });
        const order = {
            orderId: "WH" + crypto.randomUUID().slice(0, 8).toUpperCase(),
            email: req.user.email,
            customer: req.body.customer,
            ...priced,
            createdAt: new Date().toISOString(),
        };
        orders.push(order);
        res.status(201).json(order);
    });

    app.get("/api/orders", requireAuth, (req, res) => res.json(orders.filter(o => o.email === req.user.email)));

    app.get("/api/openapi.json", (req, res) => res.json(openapi));
    app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: "WatchHub API" }));

    app.use("/api", (req, res) => res.status(404).json({ error: "Not found." }));
    if (staticDir && fs.existsSync(staticDir)) app.use(express.static(staticDir));

    return app;
}
