import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9356;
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
    const avg = (ctx, x, y, w, h) => {
      const d = ctx.getImageData(x, y, w, h).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
      return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
    };
    const lum = (p) => 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
    const pxOf = (ctx) => (x, y) => { const d = ctx.getImageData(x, y, 1, 1).data; return [d[0], d[1], d[2]]; };

    const def = await load('/src/content/our_service/card-default.png');
    const hov = await load('/src/content/our_service/card-hover.png');
    const dpx = pxOf(def);
    const dl = 8, dt = 9, dw = 290, dh = 489;
    const hl = 7, ht = 15, hw = 288, hh = 487;

    // deteksi tepi atas bar: kolom dalam kartu, luminance turun tajam
    const profile = [];
    for (let y = Math.round(dh * 0.5); y < dh - 2; y++) {
      profile.push([y, Math.round(lum(dpx(dl + 12, dt + y)))]);
    }
    let barTop = null;
    for (let i = 2; i < profile.length - 10; i++) {
      const [y, l] = profile[i];
      if (profile[i - 2][1] - l > 10 && profile[i + 6][1] < l + 12 && l < 130) { barTop = y; break; }
    }

    // band pembanding: y 400..470 (di dalam bar pada keduanya)
    const bandY = 405, bandH = 60;
    const defBand = avg(def, dl + 6, dt + bandY, dw - 12, bandH);
    // skala koordinat ke kartu hover (sedikit lebih kecil)
    const hx = Math.round((6 / dw) * hw);
    const hovBand = avg(hov, hl + hx, ht + Math.round((bandY / dh) * hh), hw - hx * 2, Math.round((bandH / dh) * hh));

    // estimasi alfa overlay hitam pada bar: def = (1-a)*hov(no bar, scrim 0.45)
    const aBar = 1 - (defBand[0] / hovBand[0]) * (1 - 0.455);

    return JSON.stringify({
      barTop, barHeight: dh - (barTop ?? 0), barRatio: barTop === null ? null : Math.round(((dh - barTop) / dh) * 1000) / 1000,
      profileSample: profile.filter((_, i) => i % 20 === 0).slice(-14),
      defBand, hovBand,
      barAlphaEstimate: Math.round(aBar * 100) / 100,
      titleFontEstimate: 'cap band 22px over 0.94em -> ~23px',
    }, null, 1);
  })()`);

  await writeFile(".euron/tmp/bar-metrics.json", out ?? "(empty)");
  console.log(out);
  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
