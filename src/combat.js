function newF(i, id) {
  return {
    i,
    id,
    x: i ? 208 : -208,
    y: 0,
    vy: 0,
    vx: 0,
    dir: i ? -1 : 1,
    hp: HP,
    lag: HP,
    energy: 25,
    guard: 100,
    block: false,
    low: false,
    walk: 0,
    steps: 0,
    atk: null,
    stun: 0,
    guardstun: 0,
    knock: 0,
    inv: 0,
    down: 0,
    fired: 0,
    dash: 0,
    buffer: '',
    ttl: 0,
    jumpTTL: 0,
    chase: 0,
    roll: 0,
    perfectRoll: false,
    rollDir: 1,
    rollCD: 0,
    burstCD: 0,
    dodgeTTL: 0,
    parry: 0,
    guardLock: 0,
    lowTTL: 0,
    nextKey: '',
    airHurt: false,
    airHits: 0,
    airStep: 0,
    pursuit: false,
    slam: false,
    roots: 0,
    marks: 0,
    markTTL: 0,
    sparkCD: 0,
    thirdKey: '',
    skill: '',
    skillTTL: 0,
    damage: 0,
    carry: 0,
    stage: 0,
    lastInput: -300,
    pattern: '',
    repeats: 0,
    combo: 0,
    comboLife: 0,
    flash: 0,
    ai: { think: 15, intent: 0, guard: 0, relax: 0, answer: 0, seq: 0, cool: 0, duck: 0 },
  };
}
const world = 505,
  gravity = 0.69;
