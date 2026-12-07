import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9346;
const BASE = "http://localhost:5179";

async function main() {
  const userDataDir = await mkdtemp(path.join(tmpdir(), "euron-chrome-"));
  const chrome = spawn(CHROME, [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${userDataDir}`,
    "--no-first-run",
    "--force-device-scale-factor=1",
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
  const evaluate = async (expression) =>
    (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }))
      .result.value;

  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: BASE + "/" });
  await sleep(2500);

  const box = JSON.parse(
    await evaluate(`(() => {
      const a = document.querySelector('#services article');
      a.scrollIntoView({ block: 'center' });
      const r = a.getBoundingClientRect();
      return JSON.stringify({ x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
    })()`)
  );
  await sleep(800);
  const box2 = JSON.parse(
    await evaluate(`(() => {
      const r = document.querySelector('#services article').getBoundingClientRect();
      return JSON.stringify({ x: Math.round(r.x + window.scrollX), y: Math.round(r.y + window.scrollY), w: Math.round(r.width), h: Math.round(r.height) });
    })()`)
  );

  const shot = await send("Page.captureScreenshot", {
    format: "png",
    clip: { x: box2.x, y: box2.y, width: box2.w, height: box2.h, scale: 1 },
  });
  await writeFile(".euron/tmp/card-shot.png", Buffer.from(shot.data, "base64"));

  console.log("card box:", box2);
  console.log(
    "metrics:",
    await evaluate(`(() => {
      const a = document.querySelector('#services article');
      const bar = a.lastElementChild;
      const h3 = bar.querySelector('h3');
      const cs = getComputedStyle(a);
      const bs = getComputedStyle(bar);
      return JSON.stringify({
        radius: cs.borderTopLeftRadius,
        border: cs.borderTopWidth,
        barHeight: Math.round(bar.getBoundingClientRect().height),
        barBg: bs.backgroundColor,
        barBlur: bs.backdropFilter,
        barPadLeft: bs.paddingLeft,
        title: Math.round(parseFloat(getComputedStyle(h3).fontSize)) + 'px ' + getComputedStyle(h3).fontWeight,
      });
    })()`)
  );

  const pt = JSON.parse(
    await evaluate(`(() => {
      const r = document.querySelector('#services article').getBoundingClientRect();
      return JSON.stringify({ x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) });
    })()`)
  );
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: pt.x, y: pt.y, button: "none" });
  await sleep(900);
  const hoverShot = await send("Page.captureScreenshot", {
    format: "png",
    clip: { x: box2.x, y: box2.y, width: box2.w, height: box2.h, scale: 1 },
  });
  await writeFile(".euron/tmp/card-hover-shot.png", Buffer.from(hoverShot.data, "base64"));
  console.log(
    "hover:",
    await evaluate(`(() => {
      const a = document.querySelector('#services article');
      const panel = a.children[2];
      const p = panel.querySelector('p');
      const r = a.getBoundingClientRect();
      const pr = p.getBoundingClientRect();
      return JSON.stringify({
        panelOpacity: getComputedStyle(panel).opacity,
        descFont: getComputedStyle(p).fontSize,
        descLeftInset: Math.round(pr.x - r.x),
        descTop: Math.round(pr.top - r.top),
        descBottom: Math.round(pr.bottom - r.top),
        cardH: Math.round(r.height),
      });
    })()`)
  );

  ws.close();
  chrome.kill();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
