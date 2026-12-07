import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9351;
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
      const left = 8, top = 9, right = 297, bottom = 497;

      const rowStats = [];
      for (let y = top; y <= bottom; y++) {
        const d = ctx.getImageData(left, y, right - left + 1, 1).data;
        let sum = 0, sumSq = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
          sum += l; sumSq += l * l; n++;
        }
        const mean = sum / n;
        rowStats.push({ y, mean: Math.round(mean), sd: Math.round(Math.sqrt(sumSq / n - mean * mean)) });
      }

      // awal bar: baris pertama (mulai dari 55% tinggi kartu) dengan mean < 120 dan sd < 40
      const startAt = Math.round(top + (bottom - top) * 0.55);
      let barTop = null;
      for (const row of rowStats) {
        if (row.y < startAt) continue;
        if (row.mean < 125 && row.sd < 42) {
          const next = rowStats.find((r) => r.y === row.y + 8);
          if (next && next.mean < 135) { barTop = row.y; break; }
        }
      }

      const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };

      // teks judul di dalam bar
      let tLeft = null, tRight = null, tTop = null, tBottom = null;
      for (let y = barTop + 1; y < bottom; y++) {
        for (let x = left + 1; x < left + 190; x++) {
          const p = px(x, y);
          if (p[0] > 195 && p[1] > 195 && p[2] > 195) {
            if (tLeft === null || x < tLeft) tLeft = x;
            if (tRight === null || x > tRight) tRight = x;
            if (tTop === null) tTop = y;
            tBottom = y;
          }
        }
      }

      return JSON.stringify({
        card: { width: right - left + 1, height: bottom - top + 1 },
        bar: {
          top: barTop,
          height: bottom - barTop + 1,
          ratio: Math.round(((bottom - barTop + 1) / (bottom - top + 1)) * 1000) / 1000,
          colors: [0.25, 0.5, 0.75].map((f) => {
            const y = Math.round(barTop + (bottom - barTop) * f);
            return [y, px(left + 40, y), px(left + 140, y), px(right - 40, y)];
          }),
          rowStatsNearTop: rowStats.filter((r) => r.y >= barTop - 3 && r.y <= barTop + 6),
        },
        title: tLeft === null ? null : {
          insetLeft: tLeft - left,
          capHeight: tBottom - tTop + 1,
          verticalCenterOffset: Math.round((tTop + tBottom) / 2 - (barTop + bottom) / 2),
          textTopInBar: tTop - barTop,
          textBottomGap: bottom - tBottom,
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
