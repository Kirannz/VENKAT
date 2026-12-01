import { createApp } from "./app.js";

const port = Number(process.env.PORT) || 4000;
const staticDir = new URL("../../frontend/dist", import.meta.url).pathname;

createApp({ staticDir }).listen(port, () => console.log(`WatchHub API on http://localhost:${port}`));
