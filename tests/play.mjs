import { testControls } from './controls.mjs';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const url = new URL('../极夜对决-十三斗士.html', import.meta.url).href;
const browser = await chromium.launch({
  ...(process.env.CHROME_BIN
    ? { executablePath: process.env.CHROME_BIN }
    : { channel: process.env.CHROME_CHANNEL || 'chrome' }),
  headless: true,
});
const errors = [];
async function openPage(viewport, touch = false) {
  const page = await browser.newPage({ viewport, hasTouch: touch });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push('External request ' + r.url());
  });
  await page.goto(url);
  await page.waitForFunction('typeof ready!=="undefined" && ready', null, { timeout: 8000 });
  return page;
}
try {
  const p = await openPage({ width: 1280, height: 720 }),
    ev = (expr) => p.evaluate(expr);
  const key = (k) => p.keyboard.press(k);
  const wait = (expr) => p.waitForFunction(expr, null, { timeout: 4500 });
  await key('ArrowDown');
  await key('Enter');
  assert.deepEqual(await ev('[mode,state,!!soundCtx,!!master,!!lastSound.select || lastSound.select===0]'), [
    1,
    'select',
    true,
    true,
    true,
  ]);
  await wait('!!songBuf && !!sfxBuf');
  await key('Enter');
  await wait('state==="play"');
  assert.equal(await ev('run.foes.length'), 5);
  await key('Escape');
  let frozen = await ev('tick');
  await p.waitForTimeout(120);
  assert.deepEqual(await ev('[overlay,tick]'), ['pause', frozen]);
  await key('Enter');
  await wait('tick>' + frozen);
  await key('p');
  await p.mouse.click(780, 532);
  await wait('state==="select"');
  await key('Escape');
  await key('3');
  await key('Enter');
  await wait('state==="play"');
  await p.keyboard.down('d');
  await p.keyboard.down('ArrowLeft');
  await wait('fs[0].x > -208 && fs[1].x < 208');
  await p.keyboard.up('d');
  await p.keyboard.up('ArrowLeft');
  await p.keyboard.down('f');
  await p.keyboard.down('k');
  await wait('pads.every(q=>q.charge?.ready)');
  assert.deepEqual(await ev('pads.map(q=>q.charge.key)'), ['P', 'K']);
  await p.keyboard.up('f');
  assert.equal(await ev('pads[1].charge?.key'), 'K');
  await p.keyboard.up('k');
  await key('p');
  assert.equal(await ev('pads.every(q=>!q.charge&&!q.keys.size)'), true);
  await key('m');
  assert.equal(await ev('pref.sound'), false);
  await key('m');
  await wait('soundCtx.state==="running" && !!bgm');
  console.log('通过　键盘菜单、暂停、双人同时移动和蓄力、音频解码及静音');
  const signal = await p.evaluate(async () => {
    const meter = soundCtx.createAnalyser();
    meter.fftSize = 2048;
    bus.connect(meter);
    const data = new Float32Array(meter.fftSize);
    let peak = 0;
    await new Promise((r) => setTimeout(r, 200));
    fx('heavy');
    for (let i = 0; i < 18; i++) {
      await new Promise((r) => setTimeout(r, 8));
      meter.getFloatTimeDomainData(data);
      peak = data.reduce((v, b) => Math.max(v, Math.abs(b)), peak);
    }
    bus.disconnect(meter);
    return peak;
  });
  assert.ok(signal > 0.005, 'No signal at the effects bus');
  await key('c');
  await wait('overlay==="settings"');
  await p.mouse.move(552, 206);
  await p.mouse.down();
  await p.mouse.move(665, 206, { steps: 6 });
  await p.mouse.up();
  assert.equal(await ev('pref.effects'), 50);
  await key('Escape');
  await key('h');
  assert.equal(await ev('overlay'), 'keys');
  await key('Escape');
  console.log('通过　音效通道信号、拖动音量和键位表');
  const summary = await p.evaluate(() => {
    function check(v, t) {
      if (!v) throw new Error(t);
    }
    function advance(n) {
      for (let j = 0; j < n; j++) simulate();
    }
    const tap = (k, t = 1) => {
      press(k);
      advance(t);
      chargeRelease(k);
    };
    pref.sound = false;
    let count = 0,
      exercises = 0,
      maxP = 0,
      rendered = 0;
    choose(3);
    for (let id = 0; id < FIGHTERS.length; id++) {
      pref.who = id;
      pref.cpu = (id + 1) % FIGHTERS.length;
      start();
      for (let n = 1; n <= 7; n++) {
        setLesson(n);
        advance(2);
        if (n === 1 || n === 2)
          for (let k of n === 1 ? 'PPP' : routes[id][0]) {
            tap(k);
            advance(6);
          }
        if (n === 3) tap('P', 39);
        if (n === 4) {
          pads[0].keys.set('d', 'down');
          press('down');
          tap('P');
          pads[0].keys.clear();
          readSector();
          for (let j = 0; j < 5; j++) {
            advance(9);
            tap('P');
          }
        }
        if (n === 5 || n === 7) {
          for (let j = 0; j < 180; j++) {
            let b = bullets[0];
            if (b && Math.abs(b.x - fs[0].x) < 100) {
              press(n === 5 ? 'G' : 'E');
              break;
            }
            simulate();
          }
        }
        if (n === 6) tap('U');
        advance(100);
        check(lessonDone, '训练 ' + id + ' / ' + n);
        exercises++;
      }
      setLesson(0);
      for (let n of [...slots, 'nova', 'powerP', 'powerK', 'powerQ', 'wave', 'tech']) {
        resetDrill();
        advance(2);
        if (n === 'tech') technique(fs[0]);
        else attack(fs[0], n);
        for (let j = 0; j < 130; j++) {
          simulate();
          maxP = Math.max(maxP, particles.length);
          if (j % 13 === 0) {
            draw();
            rendered++;
          }
          for (let f of fs)
            check(
              [f.x, f.y, f.hp, f.energy, f.guard].every(Number.isFinite) && f.hp >= 1 && f.hp <= HP,
              '数值异常 ' + id + ' / ' + n,
            );
        }
        count++;
      }
    }
    choose(1);
    start();
    check(new Set([...run.foes, pref.who]).size === 6, '重复对手');
    for (let i = 0; i < 5; i++) {
      advance(75);
      check(state === 'play' && round === i + 1, '关卡 ' + i);
      fs[1].hp = 0;
      fs[0].hp = HP * 0.25;
      simulate();
      advance(110);
      draw();
      if (i === 4) break;
      check(state === 'reward' && run.draft.length === 3 && run.hp >= HP * 0.5, '强化界面');
      check(run.draft.every((k) => !run.perks.includes(k)) && new Set(run.draft).size === 3, '重复强化');
      claim(i % 3);
      check(fs[0].hp === run.hp && run.perks.length === i + 1, '生命继承');
    }
    check(state === 'result' && run.wins === 5 && record.clears > 0, '通关');
    start();
    advance(75);
    fs[0].hp = 0;
    simulate();
    advance(110);
    draw();
    check(state === 'result' && run.wins === 0, '试炼失败');
    choose(0);
    start();
    advance(75);
    tick = ROUND_TIME * 60 - 1;
    simulate();
    check(timeout && over === -1, '超时平局');
    advance(110);
    check(round === 2 && score[0] === 0, '平局重赛');
    for (let i = 0; i < 2; i++) {
      advance(75);
      fs[1].hp = 0;
      simulate();
      advance(110);
    }
    check(state === 'result' && score[0] === 2, '经典结算');
    choose(2);
    start();
    advance(75);
    pads[0].keys.set('a', 'right');
    readSector(0);
    pads[1].keys.set('b', 'left');
    readSector(1);
    check(readMotion('P', 0) === 'rush' && readMotion('P', 1) === 'rush', '朝向识别');
    let [a, b] = fs;
    a.x = -70;
    b.x = 70;
    clearInput();
    press('G', 1);
    tap('P');
    advance(10);
    check(stats[1].parry === 1 && a.stun > 0 && b.hp === HP, '2P 完美格挡');
    b.energy = 50;
    b.stun = 6;
    hitstop = 0;
    press('E', 1);
    simulate();
    check(b.burstCD > 0 && !b.stun && b.energy === 15, '爆气解围');
    for (let j = 0; j < 400; j++) mote(0, 100, 0, 0, ice, 15);
    check(particles.length <= 180, '粒子上限');
    advance(35);
    check(particles.length === 0, '粒子回收');
    choose(3);
    start();
    pref.sound = true;
    pref.scene = 2;
    pref.visual = 1;
    save();
    return { exercises, count, rendered, maxP };
  });
  console.log('通过　训练、招式绘制、五关强化、胜负与平局、反击、特效回收', summary);
  await p.reload();
  await wait('ready');
  assert.deepEqual(await ev('[pref.scene,pref.visual,record.stage]'), [2, 1, 5]);
  const matrix = await ev(readFileSync(new URL('matrix.js', import.meta.url), 'utf8'));
  assert.equal(matrix.games, await ev('FIGHTERS.length * (FIGHTERS.length - 1) * 5'));
  assert.deepEqual(matrix.flags, []);
  assert.ok(matrix.peak <= 180);
  console.log('通过　五档难度全部角色配对', matrix);
  const r = await openPage({ width: 1280, height: 720 });
  await testControls(r);
  const unique = await r.evaluate(readFileSync(new URL('weapons.js', import.meta.url), 'utf8'));
  assert.equal(unique, await r.evaluate('FIGHTERS.length'));
  console.log('通过　全员蓄力气功、警棍截击、爪印尾扫、冰墙和警戒线');
  await r.close();
  await p.close();
  const t = await openPage({ width: 844, height: 390 }, true);
  async function tap(x, y) {
    let [u, v] = await t.evaluate(
      ([x, y]) =>
        rot
          ? [cw / 2 - (y - 300) * viewScale, ch / 2 + (x - M) * viewScale]
          : [cw / 2 + (x - M) * viewScale, ch / 2 + (y - 300) * viewScale],
      [x, y],
    );
    await t.touchscreen.tap(u, v);
  }
  const mid = await t.evaluate('M');
  await tap(mid, 480);
  await tap(mid, 540);
  await t.waitForFunction('state==="play"');
  assert.equal(await t.evaluate('showTouch()'), true);
  const punch = await t.evaluate('buttons()[2].slice(1,3)');
  await tap(...punch);
  await t.waitForFunction('stats[0].hits>0', null, { timeout: 2000 });
  await t.setViewportSize({ width: 390, height: 844 });
  await t.waitForFunction('rot');
  await tap(mid, 110);
  assert.equal(await t.evaluate('overlay'), 'pause');
  await tap(mid, 285);
  assert.equal(await t.evaluate('overlay'), '');
  await t.close();
  console.log('通过　记录持久化、触屏命中、旋转后暂停与恢复');
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
