import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9357;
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

  const out = await evaluate(`(async () => {
    const load = async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      return ctx;
    };

    // bbox piksel terang di area tertentu
    const bbox = (ctx, x0, y0, w, h) => {
      const d = ctx.getImageData(x0, y0, w, h).data;
      let left = 1e9, right = -1, top = 1e9, bottom = -1, count = 0;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          if (d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200) {
            count++;
            if (x < left) left = x;
            if (x > right) right = x;
            if (y < top) top = y;
            if (y > bottom) bottom = y;
          }
        }
      }
      return count ? { left, right, top, bottom, w: right - left + 1, h: bottom - top + 1, count } : null;
    };

    const def = await load('/src/content/our_service/card-default.png');
    const hov = await load('/src/content/our_service/card-hover.png');

    // kartu default: left 8, top 9, 290x489, bar mulai y=399 (relatif)
    const defTitle = bbox(def, 8 + 2, 9 + 399, 200, 90);
    // kartu hover: left 7, top 15, 288x487
    const hovTitle = bbox(hov, 7 + 2, 15 + 100, 220, 40);
    const hovLine2 = bbox(hov, 7 + 2, 15 + 160, 220, 30);

    return JSON.stringify({
      defTitle: defTitle && {
        insetLeft: defTitle.left, topInBar: defTitle.top, glyphH: defTitle.h, width: defTitle.w,
        barH: 90, centerOffsetInBar: Math.round(defTitle.top + defTitle.h / 2 - 45),
      },
      hovTitle: hovTitle && { insetLeft: hovTitle.left, top: hovTitle.top + 100, glyphH: hovTitle.h, width: hovTitle.w },
      hovLine2: hovLine2 && { insetLeft: hovLine2.left, top: hovLine2.top + 160, glyphH: hovLine2.h, width: hovLine2.w },
    }, null, 1);
  })()`);

  await writeFile(".euron/tmp/text-metrics.json", out ?? "(empty)");
  console.log(out);
  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
