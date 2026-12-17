// 見本の部屋：ボタンを押すとお祝いが1件届いて、家具がふえる。家族は床を歩く（アプリと同じ絵と動き）
(() => {
  const D = window.HOUSE, cv = document.getElementById('room'), log = document.getElementById('log'), btn = document.getElementById('add');
  const g = cv.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let n = 1, tick = 0, drop = 0;

  const sprite = (s, x, y, flip) => s.map.forEach((row, j) => [...row].forEach((ch, i) => {
    const c = s.colors[ch];
    if (c) { g.fillStyle = c; g.fillRect(x + (flip ? row.length - 1 - i : i), y + j, 1, 1); }
  }));
  // 左右を行ったり来たりする。たまに止まる
  const walk = (m) => {
    const span = m.max - m.min, len = span + m.rest, t = (tick + m.phase) % (len * 2);
    const back = t >= len, u = Math.min(t % len, span);
    return { x: back ? m.max - u : m.min + u, back, moving: t % len < span };
  };
  const draw = () => {
    D.room.forEach(([x, y, w, h, c]) => { g.fillStyle = c; g.fillRect(x, y, w, h); });
    D.gifts.slice(0, n).forEach((f, i) => sprite(f, f.x, f.y - (i === n - 1 ? drop : 0)));
    D.family.forEach(m => {
      const w = still.matches ? { x: m.home, back: false, moving: false } : walk(m);
      const up = !still.matches && (w.moving ? tick % 2 : (tick >> 1) % 2);
      const h = m.map.length;
      sprite({ map: m.map.slice(0, -1), colors: m.colors }, w.x, m.foot - h - up, w.back);
      sprite({ map: m.map.slice(-1), colors: m.colors }, w.x, m.foot - 1, w.back);
    });
  };
  const say = () => {
    const f = D.gifts[n - 1];
    log.textContent = `${f.from}から、${f.kind}の${f.what}。「${f.name}」が届きました。（記録 ${n}件）`;
    btn.textContent = n < D.gifts.length ? 'お祝いを記録してみる' : 'はじめから見る';
  };
  btn.addEventListener('click', () => {
    n = n < D.gifts.length ? n + 1 : 1;
    drop = still.matches ? 0 : 6;
    say(); draw();
  });
  say(); draw();
  setInterval(() => { if (document.hidden || still.matches) return; tick++; draw(); }, 250);
  setInterval(() => { if (drop > 0) { drop--; draw(); } }, 45);
})();
