// Canonical order for saved layouts. Only the two versus profiles share a keyboard.
const actions = ['up', 'left', 'down', 'right', 'P', 'K', 'G', 'Q', 'U', 'E'];
const actionLabels = ['跳', '左', '蹲', '右', '拳', '腿', '防', '气', '绝', '闪'];
const profileNames = ['单人', '双人 1P', '双人 2P'];
const letters = (s) => [...s].map((c) => 'Key' + c);
const arrowCodes = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'];
const defaults = [letters('WASDJKLUIO'), letters('WASDFGHRTY'), [...arrowCodes, ...letters('JKLUIO')]];
const specialLabels = {
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowDown: '↓',
  ArrowUp: '↑',
  Space: '空格',
  ShiftLeft: '左⇧',
  ShiftRight: '右⇧',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Backslash: '\\',
  Semicolon: ';',
  Quote: "'",
  BracketLeft: '[',
  BracketRight: ']',
  Backquote: '`',
  Minus: '-',
  Equal: '=',
  NumpadAdd: 'N+',
  NumpadSubtract: 'N−',
  NumpadMultiply: 'N×',
  NumpadDivide: 'N/',
  NumpadDecimal: 'N.',
};
function shortKey(code) {
  return specialLabels[code] || code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'N');
}
function allowedKey(row, code) {
  return (
    typeof code === 'string' &&
    (Object.prototype.hasOwnProperty.call(specialLabels, code) ||
      /^(Key[A-Z]|Digit\d|Numpad\d)$/.test(code)) &&
    !(row ? ['KeyM', 'KeyP'] : ['KeyM', 'KeyP', 'KeyR', 'KeyN', 'KeyB']).includes(code)
  );
}
function initLayout(stored) {
  const layouts = defaults.map((row) => row.slice());
  for (const group of [[0], [1, 2]]) {
    const valid = group.every(
      (i) =>
        Array.isArray(stored?.[i]) &&
        stored[i].length === actions.length &&
        stored[i].every((k) => allowedKey(i, k)),
    );
    if (valid && new Set(group.flatMap((i) => stored[i])).size === actions.length * group.length)
      for (let i of group) layouts[i] = stored[i].slice();
  }
  return layouts;
}
const layouts = (pref.keys = initLayout(pref.keys));
let binding, leftKeys, rightKeys;
function rebuildBindings() {
  [binding, leftKeys, rightKeys] = layouts.map((row) =>
    Object.fromEntries(row.map((code, j) => [code, actions[j]])),
  );
  // Compatibility shortcuts never override a custom binding.
  arrowCodes.forEach((code, i) => {
    if (!binding[code] && layouts[0][i] === defaults[0][i]) binding[code] = actions[i];
  });
  if (!binding.Space && layouts[0][6] === defaults[0][6]) binding.Space = 'G';
  if (!binding.ShiftLeft && layouts[0][9] === defaults[0][9]) binding.ShiftLeft = 'E';
}
rebuildBindings();
function keyLabels(i = 0) {
  return layouts[local ? i + 1 : 0].map(shortKey);
}
function layoutSummary(i) {
  const row = keyLabels(i);
  return (
    i +
    1 +
    'P   ' +
    row.slice(0, 4).join(' ') +
    '   ·   ' +
    row.slice(4, 7).join(' ') +
    ' / ' +
    row.slice(7).join(' ')
  );
}
// Translate the same move sequence shown to touch players into physical key strokes.
function pcKeys(code, i = 0, side = 1) {
  const row = keyLabels(i),
    keys = Object.fromEntries(actionLabels.map((a, j) => [a, row[j]]));
  const front = side === 1 ? keys.右 : keys.左,
    rear = side === 1 ? keys.左 : keys.右;
  Object.assign(keys, {
    '→': front,
    '←': rear,
    '↓': keys.蹲,
    '↘': keys.蹲 + '+' + front,
    '↙': keys.蹲 + '+' + rear,
    '↑': keys.跳,
    '↖': keys.跳 + '+' + rear,
    '↗': keys.跳 + '+' + front,
    蓄: '蓄',
  });
  return [...code].map((c) => keys[c]).filter(Boolean);
}
function moveKeys(sequence, i = 0) {
  return showTouch() ? keyCN(sequence) : pcKeys(keyCN(sequence), i).join(' · ');
}
function drawKeySequence(cmd, x, y, side, maxWidth, player = guidePlayer) {
  const tokens = pcKeys(cmd, player, side);
  const hold = /长按|按住/.test(cmd);
  const width = tokens.map((k) => Math.max(26, 12 + 11 * k.length));
  const total = width.reduce((a, b) => a + b + 5, hold ? 38 : 0) - 5;
  g.save();
  g.translate(x, y);
  g.scale(Math.min(1, maxWidth / total), 1);
  let u = -total / 2;
  if (hold) {
    txt('按住', u + 16, 0, 15, gold);
    u += 38;
  }
  tokens.forEach((t, j) => {
    const w = width[j];
    slab(u + w / 2, 1, w, 26, '#112743', j === tokens.length - 1 ? gold : '#668bad', 3, 1.3);
    txt(t, u + w / 2, 0, 17, j === tokens.length - 1 ? gold : '#e1faff', 'center', 0, 0, 800, w - 3);
    u += w + 5;
  });
  g.restore();
}
let keyRow = 0,
  keyCol = 4,
  rebinding = false,
  keyStatus = '',
  keyParent = '';
