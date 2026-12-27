import { chromium, webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { extname } from 'node:path';

const server = createServer(async (req, res) => {
  const route = new URL(req.url, 'http://localhost/').pathname;
  if (blocked || !route.startsWith('/Nightbreak/')) {
    res.writeHead(503);
    res.end();
    return;
  }
  const file = route.slice('/Nightbreak/'.length) || 'index.html';
  const types = {
    '.webp': 'image/webp',
    '.png': 'image/png',
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript',
    '.webmanifest': 'application/manifest+json',
  };
  try {
    const data = await readFile(new URL('../dist/site/' + file, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[extname(file)], 'Content-Length': data.length });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
let blocked = false;
const external = process.argv[2];
if (!external) await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = external || 'http://localhost:' + server.address().port + '/Nightbreak/';
const tablet = {
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
  viewport: { width: 1180, height: 820 },
  screen: { width: 1180, height: 820 },
  userAgent:
    'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Mobile/15E148 Safari/604.1',
};
async function smoke(engine) {
  const browser = await engine.launch(
    engine === chromium ? { channel: process.env.CHROME_CHANNEL || 'chrome' } : {},
  );
  const errors = [];
  let page;
  try {
    const context = await browser.newContext(tablet);
    const open = async (path) => {
      page = await context.newPage();
      page.on('pageerror', (err) => {
        errors.push(err.message);
        console.error(err.message);
      });
      page.on('console', (m) => {
        if (m.type() === 'error') console.error(m.text().slice(0, 180));
      });
      await page.goto(path, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await wait('window.nightbreakWeb?.cached && typeof ready!=="undefined" && ready');
    };
    const wait = (expr) => page.waitForFunction(expr, null, { timeout: external ? 120000 : 16000 });
    const ev = (expr) => page.evaluate(expr);
    async function tap(x, y) {
      const point = await page.evaluate(
        ([x, y]) => {
          let a = (x - M) * viewScale,
            b = (y - 300) * viewScale;
          return rot ? [centerX - b, centerY + a] : [centerX + a, centerY + b];
        },
        [x, y],
      );
      await page.touchscreen.tap(...point);
    }
    console.log(engine.name(), browser.version(), url);
    await open(url);
    assert.equal(await ev('showTouch() && pic.every(i=>i.naturalWidth>0)'), true);
    assert.deepEqual(await ev('[FIGHTERS.length, pic.length]'), [13, 26]);
    const cache = await page.evaluate(async () => {
      let k = (await caches.keys()).find((k) => k.startsWith('nightbreak:'));
      const cache = await caches.open(k);
      return [navigator.serviceWorker.controller?.scriptURL, k, (await cache.keys()).length];
    });
    assert.equal(cache[0], url + 'sw.js');
    assert.equal(cache[2], 32);
    console.log('Installed', cache);
    if (process.env.SNAP)
      await page.screenshot({ path: '.work/' + engine.name() + '.jpg', type: 'jpeg', scale: 'css' });
    await tap(101, 46);
    await wait('overlay==="offline"');
    if (process.env.SNAP)
      await page.screenshot({
        path: '.work/' + engine.name() + '-install.jpg',
        type: 'jpeg',
        scale: 'css',
      });
    await tap(await ev('M'), 430);
    await wait('overlay===""');
    await tap(await ev('M'), 480);
    await wait('state==="select"&&training');
    await tap(await ev('M'), 540);
    await wait('state==="play"');
    await wait('songBuf&&sfxBuf&&soundCtx.state==="running"');
    const lengths = await ev('[sfxBuf.duration,songBuf.duration]');
    assert.ok(Math.abs(lengths[0] - 10) < 0.12 && Math.abs(lengths[1] - 38.4) < 0.12);
    await tap(...(await ev('buttons()[2].slice(1,3)')));
    await wait('stats[0].hits>0');
    if (process.env.SNAP)
      await page.screenshot({ path: '.work/' + engine.name() + '-battle.jpg', type: 'jpeg', scale: 'css' });
    await page.setViewportSize({ width: 820, height: 1180 });
    await wait('rot');
    await tap(await ev('M'), 110);
    await wait('overlay==="pause"');
    await tap(await ev('M'), 285);
    await wait('overlay===""');
    await ev("dispatchEvent(new Event('pagehide'))");
    await wait('overlay==="pause"&&mutedByPage');
    await ev("dispatchEvent(new Event('pageshow'))");
    await tap(await ev('M'), 285);
    await wait('!mutedByPage&&soundCtx.state==="running"&&overlay===""');
    console.log('Touch strike, rotation, audio, background and return passed');
    await context.setOffline(true);
    if (!external) blocked = true;
    await page.close();
    await open(url + '?start=home');
    await tap(await ev('M'), 261);
    await wait('state==="select"');
    // Pick both new fighters from the bottom row while offline.
    await tap(await ev('M - (Math.min(529, W * 0.484) + 8) / 5'), 344);
    await tap(await ev('M'), 344);
    await tap(await ev('M'), 540);
    await wait('state==="play" && !!bgm');
    assert.deepEqual(await ev('fs.map(f => f.id)'), [11, 12]);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await wait(
      'window.nightbreakWeb?.cached&&typeof ready!=="undefined"&&ready&&pic.every(i=>i.naturalWidth>0)',
    );
    assert.deepEqual(errors, []);
    console.log('Offline new tab, match and reload passed');
  } catch (err) {
    if (page && !page.isClosed())
      console.error(
        await page
          .evaluate(async () => ({
            stage: document.body.innerText.slice(0, 250),
            scope: location.pathname,
            secure: isSecureContext,
            stored: await caches.keys(),
            pwa: window.nightbreakWeb?.cached,
            control: navigator.serviceWorker?.controller?.scriptURL,
            type: typeof ready,
            game: typeof state !== 'undefined' && [
              state,
              overlay,
              rot,
              soundCtx?.state,
              !!sfxBuf,
              !!songBuf,
            ],
          }))
          .catch(() => null),
      );
    throw err;
  } finally {
    blocked = false;
    await browser.close();
  }
}
try {
  for (const engine of [webkit, chromium]) await smoke(engine);
} finally {
  if (!external) server.close();
}