function setMsg(s, i = 0) {
  tip = (local ? i + 1 + 'P · ' : '') + s;
  tipLife = 63;
  fx('deny');
}
function barEnergy(f, n) {
  const was = f.energy;
  f.energy = clamp(was + Math.round(n * (n > 0 && !f.i && hasBoon('spark') ? 1.5 : 1)), 0, 100);
  if ((!f.i || local) && was < 100 && f.energy === 100 && !training) fx('ready', 0.98, 0.95, f.x);
}
function emit(f, key, ttl = 15) {
  if (key === 'jump') {
    f.jumpTTL = 14;
    return;
  }
  if (f.buffer && forms[f.buffer] && (key === 'P' || key === 'K')) {
    f.nextKey = key;
    return;
  }
  if (f.buffer && forms[f.buffer] && !forms[key] && key !== 'P' && key !== 'K') return;
  f.buffer = key;
  f.ttl = ttl;
}
function jump(f, dx, follow = false) {
  if (f.y || f.stun || f.guardstun || (f.atk && !follow) || f.down) return false;
  f.atk = null;
  f.carry = f.dash = f.jumpTTL = 0;
  f.block = f.low = false;
  f.pursuit = follow;
  f.airStep = 0;
  f.vy = follow ? 14.0 : 15.5;
  f.y = 1;
  f.vx = follow ? f.dir * 4.6 : dx * 6.9;
  f.inv = 0;
  dust(f, 10);
  aura(f.x, 0, f.dir, f.id, 'step');
  fx('whoosh', 1.35, 0.55);
  return true;
}
function dash(f, d) {
  if (f.y || f.stun || f.guardstun || f.atk || f.dash || f.down) return;
  f.dash = 10;
  f.vx = d * 12.2;
  f.block = f.low = false;
  dust(f, 10);
  fx('whoosh', 1.45, 0.5);
}
// Data for the individual weapon styles. Digits address individual new keyframes,
// letters reuse frames from this character's classic sheet. Each beat has its own pose.
const keyPose = (v) => (v >= '0' && v <= '9' ? 24 + Number(v) : v.charCodeAt(0) - 97);
const styles = [
  // title, trait, basic chain PPP/KKK, air, guards, charge animations, projectile animation, windup, attack speed, reach, strike heights
  [
    '熔核 · 贴身拳',
    '连中三击点燃目标，多爆一次火花',
    '1234jk',
    '5k7',
    '064',
    '237',
    '6n',
    '0',
    0,
    0,
    [128, 151, 169, 80, 166, 146],
  ],
  [
    '风雷 · 空中腿',
    '腾空命中时落雷，空中追击可再次引雷',
    '01j2k3',
    '125',
    '0i6',
    '132',
    '32',
    '0',
    -1,
    14,
    [122, 121, 163, 120, 95, 162],
  ],
  [
    '青锋 · 居合',
    '剑技命中刻下剑痕，片刻后再斩一次',
    '123427',
    '152',
    '060',
    '327',
    '02',
    '0',
    1,
    41,
    [123, 113, 154, 54, 91, 151],
  ],
  [
    '牙刀 · 低身突袭',
    '伏身突袭会钻过高招，绕背后自动转向',
    '124037',
    '235',
    '604',
    '237',
    '41',
    '0',
    -1,
    2,
    [74, 96, 64, 58, 116, 98],
  ],
  [
    '花绫 · 舞阵',
    '招式命中种花，三瓣齐聚定身绽放',
    '125423',
    '523',
    '162',
    '352',
    '62',
    '0',
    -1,
    19,
    [127, 130, 145, 51, 103, 160],
  ],
  [
    '重装 · 液压炮',
    '重招起手能扛一次攻击，减伤并免硬直',
    '123412',
    '135',
    '061',
    '237',
    '06',
    '0',
    2,
    18,
    [125, 133, 149, 74, 119, 139],
  ],
  [
    '钩镰 · 收割',
    '回钩拉回敌人，镰技末击回复生命',
    '123427',
    '153',
    '062',
    '237',
    '61',
    '0',
    1,
    39,
    [123, 112, 150, 52, 90, 125],
  ],
  [
    '冰盾 · 防反',
    '架盾拦截后自动反击，冰刺冻住对手',
    '123417',
    '135',
    '064',
    '317',
    '62',
    '0',
    2,
    19,
    [124, 126, 153, 62, 103, 99],
  ],
  [
    '双刃 · 瞬身',
    '穿身换位后留下影分身，再补一刀',
    '123427',
    '215',
    '604',
    '327',
    '61',
    '0',
    -2,
    9,
    [124, 113, 148, 61, 97, 123],
  ],
  [
    '禅杖 · 震地',
    '杖头远端命中增伤，杖击地面会震起石浪',
    '123425',
    '253',
    '064',
    '327',
    '67',
    '0',
    1,
    60,
    [116, 108, 151, 49, 112, 165],
  ],
  [
    '星轨 · 引力',
    '星核会牵引，悬浮施法时可避开下段',
    '123475',
    '253',
    '604',
    '372',
    '61',
    '0',
    0,
    25,
    [125, 115, 148, 67, 97, 122],
  ],
];
// Forward punch, down punch, forward kick, back kick, forward energy,
// back punch / K P, down kick / P K, super.  Finish: lift, slam, stay, pull, cast.
// Fields after poses: startup, range, travel per frame, finish, optional properties.
const specs = [
  [
    ['燃拳突进', '贴身摆拳后用直拳压进', '125', 5, 183, 9, 'stay'],
    ['燎原升拳', '压低身体后挥勾拳挑空', '43', 5, 182, 5, 'lift'],
    ['撞钟膝', '跃进顶膝接重拳砸倒', 'i7', 8, 202, 11, 'slam', { hop: 7 }],
    ['摇闪重钩', '晃身躲过来招，再反手打飞', '02', 10, 188, 6, 'slam', { avoid: 11 }],
    ['赤焰崩山', '两拳点火，捶地引爆', '127', 7, 220, 9, 'slam', { ground: 1 }],
    ['爆心肘', '贴身击腹接上勾，挑空', '43', 5, 182, 6, 'lift'],
    ['沉炉震', '切向下盘，双拳捶地', '47', 7, 200, 4, 'slam', { ground: 1 }],
    ['焚空烈拳', '追身猛打，最后引爆地面', '124357', 6, 228, 16, 'slam', { ground: 1 }],
  ],
  [
    ['踏风膝', '飞膝抢身位，空中侧踹', '12', 4, 201, 11, 'stay', { hop: 6 }],
    ['雷光倒挂', '倒立挑空，足尖引雷', '53', 5, 201, 6, 'lift'],
    ['疾电剪', '贴地滑步后剪腿挑空', '43', 6, 221, 13, 'lift'],
    ['回风摆莲', '小跳躲低攻，翻身回旋', '625', 7, 232, 8, 'slam', { hop: 8.5 }],
    ['霆落追月', '跳起连踢，向下劈出雷击', '1237', 5, 232, 12, 'slam', { hop: 10, dive: 1 }],
    ['鹤返', '侧身顶膝，脚跟向上翻', '13', 5, 204, 6, 'lift'],
    ['闪电铲', '贴地滑铲接横扫', '42', 5, 223, 9, 'slam'],
    ['惊雷连环踢', '腾空七连踢，雷霆劈落', '1523127', 5, 238, 16, 'slam', { hop: 11, dive: 1 }],
  ],
  [
    ['一线天', '拔剑突刺，收剑时剑痕再斩', '12', 6, 252, 13, 'stay', { echo: 1 }],
    ['青锋挑月', '由低到高斜斩，挑空追剑', '43', 6, 247, 4, 'lift'],
    ['渡江斩', '低姿抢进，斩向两膝', '41', 6, 245, 10, 'slam', { low: 1 }],
    ['回鞘反刃', '退半步避锋，回身横斩', '21', 9, 266, 5, 'stay', { avoid: 10, retreat: 1, echo: 1 }],
    ['墨雨剑阵', '发射三道高低错开的剑气', '12', 8, 0, 0, 'cast', { shot: 'swords' }],
    ['归鞘斩', '斜切后挑起，继续空中追击', '23', 6, 245, 6, 'lift'],
    ['截流', '剑尖贴地横扫，留下一道剑痕', '47', 6, 249, 6, 'stay', { echo: 1 }],
    ['墨雨穿云斩', '疾刺穿身后回剑，墨痕爆开', '124317', 6, 267, 18, 'slam', { blink: 1, echo: 1 }],
  ],
  [
    ['伏牙猎步', '贴地钻过高招，扑出牙刃', '12', 4, 183, 15, 'stay', { low: 1 }],
    ['逆牙翻', '弹起挑敌，落地可继续追', '23', 5, 178, 8, 'lift'],
    ['穿云咬', '从对手身下钻过，背后咬击', '42', 6, 187, 11, 'stay', { blink: 1, low: 1 }],
    ['团身滚牙', '蜷身躲招，旋入对手脚下', '541', 6, 182, 10, 'slam', { avoid: 10, roll: 1 }],
    ['飞牙旋袭', '绕背扑咬，最后一击浮空', '1253', 4, 193, 14, 'lift', { blink: 1 }],
    ['下弦牙', '贴地后猛抬头，用牙刃上挑', '13', 4, 174, 8, 'lift'],
    ['狩猎回身', '低伏钻身接背后扑倒', '47', 5, 196, 14, 'slam', { blink: 1 }],
    ['旋风牙突', '左右穿梭撕咬，空翻扑地', '1252137', 4, 215, 22, 'slam', { blink: 2, roll: 1 }],
  ],
  [
    ['流樱拂面', '拂袖前移，连种两瓣樱花', '12', 5, 216, 8, 'stay'],
    ['飞花托月', '低身舞袖，花柱向上绽开', '23', 6, 203, 6, 'lift'],
    ['燕舞滑步', '劈叉滑步，旋身踢倒', '45', 6, 223, 11, 'slam', { low: 1 }],
    ['花间错', '退步躲避，回旋舞袖迎击', '52', 8, 245, 3, 'stay', { avoid: 12, retreat: 1 }],
    ['千瓣花雨', '射出三片追踪花瓣，命中定身', '62', 7, 0, 0, 'cast', { shot: 'petals' }],
    ['花蕊旋', '回身翻袖，花瓣向上托起', '53', 5, 212, 5, 'lift'],
    ['绫罗缚', '绫带扫过脚踝，缠住对手', '42', 6, 224, 6, 'stay', { root: 1 }],
    ['千樱绽放', '樱花围身绽开，再从空中踏下', '125327', 6, 258, 16, 'slam', { hop: 7 }],
  ],
  [
    ['液压撞槌', '肩撞开路，重型活塞弹出', '12', 9, 216, 10, 'slam', { armor: 1 }],
    ['破岩升臂', '液压臂上顶，发射式挑空', '3', 7, 207, 5, 'lift', { armor: 1 }],
    ['履带冲车', '霸体低身冲撞，二段破防', '41', 9, 228, 11, 'slam', { armor: 1, crush: 1 }],
    ['反应装甲', '展开装甲吸收来招，抡臂还击', '12', 12, 222, 4, 'stay', { armor: 1 }],
    ['零距歼击炮', '架炮锁定直线，连续三次贯穿', '66', 12, 0, 0, 'cast', { shot: 'rail', armor: 1 }],
    ['过载冲顶', '肩撞接重型升臂', '13', 7, 213, 6, 'lift', { armor: 1 }],
    ['液压震爆', '砸地发出低位冲击波', '7', 8, 228, 4, 'slam', { ground: 1 }],
    ['超载歼击炮', '突进压制后近距离轰出长束炮', '124266', 9, 268, 18, 'slam', { beam: 1, armor: 1 }],
  ],
  [
    ['月镰索命', '甩出长镰，将远处对手拉近', '12', 7, 302, 4, 'pull'],
    ['弦月钩', '向上抡镰，钩住后挑起', '23', 7, 256, 4, 'lift'],
    ['割影步', '伏身割过下盘，镰柄追击', '41', 7, 246, 10, 'slam', { low: 1 }],
    ['逆月轮', '回撤时以月镰勾回敌人', '52', 9, 307, 2, 'pull', { retreat: 1, avoid: 9 }],
    ['蚀月回钩', '飞镰去而复返，回程钩向自己', '12', 7, 0, 0, 'cast', { shot: 'boomerang' }],
    ['摘月', '反手勾起目标，接空中镰刃', '13', 6, 251, 5, 'lift'],
    ['缠足钩', '横扫脚踝后拉近', '42', 6, 261, 6, 'pull'],
    ['蚀月断空', '锁镰拖近，黑月斩落回复生命', '124357', 6, 327, 14, 'slam', { reap: 1 }],
  ],
  [
    ['凛冬撞盾', '举盾推进，盾缘重击', '12', 8, 207, 9, 'stay', { armor: 1 }],
    ['冰棱盾挑', '下压后盾沿抬起挑空', '43', 6, 202, 5, 'lift'],
    ['冻土破阵', '冲盾撼地，脚下升起冰刺', '17', 9, 243, 9, 'slam', { ground: 1 }],
    ['寒镜反制', '起手架盾，拦截后冻结反击', '12', 15, 231, 5, 'stay', { mirror: 1 }],
    ['冰河封锁', '向前逐段升起冰锥，冻住敌人', '67', 9, 0, 0, 'cast', { shot: 'icepath' }],
    ['霜牙突', '剑尖刺击，盾沿接挑空', '23', 7, 222, 5, 'lift'],
    ['霜锁', '短剑低扫后钉地冻足', '47', 7, 222, 5, 'stay', { root: 1 }],
    ['极寒壁垒', '冲盾连刺，冰山爆裂', '12317', 8, 273, 15, 'slam', { ground: 1, armor: 1 }],
  ],
  [
    ['疾影突刺', '瞬步穿身，分身背刺', '12', 4, 198, 14, 'stay', { blink: 1, echo: 1 }],
    ['双牙升', '双刀交剪，逆刃挑起', '23', 4, 201, 8, 'lift'],
    ['伏雷滑斩', '压低身体，双刀斩脚', '41', 4, 207, 15, 'slam', { low: 1 }],
    ['替身闪', '留下残像，闪到背后再出刀', '21', 6, 203, 10, 'stay', { blink: 1, avoid: 9 }],
    ['霹雳五闪', '双刃穿身五连，影子追加一击', '12123', 4, 212, 15, 'lift', { blink: 2, echo: 1 }],
    ['飞燕十字', '反手双刀交叉上挑', '13', 4, 202, 9, 'lift'],
    ['雷切', '低闪换位，两刃同时下切', '47', 4, 215, 10, 'slam', { blink: 1 }],
    ['千闪雷刃', '八次斩击，交替穿身换位', '12132127', 4, 235, 23, 'slam', { blink: 3, echo: 1 }],
  ],
  [
    ['点穴长锋', '杖端突刺，远端有额外伤害', '12', 7, 291, 5, 'stay'],
    ['金杖拨云', '从地面挑起，杖端击飞', '43', 6, 279, 3, 'lift'],
    ['撑杖飞渡', '插杖撑起身体，跃过低招', '52', 7, 252, 12, 'slam', { hop: 9 }],
    ['横江一挡', '杖身格招后反手推开', '21', 12, 278, 3, 'stay', { mirror: 1 }],
    ['震岳三叠', '杖击地面，三道震波逐次升起', '67', 9, 0, 0, 'cast', { shot: 'quake' }],
    ['杖尾扬', '杖尾追击，转身上挑', '23', 6, 265, 5, 'lift'],
    ['伏虎震', '扫地接顿杖，碎岩追击', '47', 7, 258, 4, 'slam', { ground: 1 }],
    ['金轮震岳', '扫膝起杖，腾身下砸金轮', '142357', 7, 288, 15, 'slam', { ground: 1 }],
  ],
  [
    ['摘星指', '隔空引星，拉近对手', '12', 6, 254, 4, 'pull'],
    ['失重术', '反转重力将对手托起', '23', 6, 240, 3, 'lift'],
    ['移星步', '低空漂移，坠星砸倒', '47', 6, 233, 9, 'slam', { hop: 6 }],
    ['新月逆流', '后飘避敌，星光反推', '52', 7, 251, 3, 'stay', { avoid: 11, retreat: 1, hop: 6 }],
    ['引力星核', '布下星核吸引敌人，再脉冲三次', '63', 9, 0, 0, 'cast', { shot: 'gravity' }],
    ['月升', '星环从脚下升起，接浮空', '13', 6, 236, 4, 'lift'],
    ['星阵封足', '在地面展开定身星阵', '47', 6, 255, 4, 'stay', { root: 1 }],
    ['引力星崩', '升空牵引目标，星群坠落', '126327', 7, 299, 15, 'slam', { hop: 8, gravity: 1 }],
  ],
];
const basicProjectileNames = [
  '熔心炮',
  '球雷',
  '弦月剑气',
  '牙轮',
  '飞花',
  '脉冲弹',
  '弦月刃',
  '冰棱',
  '飞镖',
  '地涌',
  '星芒',
  '警示脉冲',
  '猫铃',
];
const arsenalNames = chargedMoves.map(([p, , k, , q], i) => [basicProjectileNames[i], p, k, q]);
styles.push(
  [
    '警棍 · 截击',
    '后方向加腿架棍反击，成功可反弹飞行物并追加重棍',
    'f1h4j3',
    '5j2',
    '0e6',
    '327',
    '6n',
    '0',
    0,
    29,
    [129, 122, 151, 44, 106, 153],
  ],
  [
    '环尾 · 连扑',
    '爪击留下爪印，尾扫消耗爪印追加铃响',
    'f2hkj3',
    '271',
    '0i6',
    '35k',
    '6n',
    'e',
    -1,
    4,
    [95, 108, 149, 42, 99, 151],
  ],
);
specs.push(
  [
    ['突进点棍', '前跨直刺，再横棍突进', 'f1', 5, 215, 10, 'stay'],
    ['挑腕擒拿', '压腕挑棍，向上击飞', 'k3', 5, 209, 5, 'lift'],
    ['破门冲膝', '肩撞接跃膝，击倒敌人', 'ij', 7, 197, 13, 'slam', { hop: 6, armor: 1 }],
    ['横棍截击', '架棍挡招，成功则反弹并追打', 'd1', 14, 234, 3, 'stay', { mirror: 1 }],
    ['临时封锁', '布下警戒线，越线将被电击', '6n', 8, 0, 0, 'cast', { shot: 'cordon' }],
    ['缴械反扣', '回拉警棍，反手挑空', 'g3', 6, 233, 5, 'lift'],
    ['扫堂镇压', '铲腿后接低位敲击', '4k', 6, 217, 6, 'slam', { low: 1 }],
    ['雷霆封锁', '警灯锁场，交替敲击后砸地', 'i1g3j27', 7, 255, 17, 'slam', { ground: 1, armor: 1 }],
  ],
  [
    ['伏身飞扑', '先伏低，再腾身扑出双爪', '12', 4, 189, 15, 'stay', { low: 1 }],
    ['挠云爪', '低爪起手，跃身抓起敌人', 'f3', 4, 187, 6, 'lift'],
    ['金尾绊', '贴地探爪，环尾扫倒', '4k', 5, 203, 12, 'slam', { low: 1 }],
    ['团身回旋', '缩成毛球避开来招，翻身踢出', '5j', 8, 195, 7, 'slam', { avoid: 9, hop: 7 }],
    ['踏铃三扑', '纵身连扑，最后俯冲追击', '137', 5, 227, 14, 'slam', { hop: 9, dive: 1 }],
    ['猫拳上钩', '双爪交击，抬掌挑空', 'gh', 4, 182, 7, 'lift'],
    ['绕足尾鞭', '压低身子，甩尾缠住对手', '4k', 5, 203, 4, 'pull', { low: 1 }],
    ['九命铃舞', '爪、扑、回旋尾鞭接九连击', 'f2g1h3j5k', 4, 239, 20, 'slam', { avoid: 8 }],
  ],
);
const slots = ['rush', 'dragon', 'slide', 'spin', 'special', 'link', 'branch', 'ultra'];
const forms = Object.fromEntries([...slots, 'nova', 'powerP', 'powerK', 'powerQ'].map((n) => [n, 1]));
const signature = specs.map((s) => s[4]);
const normals = ['jab', 'cross', 'kick', 'knee'],
  airMoves = ['airP', 'airK', 'airEnd'],
  finishers = ['upper', 'high', 'rise'];