function keyPanel() {
  keyParent = overlay;
  keyRow = local ? (overlay === 'help' ? guidePlayer : 0) + 1 : 0;
  keyCol = 4;
  rebinding = false;
  keyStatus = '';
  overlay = 'keys';
  areas = [];
  clearInput();
  updateMusic();
}
function closeKeys() {
  rebinding = false;
  overlay = keyParent;
  areas = [];
  clearInput();
  updateMusic();
}
function persistKeys(msg) {
  rebuildBindings();
  clearInput();
  rebinding = false;
  keyStatus = save() ? msg + '  ·  已保存' : msg + '  ·  浏览器禁止存储，仅本次有效';
}
function resetKeys() {
  for (const i of keyRow ? [1, 2] : [0]) layouts[i] = defaults[i].slice();
  persistKeys((keyRow ? '双人' : '单人') + '键位已恢复');
}
function editKey(code) {
  if (code === 'Escape') {
    if (rebinding) {
      rebinding = false;
      keyStatus = '已取消修改';
    } else closeKeys();
    return;
  }
  if (rebinding) {
    if (!allowedKey(keyRow, code)) {
      keyStatus = '此键为功能键或不支持，请换一个键  ·  Esc 取消';
      return;
    }
    const row = layouts[keyRow],
      old = row[keyCol];
    let desc = profileNames[keyRow] + '「' + actionLabels[keyCol] + '」已改为 ' + shortKey(code);
    for (const i of keyRow ? [1, 2] : [0]) {
      const col = layouts[i].indexOf(code);
      if (col < 0 || (i === keyRow && col === keyCol)) continue;
      layouts[i][col] = old;
      desc += '    ' + profileNames[i] + '「' + actionLabels[col] + '」换为 ' + shortKey(old);
    }
    row[keyCol] = code;
    persistKeys(desc);
    return;
  }
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
    rebinding = true;
    keyStatus = '';
  }
  if (code === 'KeyP') closeKeys();
  if (code === 'ArrowLeft' || code === 'ArrowRight') keyCol = (keyCol + (code === 'ArrowLeft' ? 9 : 1)) % 10;
  if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'Tab')
    keyRow = (keyRow + (code === 'ArrowUp' ? 2 : 1)) % 3;
  if (code === 'Backspace') resetKeys();
}
function keysPanel() {
  card(928, 550);
  txt('键位设置', M, 74, 34, milk, 'center', 0.1);
  txt('点击键帽或用方向键选择，再按 Enter 改键。重复按键自动交换。', M, 117, 18, '#c0d8f6');
  actionLabels.forEach((a, j) => txt(a, M - 292 + j * 78, 164, 22, j < 4 ? ice : gold));
  layouts.forEach((row, i) => {
    const y = 215 + i * 63,
      color = i === 2 ? ice : i ? '#ff9c6e' : gold;
    txt(profileNames[i], M - 395, y, 20, i === keyRow ? color : milk);
    row.forEach((code, j) => {
      const x = M - 292 + j * 78,
        active = i === keyRow && j === keyCol;
      slab(x, y + 3, 68, 46, '#050b1b', null, 7);
      slab(x, y, 68, 44, active ? color : '#142641', active ? milk : '#425b7d', 7, active ? 2 : 1);
      txt(active && rebinding ? '…' : shortKey(code), x, y, 22, active ? ink : milk, 'center', 0, 0, 850, 61);
      target(x, y, 75, 56, () => {
        keyCol = j;
        keyRow = i;
        rebinding = true;
        keyStatus = '';
      });
    });
  });
  txt(
    keyStatus ||
      (rebinding ? '请按新键  ·  Esc 取消' : '方向键、字母、数字、小键盘、空格、Shift 和标点均可绑定'),
    M,
    399,
    19,
    rebinding ? gold : ice,
  );
  txt(
    'Esc / P 暂停    M 静音    菜单或暂停时按 B 查看出招表、H 设置键位    退格键恢复默认',
    M,
    439,
    17,
    '#d0def5',
  );
  txt(
    '训练场    R 重置    N 下一课    Tab 切换对手行为    ·    单人默认也可用方向键移动',
    M,
    467,
    17,
    '#bdc9e3',
  );
  flashBtn(M - 146, 521, 246, 48, '恢复' + (keyRow ? '双人' : '单人') + '默认', resetKeys, false);
  flashBtn(M + 146, 521, 246, 48, '完 成', closeKeys);
}
