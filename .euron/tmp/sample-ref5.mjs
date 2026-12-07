import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9353;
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

  const result = await evaluate(`(async () => {
    const load = async (src) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      return { img, c, ctx };
    };
    const isWhite = (p) => p[0] > 248 && p[1] > 248 && p[2] > 248;

    const measure = ({ c, ctx }) => {
      const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
      const midY = Math.round(c.height / 2);
      let left = 0; while (left < c.width && isWhite(px(left, midY))) left++;
      let right = c.width - 1; while (right > 0 && isWhite(px(right, midY))) right--;
      const midX = Math.round((left + right) / 2);
      let top = 0; while (top < c.height && isWhite(px(midX, top))) top++;
      let bottom = c.height - 1; while (bottom > 0 && isWhite(px(midX, bottom))) bottom--;

      // radius: pada baris top+0, cari x pertama non-putih; dibandingkan dengan left
      let firstX = left;
      while (firstX < right && isWhite(px(firstX, top))) firstX++;

      // teks terang (judul/deskripsi) di area mana pun
      const rows = [];
      for (let y = top; y <= bottom; y++) {
        const d = ctx.getImageData(left, y, right - left + 1, 1).data;
        let bright = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i] > 205 && d[i + 1] > 205 && d[i + 2] > 205) bright++;
        }
        if (bright > 0) rows.push({ y, bright });
      }
      // kelompokkan baris teks berurutan
      const groups = [];
      for (const row of rows) {
        const last = groups[groups.length - 1];
        if (last && row.y - last.bottom <= 3) {
          last.bottom = row.y;
          last.maxBright = Math.max(last.maxBright, row.bright);
        } else {
          groups.push({ top: row.y, bottom: row.y, maxBright: row.bright });
        }
      }

      return {
        size: [c.width, c.height],
        card: { left, top, right, bottom, width: right - left + 1, height: bottom - top + 1 },
        cornerInset: firstX - left,
        textGroups: groups.map((g) => ({
          top: g.top - top,
          bottom: g.bottom - top,
          height: g.bottom - g.top + 1,
          maxBright: g.maxBright,
        })),
      };
    };

    // inset kiri teks pada tiap group teks
    const textInsets = ({ c, ctx }, card) => {
      const px = (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };
      const out = [];
      for (let y = card.top + 1; y <= card.bottom - 1; y++) {
        for (let x = card.left + 1; x < card.right - 1; x++) {
          const p = px(x, y);
          if (p[0] > 205 && p[1] > 205 && p[2] > 205) { out.push([y - card.top, x - card.left]); break; }
        }
      }
      return out;
    };

    const def = await load('/src/content/our_service/card-default.png');
    const hov = await load('/src/content/our_service/card-hover.png');
    const defM = measure(def);
    const hovM = measure(hov);
    const defInsets = textInsets(def, defM.card);
    const hovInsets = textInsets(hov, hovM.card);

    // warna: rata-rata area bar vs area gambar (default) dan overlay (hover)
    const avg = (ctx2, x, y, w, h) => {
      const d = ctx2.getImageData(x, y, w, h).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
    };
    const c0 = defM.card;
    const barAvg = avg(def.ctx, c0.left + 5, c0.top + 408, c0.width - 10, 40);
    const imgAvg = avg(def.ctx, c0.left + 5, c0.top + 60, c0.width - 10, 120);
    const h0 = hovM.card;
    const hovImgAvg = avg(hov.ctx, h0.left + 5, h0.top + 60, h0.width - 10, 120);

    return JSON.stringify({
      default: defM,
      defaultTextInsets: defInsets.filter((_, i) => i % 6 === 0).slice(0, 30),
      hover: hovM,
      hoverTextInsets: hovInsets.filter((_, i) => i % 4 === 0).slice(0, 40),
      barAvg,
      imgAvg,
      hovImgAvg,
    });
  })()`);

  await writeFile(".euron/tmp/ref-metrics.json", result ?? "(empty)");
  console.log("written");
  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
