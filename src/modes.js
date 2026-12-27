const modes = [
  ['经典对决', '三局两胜', '#ffbd43'],
  ['极夜试炼', '五关夺魁', '#c59dff'],
  ['双人对战', '同屏键盘', '#68e5ff'],
  ['训练场', '连招教学', '#66f4bc'],
];
let mode = 0,
  training = false,
  local = false,
  trial = false,
  manual = 0,
  guidePlayer = 0,
  dummyMode = 0,
  flames = [];
let run = null,
  stats = [],
  choice = 0,
  lesson = 0,
  lessonDone = false,
  record = { best: 0, clears: 0, stage: 0, lessons: 0 };
try {
  let data = JSON.parse(localStorage.getItem('nightbreak-records-v2'));
  for (let k in record) if (Number.isSafeInteger(data?.[k]) && data[k] >= 0) record[k] = data[k];
} catch {}
function remember() {
  try {
    localStorage.setItem('nightbreak-records-v2', JSON.stringify(record));
  } catch {}
}
function choose(i = mode) {
  mode = i;
  training = i === 3;
  local = i === 2;
  trial = i === 1;
  focusSide = 0;
  dummyMode = 0;
  lesson = 0;
  run = null;
  go('select');
}
function back() {
  if (overlay === 'keys') return closeKeys();
  if (overlay === 'help' || overlay === 'settings') {
    overlay = ['play', 'intro'].includes(state) ? 'pause' : '';
  } else if (overlay) pause(false);
  else if (state === 'result') choose();
  else if (state === 'select') go('menu');
  else if (state === 'reward') overlay = 'leave';
  else if (state === 'intro' || state === 'play') pause();
  clearInput();
  areas = [];
  updateMusic();
}
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
const blessings = {
  force: ['破军', '招式伤害提高 15%', '每次命中都生效', 0, '#ff8965'],
  wind: ['逐风', '移动速度提高 18%', '翻滚冷却缩短至 0.55 秒', 9, '#64f0ff'],
  spark: ['蓄势', '每关额外获得 45 能量', '命中回能提高 50%', 4, '#ffd760'],
  armor: ['铁壁', '承受伤害降低 18%', '格挡消耗降低 35%', 5, '#72aaff'],
  drain: ['饮血', '每次连击的第 3 段', '恢复 5% 生命', 10, '#fb91d5'],
  focus: ['凝神', '蓄力只需 0.35 秒', '气弹冷却缩短 40%', 3, '#bf95ff'],
  surge: ['逆流', '完美格挡恢复 12% 生命', '反击窗口延长 0.2 秒', 5, '#60d6ff'],
  aid: ['回春', '立即恢复 40% 生命', '后续过关额外恢复 10%', 6, '#73ffb2'],
  finish: ['终结', '对手生命低于一半时', '招式伤害提高 35%', 11, '#ffaa69'],
};
const stageRules = [
  ['初锋', '战胜对手，选择一项强化'],
  ['疾行', '对手移速提高 15%'],
  ['铁卫', '对手格挡消耗减半'],
  ['雷鸣', '对手开局拥有 75 能量'],
  ['极夜', '对手满能量开局，伤害提高 12%'],
];
const hasBoon = (k) => trial && !!run?.perks.includes(k);
const chargeTime = (f) => (!f.i && hasBoon('focus') ? 21 : CHARGE);
const stageIndex = () => (trial && run ? run.index : 0);
const stageScene = () =>
  trial && run ? (run.index === 4 ? 2 : (pref.scene + run.index) % scenes.length) : pref.scene;
