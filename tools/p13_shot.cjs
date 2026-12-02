// Practice #13 runner: drives the real built app over the Chrome DevTools Protocol and reads the answer
// back out of the DOM, so the test table contains observations instead of intentions.
//
// node tools/p13_shot.js --port=9222 --url=http://127.0.0.1:4182/ --label=D2 \
//   --spec='{"room":"Room 101","now":"09:00","start":"14:00","end":"16:01","repeat":3}' \
//   [--out=screenshots/x.png] [--width=1440] [--height=900] [--mobile] [--json=evidence/dom/D2.json]
//
// Reuses the in-page helpers from drivers.js (Practice #12 tooling), so the field lookup, the React-safe
// value setting and the verdict reader are the same ones the Practice #12 matrix used.

const fs = require('fs');
const path = require('path');

const argv = {};
for (const a of process.argv.slice(2)) {
  const m = /^--([^=]+)(?:=(.*))?$/.exec(a);
  if (m) argv[m[1]] = m[2] === undefined ? true : m[2];
}
const PORT = argv.port || '9222';
const URL_TARGET = argv.url || 'http://localhost:4173/';
const WIDTH = parseInt(argv.width || '1440', 10);
const HEIGHT = parseInt(argv.height || '900', 10);
const LABEL = argv.label || 'row';
const SPEC = JSON.parse(argv.spec || '{}');
const OUT = argv.out;
const JSON_OUT = argv.json || `evidence/dom/${LABEL}.json`;
const DRIVERS = fs.readFileSync(path.join(__dirname, 'drivers.js'), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const target = list.find((t) => t.type === 'page');
  if (!target) throw new Error('no page target');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pend = new Map();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pend.has(msg.id)) { pend.get(msg.id)(msg); pend.delete(msg.id); }
  };
  const send = (method, params = {}) => new Promise((res) => {
    const mid = ++id;
    pend.set(mid, (m) => res(m.result || m.error || {}));
    ws.send(JSON.stringify({ id: mid, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH < 500 });
  if (argv.mobile) {
    await send('Emulation.setUserAgentOverride', {
      userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Mobile Safari/537.36',
    });
  }
  await send('Page.navigate', { url: URL_TARGET });
  await sleep(3500);

  const expr = `(() => {
    ${DRIVERS}
    return (async () => {
      const spec = ${JSON.stringify(SPEC)};
      const pageBefore = existingBookingTitles();
      const ran = await apply({ start: spec.start, end: spec.end, room: spec.room, now: spec.now });
      const presses = [];
      for (let i = 0; i < (spec.repeat || 1); i++) {
        const b = buttonByText('Check Availability');
        if (!b) { presses.push('NO BUTTON'); break; }
        b.click();
        await sleep(350);
        const v = verdict();
        presses.push({ press: i + 1, verdict: v.verdict, code: v.code, message: v.message });
      }
      const v = verdict();
      return {
        label: ${JSON.stringify(LABEL)},
        spec,
        steps: ran.steps,
        clock: currentClock(),
        verdict: v.verdict,
        code: v.code,
        message: v.message,
        reasons: v.reasons,
        presses,
        bookings_before: ran.snapshots.afterRoomSelect || pageBefore,
        bookings_after: existingBookingTitles(),
        layout: {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        },
      };
    })();
  })()`;
  const evaluated = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  const raw = evaluated.result !== undefined ? evaluated.result.value : evaluated;
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw, null, 2);
  console.log(text);
  fs.mkdirSync(path.dirname(JSON_OUT), { recursive: true });
  fs.writeFileSync(JSON_OUT, text);
  if (OUT) {
    await sleep(400);
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    if (shot.data) {
      fs.mkdirSync(path.dirname(OUT), { recursive: true });
      fs.writeFileSync(OUT, Buffer.from(shot.data, 'base64'));
      console.log('SAVED ' + OUT);
    } else {
      console.log('SCREENSHOT FAILED ' + JSON.stringify(shot).slice(0, 200));
    }
  }
  ws.close();
  process.exit(0);
}

main().catch((e) => { console.log('ERR ' + e.message); process.exit(1); });
