(() => {
  const check = (v, msg) => {
    if (!v) throw Error(msg);
  };
  function setup(id, other = id === 12 ? 11 : 12, d = 416) {
    choose(2);
    pref.who = id;
    pref.cpu = other;
    start();
    state = 'play';
    fs[0].x = -d / 2;
    fs[1].x = d / 2;
    fs[0].energy = 100;
    return fs;
  }
  function advance(n) {
    for (let j = 0; j < n; j++) simulate();
  }
  const stylesSeen = new Set();
  for (let id = 0; id < FIGHTERS.length; id++) {
    const [a, b] = setup(id);
    castGroup(a, 'charged');
    stylesSeen.add(bullets[0].pattern);
    advance(180);
    check(b.hp < HP, '蓄力气功没有命中 ' + id);
    check(bullets.length === 0, '弹道未回收 ' + id);
  }
  check(stylesSeen.size === FIGHTERS.length, '蓄力气功重复');
  {
    const [a, b] = setup(11, 12, 164);
    attack(a, 'spin');
    attack(b, 'jab');
    advance(11);
    check(a.atk?.revenge && a.hp === HP && b.stun > 0, '警棍近战反制');
    advance(76);
    check(b.hp < HP, '警棍未追击');
  }
  {
    const [a, b] = setup(11, 12, 191);
    attack(a, 'spin');
    castGroup(b, 'basic');
    advance(5);
    check(
      bullets.some((s) => s.owner === a && s.kind === 'reflected'),
      '警棍未反射',
    );
  }
  {
    const [a, b] = setup(12, 11, 140);
    attack(a, 'jab');
    advance(25);
    check(b.marks === 1, '爪印未产生');
    attack(a, 'kick');
    advance(16);
    check(!b.marks && traces.some((s) => s.type === 'ring'), '尾扫未引爆');
  }
  {
    const [a, b] = setup(7, 0);
    castGroup(a, 'charged');
    castGroup(b, 'basic');
    advance(22);
    check(
      !bullets.some((s) => s.owner === b) && bullets.some((s) => s.pattern === 'shard'),
      '冰墙没有阻挡飞行物',
    );
    check(a.hp === HP, '冰墙后仍受到伤害');
  }
  {
    const [a, b] = setup(11, 12, 288);
    castGroup(a, 'cordon');
    advance(12);
    check(b.hp === HP, '警示阶段提前命中');
    advance(3);
    check(b.hp < HP && b.stun > 20, '越线未触发');
  }
  return stylesSeen.size;
})();
