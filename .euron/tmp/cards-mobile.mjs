import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9358;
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
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Page.navigate", { url: BASE + "/" });
  await sleep(2500);

  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }))
      .result.value;

  await evaluate(`(() => {
    const s = document.querySelector('#services');
    window.scrollTo({ top: s.getBoundingClientRect().top + window.scrollY, behavior: 'instant' });
  })()`);
  await sleep(700);

  const shot = await send("Page.captureScreenshot", { format: "png" });
  await writeFile(".euron/tmp/cards-mobile.png", Buffer.from(shot.data, "base64"));

  console.log(
    await evaluate(`(() => {
      const a = document.querySelector('#services article');
      const r = a.getBoundingClientRect();
      const bar = a.lastElementChild;
      const h3 = bar.querySelector('h3');
      const hb = h3.getBoundingClientRect();
      return JSON.stringify({
        card: [Math.round(r.width), Math.round(r.height)],
        bar: Math.round(bar.getBoundingClientRect().height),
        titleFont: getComputedStyle(h3).fontSize,
        titleLeftInset: Math.round(hb.x - r.x),
        titleOverflow: hb.right > r.right - 4,
        docOverflowX: document.documentElement.scrollWidth > window.innerWidth,
      });
    })()`)
  );

  await evaluate(`document.querySelector('#services article').dispatchEvent(new MouseEvent('mouseover', { bubbles: true }))`);
  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