const isSuper = (n) => n === 'ultra' || n === 'nova';
const normalKeys = ['jab', 'cross', 'upper', 'kick', 'knee', 'high', 'airP', 'airK', 'airEnd'];
const weaponPoses = styles.map((s, id) => {
  FIGHTERS[id].tag = s[0];
  FIGHTERS[id].ult = specs[id][7][0];
  return (s[2] + s[3]).split('').map(keyPose);
});
// Each unique three-tap route branches from its own confirmed second strike.
// The per-hit frame counts determine the spacing and the recovery of that sequence.
const routes = [
  ['PPK', '熔心三震', '左摆、右摆，停顿后双拳震地', '127', [5, 6, 12], 213, 'slam', { ground: 1 }],
  ['KKP', '燕返落雷', '腾空剪腿，翻身下劈引雷', '267', [7, 8, 7], 221, 'slam', { hop: 10, dive: 1 }],
  ['PPQ', '十步留痕', '穿身一剑，收鞘后剑痕追斩', '21', [6, 12], 266, 'stay', { blink: 1, echo: 1 }],
  ['PKP', '逐尾回牙', '压低身体，绕背咬起对手', '153', [6, 6, 8], 202, 'lift', { blink: 1, low: 1 }],
  ['KKQ', '绯花结', '旋身扬起花瓣，定住对手', '527', [9, 6, 9], 238, 'stay', { root: 1 }],
  ['PPQ', '磁轨推城', '液压重打后再接一道贯穿炮', '216', [9, 7, 10], 233, 'slam', { beam: 1, armor: 1 }],
  ['KKP', '夺魄镰', '镰尖拖回对手，反手收割回血', '127', [8, 11, 7], 296, 'pull', { reap: 1 }],
  ['PKQ', '寒霜锁阵', '盾缘撞击，再用剑钉地冰封', '17', [8, 12], 228, 'stay', { root: 1, ground: 1 }],
  ['KPK', '双影无间', '交替换位连斩，影子追加一刀', '1217', [4, 5, 4, 9], 221, 'slam', { blink: 2, echo: 1 }],
  ['KKP', '金顶开山', '先扫后挑，末击震出石浪', '437', [6, 9, 11], 284, 'slam', { ground: 1 }],
  ['KPQ', '坠星序曲', '星环牵引，落星定身', '637', [8, 9, 7], 287, 'stay', { gravity: 1, root: 1 }],
];
routes.push(
  ['PKQ', '擒拿三式', '铲腿、挑棍再双手扣地', '437', [6, 8, 11], 239, 'slam', { ground: 1, crush: 1 }],
  ['KKP', '铃尾翻扑', '扫尾翻身，腾空前扑接双爪', 'k53', [6, 5, 8], 205, 'lift', { hop: 5 }],
);
const keyCN = (k) => [...k].map((v) => ({ P: '拳', K: '腿', Q: '气' })[v]).join('');
function technique(f) {
  const id = f.id,
    [code, name, info, ph, beats, reach, ending, opts] = routes[id],
    frames = [...ph].map(keyPose);
  f.atk = {
    n: 'tech',
    name,
    s: 5,
    t: 0,
    active: beats.reduce((a, b) => a + b),
    beats,
    rec: 17,
    reach,
    damage: 8,
    stun: 22,
    push: 2,
    h: 120,
    pose: frames[0],
    wind: keyPose(styles[id][4][2]),
    frames,
    drive: [6, 10, 15, 13, 8, 5, 3, 7, 16, 4, 6, 8, 13][id],
    opts,
    interval: 7,
    ending,
    part: -1,
    hit: false,
    launched: false,
    armored: !!opts.armor,
    origin: f.x,
    from: f.dir,
  };
  f.block = f.low = false;
  f.dash = f.carry = f.vx = 0;
  callMove(f, name);
  fx('guard', 1.58, 0.68);
  trace(f, f.x, 107, 'cue', 11);
}
forms.tech = 1;
function branchReady(f, key) {
  let a = f.atk,
    rec = routes[f.id][0];
  return !!(
    key === rec[2] &&
    !f.y &&
    !fs[1 - f.i].slam &&
    (a
      ? a.route === rec.slice(0, 2) && a.hit && !a.launched && a.t >= a.s + 2
      : f.carry && f.prevRoute === rec.slice(0, 2))
  );
}

