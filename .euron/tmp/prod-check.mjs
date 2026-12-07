import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9359;
const BASE = "http://localhost:4180";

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
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: BASE + "/" });
  await sleep(2500);

  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }))
      .result.value;

  const cards = await evaluate(`(() => {
    const list = [...document.querySelectorAll('#services article')];
    return JSON.stringify(list.map((a) => {
      const r = a.getBoundingClientRect();
      const bar = a.lastElementChild;
      const h3 = bar.querySelector('h3');
      return {
        title: h3.textContent,
        size: [Math.round(r.width), Math.round(r.height)],
        barHeight: Math.round(bar.getBoundingClientRect().height),
        barRatio: Math.round((bar.getBoundingClientRect().height / r.height) * 1000) / 1000,
        radius: getComputedStyle(a).borderTopLeftRadius,
        titleFont: getComputedStyle(h3).fontSize,
        imgLoaded: a.querySelector('img').complete && a.querySelector('img').naturalWidth > 0,
      };
    }));
  })()`);
  console.log("cards:", cards);

  await evaluate(`(() => {
    const a = document.querySelector('#services article');
    window.scrollTo({ top: a.getBoundingClientRect().top + window.scrollY - 60, behavior: 'instant' });
  })()`);
  await sleep(700);

  const box = JSON.parse(
    await evaluate(`(() => {
      const r = document.querySelector('#services article').getBoundingClientRect();
      return JSON.stringify({ x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) });
    })()`)
  );
  const def = await send("Page.captureScreenshot", { format: "png", clip: { ...box, width: box.w, height: box.h, scale: 1 } });
  await writeFile(".euron/tmp/prod-default.png", Buffer.from(def.data, "base64"));

  const pt = JSON.parse(
    await evaluate(`(() => {
      const r = document.querySelector('#services article').getBoundingClientRect();
      return JSON.stringify({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) });
    })()`)
  );
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pt.x, y: pt.y, button: "none" });
  await sleep(900);
  const hov = await send("Page.captureScreenshot", { format: "png", clip: { ...box, width: box.w, height: box.h, scale: 1 } });
  await writeFile(".euron/tmp/prod-hover.png", Buffer.from(hov.data, "base64"));

  console.log(
    "hover:",
    await evaluate(`(() => {
      const a = document.querySelector('#services article');
      const panel = a.children[2];
      return JSON.stringify({ panelOpacity: getComputedStyle(panel).opacity, scrim: getComputedStyle(a.children[1]).backgroundColor });
    })()`)
  );

  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
