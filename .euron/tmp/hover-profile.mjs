import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9354;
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
    const img = new Image();
    img.src = '/src/content/our_service/card-hover.png';
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const left = 9, top = 8, right = 296, bottom = 494;

    // profil baris teks di area teks (x 20..250 dari kiri kartu)
    const profile = [];
    for (let y = top; y <= bottom; y++) {
      const d = ctx.getImageData(left + 20, y, 230, 1).data;
      let bright = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i] > 210 && d[i + 1] > 210 && d[i + 2] > 210) bright++;
      }
      if (bright > 2) profile.push([y - top, bright]);
    }
    const bands = [];
    for (const [y, bright] of profile) {
      const last = bands[bands.length - 1];
      if (last && y - last.bottom <= 4) {
        last.bottom = y;
        last.max = Math.max(last.max, bright);
      } else {
        bands.push({ top: y, bottom: y, max: bright });
      }
    }

    // lebar tiap band (untuk memperkirakan ukuran font judul)
    const widths = bands.map((b) => {
      let minX = 1e9, maxX = -1;
      for (let y = top + b.top; y <= top + b.bottom; y++) {
        for (let x = left + 1; x < left + 280; x++) {
          const d = ctx.getImageData(x, y, 1, 1).data;
          if (d[0] > 210 && d[1] > 210 && d[2] > 210) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
      }
      return { top: b.top, bottom: b.bottom, h: b.bottom - b.top + 1, minX: minX - left, maxX: maxX - left, w: maxX - minX + 1 };
    });

    return JSON.stringify({ card: { w: right - left + 1, h: bottom - top + 1 }, bands: widths }, null, 1);
  })()`);

  await writeFile(".euron/tmp/hover-metrics.json", out ?? "(empty)");
  console.log("ok");
  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