function canChain(f) {
  let a = f.atk;
  return !!(
    a &&
    a.hit &&
    a.t >= a.s + 2 &&
    (normals.includes(a.n) || (airMoves.includes(a.n) && a.n !== 'airEnd' && f.airStep < 3))
  );
}
function canPursue(f, p) {
  return !!(f.chase > 0 && p.airHurt && !p.slam && p.y > 0 && !f.y && (!f.atk || f.atk.launched));
}
function callMove(f, name) {
  f.skill = name;
  f.skillTTL = 60;
}
function attack(f, n) {
  const id = f.id,
    st = styles[id],
    pose = weaponPoses[id],
    i = normalKeys.indexOf(n),
    superMove = isSuper(n);
  let s = 5,
    active = 6,
    rec = 12,
    reach = 170,
    h = 130,
    damage = 7,
    push = 2,
    stun = 21,
    wind = keyPose(st[7]),
    frames,
    ending = 'stay',
    opts = {},
    drive = 0,
    name = '',
    interval = 7;
  // Track only committed openers. A follow-up in a combo is not another opener.
  if (!f.atk && !f.carry && !f.y) {
    const group = n === 'powerQ' ? 'wave' : n;
    f.repeats = f.pattern === group && tick - f.lastInput < 182 ? Math.min(6, f.repeats + 1) : 1;
    f.pattern = group;
    f.lastInput = tick;
  }
  if (i !== -1) {
    s = Math.max(2, [4, 5, 7, 6, 6, 8, 3, 4, 4][i] + st[8]);
    active = i >= 6 ? 14 : i === 2 || i === 5 ? 9 : 6;
    rec = i >= 6 ? 10 : 12 + st[8] + (i === 2 || i === 5 ? 5 : 0);
    reach = [168, 186, 197, 193, 211, 217, 185, 204, 221][i] + st[9];
    h = i < 6 ? st[10][i] : [98, 84, 81][i - 6];
    damage =
      [5, 6, 11, 7, 8, 12, 7, 9, 15][i] +
      (id === 5 ? 2 : id === 8 || id === 3 ? -1 : (id === 0 && i < 3) || (id === 1 && i >= 3) ? 1 : 0);
    frames = [pose[i]];
    wind = keyPose(st[4][i % 2]);
    ending = i === 2 || i === 5 ? 'lift' : i === 8 ? 'slam' : 'stay';
    drive = i < 6 ? [3, 5, 5, 3, 6, 5][i] : 0;
    if (i >= 6) f.airStep++;
  } else if (n === 'wave' || n === 'powerQ') {
    const big = n === 'powerQ';
    name = arsenalNames[id][big ? 3 : 0];
    s = (big ? 12 : 10) + st[8];
    rec = big ? 22 : 18;
    active = 9;
    reach = 0;
    ending = 'cast';
    frames = id === 10 ? [33, 32, 34] : [...st[6]].map(keyPose);
    wind = keyPose(st[4][2]);
    opts.shot = big ? 'charged' : 'basic';
    f.fired = Math.round(waveCooldown(id) * (!f.i && hasBoon('focus') ? 0.6 : 1));
  } else {
    let idx = slots.indexOf(n === 'nova' ? 'ultra' : n),
      ph;
    if (n === 'powerP' || n === 'powerK') {
      const leg = n === 'powerK';
      name = arsenalNames[id][+leg + 1];
      s = 8 + st[8];
      reach = (leg ? 222 : 204) + st[9];
      ph = leg ? st[5].slice(1) : st[5][0];
      ending = leg ? 'slam' : 'lift';
      wind = keyPose(st[4][+leg]);
      const tune = meleeCharge[id];
      drive = tune[+leg];
      opts = { crush: leg, ...tune[2 + Number(leg)] };
    } else {
      const spec = specs[id][idx];
      [name, , ph, s, reach, drive, ending] = spec;
      opts = { ...spec[7] };
      if (n === 'special') {
        barEnergy(f, -SKILL_COST);
        fx('guard', 1.63, 0.72);
      }
      wind = keyPose(
        opts.mirror && id === 11
          ? 'd'
          : opts.mirror
            ? '6'
            : opts.low
              ? '4'
              : opts.ground
                ? '6'
                : n === 'dragon'
                  ? '0'
                  : st[4][idx % 3],
      );
    }
    frames = [...ph].map(keyPose);
    if (id === 10)
      frames =
        {
          ultra: [32, 34, 35, 36, 38, 39],
          nova: [32, 34, 35, 36, 38, 39],
          special: [33, 35],
          branch: [36, 37],
          powerP: [35],
          powerK: [38, 37],
          spin: [38, 34],
        }[n] || frames;
    interval = [7, 6, 8, 6, 7, 9, 8, 9, 5, 8, 8, 8, 5][id];
    active = interval * frames.length;
    rec = superMove ? 24 : idx >= 5 && idx < 7 ? 14 : 17 + st[8];
    if (n === 'dragon') f.inv = Math.max(f.inv, s + 2);
    if (opts.avoid) f.inv = Math.max(f.inv, opts.avoid);
    if (superMove) {
      stats[f.i].supers++;
      f.energy = 0;
      f.inv = 24;
      superCut = 29;
      superOwner = f.i;
      fx('guard', 0.63);
      fx('blast', 0.83, 0.78);
      blink = 0.24;
    }
    if (idx >= 5 && idx < 7) stun = 24;
  }
  if (name) callMove(f, (n === 'nova' ? '极 · ' : '') + name);
  if (!f.y) f.vx = 0;
  f.atk = {
    n,
    name,
    s,
    t: 0,
    active,
    rec,
    reach,
    damage,
    stun,
    push,
    h,
    pose: frames[0],
    wind,
    frames,
    drive,
    opts,
    interval,
    ending,
    part: -1,
    hit: false,
    launched: false,
    armored: !!opts.armor,
    origin: f.x,
    from: f.dir,
  };
  if (n === 'special' && id === 12) {
    f.atk.beats = [6, 9, 7];
    f.atk.active = 22;
  }
  if (id === 11 && n === 'spin') f.atk.wind = 3;
  f.block = f.low = false;
  f.dash = f.carry = 0;
}
function tryMove(f, key, dx) {
  if (!key || f.stun || f.down || f.guardstun || f.airHurt) return false;
  let a = f.atk,
    p = fs[1 - f.i],
    chain = canChain(f),
    basic = key === 'P' || key === 'K';
  if (key === 'dash') {
    if (a || f.y || f.dash) return false;
    dash(f, dx || f.dir);
    return true;
  }
  if ((key === 'U' || key === 'nova') && f.energy < 100) {
    if (!f.i || local) setMsg('必杀需要满能量 · 当前 ' + f.energy + ' / 100', f.i);
    return true;
  }
  if (branchReady(f, key)) {
    technique(f);
    return true;
  }
  if (basic && canPursue(f, p)) {
    jump(f, f.dir, true);
    chain = false;
    a = null;
  }
  if (a && !chain) return false;
  if (f.y > 0) {
    if (!basic || f.airStep >= 3) return false;
    attack(f, f.airStep >= 2 ? 'airEnd' : key === 'P' ? 'airP' : 'airK');
    return true;
  }
  if ((key === 'Q' || key === 'powerQ') && f.fired > 0) {
    if (f.fired > 22) {
      if (!f.i || local) setMsg('气弹冷却 · ' + (f.fired / 60).toFixed(1) + ' 秒', f.i);
      return true;
    }
    return false;
  }
  if (key === 'special' && f.energy < SKILL_COST) {
    if (!f.i || local) setMsg('专属技需要 25 能量 · 当前 ' + f.energy, f.i);
    return true;
  }
  let prev = chain ? a.n : f.carry ? f.prev : '';
  let n = basic
    ? prev === 'jab'
      ? key === 'P'
        ? 'cross'
        : 'branch'
      : prev === 'kick'
        ? key === 'K'
          ? 'knee'
          : 'link'
        : prev
          ? key === 'P'
            ? 'upper'
            : 'high'
          : f.low
            ? key === 'P'
              ? 'dragon'
              : 'branch'
            : key === 'P'
              ? 'jab'
              : 'kick'
    : key === 'U'
      ? 'ultra'
      : key === 'Q'
        ? 'wave'
        : key;
  attack(f, n);
  if (basic) {
    f.atk.route = (prev === 'jab' ? 'P' : prev === 'kick' ? 'K' : '') + key;
    if (f.atk.route === routes[f.id][0].slice(0, 2)) {
      if (n === 'branch' || n === 'link') {
        f.atk.beats = [25, 7];
        f.atk.active = 32;
        f.atk.stun = 29;
      } else {
        f.atk.rec += 8;
        f.atk.stun = 26;
      }
    }
  }
  return true;
}
function runMove(f, p) {
  const a = f.atk,
    n = a.n,
    o = a.opts,
    id = f.id,
    action = !!forms[n],
    step = ++a.t - a.s;
  let dist = (p.x - f.x) * f.dir;
  if (step === -2) fx('whoosh', id === 5 ? 0.8 : id === 8 ? 1.93 : 1.36, 0.54);
  if (o.retreat && step < 0) f.x -= f.dir * 4.3;
  if (step === 0) {
    if (o.shot) castGroup(f, o.shot);
    if (o.hop) {
      f.y = 1;
      f.vy = o.hop;
      dust(f, 5);
    }
  }
  if (step >= 0 && step < a.active) {
    let k = Math.min(a.frames.length - 1, Math.floor((step * a.frames.length) / a.active));
    if (a.beats) {
      k = 0;
      let t = step;
      while (k < a.beats.length - 1 && t >= a.beats[k]) {
        t -= a.beats[k++];
      }
    }
    if (a.part !== k) {
      a.part = k;
      a.hit = false;
      a.last = k === a.frames.length - 1;
      a.pose = a.frames[k];
      a.beat = 0;
      if (action && a.reach) {
        const count = a.frames.length,
          ult = isSuper(n),
          power = n.startsWith('power');
        a.damage = ult
          ? a.last
            ? n === 'nova'
              ? 28
              : 22
            : Math.ceil((n === 'nova' ? 53 : 42) / (count - 1))
          : power
            ? count === 1
              ? 25
              : 14
            : n === 'special'
              ? a.last
                ? 15
                : Math.ceil(21 / Math.max(1, count - 1))
              : count === 1
                ? 19
                : a.last
                  ? 12
                  : count > 2
                    ? 6
                    : 8;
        if (n === 'tech') a.damage = a.last ? 14 : Math.ceil(13 / (count - 1));
        else if (!ult && n !== 'special' && !power) {
          a.damage += a.last ? [1, 0, 0, -1, -1, 4, 0, 2, -2, 1, -1, 1, -1][id] : 0;
        }
        if (id === 11 && a.revenge && a.last) a.damage += 9;
        a.push = a.last ? (a.ending === 'lift' ? 3.7 : a.ending === 'stay' ? 3.4 : 8) : 1.2;
        a.h =
          a.pose === 28 || (a.pose === 31 && o.ground)
            ? 55
            : a.ending === 'lift' && a.last
              ? 149
              : o.low
                ? 76
                : o.hop
                  ? 92
                  : 125;
        if (id === 11 && (a.pose === 10 || a.pose === 31)) a.h = 52;
        if (id === 12 && (a.pose === 10 || a.pose === 28)) a.h = 40;
        if (id === 12 && n === 'special') {
          if (k === 1) f.vy = 6;
          a.h = [69, 88, 44][k];
        }
        if (
          o.blink &&
          k > 0 &&
          k <= o.blink * 2 - 1 &&
          k % 2 === 1 &&
          Math.abs(dist) < 265 &&
          Math.abs(p.x + f.dir * 114) < world
        ) {
          ghost(f);
          trace(f, f.x, 95, 'blink', 12, p.x + f.dir * 114);
          f.x = p.x + f.dir * 114;
          f.dir *= -1;
          dist = 114;
          f.inv = 4;
          f.knock = 0;
          p.knock = 0;
          if (!p.atk && !p.stun) p.dir = -f.dir;
        }
        if (o.dive && a.last) f.vy = -9;
        if (o.blink && k > 0 && Math.abs(dist) < 128 && Math.abs(p.x + f.dir * 114) >= world && o.echo)
          trace(f, p.x, p.y + 105, 'shadow', 9);

        if (o.beam && k >= (n === 'tech' ? count - 1 : count - 2)) {
          a.reach = 710;
          trace(f, f.x + 103 * f.dir, f.y + 135, 'beam', 12, f.x + f.dir * 735);
          f.knock = -f.dir * 4;
        }
        if (o.ground && a.last) {
          trace(f, f.x, 0, 'floor', 26);
          shake = 6;
          dust(f, 10);
        }
        if (o.reap && !a.last && dist > 154) p.knock = -f.dir * 9;
        if (o.gravity && (!a.last || n === 'powerP') && !p.inv && dist > 175 && dist < 440)
          p.knock = -f.dir * 13;
        fx('whoosh', 0.92 + 0.14 * (k % 4) + id * 0.021, 0.62);
      }
      if (a.reach)
        trace(f, f.x, f.y, 'slash', Math.min(13, a.interval + 4), 0, {
          pose: a.pose,
          range: a.reach,
          height: a.h,
          final: a.last && action,
          heroic: isSuper(n),
          part: k,
          move: n,
        });
    } else a.beat++;
  }
  if (step < a.active) {
    let speed = a.drive;
    if (o.retreat && step < 0) speed = 0;
    if (!action && step >= 0) speed = 0;
    if (o.shot) speed = 0;
    if (step > 6 && action) speed *= 0.53;
    if (dist > 113) f.x += f.dir * Math.min(dist - 113, speed);
    if ((speed >= 8 || o.blink || o.hop || isSuper(n) || f.pursuit) && a.t % 3 === 0) ghost(f);
    if ((o.low || o.roll) && a.t % 4 === 0) dust(f, 3);
  }
  if (step >= a.active + a.rec) {
    if (a.hit && normals.includes(n) && !p.block) {
      f.carry = 13;
      f.prev = n;
      f.prevRoute = a.route;
    }
    f.atk = null;
  }
}
function actionPose(f) {
  const a = f.atk;
  if (a.t < a.s) return a.wind;
  if (a.beats && a.n !== 'tech' && a.part === 0 && a.beat >= 10) {
    if (a.beat <= 14) return keyPose(styles[f.id][4][0]);
    if (a.beat <= 20) return keyPose(styles[f.id][4][1]);
    return a.wind;
  }
  if (a.t < a.s + a.active + 3) return a.pose;
  const u = (a.t - a.s - a.active) / a.rec;
  if (u < 0.53) return a.frames.length > 1 ? a.frames[a.frames.length - 2] : a.wind;
  if (u < 0.72) return keyPose(styles[f.id][7]);
  return f.y ? 11 : 1;
}