const difficulty = () => clamp(pref.lv + (trial ? [-1, 0, 0, 0, 1][stageIndex()] : 0), 0, 4);
function matchPower(f, p) {
  if (!trial) return 1;
  if (f.i) return (stageIndex() === 4 ? 1.12 : 1) * (hasBoon('armor') ? 0.82 : 1);
  return (hasBoon('force') ? 1.15 : 1) * (hasBoon('finish') && p.hp < HP / 2 ? 1.35 : 1);
}
function freshStats() {
  return { dealt: 0, hits: 0, chain: 0, parry: 0, evades: 0, blocks: 0, supers: 0 };
}
function start() {
  stats = [freshStats(), freshStats()];
  round = 1;
  score = [0, 0];
  if (trial) {
    const random = shuffle(FIGHTERS.map((_, i) => i).filter((i) => i !== pref.who && i !== pref.cpu));
    run = { index: 0, wins: 0, hp: HP, foes: [pref.cpu, ...random.slice(0, 4)], draft: [], perks: [] };
  }
  roundStart();
}
function roundStart() {
  fs = [newF(0, pref.who), newF(1, trial ? run.foes[run.index] : pref.cpu)];
  over = -1;
  timeout = false;
  clock = ROUND_TIME;
  tick = 0;
  traces = [];
  queued = [];
  bullets = [];
  particles = [];
  impacts = [];
  trail = [];
  texts = [];
  flames = [];
  pulse = null;
  camX = 0;
  zoom = 1;
  blink = shake = hitstop = superCut = 0;
  tipLife = 0;
  lessonDone = false;
  go('intro');
  fx('whoosh', 0.8, 0.8);
  if (training) {
    fs[0].energy = 100;
    fs[0].x = -72;
    fs[1].x = 72;
    age = 27;
    if (lesson === 5 || lesson === 7) {
      fs[0].x = -190;
      fs[1].x = 190;
    }
  }
  if (trial) {
    fs[0].hp = fs[0].lag = run.hp;
    fs[0].energy = hasBoon('spark') ? 70 : 25;
    fs[1].energy = [25, 25, 25, 75, 100][run.index];
  }
}
function nextRound() {
  if (trial) {
    if (over === -1) {
      roundStart();
      return;
    }
    if (over === 0) {
      run.wins++;
      record.stage = Math.max(record.stage, run.wins);
      if (run.wins === 5) record.clears++;
      if (run.wins < 5) {
        run.hp = Math.min(HP, fs[0].hp + Math.round(HP * (hasBoon('aid') ? 0.35 : 0.25)));
        run.draft = shuffle(Object.keys(blessings).filter((k) => !hasBoon(k))).slice(0, 3);
        if (run.hp < HP * 0.5 && !hasBoon('aid') && !run.draft.includes('aid')) run.draft[2] = 'aid';
        choice = 0;
        remember();
        go('reward');
        fx('ready');
        return;
      }
    }
  } else if (!score.includes(2)) {
    round++;
    roundStart();
    return;
  }
  remember();
  go('result');
  fx(over === 0 || local ? 'confirm' : 'deny', 0.85);
}
function claim(i) {
  if (state !== 'reward' || !run.draft[i]) return;
  const boon = run.draft[i];
  run.perks.push(boon);
  run.draft = [];
  if (boon === 'aid') run.hp = Math.min(HP, run.hp + Math.round(HP * 0.4));
  round = ++run.index + 1;
  roundStart();
  fx('confirm');
}
function hitCredit(f, amount, direct = true) {
  let s = stats[f.i];
  s.dealt += amount;
  if (!direct) return;
  s.hits++;
  s.chain = Math.max(s.chain, f.combo);

  if (!training && !f.i && s.chain > record.best) record.best = s.chain;
  if (!f.i && f.combo === 3 && hasBoon('drain')) healPlayer(0.05);
}
function healPlayer(frac) {
  const f = fs[0],
    n = Math.min(HP - f.hp, Math.round(HP * frac));
  if (n > 0 && f.hp > 0) {
    f.hp += n;
    word(f, '+' + n, '#99ffd2');
  }
}
function lessons() {
  const f = pref.who,
    hint = (cmd) => (showTouch() ? cmd : pcKeys(cmd).join(' · '));
  return [
    ['自由练习', '试试 ' + moveKeys(routes[f][0]) + ' · ' + routes[f][1]],
    ['连续命中', '近身按 ' + hint('拳拳拳') + '，打出 3 连击'],
    [routes[f][1], '近身依次按 ' + moveKeys(routes[f][0]) + '，用专属连段命中'],
    ['蓄力挑空', '长按 ' + hint('拳') + ' 至蓄满，松开命中'],
    ['空中追击', '按 ' + hint('↓拳') + ' 挑空，再连按 ' + hint('拳') + ' 追击'],
    ['反弹气弹', '气弹碰到前一瞬按 ' + hint('防')],
    ['必杀收尾', '靠近后按 ' + hint('绝') + '，命中对手'],
    ['极限闪避', '气弹贴近前按 ' + hint('闪') + '，成功后可反击'],
  ];
}
function setLesson(n) {
  lesson = (n + lessons().length) % lessons().length;
  dummyMode = lesson === 5 || lesson === 7 ? 2 : 0;
  resetDrill();
}
function changeDummy() {
  lesson = 0;
  dummyMode = (dummyMode + 1) % 3;
  resetDrill();
}
function practiceCheck(f, a, reflected = false) {
  if (!training || f.i || !lesson || lessonDone) return;
  const ok = [
    false,
    f.combo >= 3,
    a?.n === 'tech',
    a?.n === 'powerP',
    airMoves.includes(a?.n) && f.pursuit,
    reflected,
    isSuper(a?.n),
    a?.n === 'evade',
  ][lesson];
  if (ok) {
    lessonDone = true;
    record.lessons |= 1 << lesson;
    remember();
    fx('ready');
    trace(f, f.x, f.y + 120, 'cue', 18);
  }
}
