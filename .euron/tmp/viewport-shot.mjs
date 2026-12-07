import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9347;
const BASE = "http://localhost:5179";

async function main() {
  const userDataDir = await mkdtemp(path.join(tmpdir(), "euron-chrome-"));
  const chrome = spawn(CHROME, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--hide-scrollbars",
    "about:blank",
  ]);

  let targets = [];
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      if (targets.some((t) => t.type === "page")) break;
    } catch {
      /* not up yet */
    }
    await sleep(250);
  }

  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  let id = 0;
  const pending = new Map();
  ws.addEventListener("message", (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const msgId = ++id;
      pending.set(msgId, { resolve, reject });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });

  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: BASE + "/" });
  await sleep(2500);

  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }))
      .result.value;

  await evaluate(`(() => {
    const a = document.querySelector('#services article');
    const y = a.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: y, behavior: 'instant' });
  })()`);
  await sleep(900);

  const full = await send("Page.captureScreenshot", { format: "png" });
  await writeFile(".euron/tmp/cards.png", Buffer.from(full.data, "base64"));
  console.log("full viewport saved, bytes:", Math.round((full.data.length * 3) / 4));
  console.log(
    "first card:",
    await evaluate(`(() => {
      const r = document.querySelector('#services article').getBoundingClientRect();
      return JSON.stringify({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), imagesLoaded: [...document.querySelectorAll('#services img')].every((i) => i.complete && i.naturalWidth > 0) });
    })()`)
  );

  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
