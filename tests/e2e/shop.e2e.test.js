// Selenium end-to-end tests. Starts the backend (which serves the built React app)
// and drives Chrome through real user flows. Run `npm run build` first (npm run test:e2e does it).
// Set HEADLESS=0 to watch the browser.
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

const PORT = 4173;
const URL = `http://localhost:${PORT}/`;
const TIMEOUT = 10000;

let server, driver;

before(async () => {
    server = spawn(process.execPath, ["backend/src/server.js"], { env: { ...process.env, PORT: String(PORT) }, stdio: "inherit" });
    for (let i = 0; i < 50; i++) {
        try { if ((await fetch(URL)).ok) break; } catch { /* not up yet */ }
        await new Promise(r => setTimeout(r, 200));
    }
    const options = new chrome.Options().addArguments("--window-size=1400,1000");
    if (process.env.HEADLESS !== "0") options.addArguments("--headless=new");
    driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
});

after(async () => {
    await driver?.quit();
    server?.kill();
});

beforeEach(async () => {
    await driver.get(URL);
    await driver.executeScript("localStorage.clear()");
    await driver.navigate().refresh();
});

// ---------- helpers ----------

const find = css => driver.wait(until.elementLocated(By.css(css)), TIMEOUT);

async function click(css) {
    const el = await find(css);
    // "instant" overrides the site's CSS smooth scrolling, which would move the element mid-click.
    await driver.executeScript("arguments[0].scrollIntoView({block: 'center', behavior: 'instant'})", el);
    await driver.wait(until.elementIsEnabled(el), TIMEOUT);
    await el.click();
}

async function type(css, text) {
    const el = await find(css);
    await el.clear();
    await el.sendKeys(text);
}

const textOf = async css => (await find(css)).getText();

const waitForText = (css, expected) =>
    driver.wait(async () => (await textOf(css)).includes(expected), TIMEOUT, `"${css}" never contained "${expected}"`);

async function loginAsDemo() {
    await type("#loginEmail", "demo@watchhub.com");
    await type("#loginPassword", "123456");
    await click("#loginButton");
    await find("#mainWebsite");
    await driver.wait(async () => (await driver.findElements(By.css(".product-card"))).length > 0, TIMEOUT);
}

const cardFor = name => `.product-card[data-product-id="${name}"]`;

// ---------- tests ----------

describe("authentication", () => {
    it("shows the login page to a signed-out visitor", async () => {
        assert.equal(await textOf("#loginPage h2"), "Welcome Back");
    });

    it("shows an error for a wrong password", async () => {
        await type("#loginEmail", "demo@watchhub.com");
        await type("#loginPassword", "wrong-password");
        await click("#loginButton");
        await waitForText("#loginError", "Invalid email or password.");
    });

    it("logs in with the demo account", async () => {
        await loginAsDemo();
        await waitForText("#userName", "Hi, Demo User");
    });

    it("registers a new account and lands in the shop", async () => {
        await click("#showRegister");
        await type("#registerName", "Selenium User");
        await type("#registerEmail", `user${Date.now()}@example.com`);
        await type("#registerPassword", "pass123");
        await click("#registerButton");
        await waitForText("#userName", "Hi, Selenium User");
    });

    it("rejects a short password on registration", async () => {
        await click("#showRegister");
        await type("#registerName", "Short");
        await type("#registerEmail", `short${Date.now()}@example.com`);
        await type("#registerPassword", "123");
        await click("#registerButton");
        await waitForText("#registerError", "at least 6 characters");
    });

    it("keeps the session after a page refresh, and logs out", async () => {
        await loginAsDemo();
        await driver.navigate().refresh();
        await waitForText("#userName", "Hi, Demo User");
        await click("#logoutButton");
        await find("#loginPage");
    });
});

describe("browsing", () => {
    beforeEach(loginAsDemo);

    it("lists all 12 watches", async () => {
        await waitForText("#productResultText", "12 watches available");
    });

    it("filters by category from the nav bar", async () => {
        await click('.nav-links button[data-category="Smart"]');
        await waitForText("#collectionTitle", "Smart Watches");
        const badges = await driver.findElements(By.css(".category-badge"));
        assert.ok(badges.length > 0);
        for (const b of badges) assert.equal(await b.getText(), "Smart");
    });

    it("searches by name", async () => {
        await type("#searchInput", "rose");
        await click("#searchButton");
        await driver.wait(async () => {
            try {
                const names = await Promise.all((await driver.findElements(By.css(".product-card h3"))).map(e => e.getText()));
                return names.length > 0 && names.every(n => n.toLowerCase().includes("rose"));
            } catch {
                return false; // the grid re-rendered mid-read; try again
            }
        }, TIMEOUT);
    });

    it("shows a no-results message for an unmatched search", async () => {
        await type("#searchInput", "zzzz");
        await click("#searchButton");
        await waitForText("#productGrid", "No watches found");
    });

    it("opens product details and adds to cart from the modal", async () => {
        await click(`${cardFor(1)} .view-button`);
        await waitForText("#modalName", "Classic Chronograph X1");
        await waitForText("#modalPrice", "₹8,999");
        await click("#modalAddCart");
        await waitForText("#cartCount", "1");
    });
});

describe("cart and checkout", () => {
    beforeEach(loginAsDemo);

    it("updates quantities and totals in the cart", async () => {
        await click(`${cardFor(1)} .add-cart`);
        await click(`${cardFor(1)} .add-cart`);
        await click(`${cardFor(4)} .add-cart`);
        await waitForText("#cartCount", "3");

        await click("#cartButton");
        await waitForText("#cartSubtotal", "₹24,297"); // 2 x 8,999 + 6,299
        await waitForText("#cartTotal", "₹24,396");

        await click('.cart-item[data-id="4"] [data-cart-action="remove"]');
        await click('.cart-item[data-id="1"] [data-cart-action="decrease"]');
        await waitForText("#cartTotal", "₹9,098"); // 8,999 + 99 delivery
        await waitForText("#cartCount", "1");
    });

    it("disables checkout when the cart is empty", async () => {
        await click("#cartButton");
        await waitForText("#cartItems", "Your cart is empty");
        assert.equal(await (await find("#checkoutButton")).isEnabled(), false);
    });

    it("shows a server validation error, then places the order", async () => {
        await click(`${cardFor(1)} .add-cart`);
        await click("#cartButton");
        await click("#checkoutButton");

        await type("#checkoutName", "Asha Rao");
        await type("#checkoutPhone", "12345");
        await type("#checkoutAddress", "12 MG Road");
        await type("#checkoutCity", "Bengaluru");
        await type("#checkoutPincode", "560001");
        await (await find("#paymentMethod")).sendKeys("UPI");
        await click("#placeOrderButton");
        await waitForText("#checkoutError", "valid 10-digit phone number");

        await type("#checkoutPhone", "9876543210");
        await click("#placeOrderButton");
        await driver.wait(async () => /^WH[0-9A-F]{8}$/.test(await textOf("#orderId")), TIMEOUT);
        await waitForText("#cartCount", "0");

        await click("#continueShopping");
        await driver.wait(async () => (await driver.findElements(By.css("#successOverlay"))).length === 0, TIMEOUT);
    });
});
