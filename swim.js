// 경주 화면. 수영장은 여기서 위에서 내려다본 모습으로 그리고, 달리기와 승마는 land.js가 그린다. 키를 칠 때마다 내 선수가 움직인다. 움직임이 없으면 그리기를 멈춘다.
const Swim = (() => {
  const CAP = { me: '#ffd426', fr: '#ff5b4a', best: '#ffffff', pace: '#123a5c', v0: '#ff5b4a', v1: '#ffffff', v2: '#37d67a', v3: '#ff9a3d', v4: '#c9a2ff' }, SUIT = { me: '#1b2fd0', fr: '#8f1d2c', best: '#33475c', pace: '#0c2740', v0: '#8f1d2c', v1: '#33475c', v2: '#0c5a3a', v3: '#7a3410', v4: '#4b2a8c' };
  const SKIN = { me: '#f0bd97', fr: '#c98d63', best: '#f3c9a8', pace: '#a87050', v0: '#c98d63', v1: '#f3c9a8', v2: '#a87050', v3: '#eeb890', v4: '#8a5a40' };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let cv, g, W, H, L, R, sw = [], drops = [], rings = [], raf = 0, last = 0, awake = 0, time = 0, dark = false, land = null, kind = 'swim', STEP = .17;
  const ro = new ResizeObserver(() => { size(); wake(200); });
  function size() {
    if (!cv) return; const r = cv.getBoundingClientRect(); if (!r.width) return;
    const d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
    L = W < 560 ? 58 : 84; R = W < 560 ? 44 : 64;
    const m = getComputedStyle(document.body).backgroundColor.match(/\d+/g); dark = m && +m[0] < 90;
  }
  function mount(canvas, racers, view = 'swim') {
    kind = view; land = Land.KIND[kind] || null; STEP = land ? land.step : .17;
    ro.disconnect(); cv = canvas; g = cv.getContext('2d'); drops = []; rings = [];
    sw = racers.map(r => ({ id: r.id, p: 0, x: 0, ph: 0, to: 0, v: 0, hit: 0, gait: 0, moved: -1e4 })); ro.observe(cv); size(); wake(200);
  }
  function update(list) { list.forEach((r, i) => { const s = sw[i]; if (!s) return; s.p = r.p; if (s.id !== 'me' && r.n * STEP !== s.to) { s.to = r.n * STEP; s.moved = performance.now(); } }); wake(1200); }
  function stroke(ok) { const s = sw[0]; if (!s) return; s.moved = performance.now(); if (ok) s.to += STEP; else { s.hit = 1; s.slip = true; } wake(1200); }
  function wake(ms) { awake = Math.max(awake, performance.now() + ms); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  const lane = () => H / sw.length, px = s => L + 34 + s.x * (W - L - R - 62);
  function splash(x, y, n, f) { if (still.matches) return; for (let i = 0; i < n && drops.length < 160; i++) { const a = Math.random() * 6.3, v = (8 + Math.random() * 26) * f; drops.push({ x, y, vx: Math.cos(a) * v - 10, vy: Math.sin(a) * v, r: .7 + Math.random() * 1.5 * f, t: 0, d: .35 + Math.random() * .4 }); } }
  // 발이 땅을 찰 때 뒤로 튀는 먼지와 잔디
  function dust(s, oph, y, k) {
    const kick = Math.floor(s.ph * 2) > Math.floor(oph * 2), n = s.slip ? 14 : kick ? (kind === 'horse' ? 4 : 2) : 0; s.slip = false; if (still.matches) return;
    for (let i = 0; i < n && drops.length < 160; i++) drops.push({ x: px(s) - (kind === 'horse' ? 14 : 3) * k, y, vx: -12 - Math.random() * 46, vy: -10 - Math.random() * 42, r: (.8 + Math.random() * 1.1) * k, t: 0, d: .3 + Math.random() * .3, c: land.dust[i % 2], g: 170 });
  }
  function frame(now) {
    raf = 0; if (!cv || !cv.isConnected || !cv.offsetParent) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; time += dt;
    const h = lane(), k = Math.min(1.35, h / (land ? land.size : 46));
    sw.forEach((s, i) => {
      const ox = s.x, oph = s.ph, y = h * (i + .5);
      s.x += (s.p - s.x) * (still.matches ? 1 : 1 - Math.exp(-dt * 5)); s.ph += (s.to - s.ph) * (1 - Math.exp(-dt * 11));
      s.v += ((s.x - ox) * W / Math.max(dt, .001) - s.v) * .08; s.hit = Math.max(0, s.hit - dt * 3);
      s.gait += ((now - s.moved < 420 ? 1 : 0) - s.gait) * (1 - Math.exp(-dt * 9)); // 멈추면 다리를 모으고 선다
      if (land) { dust(s, oph, h * (i + 1) - 6, k); return; }
      if (Math.floor(s.ph * 2) > Math.floor(oph * 2)) splash(px(s) + 25 * k, y + (Math.floor(s.ph * 2) % 2 ? 8 : -8) * k, 5, .8 * k);
      if (s.v > 3 && Math.random() < .5) splash(px(s) - 31 * k, y, 1, .55 * k);
      if (s.slip) { s.slip = false; splash(px(s) + 12 * k, y, 18, 1.7 * k); if (!still.matches) rings.push({ x: px(s) + 10 * k, y, t: 0 }); }
    });
    drops = drops.filter(d => (d.t += dt) < d.d); drops.forEach(d => { d.x += d.vx * dt; d.y += d.vy * dt; d.vx *= .95; d.vy = d.vy * .95 + (d.g || 0) * dt; });
    rings = rings.filter(r => (r.t += dt) < .7);
    draw(h, k); if (now < awake) raf = requestAnimationFrame(frame);
  }
  function draw(h, k) {
    if (land) { Land.ground({ g, W, H, L, R, n: sw.length, h, dark }, kind); sw.forEach((s, i) => Land.figure(g, s, px(s), h * (i + 1) - 6, k, kind, still.matches, time)); drops.forEach(d => { g.globalAlpha = .85 * (1 - d.t / d.d); g.fillStyle = d.c; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); }); g.globalAlpha = 1; return deck(h); }
    const wg = g.createLinearGradient(0, 0, 0, H); wg.addColorStop(0, dark ? '#0f5f9c' : '#35b3ea'); wg.addColorStop(1, dark ? '#0b4580' : '#1795dc');
    g.fillStyle = wg; g.fillRect(0, 0, W, H);
    // 바닥 레인 표시
    g.fillStyle = dark ? '#06305c66' : '#0a62a84d';
    sw.forEach((_, i) => { const y = h * (i + .5); g.fillRect(L + 22, y - 3, W - L - R - 44, 6); g.fillRect(L + 22, y - 11, 5, 22); g.fillRect(W - R - 27, y - 11, 5, 22); });
    // 물결에 비친 빛
    g.lineWidth = 1.6; g.strokeStyle = dark ? '#8fd4ff24' : '#ffffff42'; g.beginPath();
    for (let j = 0, n = Math.ceil(H / 15); j <= n; j++) for (let c = 0, step = 150; c < W / step + 1; c++) {
      const x0 = c * step + (j % 2) * 74 + Math.sin(time * .5 + j) * 9, y = j * 15 + 5, w = 46 + 26 * Math.sin(j * 2.1 + c * 1.7);
      g.moveTo(x0, y); g.bezierCurveTo(x0 + w * .3, y - 5 - 2 * Math.sin(time * 1.3 + c), x0 + w * .6, y + 5 + 2 * Math.sin(time * 1.1 + j), x0 + w, y);
    }
    g.stroke();
    // 레인 로프
    for (let i = 1; i < sw.length; i++) for (let x = L + 3, n = 0; x < W - R - 6; x += 10, n++) {
      const end = x < L + 90 || x > W - R - 96; g.fillStyle = end ? '#f2493d' : n % 4 < 2 ? '#ffffff' : '#1f5fe0'; g.beginPath(); g.roundRect(x, h * i - 2.5, 8, 5, 2.5); g.fill();
    }
    sw.forEach((s, i) => swimmer(s, px(s), h * (i + .5), k));
    g.fillStyle = '#ffffffe0'; drops.forEach(d => { g.globalAlpha = 1 - d.t / d.d; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill(); });
    g.globalAlpha = 1; rings.forEach(r => { g.strokeStyle = `rgba(255,255,255,${.8 - r.t})`; g.lineWidth = 2; g.beginPath(); g.ellipse(r.x, r.y, 10 + r.t * 46, 7 + r.t * 26, 0, 0, 7); g.stroke(); });
    deck(h);
  }
  // 양쪽 이름표와 속도 칸
  function deck(h) {
    g.fillStyle = dark ? '#222226' : '#ffffff'; g.fillRect(0, 0, L, H); g.fillRect(W - R, 0, R, H);
    g.fillStyle = dark ? '#3a3a42' : '#dfe5ea'; g.fillRect(L - 4, 0, 4, H); if (!land) { g.fillStyle = '#ffd426'; g.fillRect(W - R, 0, 4, H); }
    g.fillStyle = dark ? '#3a3a42' : '#e8ecef'; for (let i = 1; i < sw.length; i++) { g.fillRect(0, h * i - .5, L, 1); g.fillRect(W - R + 4, h * i - .5, R, 1); }
  }
  // 자유형: 손은 앞으로 뻗었다가(0) 물속으로 당기고(0~.5) 물 밖 바깥쪽으로 돌아온다(.5~1)
  function arm(side, t, color, over) {
    t -= Math.floor(t); const pull = t < .5; if (pull === over) return;
    const u = pull ? t * 2 : t * 2 - 1, e = (1 - Math.cos(u * Math.PI)) / 2, b = Math.sin(u * Math.PI);
    const x = pull ? 27 - 37 * e : -10 + 37 * e, y = side * (pull ? 6 + 3 * b : 7 + 12 * b), ex = (7 + x) / 2 + (pull ? 1 : -3 * b), ey = side * (pull ? 8 + 4 * b : 9 + 9 * b);
    g.globalAlpha = pull ? .55 : 1; g.strokeStyle = color; g.lineWidth = 4.4; g.beginPath(); g.moveTo(7, side * 6.5); g.quadraticCurveTo(ex, ey, x, y); g.stroke(); g.globalAlpha = 1;
  }
  function swimmer(s, x, y, k) {
    const c = SKIN[s.id], fast = Math.min(1, s.v / 40), ready = s.to === 0;
    g.save(); g.translate(x, y + (still.matches ? 0 : Math.sin(time * 2 + y) * .8)); g.scale(k, k); g.rotate(Math.sin(s.ph * 6.283) * .05 + s.hit * Math.sin(time * 40) * .07); g.lineCap = 'round';
    // 물살
    if (fast > .05) for (const d of [-1, 1]) { const w = g.createLinearGradient(8, 0, -74, 0); w.addColorStop(0, `rgba(255,255,255,${.5 * fast})`); w.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = w; g.lineWidth = 2; g.beginPath(); g.moveTo(14, d * 7); g.quadraticCurveTo(-22, d * 10, -74, d * 17); g.stroke(); }
    g.fillStyle = '#04305a33'; g.beginPath(); g.ellipse(-3, 4, 25, 8, 0, 0, 7); g.fill();
    // 다리
    const kick = Math.sin(s.ph * 18.85) * 1.8; g.strokeStyle = c; g.globalAlpha = .85;
    for (const d of [-1, 1]) { g.lineWidth = 4.6; g.beginPath(); g.moveTo(-14, d * 2.7); g.quadraticCurveTo(-23, d * 3.4 + kick * d * .5, -32, d * 2.8 + kick * d); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(-32, d * 2.8 + kick * d); g.lineTo(-37, d * 3.4 + kick * d); g.stroke(); }
    g.globalAlpha = 1;
    const a = ready ? [.001, .001] : [s.ph, s.ph + .5];
    arm(-1, a[0], c, false); arm(1, a[1], c, false);
    // 몸통과 수영복
    const body = () => { g.beginPath(); g.moveTo(11, -5); g.bezierCurveTo(9, -9.5, 2, -8.5, -4, -6.2); g.bezierCurveTo(-9, -4.8, -14, -6, -17, -4.4); g.lineTo(-17, 4.4); g.bezierCurveTo(-14, 6, -9, 4.8, -4, 6.2); g.bezierCurveTo(2, 8.5, 9, 9.5, 11, 5); g.closePath(); };
    body(); g.fillStyle = c; g.fill(); g.save(); body(); g.clip(); g.fillStyle = SUIT[s.id]; g.fillRect(-19, -8, 12, 16); g.fillStyle = '#00000014'; g.fillRect(-20, 1.5, 34, 9); g.restore();
    g.strokeStyle = '#0000001f'; g.lineWidth = 1; g.beginPath(); g.moveTo(5, 0); g.lineTo(-6, 0); g.stroke();
    arm(-1, a[0], c, true); arm(1, a[1], c, true);
    // 수모와 물안경 끈
    g.fillStyle = c; g.beginPath(); g.arc(14.5, 0, 5.2, 0, 7); g.fill(); g.fillStyle = CAP[s.id]; g.beginPath(); g.ellipse(15, 0, 6.3, 5.7, 0, 0, 7); g.fill();
    g.strokeStyle = s.id === 'pace' ? '#ffffffa0' : '#12263a'; g.lineWidth = 1.3; g.beginPath(); g.ellipse(15.5, 0, 2.2, 5.6, 0, -1.5, 1.5); g.stroke(); g.fillStyle = '#ffffff80'; g.beginPath(); g.ellipse(13, -2.6, 2.2, 1.1, -.4, 0, 7); g.fill();
    g.restore();
  }
  return { mount, update, stroke };
})();
