// Shared Selenium setup.
// - Default: starts the local backend (which serves the built React app) on the given port.
// - BASE_URL=https://venkat-mocha.vercel.app: tests that deployed site instead, nothing is started.
// - HEADLESS=0: show the browser.
import { spawn } from "node:child_process";
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

// Render's free tier can take ~1 minute to wake up, so live runs wait longer.
export const TIMEOUT = process.env.BASE_URL ? 60000 : 10000;

export async function start(port) {
    let server;
    let url = process.env.BASE_URL?.replace(/\/?$/, "/");
    if (!url) {
        url = `http://localhost:${port}/`;
        server = spawn(process.execPath, ["backend/src/server.js"], { env: { ...process.env, PORT: String(port) }, stdio: "inherit" });
    }
    for (let i = 0; i < 300; i++) {
        try { if ((await fetch(url + "api/health")).ok) break; } catch { /* not up yet */ }
        await new Promise(r => setTimeout(r, 200));
    }
    const options = new chrome.Options().addArguments("--window-size=1400,1000");
    if (process.env.HEADLESS !== "0") options.addArguments("--headless=new");
    const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();
    return {
        url,
        driver,
        stop: async () => { await driver.quit(); server?.kill(); },
    };
}

export { By, until };
