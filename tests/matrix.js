(() => {
  const roster = FIGHTERS.length,
    gamesPerLevel = roster * (roster - 1);
  let totals = [],
    flags = [],
    games = 0,
    peak = 0,
    seed = 24,
    t = 0;
  const rnd = Math.random;
  Math.random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  pref.sound = false;
  for (let lv = 0; lv < 5; lv++) {
    let victories = 0,
      combos = 0,
      timeouts = 0,
      duration = 0;
    for (let idx = 0; idx < gamesPerLevel; idx++) {
      let hero = idx % roster;
      choose(0);
      Object.assign(pref, { lv, who: hero, cpu: (hero + Math.floor(idx / roster) + 1) % roster });
      start();
      games++;
      for (let i = 0; i < 10000; i++) {
        if (state === 'play' && !hitstop && !superCut) {
          let [f, p] = fs,
            d = Math.abs(f.x - p.x);
          let keys = pads[0].keys;
          keys.clear();
          if (d > 165) keys.set(1, p.x > f.x ? 'right' : 'left');
          if (d <= 180 && tick % 9 === 0) {
            press('P');
            chargeRelease('P');
          }
          if (f.energy >= 100 && d < 205 && tick % 20 === 0) press('U');
        }
        simulate();
        t++;
        peak = Math.max(peak, particles.length);
        if (
          fs.some(
            (f) =>
              !(
                Number.isFinite(f.x) &&
                Number.isFinite(f.y) &&
                f.hp >= 0 &&
                f.hp <= HP &&
                f.energy <= 100 &&
                f.energy >= 0 &&
                Math.abs(f.x) <= 505
              ),
          )
        )
          throw new Error(JSON.stringify([lv, hero, tick, fs]));
        if (state === 'end') {
          if (over === 0) victories++;
          combos += stats[0].chain;
          duration += tick;
          timeouts += Number(timeout);
          break;
        }
        if (i === 9999) flags.push([lv, hero]);
      }
    }
    totals.push([
      lv,
      victories,
      (duration / (60 * gamesPerLevel)).toFixed(1),
      timeouts,
      (combos / gamesPerLevel).toFixed(2),
    ]);
  }
  Math.random = rnd;
  return { games, t, totals, flags, peak };
})();