// The bot evaluates positions periodically. Difficulty never changes health, reach, or damage.
const brains = [
  { wait: 32, guard: 0.03, chain: 0.06, attack: 0.48, ranged: 0.1, jump: 0.03, idle: 46 },
  { wait: 22, guard: 0.14, chain: 0.25, attack: 0.63, ranged: 0.14, jump: 0.07, idle: 25 },
  { wait: 14, guard: 0.34, chain: 0.54, attack: 0.77, ranged: 0.21, jump: 0.12, idle: 12 },
  { wait: 9, guard: 0.57, chain: 0.78, attack: 0.88, ranged: 0.28, jump: 0.19, idle: 6 },
  { wait: 5, guard: 0.81, chain: 0.96, attack: 0.97, ranged: 0.35, jump: 0.23, idle: 2 },
];
function computer(f, p) {
  let b = f.ai,
    d = difficulty(),
    m = brains[d],
    toward = sign(p.x - f.x),
    dist = Math.abs(p.x - f.x),
    free = !f.atk && !f.roll && !f.stun && !f.down && !f.guardstun;
  for (let k of ['guard', 'cool', 'duck', 'relax', 'answer']) b[k] = Math.max(0, b[k] - 1);
  // During knockdown, time the next decision to the end of wake-up protection.
  if (d >= 2 && free && !f.y && (p.down || p.slam) && p.hp) {
    b.intent = dist > 167 ? toward : 0;
    b.guard = 0;
    b.think = Math.max(1, p.inv - (d + 1));
    return { x: b.intent, guard: false, low: false, held: '' };
  }
  if (d >= 2 && f.down === 1 && dist < 238 && Math.random() < [0, 0, 0.52, 0.72, 0.92][d]) {
    b.think = 2;
    b.cool = b.relax = b.guard = 0;
  }
  if (b.seq > 0 && (canChain(f) || canPursue(f, p) || branchReady(f, routes[f.id][0][2])) && !f.buffer) {
    b.seq--;
    let k = Math.random() < (f.id === 1 ? 0.7 : 0.37) ? 'K' : 'P';
    if (
      d >= 2 &&
      f.atk?.route &&
      routes[f.id][0].startsWith(f.atk.route) &&
      f.atk.route.length < 3 &&
      Math.random() < 0.25 * d
    )
      k = routes[f.id][0][f.atk.route.length];
    if (d >= 2 && f.atk?.route?.length === 2 && branchReady(f, routes[f.id][0][2])) {
      emit(f, routes[f.id][0][2], 18);
      b.seq = 0;
      k = '';
    }
    if (k && !f.y && !f.chase && d >= 3 && Math.random() < 0.105 * d) {
      k = Math.random() < 0.55 ? 'rush' : 'spin';
      b.seq = 0;
    }
    if (k) emit(f, k, 10);
  }
  if (--b.think <= 0) {
    b.think = Math.round(m.wait * rand(0.83, 1.25));
    const wave = bullets.some(
      (s) => s.owner !== f && Math.abs(s.x - f.x) < 245 + s.speed * 3 && (f.x - s.x) * s.dir > 0,
    );
    const threat = (p.atk && p.atk.n !== 'wave' && p.atk.t < p.atk.s + p.atk.active && dist < 240) || wave;
    if (free) b.intent = 0;
    // Learn repeated approaches from moves already shown on screen.
    const familiar = p.repeats >= 2 && tick - p.lastInput < 165;
    const wake = f.inv > 0 && f.inv <= 6 && !f.roll;
    if (free && d >= 2 && !f.y && p.inv > 5) {
      b.think = 2;
      b.intent = dist > 180 ? toward : 0;
      return { x: b.intent, guard: dist < 200, low: false, held: '' };
    }
    const cornered = f.stun && p.combo >= 4 && f.energy >= 45 && !f.burstCD;
    if (d >= 2 && cornered && Math.random() < [0, 0, 0.032, 0.074, 0.15][d]) f.dodgeTTL = 5;
    const answer =
      free &&
      !f.y &&
      (!b.answer || wake) &&
      d >= 2 &&
      dist < 252 &&
      !p.y &&
      (familiar || wake || (p.comboLife && p.combo >= 4)) &&
      Math.random() < [0, 0, 0.54, 0.74, 0.92][d];
    if (answer) {
      b.guard = b.duck = b.relax = 0;
      b.intent = 0;
      b.answer = Math.round(rand(55, 85));
      if (!wake && threat && f.guard > 20 && !f.guardLock && Math.random() < [0, 0, 0.24, 0.53, 0.79][d]) {
        guardEdge(f);
        b.guard = 10;
      } else if (dist > 196 || p.pattern === 'wave') {
        emit(f, 'rush');
        b.cool = 29;
      } else if (f.energy === 100) {
        emit(f, 'U');
        b.cool = 32;
      } else {
        if (wake && Math.random() < 0.54) {
          emit(f, routes[f.id][0][0]);
          b.seq = d >= 3 ? 4 : 2;
        } else {
          emit(f, Math.random() < 0.78 ? 'dragon' : 'slide');
          b.seq = d >= 3 ? 3 : 1;
        }
        b.cool = 24;
      }
    } else if (free && f.y > 0) {
      if (dist < 206 && f.y < 140 && Math.random() < 0.45 + d * 0.13) emit(f, 'K');
    } else if (free && threat && Math.random() < m.guard && f.guard > 13) {
      if (d >= 2 && !f.guardLock && Math.random() < [0, 0, 0.09, 0.19, 0.31][d]) {
        guardEdge(f);
        b.guard = 10;
      } else if (d >= 3 && !f.rollCD && Math.random() < 0.12) {
        b.intent = toward;
        f.dodgeTTL = 5;
      } else if ([7, 9].includes(f.id) && d >= 2 && dist < 248 && Math.random() < 0.51) {
        b.guard = 0;
        emit(f, 'spin');
      } else if (wave && Math.random() < 0.4) {
        b.intent = toward;
        emit(f, 'jump');
      } else {
        b.guard = wave ? 28 : Math.round(rand(12, 23));
        b.duck = b.guard * (p.atk && (p.atk.opts.low || p.atk.n === 'branch') ? 1 : 0);
      }
    } else if (free && !b.guard && !b.relax) {
      if (f.energy === 100 && dist < 320 && Math.random() < 0.22 + d * 0.16) {
        emit(f, 'U');
        b.cool = 38;
      } else if (
        d >= 1 &&
        f.energy >= 25 &&
        !b.cool &&
        Math.random() < [0, 0.05, 0.12, 0.174, 0.215][d] &&
        dist <
          (signature[f.id][4] === 0
            ? [0, 0, 733, 0, 641, 806, 441, 613, 0, 465, 570, 360, 0][f.id]
            : signature[f.id][4] + 126)
      ) {
        emit(f, 'special');
        b.cool = 56;
        b.seq = 0;
      } else if (dist > 207) {
        if ([2, 6, 9, 10].includes(f.id) && dist > 224 && dist < 285 && Math.random() < 0.52) {
          emit(f, 'rush');
          b.cool = 34;
        } else if (
          !f.fired &&
          !b.cool &&
          dist > 265 &&
          Math.random() < m.ranged * ([4, 10, 5].includes(f.id) ? 1.6 : 1)
        ) {
          emit(f, 'Q');
          b.cool = 78;
        } else if (dist < 460 && dist > 255 && Math.random() < m.jump) {
          b.intent = toward;
          emit(f, 'jump');
        } else if (d > 1 && dist > 355 && Math.random() < 0.08 * d) {
          b.intent = toward;
          emit(f, 'dash');
        } else if (Math.random() < 0.59 + d * 0.1) b.intent = toward;
      } else if (!b.cool && Math.random() < m.attack) {
        let key =
          d >= 2 && Math.random() < 0.45
            ? routes[f.id][0][0]
            : dist > 150 || Math.random() < (f.id === 1 ? 0.6 : 0.25)
              ? 'K'
              : 'P';
        if (d >= 2 && p.block && Math.random() < 0.68) {
          b.duck = 8;
          key = 'K';
        }
        if (d >= 2 && p.y > 40 && dist < 148) {
          b.duck = 6;
          key = 'P';
        }
        b.seq = Math.random() < m.chain ? (d > 1 && Math.random() < [0, 0, 0.26, 0.54, 0.87][d] ? 5 : 2) : 0;
        if (d >= 2 && !b.duck && Math.random() < 0.068 * d) {
          key = p.y > 45 ? 'dragon' : ['slide', 'rush', 'spin'][Math.floor(Math.random() * 3)];
          b.seq = 0;
        }
        emit(f, key);
        b.cool = 14 + m.idle + Math.floor(Math.random() * m.idle);
        b.relax = m.idle;
      } else if (Math.random() < m.guard * 0.7) {
        b.guard = rand(10, 23);
      } else if (dist > 145) b.intent = toward;
      else if (Math.random() < 0.42) b.intent = -toward;
    }
  }
  return { x: b.intent, guard: b.guard > 0, low: b.duck > 0, held: '' };
}
function advance(f, p, input) {
  for (let k of [
    'roots',
    'markTTL',
    'sparkCD',
    'parry',
    'guardLock',
    'rollCD',
    'burstCD',
    'lowTTL',
    'fired',
    'stun',
    'guardstun',
    'down',
    'inv',
    'dash',
    'flash',
    'comboLife',
    'chase',
    'skillTTL',
    'carry',
  ])
    if (f[k] > 0) f[k]--;
  if (!f.comboLife) f.combo = f.damage = 0;
  if (!f.markTTL) f.marks = 0;
  f.lag = Math.max(f.hp, f.lag - 0.72);
  if (f.dodgeTTL) {
    if (evade(f, p, input.x) || hasPressure(f)) f.dodgeTTL = 0;
    else f.dodgeTTL--;
  }
  if (f.roll && f.perfectRoll && (f.buffer || pads[f.i].charge) && f.roll <= 15) {
    f.roll = 0;
    f.dir = sign(p.x - f.x);
    ghost(f);
  }
  if (f.roll) {
    let angle = (21 - f.roll) / 20;
    f.x = clamp(f.x + f.rollDir * (7 + 8 * Math.sin(PI * angle)), -world, world);
    if (f.roll % 3 === 0) {
      dust(f, 3);
      aura(f.x, 38, f.rollDir, f.id, 'step');
    }
    f.roll--;
    if (!f.roll) {
      f.dir = sign(p.x - f.x);
      dust(f, 5);
    }
    return;
  }
  if (!f.atk && !f.stun && !f.down && !f.dash && (!f.y || f.vy < 0 || f.pursuit)) f.dir = sign(p.x - f.x);
  f.walk = 0;
  if (!f.stun && !f.atk && !f.down && !f.dash && !f.y) {
    f.low = (input.low || f.lowTTL > 0) && !f.guardstun;
    f.block = (input.guard || f.parry > 0 || f.guardstun > 0) && f.guard > 0;
    if (input.guard) {
      f.buffer = f.nextKey = f.thirdKey = '';
      f.jumpTTL = 0;
    }
  } else if (!f.guardstun) {
    f.block = false;
    f.low = false;
  }
  if (!f.i || local) holdCharge(f);
  if (!f.block && !f.guardstun) f.guard = Math.min(100, f.guard + 0.6);
  if (!f.block) {
    if (f.jumpTTL) jump(f, input.x, canPursue(f, p));
    if (f.buffer) {
      if (tryMove(f, f.buffer, input.x)) {
        f.buffer = f.nextKey;
        f.nextKey = f.thirdKey || '';
        f.thirdKey = '';
        f.ttl = f.buffer ? 28 : 0;
      }
    } else if (input.held) tryMove(f, input.held, input.x);
  }
  if (f.jumpTTL) f.jumpTTL--;
  if (f.ttl > 0 && --f.ttl === 0) f.buffer = f.nextKey = f.thirdKey = '';
  let a = f.atk;
  if (a) {
    runMove(f, p);
  }
  if (f.y > 0 || f.vy) {
    if (f.airHurt) {
      f.stun = Math.max(f.stun, 2);
      if (tick % 3 === 0) ghost(f);
    } else if (f.pursuit && p.airHurt) {
      const gap = (p.x - f.x) * f.dir;
      f.vx = f.dir * clamp((gap - 107) * 0.28, -2.8, 10);
      if (tick % 3 === 0) ghost(f);
    } else if (!f.stun && (!a || airMoves.includes(a.n))) {
      f.vx = lerp(f.vx, input.x * 7.1, input.x ? 0.14 : 0.015);
      if (f.vy > 5 && tick % 4 === 0) ghost(f);
    }
    f.y += f.vy;
    f.vy -= gravity;
    if (f.y <= 0) {
      f.y = f.vy = f.vx = f.airStep = 0;
      f.pursuit = false;
      dust(f, f.airHurt ? 16 : 7);
      if (f.atk && airMoves.includes(f.atk.n)) f.atk = null;
      if (f.airHurt) {
        f.down = f.slam ? 19 : 14;
        f.stun = f.down;
        f.inv = f.down + 6;
        f.airHurt = false;
        f.airHits = 0;
        f.knock *= 0.25;
        shake = Math.max(shake, f.slam ? 9 : 4);
        p.chase = 0;
        aura(f.x, 4, -f.dir, p.id, 'floor');
        fx('heavy', f.slam ? 0.68 : 0.88, f.slam ? 0.93 : 0.55);
        f.slam = false;
      }
    }
  } else if (f.dash) {
    if (f.dash % 2 === 0) ghost(f);
  } else if (!f.atk && !f.stun && !f.guardstun && !f.down && !f.low && !f.block) {
    f.walk = input.x;
    f.steps += input.x * f.dir;
    f.vx =
      f.walk *
      (FIGHTERS[f.id].pace ?? [5.55, 5.85, 5.28, 6.65, 5.7, 4.9][f.id]) *
      (f.walk === -f.dir ? 0.8 : 1);
  } else f.vx = 0;
  if (f.walk && trial) f.vx *= f.i ? (stageIndex() === 1 ? 1.15 : 1) : hasBoon('wind') ? 1.18 : 1;
  if (pads[f.i].charge?.level >= 10 && !f.y) f.vx *= 0.38;
  if (f.roots && !f.y) f.knock = f.vx = 0;
  f.x = clamp(f.x + f.vx + f.knock, -world, world);
  f.knock *= 0.8;
}
function separate() {
  let [a, b] = fs;
  if (a.roll || b.roll) return;
  if (((a.y > 135 || b.y > 135) && !(a.airHurt || b.airHurt)) || a.down || b.down) return;
  let space = Math.max(a.airHurt || b.airHurt ? 82 : 0, 107 - Math.max(a.y, b.y) * 0.52),
    delta = b.x - a.x,
    gap = space - Math.abs(delta);
  if (gap > 0) {
    let dir = sign(delta);
    a.x = clamp(a.x - (dir * gap) / 2, -world, world);
    b.x = clamp(a.x + dir * space, -world, world);
    a.x = clamp(b.x - dir * space, -world, world);
  }
}
let traces = [],
  queued = [];
