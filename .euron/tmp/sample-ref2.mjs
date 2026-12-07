import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9350;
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
      const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
      const isWhite = (p) => p[0] > 248 && p[1] > 248 && p[2] > 248;

      // bounds kartu
      const midY = Math.round(c.height / 2);
      let left = 0; while (left < c.width && isWhite(px(left, midY))) left++;
      let right = c.width - 1; while (right > 0 && isWhite(px(right, midY))) right--;
      const midX = Math.round(c.width / 2);
      let top = 0; while (top < c.height && isWhite(px(midX, top))) top++;
      let bottom = c.height - 1; while (bottom > 0 && isWhite(px(midX, bottom))) bottom--;

      // radius: jarak dari sudut kiri-atas kartu ke titik pertama non-putih pada diagonal
      let d = 0;
      while (d < 80 && isWhite(px(left + d, top + d))) d++;
      const radius = Math.round(d / (1 - Math.SQRT1_2));

      const lum = (p) => 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
      // bar: cari awal transisi gelap pada kolom di dalam kartu
      const colX = left + 10;
      let barTop = null;
      for (let y = top + 200; y < bottom - 2; y++) {
        if (lum(px(colX, y - 3)) - lum(px(colX, y)) > 15) { barTop = y; break; }
      }

      // teks judul: bounding box piksel terang (>200) di area bar
      let tLeft = null, tRight = null, tTop = null, tBottom = null;
      for (let y = barTop + 2; y < bottom - 2; y++) {
        for (let x = left + 2; x < left + 200; x++) {
          const p = px(x, y);
          if (p[0] > 200 && p[1] > 200 && p[2] > 200) {
            if (tLeft === null || x < tLeft) tLeft = x;
            if (tRight === null || x > tRight) tRight = x;
            if (tTop === null) tTop = y;
            tBottom = y;
          }
        }
      }

      return JSON.stringify({
        imageSize: [c.width, c.height],
        card: { left, top, right, bottom, width: right - left + 1, height: bottom - top + 1 },
        radius,
        bar: { top: barTop, height: bottom - barTop + 1, ratioOfCard: Math.round(((bottom - barTop + 1) / (bottom - top + 1)) * 1000) / 1000 },
        barColorSamples: [0.3, 0.5, 0.7].map((f) => {
          const y = Math.round(barTop + (bottom - barTop) * f);
          return [y, px(left + 30, y), px(left + 120, y), px(right - 30, y)];
        }),
        title: tLeft === null ? null : {
          box: { left: tLeft, top: tTop, right: tRight, bottom: tBottom, width: tRight - tLeft + 1, height: tBottom - tTop + 1 },
          insetLeft: tLeft - left,
          capHeight: tBottom - tTop + 1,
        },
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
