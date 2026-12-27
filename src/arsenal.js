// The three charge descriptions are also used by the in-game move list.
const chargedMoves = [
  [
    '爆裂勾拳',
    '短距爆发，点燃再挑空',
    '横肘破防，落地震起火柱',
    '熔岩火犁',
    '贴地推进，身后留下延时燃烧的火种',
  ],
  [
    '升天剪',
    '腾身上剪，空中命中引雷',
    '回旋劈腿，落地追加落雷',
    '双极落雷',
    '锁定脚下落雷，稍后在同处再劈一次',
  ],
  ['斩云', '回剑上撩，留下延迟剑痕', '退步斩甲，回鞘再斩', '三才剑雨', '三把剑从上方交错落下，向两侧闪开'],
  [
    '牙刀上挑',
    '俯身钻入高招，再用牙刀挑起',
    '越身咬向后颈，从背后破防',
    '逐地牙轮',
    '沿地面加速滚动，锯齿命中挑空',
  ],
  [
    '花枝上扬',
    '舞袖托起目标，同时种下花瓣',
    '拂袖定身，再旋身踢倒',
    '花苞伏阵',
    '在远处种花，敌人靠近时绽放定身',
  ],
  [
    '液压顶升',
    '装甲吸收一次伤害，重臂顶升',
    '带甲重砸，冲击震地',
    '穿甲重炮',
    '后坐力巨大，单发贯穿普通气弹',
  ],
  [
    '逆镰',
    '远端勾起，再把人拉回镰边',
    '镰刃吸血，钩近后砸倒',
    '双月归环',
    '飞镰回到手中，返程钩回敌人并回血',
  ],
  [
    '寒铁盾挑',
    '盾挡一次攻击，再把敌人挑起',
    '冰盾重砸，碎冰在地面爆开',
    '冰墙碎阵',
    '立冰墙拦截飞行物，破裂时射出冰片',
  ],
  [
    '逆刃挑',
    '瞬步切入，双刀挑起后影袭',
    '残像换位，背面交叉斩',
    '影分五叶',
    '五枚飞镖扇形散开，覆盖跳跃路线',
  ],
  ['拨云杖', '长杖远挑，杖尖命中增伤', '顿杖裂地，碎岩追击', '鸣钟破岳', '三道低位音浪依次推进，跳起可躲'],
  ['托星', '引力托举，远端拉近', '星轨下压，破防坠地', '双星环行', '两颗星先绕自己公转，再飞向目标'],
  ['升龙警棍', '压低重心，警棍向上击飞', '双手重棍破防，砸地震开', '路障阵列', '两道警示路障依次向前推移'],
  ['腾空挠', '腾身上挠，挂上爪印', '翻滚接尾鞭，引爆爪印', '蹦跳金铃', '铃铛沿抛物线弹跳，每次落地改变高度'],
];
// Distinct movement properties for charged melee; start-up is in simulation frames.
const meleeCharge = [
  [5, 9, {}, { ground: 1 }],
  [10, 12, { hop: 6 }, { hop: 9, dive: 1 }],
  [13, 8, { echo: 1 }, { echo: 1, retreat: 1 }],
  [16, 12, { low: 1 }, { blink: 1 }],
  [6, 7, {}, { silk: 1, hop: 5 }],
  [4, 6, { armor: 1 }, { armor: 1, ground: 1 }],
  [4, 4, { hook: 1 }, { reap: 1 }],
  [8, 6, { armor: 1 }, { ground: 1 }],
  [18, 17, { echo: 1 }, { blink: 1, echo: 1 }],
  [3, 5, {}, { ground: 1 }],
  [2, 3, { gravity: 1 }, { gravity: 1 }],
  [8, 6, { low: 1 }, { ground: 1 }],
  [12, 10, { hop: 5 }, { hop: 5, dive: 1 }],
];
function castWeapon(f, kind, p) {
  const d = f.dir,
    near = f.x + 85 * d;
  const aim = clamp(f.x + d * clamp((p.x - f.x) * d, 110, 573), -world, world);
  const spawn = (pattern, props) => projectile(f, { kind: pattern, pattern, heavy: true, ...props });
  if (kind === 'cordon') {
    // One armed line at a time. Airborne opponents can jump it or roll through it.
    bullets = bullets.filter((b) => b.owner !== f || b.pattern !== 'cordon');
    spawn('cordon', {
      x: clamp(f.x + d * clamp((p.x - f.x) * d, 129, 354), -world, world),
      y: 54,
      speed: 0,
      arm: 13,
      life: 111,
      radius: 63,
      damage: 30,
      ground: true,
    });
    return;
  }
  switch (f.id) {
    case 0:
      spawn('furnace', { y: 50, speed: 13, damage: 20, ground: true });
      break;
    case 1:
      for (let j = 0; j < 2; j++)
        spawn('storm', {
          x: aim,
          y: 102,
          speed: 0,
          arm: 13 + 18 * j,
          life: 18 + 18 * j,
          damage: 15,
          part: j,
          radius: j ? 84 : 66,
          tall: true,
        });
      break;
    case 2:
      for (let j = -1; j <= 1; j++)
        spawn('rain', {
          x: clamp(aim + j * 141, -world, world),
          y: 327,
          drift: -j * 7.7,
          speed: 0,
          vy: -19,
          arm: 6 + (j + 1) * 6,
          life: 52,
          part: j + 1,
          damage: 10,
          radius: 47,
        });
      break;
    case 3:
      spawn('wheel', { y: 40, speed: 6, life: 83, damage: 24, ground: true, launch: true });
      break;
    case 4:
      spawn('lotus', { x: aim, y: 52, speed: 0, life: 118, arm: 15, damage: 24, radius: 97, ground: true });
      break;
    case 5:
      f.knock = -d * 10;
      spawn('slug', { x: near, y: 135, speed: 28, damage: 29, crush: true, radius: 96 });
      trace(f, near, 135, 'muzzle', 14);
      break;
    case 6:
      spawn('hook', { kind: 'boomerang', speed: 17, y: 110, damage: 14, returning: true });
      break;
    case 7:
      spawn('wall', { x: clamp(f.x + d * 131, -world, world), y: 89, speed: 0, life: 55, damage: 0 });
      break;
    case 8:
      for (let j = -2; j <= 2; j++)
        spawn('fan', {
          x: near,
          y: 117 + j * 8,
          vy: j * 2.7,
          speed: 18 - Math.abs(j) * 1.6,
          delay: Math.abs(j) * 3,
          part: j + 2,
          damage: 6,
          radius: 46,
        });
      break;
    case 9:
      for (let j = 0; j < 3; j++)
        spawn('bellwave', { speed: 11 + j * 1.6, delay: j * 12, y: 27, part: j, damage: 10, ground: true });
      break;
    case 10:
      for (let j = 0; j < 2; j++)
        spawn('binary', {
          x: f.x,
          y: 130,
          arm: 21 + j * 9,
          speed: 12 + j * 4,
          part: j,
          damage: 15,
          homing: true,
        });
      break;
    case 11:
      for (let j = 0; j < 2; j++)
        spawn('barrier', { x: near, y: 74, speed: 9 + j * 2, delay: j * 14, damage: 14, part: j, life: 82 });
      break;
    case 12:
      spawn('chime', { x: near, y: 128, vy: 5.7, speed: 11, damage: 25, life: 98, bounces: 0 });
      break;
  }
}
// Called before ordinary movement and collisions. A false return only suspends this projectile.
function advanceWeapon(s, f, p) {
  if (s.pattern === 'wall') {
    // iceDefense handles stationary walls independently of projectile order.
    return false;
  }
  if (s.pattern === 'binary' && s.age < s.arm) {
    const theta = s.age * 0.235 + s.part * PI;
    s.x = f.x + Math.cos(theta) * 122 * s.dir;
    s.y = f.y + 136 + Math.sin(theta) * 91;
    return false;
  }
  if (s.age < s.arm) return false;
  if (s.age === s.arm) {
    if (s.pattern === 'binary') {
      s.dir = sign(p.x - s.x);
      s.vy = clamp((p.y + 102 - s.y) * 0.055, -6, 6);
    }
    if (s.pattern === 'storm') trace(f, s.x, 0, 'thunder', 17);
    if (s.pattern === 'cordon') fx('guard', 1.45, 0.42, s.x);
  }
  if (s.pattern === 'rain') s.x += s.drift;
  if (s.pattern === 'wheel') s.speed = Math.min(23, s.speed + 0.7);
  if (s.pattern === 'furnace' && s.age % 8 === 1 && s.age < 48 && Math.abs(s.x) < world)
    projectile(f, {
      x: s.x,
      y: 19,
      dir: s.dir,
      kind: 'cinder',
      pattern: 'cinder',
      speed: 0,
      heavy: true,
      ground: true,
      arm: 17,
      life: 26,
      radius: 50,
      damage: 8,
    });
  if (s.pattern === 'lotus' && !s.flower) {
    if (s.life > 10 && (Math.abs(s.x - p.x) > 105 || p.y > 106)) return false;
    s.flower = true;
    s.life = 10;
    trace(f, s.x, 53, 'flower', 22);
  }
  if (s.pattern === 'chime') {
    s.vy -= 0.7;
    if (s.y + s.vy < 28) {
      s.vy = Math.max(6, 14 - 1.6 * s.bounces++);
      s.speed += 1.3;
      trace(f, s.x, 31, 'ring', 14);
      fx('guard', 1.95, 0.35, s.x);
    }
  }
  return true;
}
function iceDefense() {
  for (const s of bullets) {
    if (s.pattern !== 'wall' || s.delay || !s.life) continue;
    const f = s.owner;
    const b = bullets.find(
      (q) =>
        q.owner !== f &&
        q.life &&
        !q.delay &&
        !q.field &&
        !q.pillar &&
        q.pattern !== 'wall' &&
        !(q.age < q.arm) &&
        q.y < 213 &&
        (q.beam
          ? (s.x - q.x) * q.dir >= 0 && Math.abs(s.x - q.x) < 815
          : q.speed > 0 && Math.abs(s.x - q.x) < 53),
    );
    if (!b && s.life > 1) continue;
    if (b) b.life = 0;
    s.life = 0;
    trace(f, s.x, 73, 'shatter', 20);
    for (let j = 0; j < 3; j++)
      projectile(f, {
        pattern: 'shard',
        kind: 'shard',
        x: s.x,
        y: 61 + 51 * j,
        part: j,
        delay: 5 * j,
        dir: s.dir,
        speed: 15,
        life: 68,
        damage: 9,
        heavy: true,
      });
    fx('blast', 1.48, 0.57, s.x);
  }
}
// A mark belongs to the target, expires on its own and is removed by a burst escape.
function pawContact(f, p, a) {
  const tail = a.pose === 10 || (a.last && a.n === 'powerK');
  if (tail && p.marks) {
    const bonus = 4 + p.marks * 3;
    p.marks = p.markTTL = 0;
    extra(f, p, 'ring', 5, bonus);
    callMove(f, '环尾 · 铃响');
    fx('guard', 1.93, 0.75, p.x);
  } else if (
    !tail &&
    (['jab', 'cross', 'upper', 'airP', 'powerP', 'rush', 'dragon', 'link'].includes(a.n) ||
      (isSuper(a.n) && a.part < 3))
  ) {
    p.markTTL = 168;
    p.marks = Math.min(3, p.marks + 1);
    trace(f, p.x, p.y + 139, 'paw', 12);
  }
}