function trace(f, x, y, type, time, end = 0, data = {}) {
  traces.push({ x, y, type, time, life: time, end, id: f.id, dir: f.dir, ...data });
  if (traces.length > 70) traces.shift();
}
function strike(f, p) {
  const a = f.atk;
  if (
    !a ||
    !a.reach ||
    a.t < a.s ||
    a.t >= a.s + a.active ||
    a.hit ||
    (p.inv && p.roll < 15) ||
    p.down ||
    p.slam
  )
    return;
  const dx = (p.x - f.x) * f.dir,
    dy = f.y + a.h - p.y;
  const crouch = p.atk?.opts.low || p.low || (p.id === 3 && p.atk && p.atk.pose === 24),
    hover = p.id === 10 && p.atk && !p.stun;
  const min = f.pursuit || a.ending === 'lift' ? -86 : hover ? 71 : -20,
    max = crouch ? ([3, 12].includes(p.id) ? 92 : 128) : p.airHurt ? 268 : p.id === 12 ? 189 : 237;
  if (dx < -20 || dx > a.reach || dy < min || dy > max) return;
  if (p.inv) {
    perfectEvade(p);
    return;
  }
  a.hit = true;
  return [f, p, a, f.dir, clamp(f.y + a.h, p.y + 32, p.y + 199)];
}
function intercept(f, p, a, dir, y) {
  let b = p.atk;
  if (!b || isSuper(a.n) || p.stun) return '';
  if (b.opts.mirror && b.t <= b.s + 2 && p.dir === -dir) {
    b.t = b.s - 1;
    b.damage += 6;
    p.inv = 13;
    p.guard = 100;
    p.knock = 0;
    b.revenge = true;
    if (p.id === 11) {
      b.frames = [25, 27, 26];
      b.active = 3 * b.interval;
      b.ending = 'slam';
      b.drive = 12;
      b.reach = 262;
      trace(p, p.x, 111, 'badge', 24);
    }
    callMove(p, p.id === 11 ? '截击 · 缴械' : p.id === 7 ? '寒镜 · 反制' : '横江 · 返劲');
    barEnergy(p, 12);
    trace(p, p.x + 60 * p.dir, 117, 'counter', 18);
    if (a.n !== 'wave') {
      f.atk = null;
      f.stun = 29;
      f.knock = 0;
      f.inv = 0;
    }
    fx('guard', 1.65);
    hitstop = 6;
    return p.id === 11 && a.n === 'wave' ? 'reflect' : 'counter';
  }
  if (b.armored && b.t <= b.s + 4) {
    b.armored = false;
    let before = p.hp;
    p.hp = Math.max(training ? 1 : 0, p.hp - Math.ceil(a.damage * 0.28 * matchPower(f, p)));
    hitCredit(f, before - p.hp, false);
    callMove(p, '霸体 · 吸收');
    trace(p, p.x + p.dir * 54, 115, 'counter', 16);
    hitstop = 3;
    fx('guard', 0.86, 0.9);
    return 'absorbed';
  }
  return '';
}
function extra(f, p, key, delay, damage) {
  queued.push({ f, p, key, ttl: delay, damage, x: p.x, y: p.y + 114 });
  trace(f, p.x, p.y + 112, key + 'Mark', delay);
}
function delayedHits() {
  queued = queued.filter((q) => {
    if (--q.ttl > 0) return true;
    let { f, p, key, damage } = q;
    if (p.inv > 0 || p.down || !p.hp || Math.abs(p.x - q.x) > 212 || f.hp <= 0) return false;
    let d = Math.max(
      0,
      Math.min(p.hp - (training ? 1 : 0), p.block ? 0 : Math.round(damage * matchPower(f, p))),
    );
    p.hp -= d;
    if (d) {
      if (f.comboLife) {
        f.damage += d;
        f.combo++;
        f.comboLife = 46;
      }
      hitCredit(f, d);
      p.flash = 4;
      shake = Math.max(shake, 4);
      hitstop = 3;
      if (!p.airHurt && p.stun) p.stun = Math.max(p.stun, 12);
      if (key === 'shadow')
        trail.push({ x: p.x + f.dir * 97, y: p.y, id: 8, pose: 25, dir: -f.dir, life: 11 });
      trace(f, p.x, p.y + 110, key, 19);
      burst(p.x, p.y + 110, f.id, false);
      fx(key === 'burn' ? 'blast' : 'whoosh', key === 'echo' ? 1.65 : 1.19, 0.8);
    }
    return false;
  });
}
function freeze(f, p, frames) {
  if (p.airHurt || p.y) return;
  p.roots = frames;
  p.stun = Math.max(p.stun, frames);
  p.knock = 0;
  trace(f, p.x, 0, 'root', frames);
  callMove(f, f.id === 7 ? '冰封' : f.id === 10 ? '星缚' : '花缚');
}
function onHit(f, p, a, dir, y) {
  const o = a.opts || {},
    id = f.id,
    n = a.n,
    fin = a.last,
    kind = a.kind,
    ult = isSuper(n);
  if (id === 12) pawContact(f, p, a);
  if (id === 11 && kind === 'cordon') {
    p.stun = Math.max(p.stun, 33);
    p.knock = 0;
    trace(f, p.x, 105, 'badge', 22);
    callMove(f, '封锁 · 截停');
  }
  if (id === 4 && (kind === 'lotus' || (o.silk && !fin))) freeze(f, p, 32);
  if (id === 6 && o.hook) {
    p.knock = -dir * clamp((Math.abs(p.x - f.x) - 113) / 5, 0, 23);
    trace(f, f.x + dir * 56, 110, 'chain', 17, p.x);
  }
  if (id === 1 && n === 'powerK' && fin) trace(f, p.x, 0, 'thunder', 17);
  if (id === 0 || id === 4) {
    if (id === 0 && n === 'powerP') p.marks = 2;
    p.markTTL = 132;
    if (++p.marks >= 3) {
      p.marks = 0;
      if (id === 0) {
        extra(f, p, 'burn', 6, 7);
        callMove(f, '三击 · 引燃');
      } else {
        freeze(f, p, 29);
        extra(f, p, 'flower', 8, 5);
      }
    }
  }
  if (id === 1 && (f.y || (n === 'powerK' && fin)) && !f.sparkCD) {
    extra(f, p, 'bolt', 5, 5);
    f.sparkCD = 10;
  }
  if (id === 2 && (o.echo || (fin && forms[n] && n !== 'special') || n === 'upper' || n === 'high') && fin)
    extra(f, p, 'echo', 11, 8);
  if (id === 5 && o.crush) trace(f, p.x, 91, 'counter', 13);
  if (id === 6) {
    if (a.ending === 'pull' || (kind === 'boomerang' && a.back) || (o.reap && !fin)) {
      p.knock = -dir * clamp((Math.abs(p.x - f.x) - 112) / 4.8, 0, 40);
      p.stun = 29;
      trace(f, f.x + dir * 61, 119, 'chain', 15, p.x);
    }
    if ((fin && forms[n]) || (kind === 'boomerang' && a.back)) {
      let heal = Math.min(HP - f.hp, ult ? 12 : 5);
      if (heal > 0) {
        f.hp += heal;
        word(f, '+' + heal, '#b9ffcd');
      }
    }
  }
  if (id === 7 && (a.revenge || kind === 'icepath' || (kind === 'shard' && a.part === 0)) && !p.roots)
    freeze(f, p, 30);
  if (id === 8 && o.echo && fin) extra(f, p, 'shadow', 8, 6);
  if (id === 9 && Math.abs(p.x - f.x) > 185 && n !== 'wave') {
    trace(f, p.x, y, 'bell', 15);
    callMove(f, '杖尖 · 贯劲');
  }
  if (id === 9 && o.ground && fin) extra(f, p, 'stone', 6, 6);
  if (id === 10 && (kind === 'gravity' || a.ending === 'pull' || (o.gravity && !fin))) {
    p.knock = -dir * clamp((Math.abs(p.x - f.x) - 116) / 6, 0, 26);
    p.stun = 27;
  }
  if (o.root && fin) freeze(f, p, 29);
  if (id === 2 || id === 6 || id === 8) fx('guard', id === 6 ? 1.26 : 1.94, 0.35);
  if (id === 5 || id === 9) fx('heavy', id === 5 ? 0.66 : 0.84, 0.62);
}

