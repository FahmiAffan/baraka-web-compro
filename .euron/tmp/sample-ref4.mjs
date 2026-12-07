import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9352;
const BASE = "http://localhost:5179";

async function main() {
  const userDataDir = await mkdtemp(path.join(tmpdir(), "euron-chrome-"));
  const chrome = spawn(CHROME, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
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
  await send("Page.navigate", { url: BASE + "/" });
  await sleep(1500);

  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }))
      .result.value;

  console.log(
    await evaluate(`(async () => {
      const img = new Image();
      img.src = '/src/content/our_service/card-default.png';
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      const left = 8, top = 9, right = 297, bottom = 497, barTop = 408;
      const data = ctx.getImageData(left, barTop, right - left + 1, bottom - barTop + 1).data;
      const w = right - left + 1;
      const bright = [];
      for (let y = 6; y < bottom - barTop - 6; y++) {
        for (let x = 6; x < 250; x++) {
          const i = (y * w + x) * 4;
          if (data[i] > 215 && data[i + 1] > 215 && data[i + 2] > 215) bright.push([x, y]);
        }
      }
      const xs = bright.map((p) => p[0]);
      const ys = bright.map((p) => p[1]);
      const box = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
      const barH = bottom - barTop + 1;
      const cardH = bottom - top + 1;
      return JSON.stringify({
        brightCount: bright.length,
        barH,
        cardH,
        titleBox: box,
        insetLeft: box.left,
        glyphHeight: box.bottom - box.top + 1,
        textHeightRatioOfBar: Math.round(((box.bottom - box.top + 1) / barH) * 100) / 100,
        textCenterInBar: Math.round((box.top + box.bottom) / 2 - barH / 2),
        gapRightOfText: w - box.right,
        barHeightRatioOfCard: Math.round((barH / cardH) * 1000) / 1000,
      }, null, 1);
    })()`)
  );

  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
