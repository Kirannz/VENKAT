// Selenium end-to-end tests: real user flows through the React app.
// Locally: `npm run test:e2e` (builds the app, starts the backend).
// Against a deployed site: BASE_URL=https://venkat-mocha.vercel.app npm run test:e2e:live
import { after, before, beforeEach, describe, it } from "node:test";
import assert from "node:assert/strict";
import { By, start, TIMEOUT, until } from "./setup.js";

let app, driver, URL;

before(async () => {
    app = await start(4173);
    ({ driver, url: URL } = app);
});

after(() => app?.stop());

beforeEach(async () => {
    // A network blip on live runs can leave Chrome on its error page, where localStorage is blocked: reload until the app loads.
    await driver.wait(async () => {
        try {
            await driver.get(URL);
            await driver.executeScript("localStorage.clear()");
            return true;
        } catch {
            return false;
        }
    }, TIMEOUT, "the app never loaded");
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

async function waitForProducts() {
    await find("#mainWebsite");
    await driver.wait(async () => (await driver.findElements(By.css(".product-card"))).length > 0, TIMEOUT);
}

const cardFor = name => `.product-card[data-product-id="${name}"]`;

// ---------- tests ----------

describe("landing", () => {
    it("opens straight into the shop, no login", async () => {
        await waitForProducts();
        assert.equal((await driver.findElements(By.css("#loginPage"))).length, 0);
    });

    it("keeps the cart after a page refresh", async () => {
        await waitForProducts();
        await click(`${cardFor(1)} .add-cart`);
        await waitForText("#cartCount", "1");
        await driver.navigate().refresh();
        await waitForText("#cartCount", "1");
    });
});

describe("browsing", () => {
    beforeEach(waitForProducts);

    it("lists all 12 watches", async () => {
        await waitForText("#productResultText", "12 watches available");
    });

    it("filters by category from the nav bar", async () => {
        await click('.nav-links button[data-category="Smart"]');
        await waitForText("#collectionTitle", "Smart Watches");
        // The title updates instantly; the filtered products arrive with the API response.
        await driver.wait(async () => {
            try {
                const badges = await Promise.all((await driver.findElements(By.css(".category-badge"))).map(b => b.getText()));
                return badges.length > 0 && badges.every(b => b === "Smart");
            } catch {
                return false; // grid re-rendered mid-read
            }
        }, TIMEOUT, "products never filtered to Smart");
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
    beforeEach(waitForProducts);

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