function contact(f, p, a, dir, y) {
  const n = a.n,
    form = forms[n],
    ult = isSuper(n),
    wave = n === 'wave',
    fin = !!a.last,
    air = airMoves.includes(n);
  const reaction = intercept(f, p, a, dir, y);
  if (reaction) return reaction;
  const hard = a.damage >= 9 || ult || (fin && form) || n === 'airEnd';
  let block = p.block && p.dir === -dir && !p.stun && !p.atk && !p.y;
  if (block && p.parry > 0) return counter(f, p, wave);
  let broken = false;
  if (block) {
    p.guard = Math.max(
      0,
      p.guard -
        (trial && p.i && stageIndex() === 2 ? 0.5 : !p.i && hasBoon('armor') ? 0.65 : 1) *
          (f.id === 5 ? 1.5 : f.id === 9 ? 1.25 : 1) *
          (p.id === 7 ? 0.75 : 1) *
          (n === 'powerK'
            ? 72
            : a.opts?.crush
              ? 67
              : (n === 'sweep' || n === 'slide') && !p.low
                ? 48
                : ult
                  ? 20
                  : form
                    ? 14
                    : hard
                      ? 28
                      : 18),
    );
    if (!p.guard) {
      block = false;
      broken = true;
      p.guard = 42;
      word(p, '破防！', '#ffcb33');
    }
  }
  let cont = f.combo > 0 && f.comboLife > 0 && (p.stun > 0 || p.airHurt) && !p.down;
  let dmg = block
    ? ult
      ? 2
      : wave || form
        ? 1
        : 0
    : Math.round(
        matchPower(f, p) *
          (a.damage + (f.id === 9 && !wave && Math.abs(p.x - f.x) > 185 ? 6 : 0)) *
          (cont ? Math.max(0.66, 1 - 0.054 * f.combo) : 1),
      );
  dmg = Math.min(dmg, Math.max(0, p.hp - (block || training ? 1 : 0)));
  p.hp = Math.max(0, p.hp - dmg);
  p.knock = dir * a.push * (block ? 0.67 : 1);
  p.dash = 0;
  const ix = p.x - dir * 42;
  if (block) {
    stats[p.i].blocks++;
    hitCredit(f, dmg, false);
    p.guardstun = hard ? 12 : 9;
    barEnergy(p, 4);
    barEnergy(f, ult ? 0 : 3);
    hitstop = 3;
    fx('guard', 1.28, 1.15, ix);
    fx('light', 1.45, 0.46, ix);
  } else {
    pads[p.i].charge = null;
    pads[p.i].commands = [];
    if (!cont) f.combo = f.damage = 0;
    f.combo++;
    f.damage += dmg;
    f.comboLife = 51;
    hitCredit(f, dmg);
    practiceCheck(f, a);
    p.stun = broken ? 40 : a.stun;
    p.guardstun = 0;
    p.atk = null;
    p.vx = 0;
    p.block = p.low = false;
    p.flash = 4;
    p.combo = p.comboLife = p.damage = p.chase = p.carry = 0;
    p.pursuit = false;
    if (!ult && n !== 'special' && !a.kind) barEnergy(f, form ? 5 : hard ? 13 : 8);
    else if (a.kind === 'basic') barEnergy(f, 6);
    barEnergy(p, hard ? 12 : 8);
    const lift = a.ending === 'lift' && fin;
    onHit(f, p, a, dir, y);
    const spike = (fin && a.ending === 'slam') || p.airHits >= 4 || f.combo >= 13;
    if (lift && !spike && !p.airHurt) {
      p.vy = 14.9;
      p.y = Math.max(p.y, 1);
      p.airHurt = true;
      p.airHits = 0;
      p.stun = 50;
      p.inv = p.down = 0;
      f.chase = 25;
      a.launched = true;
      callMove(f, a.name ? a.name + ' · 浮空' : '浮空追击');
      aura(p.x, 0, dir, f.id, 'launch');
      fx('blast', 1.22, 0.71);
    } else if (spike) {
      p.airHurt = true;
      p.y = Math.max(p.y, 1);
      p.slam = true;
      p.inv = p.down = 0;
      p.stun = 35;
      p.vy = p.y > 38 ? -16 : fin ? 10.3 : 6.6;
      p.knock = dir * (ult ? 16 : 10);
      f.chase = 0;
      if (air) {
        f.vy = -6;
        f.vx = 0;
        callMove(f, '空中重击');
      }
      aura(ix, y, dir, f.id, air ? 'smash' : 'burst');
    } else if (p.airHurt || p.y > 0) {
      p.airHurt = true;
      p.stun = 35;
      p.inv = p.down = 0;
      p.airHits++;
      p.vy = clamp((158 - p.y) * 0.13, 1.3, 7.2);
      if (air) {
        f.vy = clamp((169 - f.y) * 0.11, 1.3, 9.3);
        f.pursuit = true;
        callMove(f, '空中连击');
      }
    }
    if (p.hp <= 0) {
      p.vy = 8;
      p.y = Math.max(p.y, 1);
      p.knock = dir * 16;
    }
    if (!ult && Math.abs(p.x) > world - 14 && !p.airHurt) f.knock = -dir * 2.7;
    const strong = spike || lift;
    hitstop = strong ? 7 : form ? 3 : hard ? 5 : 3;
    shake = strong ? 10 : hard ? 6 : 3;
    blink = strong ? 0.17 : hard ? 0.078 : 0.027;
    trace(f, ix, y, 'hit', hard ? 18 : 12, 0, { strong: hard, dir });
    fx(
      n === 'jab' ? 'light' : n === 'cross' || wave || n === 'rush' ? 'heavy' : 'kick',
      rand(0.96, 1.035) + 0.016 * f.combo,
      1,
      ix,
    );
    if (spike) fx('blast', 0.77);
  }
  burst(ix, y, block ? -1 : f.id, hard && !block, dir, broken || !p.hp || (ult && fin));
}

const CHARGE = 34,
  BREAK_COST = 35,
  SKILL_COST = 25;
function resetDrill() {
  roundStart();
  age = 74;
}
function drill(f, p) {
  const gap = Math.abs(f.x - p.x),
    aim = sign(p.x - f.x);
  const neutral = { x: 0, guard: false, low: false, held: '' };
  if (!dummyMode) {
    if (!p.comboLife && !f.stun && !f.down && !f.y && gap > 197) neutral.x = aim;
    return neutral;
  }
  if (f.stun || f.y || f.down) return neutral;
  if (dummyMode === 1) {
    if (gap > 148 && !f.atk) neutral.x = aim;
    if (!f.atk && gap < 175 && tick % 132 === 62) emit(f, 'P');
    if (canChain(f)) emit(f, 'P');
  } else {
    if (gap < 370 && !f.atk) neutral.x = -aim;
    if (!f.atk && tick % 132 === 72) emit(f, 'Q');
  }
  return neutral;
}
function projectile(f, props) {
  const id = f.id;
  bullets.push({
    owner: f,
    x: f.x + f.dir * 87,
    y: 116,
    dir: f.dir,
    speed: [10.9, 15.1, 17, 13, 10, 16, 11, 11.7, 19, 10, 8, 14.8, 12.5][id],
    vy: 0,
    age: 0,
    life: 123,
    part: 0,
    delay: 0,
    damage: 11,
    skin: id,
    heavy: false,
    ...props,
  });
}
function castGroup(f, kind) {
  let id = f.id,
    heavy = kind !== 'basic',
    charged = kind === 'charged',
    target = fs[1 - f.i];
  if (charged || kind === 'cordon') {
    castWeapon(f, kind, target);
  } else if (kind === 'rail') {
    f.knock = -f.dir * 6;
    for (let j = 0; j < 3; j++)
      projectile(f, {
        kind: 'rail',
        delay: j * 7,
        part: j,
        beam: true,
        y: 135,
        x: f.x + f.dir * 133,
        damage: 13,
        heavy: true,
        speed: 0,
      });
  } else if (kind === 'gravity') {
    const x = f.x + f.dir * clamp((target.x - f.x) * f.dir, 135, 516);
    projectile(f, { x, y: 108, kind, speed: 0, life: 55, field: true, heavy: true, damage: 12 });
  } else if (kind === 'icepath' || kind === 'quake') {
    const count = kind === 'icepath' ? 6 : 3;
    for (let j = 0; j < count; j++)
      projectile(f, {
        x: f.x + f.dir * (115 + j * (count === 3 ? 137 : 85)),
        y: 57,
        kind,
        delay: j * 5,
        part: j,
        speed: 0,
        life: 10,
        damage: kind === 'quake' ? 18 : 14,
        pillar: true,
        heavy: true,
      });
  } else if (kind === 'boomerang') {
    projectile(f, {
      kind: 'boomerang',
      speed: 16,
      y: 96,
      damage: 17,
      returning: true,
      heavy: true,
    });
  } else {
    const count = heavy ? 3 : 1;
    for (let j = 0; j < count; j++) {
      let y = id === 9 ? 33 : id === 3 ? 67 : id === 7 ? 79 : 117,
        vy = 0,
        speed;
      if (id === 4 || id === 10) {
        y = heavy ? 59 + j * 55 : 119;
        vy = heavy ? (j - 1) * 1.6 : 0;
      }
      if (id === 2 && heavy) y = [121, 57, 169][j];
      if (id === 8) y = 100 + (j % 2) * 27;
      projectile(f, {
        kind,
        part: j,
        damage: heavy ? 12 : 11,
        heavy,
        y,
        vy,
        delay: (id === 8 ? 4 : id === 4 ? 3 : id === 2 ? 8 : 6) * j,
        homing: (id === 4 || id === 10) && heavy,
        bounce: id === 1,
        ground: id === 9 || id === 3,
        wide: heavy && count === 1,
      });
    }
  }
  fx(heavy ? 'blast' : 'whoosh', id === 5 ? 0.69 : id === 8 ? 1.87 : 1.1, heavy ? 0.76 : 0.86);
}
function updateShots() {
  iceDefense();
  for (let i = 0; i < bullets.length; i++) {
    const s = bullets[i];
    if (!s.life) continue;
    if (s.delay > 0) {
      s.delay--;
      continue;
    }
    let f = s.owner,
      p = fs[1 - f.i],
      target = sign(p.x - s.x);
    s.age++;
    s.life--;
    if (s.pattern && !advanceWeapon(s, f, p)) continue;
    if (s.field) {
      if (Math.abs(s.x - p.x) < 245 && !p.inv && !p.down && !p.block && !p.roll) p.x = lerp(p.x, s.x, 0.096);
      if (![13, 28, 44].includes(s.age)) continue;
      s.part = (s.age - 13) / 15;
      trace(f, s.x, s.y, 'pulse', 17);
    }
    if (s.pillar && s.age === 1) {
      trace(f, s.x, 0, 'spire', 20);
      shake = 3;
    }
    if (s.beam) {
      trace(f, s.x, s.y, 'beam', 11, s.x + s.dir * 815);
      shake = 4;
      s.life = 1;
    }
    if (s.returning) {
      if (!s.back && (s.age >= 24 || Math.abs(s.x) >= world + 15)) {
        s.back = true;
        s.dir = -s.dir;
        s.spent = false;
        s.part = 1;
      }
      if (s.back) {
        s.dir = sign(f.x - s.x);
        s.y = lerp(s.y, 101, 0.08);
        if (Math.abs(f.x - s.x) < 24) s.life = 0;
      }
    }
    if (s.homing) s.vy = lerp(s.vy, clamp((p.y + 108 - s.y) * 0.065, -5.3, 5.3), 0.112);
    if (s.bounce) s.y = 112 + Math.sin(s.age * 0.22 + s.part) * 40;
    s.x += s.dir * s.speed;
    s.y += s.vy;
    if (Math.abs(s.x) > world + 130 || s.y < 0) s.life = 0;
    const dx = (p.x - s.x) * s.dir,
      dy = s.y - p.y;
    const contactX = s.beam
      ? dx >= -95 && dx < 815
      : Math.abs(dx) < (s.radius ?? (s.field ? 139 : s.pillar ? 90 : s.wide ? 99 : 72));
    const contactY =
      dy > (s.tall ? -224 : s.pillar ? -100 : s.heavy ? -44 : -19) &&
      dy < (p.atk?.opts?.low ? 99 : p.low ? (p.id === 12 ? 99 : 132) : p.id === 12 ? 189 : 225) &&
      !(p.id === 10 && p.atk && s.ground);
    if (s.life && !s.spent && contactX && contactY && p.inv) perfectEvade(p);
    if (s.life && !s.spent && contactX && contactY && !p.inv && !p.down && !p.slam) {
      const result = contact(
        f,
        p,
        {
          n: 'wave',
          kind: s.kind,
          opts: { crush: s.crush },
          ending: s.launch ? 'lift' : 'stay',
          last: !!s.launch,
          back: s.back,
          part: s.part,
          damage: s.damage,
          push: s.field || s.kind === 'icepath' ? 0 : s.heavy && !s.wide ? 2 : 7,
          stun: s.heavy ? 23 : 19,
        },
        s.returning ? sign(p.x - f.x) : s.dir,
        s.y,
      );
      if (result === 'reflect') {
        s.owner = p;
        s.dir = sign(f.x - p.x);
        s.speed = Math.max(13, s.speed * 1.19);
        s.x = p.x + s.dir * 91;
        s.damage += 4;
        s.heavy = true;
        s.life = 90;
        s.field = s.beam = s.returning = s.pillar = s.homing = s.spent = false;
        s.pattern = '';
        s.vy = 0;
        s.arm = 0;
        s.radius = 72;
        s.launch = s.crush = s.ground = s.tall = s.bounce = false;
        s.kind = 'reflected';
        s.y = 116;
        s.age = 0;
        continue;
      } else if (s.returning) s.spent = true;
      else if (!s.field) s.life = 0;
    }
    if (s.beam) s.life = 0;
    if (s.field || s.pillar || s.spent) continue;
    for (let j = 0; j < i; j++) {
      let b = bullets[j];
      if (
        s.life &&
        b.life &&
        !b.delay &&
        !b.field &&
        !b.pillar &&
        b.pattern !== 'wall' &&
        !(b.age < b.arm) &&
        !['cordon', 'cinder', 'lotus', 'storm'].includes(b.pattern) &&
        !['cordon', 'cinder', 'lotus', 'storm'].includes(s.pattern) &&
        b.owner !== f &&
        Math.abs(b.x - s.x) < 66 &&
        Math.abs(b.y - s.y) < 68
      ) {
        if (!b.heavy || s.heavy) b.life = 0;
        if (!s.heavy || b.heavy) s.life = 0;
        burst(s.x, s.y, -1, true);
        fx('blast', 1.35, 0.55);
      }
    }
  }
  bullets = bullets.filter((s) => s.life > 0);
}

