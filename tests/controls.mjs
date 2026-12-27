import assert from 'node:assert/strict';

// Browser key events, including capture and release, travel through the game's actual listener.
export async function testControls(p) {
  const ev = (script) => p.evaluate(script);
  const keys = async (...codes) => {
    for (const code of codes) await p.keyboard.press(code);
  };
  const button = async (x, y) => {
    const [u, v] = await ev('[cw/2+(' + x + '-M)*viewScale,ch/2+(' + y + '-300)*viewScale]');
    await p.mouse.click(u, v);
  };
  await keys('h', 'Enter', 'p');
  assert.deepEqual(await ev('[overlay,rebinding,layouts[0][4]]'), ['keys', true, 'KeyJ']);
  await keys('Escape', 'Enter', 'z');
  assert.deepEqual(await ev('[binding.KeyZ,!!binding.KeyJ]'), ['P', false]);
  await button('M-292+3*78', 215);
  await keys('x');
  assert.deepEqual(await ev("pcKeys('↓↘→拳')"), ['S', 'S+X', 'X', 'Z']);
  await keys('ArrowRight', 'ArrowDown', 'Enter', 'j');
  assert.deepEqual(await ev('[leftKeys.KeyJ,rightKeys.KeyF,!!rightKeys.KeyJ]'), ['P', 'P', false]);
  await keys('Escape', '3', 'b', 'Tab');
  assert.deepEqual(await ev("[guidePlayer,...pcKeys('→拳',guidePlayer,-1)]"), [1, '←', 'F']);
  await keys('h', 'Escape');
  assert.deepEqual(await ev('[overlay,guidePlayer]'), ['help', 1]);
  await p.reload();
  await p.waitForFunction('ready');
  assert.deepEqual(await ev('[binding.KeyZ,binding.KeyX,leftKeys.KeyJ,rightKeys.KeyF]'), [
    'P',
    'right',
    'P',
    'P',
  ]);
  await ev('window.requestAnimationFrame=()=>{};pref.sound=false;');
  await p.waitForTimeout(100);
  await ev("choose(3);pref.who=11;pref.cpu=12;start();state='play';");
  await keys('x', 'z');
  assert.equal(await ev('fs[0].buffer'), 'rush');
  await ev('resetDrill();state="play"');
  await keys('s');
  await p.keyboard.down('s');
  await p.keyboard.down('x');
  await p.keyboard.up('s');
  await p.keyboard.up('x');
  await keys('z');
  assert.equal(await ev('fs[0].buffer'), 'rush');
  await ev('resetDrill();state="play"');
  await p.keyboard.down('z');
  await ev('for(let j=0;j<44;j++)simulate()');
  await p.keyboard.up('z');
  assert.equal(await ev('fs[0].buffer'), 'powerP');
  await ev('resetDrill();state="play";setLesson(2);state="play"');
  for (const k of ['z', 'k', 'u']) {
    await keys(k);
    await ev('for(let j=0;j<8;j++)simulate()');
  }
  assert.equal(await ev('for(let j=0;j<80;j++)simulate();lessonDone'), true);
  await ev('choose(2);pref.who=11;pref.cpu=12;start();state="play"');
  await keys('d', 'j', 'ArrowLeft', 'f');
  assert.deepEqual(await ev('fs.map(q=>q.buffer)'), ['rush', 'rush']);
  await ev('fs[0].dir=-1;fs[1].dir=1;clearInput()');
  await keys('a', 'j', 'ArrowRight', 'f');
  assert.deepEqual(await ev('fs.map(q=>q.buffer)'), ['rush', 'rush']);
  await keys('Escape', 'h', 'Backspace');
  assert.deepEqual(await ev('[binding.KeyZ,leftKeys.KeyF,rightKeys.KeyJ]'), ['P', 'P', 'P']);
  await keys('ArrowUp', 'Backspace', 'Escape');
  assert.deepEqual(await ev('[overlay,binding.KeyJ,binding.KeyD,!!binding.KeyZ]'), [
    'pause',
    'P',
    'right',
    false,
  ]);
  assert.equal(
    await ev('JSON.stringify(initLayout([[],defaults[1],defaults[1]]))===JSON.stringify(defaults)'),
    true,
  );
  console.log('通过　改键保存、冲突交换、恢复默认、双人换边、改键后蓄力及连招');
}