// Read at press, decide on release, so a long hold always wins over a quick shortcut.
const shortcuts = {
  6: { P: 'rush', K: 'slide', Q: 'special' },
  2: { P: 'dragon', K: 'branch', Q: 'nova' },
  4: { P: 'link', K: 'spin' },
};
function guardEdge(f) {
  if (!f.guardLock && !f.stun && !f.guardstun && !f.down && !f.atk && !f.roll && !f.y) {
    f.parry = 9;
    f.guardLock = 30;
  }
}
function hasPressure(f) {
  return !!(f.stun || f.guardstun || f.airHurt || f.down);
}
function evade(f, p, x) {
  if (f.roll || f.hp < 1) return false;
  if (hasPressure(f)) {
    if (f.burstCD || f.energy < BREAK_COST) {
      if (!f.i || local)
        setMsg(f.burstCD ? '解围冷却中 · ' + Math.ceil(f.burstCD / 60) + ' 秒' : '解围需要 35 点能量', f.i);
      return false;
    }
    f.energy -= BREAK_COST;
    f.burstCD = 240;
    f.roots = f.marks = 0;
    f.stun = f.guardstun = f.down = f.knock = f.chase = f.airHits = f.airStep = 0;
    f.airHurt = f.slam = f.pursuit = false;
    f.vy = f.y ? 2.5 : 0;
    f.vx = 0;
    f.inv = 34;
    f.atk = null;
    f.block = f.low = false;
    f.buffer = f.nextKey = f.thirdKey = '';
    f.jumpTTL = f.carry = f.dash = 0;
    p.combo = p.comboLife = p.damage = p.chase = 0;
    p.pursuit = false;
    if (Math.abs(p.x - f.x) < 322) {
      p.atk = null;
      p.stun = 24;
      p.vx = p.dash = 0;
      p.knock = sign(p.x - f.x) * 25;
      p.block = p.low = false;
      p.buffer = p.nextKey = '';
      p.ai.seq = 0;
    }
    f.knock = sign(f.x - p.x) * 11;
    bullets = bullets.filter((q) => q.owner === f || Math.abs(q.x - f.x) > 340);
    hitstop = 7;
    shake = 9;
    blink = 0.15;
    fx('blast', 0.85, 1.12);
    callMove(f, '爆气解围');
    aura(f.x, f.y + 118, f.dir, f.id, 'break');
    burst(f.x, f.y + 101, f.id, true);
    return true;
  }
  if (f.atk || f.y || f.rollCD) return false;
  f.perfectRoll = false;
  f.roll = 21;
  f.rollDir = x || f.dir;
  f.rollCD = !f.i && hasBoon('wind') ? 33 : 54;
  f.inv = 17;
  f.dash = f.knock = f.parry = 0;
  f.block = f.low = false;
  f.buffer = f.nextKey = f.thirdKey = '';
  f.carry = f.jumpTTL = 0;
  fx('whoosh', 1.1, 0.94);
  dust(f, 8);
  return true;
}
// Only a would-be hit within the first six frames grants the roll cancel.
function perfectEvade(f) {
  if (f.roll < 15 || f.perfectRoll) return;
  f.perfectRoll = true;
  stats[f.i].evades++;
  barEnergy(f, 15);
  hitstop = Math.max(hitstop, 5);
  callMove(f, '极限闪避 · 可反击');
  fx('evade', 1, 0.95, f.x);
  fx('whoosh', 1.8, 0.87, f.x);
  ghost(f);
  aura(f.x, f.y + 98, f.rollDir, f.id, 'slip');
  pulse = { x: f.x, y: 100, dir: f.rollDir, color: ice, strong: false, t: 0, life: 13 };
  practiceCheck(f, { n: 'evade' });
}
function counter(f, p, wave) {
  p.parry = 0;
  p.inv = wave ? 9 : 15;
  p.guard = 100;
  p.guardstun = 0;
  p.knock = 0;
  barEnergy(p, 20);
  callMove(p, wave ? '完美格挡 · 反弹' : '完美格挡 · 反击');
  if (p.i && !local && !training && !wave) {
    p.ai.guard = p.ai.duck = p.ai.cool = p.ai.relax = 0;
    p.ai.think = 6;
    p.ai.seq = 3;
    emit(p, 'P', 12);
  }
  stats[p.i].parry++;
  practiceCheck(p, null, wave);
  if (!p.i && hasBoon('surge')) healPlayer(0.12);
  fx('parry', 1, 1.2, p.x);
  burst(p.x + 59 * p.dir, p.y + 119, -1, true, p.dir);
  pulse = { x: p.x, y: 119, dir: p.dir, color: ice, strong: true, t: 0, life: 16 };
  if (!wave) {
    f.atk = null;
    f.stun = !p.i && hasBoon('surge') ? 45 : 33;
    f.chase = f.carry = f.combo = f.comboLife = f.damage = f.dash = 0;
    f.ai.seq = 0;
    f.buffer = f.nextKey = f.thirdKey = '';
    f.vx = 0;
    f.knock = -f.dir * 3.2;
    f.flash = 5;
    f.inv = 0;
  }
  hitstop = 8;
  shake = 5;
  blink = 0.11;
  aura(p.x + p.dir * 59, p.y + 119, p.dir, p.id, 'parry');
  fx('guard', 1.75, 1.32);
  fx('heavy', 1.38, 0.8);
  return wave ? 'reflect' : 'counter';
}

function finishRound() {
  let [a, b] = fs;
  timeout = clock <= 0 && a.hp > 0 && b.hp > 0;
  over = a.hp === b.hp ? -1 : a.hp > b.hp ? 0 : 1;
  if (over >= 0) score[over]++;
  bullets = [];
  superCut = 0;
  for (let f of fs) {
    f.roll = 0;
    f.atk = null;
    f.block = false;
    f.low = false;
    f.stun = f.down = f.flash = 0;
    f.dash = 0;
    f.walk = f.vx = 0;
  }
  remember();
  fx('blast', timeout ? 1 : 0.73, 0.97);
  go('end');
}
function simulate() {
  if (overlay) return;
  age++;
  anim++;
  if (!['intro', 'play', 'end'].includes(state)) return;
  advanceSparks();
  shake *= 0.84;
  blink *= 0.78;
  if (superCut > 0) {
    superCut--;
    return;
  }
  if (hitstop > 0) {
    hitstop--;
    return;
  }
  if (tipLife > 0) tipLife--;
  advanceFx();
  if (state === 'intro') {
    if (!training && age === (trial ? 54 : 45)) fx('heavy', 0.83);
    if (age >= 75) {
      state = 'play';
      age = 0;
    }
    return;
  }
  if (state === 'end') {
    for (const f of fs) {
      f.y = Math.max(0, f.y + f.vy);
      f.vy -= gravity;
      if (!f.y) f.vy = 0;
      f.x = clamp(f.x + f.knock, -world, world);
      f.knock *= 0.85;
      f.lag = Math.max(f.hp, f.lag - 1);
    }
    camera();
    if (age >= 108) nextRound();
    return;
  }
  tick++;
  clock = training ? ROUND_TIME : Math.max(0, ROUND_TIME - tick / 60);
  let [a, b] = fs,
    ai = local ? playerInput(1) : training ? drill(b, a) : computer(b, a);
  if (training) {
    a.energy = 100;
    if (!a.comboLife && !b.stun && !b.down && !b.y) b.hp = b.lag = HP;
    if (!b.comboLife && !a.stun && !a.down && !a.y) a.hp = a.lag = HP;
  }
  advance(a, b, playerInput());
  advance(b, a, ai);
  separate();
  if (!superCut) {
    let s1 = strike(a, b),
      s2 = strike(b, a);
    if (s1) contact(...s1);
    if (s2 && (!s2[2].opts?.mirror || b.atk)) contact(...s2);
    updateShots();
    delayedHits();
  }
  camera();
  if (!clock || !a.hp || !b.hp) finishRound();
}
function camera() {
  const [a, b] = fs,
    dist = Math.abs(a.x - b.x),
    safe = W - 220;
  let target = Math.min(1.145, 1.145 - Math.max(0, dist - 160) * 0.00033, safe / Math.max(1, dist));
  const elevation = Math.max(a.y + baseH[a.id], b.y + baseH[b.id]);
  target = Math.min(target, 334 / (elevation + Math.max(0, a.vy, b.vy) * 4));
  zoom = lerp(zoom, target, target < zoom ? 0.225 : 0.066);
  zoom = Math.min(zoom, (W - 130) / Math.max(1, dist));
  let center = (a.x + b.x) * 0.5,
    limit = Math.max(0, world + 310 - (W * 0.5) / zoom);
  camX = lerp(camX, clamp(center, -limit, limit), 0.14);
  let span = (W * 0.5 - 73) / zoom;
  camX = clamp(camX, Math.max(a.x, b.x) - span, Math.min(a.x, b.x) + span);
}
