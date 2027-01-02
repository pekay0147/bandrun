// 옆에서 본 육상 트랙(run)과 잔디 경마장(horse). swim.js가 위치와 박자를 계산하고 여기서는 그리기만 한다.
// 좌표는 발밑이 (0,0), 앞이 +x, 위가 -y.
const Land = (() => {
  const TAU = 6.2832, mix = (a, b, t) => a + (b - a) * t;
  const TOP = { me: '#ffd426', fr: '#ff5b4a', best: '#ffffff', pace: '#1d2b4f', v0: '#ff5b4a', v1: '#ffffff', v2: '#2fd073', v3: '#ff9a3d', v4: '#62d9ff' };
  const SKIN = { me: '#f0bd97', fr: '#c98d63', best: '#f3c9a8', pace: '#a87050', v0: '#c98d63', v1: '#f3c9a8', v2: '#a87050', v3: '#eeb890', v4: '#8a5a40' };
  const HAIR = { me: '#2a1d17', fr: '#1c1412', best: '#8a5a2b', pace: '#15100e', v0: '#1c1412', v1: '#8a5a2b', v2: '#15100e', v3: '#5b2f1a', v4: '#15100e' };
  const COAT = { me: ['#9a5526', '#2c1710'], fr: ['#4a2c20', '#1a100c'], best: ['#d9d6d0', '#a09c95'], pace: ['#2f2a2b', '#121011'], v0: ['#4a2c20', '#1a100c'], v1: ['#d9d6d0', '#a09c95'], v2: ['#b8783a', '#f0dfc0'], v3: ['#6f3a1e', '#24130c'], v4: ['#2f2a2b', '#121011'] };
  const dim = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
  const line = (g, w, c, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  // 두 마디 다리: 엉덩이와 발 위치에서 무릎을 구한다. bend 1이면 무릎이 앞으로, -1이면 뒤로 꺾인다.
  function knee(hx, hy, fx, fy, a, b, bend) {
    const dx = fx - hx, dy = fy - hy, d = Math.min(a + b - .01, Math.hypot(dx, dy)) || .01, t = Math.atan2(dy, dx), c = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
    return [hx + a * Math.cos(t - c * bend), hy + a * Math.sin(t - c * bend), hx + d * Math.cos(t), hy + d * Math.sin(t)];
  }

  function runner(g, s, fast) {
    const c = SKIN[s.id], top = TOP[s.id], m = s.gait, ph = s.ph, lean = .1 + m * (.06 + .1 * fast), bob = m * Math.abs(Math.sin(ph * TAU)) * 2.2;
    const hx = 0, hy = -20.5 + (1 - m) * .9 - bob, sx = hx + Math.sin(lean) * 14.5, sy = hy - Math.cos(lean) * 14.5;
    const leg = (o, far) => {
      const q = (ph + o) * TAU, sw = Math.sin(q), th = m * (.12 + .78 * sw) + (1 - m) * (far ? -.3 : .34), up = Math.cos(q), kn = m * (.2 + (up > 0 ? 1.55 * up : 0) + (sw > .2 ? .35 * sw : 0)) + (1 - m) * (far ? .12 : .3);
      const kx = hx + Math.sin(th) * 10.4, ky = hy + Math.cos(th) * 10.4, sh = th - kn, ax = kx + Math.sin(sh) * 9.6, ay = Math.min(-1.3, ky + Math.cos(sh) * 9.6), col = far ? dim(c, .78) : c;
      line(g, 5, col, hx, hy, kx, ky); line(g, 3.9, col, kx, ky, ax, ay);
      line(g, 6, far ? '#121a33' : '#1b2647', hx, hy, mix(hx, kx, .52), mix(hy, ky, .52));
      const f = sh + 1.45 - m * .25 * up; line(g, 3.1, far ? '#d5d8e0' : '#ffffff', ax - Math.sin(f) * .8, ay + .2, ax + Math.sin(f) * 4.6, ay + .2 + Math.cos(f) * 4.2);
    };
    const armed = (o, far) => {
      const w = Math.sin((ph + o) * TAU), a = m * (-.1 + .85 * w) + (1 - m) * (far ? .45 : -.5), el = m * 1.65 + (1 - m) * 1.1, ex = sx + Math.sin(a) * 7.2, ey = sy + 1.4 + Math.cos(a) * 7.2, col = far ? dim(c, .78) : c;
      line(g, 3.5, col, sx, sy + 1.4, ex, ey, ex + Math.sin(a + el) * 6.8, ey + Math.cos(a + el) * 6.8);
    };
    armed(0, true); leg(.5, true); leg(0, false);
    // 몸통: 어깨가 넓고 허리로 좁아진다
    g.save(); g.translate(hx, hy); g.rotate(lean); g.beginPath(); g.moveTo(-3.3, 1.5); g.bezierCurveTo(-3.4, -5, -5.6, -9, -4.2, -14); g.quadraticCurveTo(0, -17, 4, -14); g.bezierCurveTo(5.8, -9, 3.5, -5, 3.3, 1.5); g.closePath(); g.fillStyle = top; g.fill(); g.clip(); g.fillStyle = '#0000001c'; g.fillRect(-6, -18, 4.2, 22); g.restore();
    armed(.5, false);
    // 머리
    const nx = sx + Math.sin(lean) * 5.6, ny = sy - 5.8; line(g, 3.6, dim(c, .9), sx, sy, nx, ny); g.fillStyle = c; g.beginPath(); g.ellipse(nx + .8, ny - 1.6, 3.9, 4.4, .1, 0, 7); g.fill();
    g.fillStyle = HAIR[s.id]; g.beginPath(); g.moveTo(nx + 4, ny - 4.6); g.bezierCurveTo(nx + 2, ny - 8.2, nx - 5, ny - 7.4, nx - 4.1, ny - .4); g.bezierCurveTo(nx - 3, ny + .2, nx - 2, ny - 1.4, nx - 1.3, ny - 3.2); g.quadraticCurveTo(nx + 1.4, ny - 3.4, nx + 4, ny - 4.6); g.fill();
    line(g, 1.5, top === '#ffffff' ? '#2344ff' : top, nx - 3.7, ny - 3, nx + 4.3, ny - 4.2);
  }

  function horse(g, s, fast) {
    const [coat, dark] = COAT[s.id], top = TOP[s.id], c = SKIN[s.id], m = s.gait, ph = s.ph, q = ph * TAU;
    const up = m * (1.6 + 1.6 * Math.sin(q + 1)) + (1 - m) * 2, tilt = m * .075 * Math.sin(q);
    // 몸통이 흔들려도 다리가 붙어 있도록 관절 위치를 함께 돌린다
    const at = (x, y) => [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt) - up];
    const leg = (x, y, o, hind, far) => {
      const r = (ph + o) * TAU, [hx, hy] = at(x, y), rest = x + (hind ? -2.5 : .8) + (far ? 2.4 : 0), lift = Math.max(0, Math.sin(r));
      const fx = mix(rest, x + (hind ? 1 : 3) + 13.5 * -Math.cos(r), m), fy = -1.2 - m * lift * 8.5, col = far ? dim(coat, .72) : coat;
      const [kx, ky, ex, ey] = knee(hx, hy, fx, fy, hind ? 9.6 : 9.2, hind ? 10.4 : 9.6, hind ? -1 : 1);
      line(g, hind ? 6 : 5, col, hx, hy, mix(hx, kx, .7), mix(hy, ky, .7)); line(g, 3.7, col, mix(hx, kx, .5), mix(hy, ky, .5), kx, ky); line(g, 2.7, col, kx, ky, ex, ey);
      line(g, 3, dark, mix(kx, ex, .72), mix(ky, ey, .72), ex, ey); line(g, 3.2, dim(dark, .7), ex - .2, ey, ex + 1.4, ey + .3);
    };
    leg(-12.5, -17, .1, true, true); leg(10.5, -16.5, .52, false, true);
    g.save(); g.translate(0, -up); g.rotate(tilt);
    // 꼬리
    const fl = m * (5 + 4 * fast), w = Math.sin(q - 1) * 2 * m; g.fillStyle = dark; g.beginPath(); g.moveTo(-17, -25.5); g.bezierCurveTo(-22 - fl, -28 + w, -23 - fl * 1.6, -19 + w - fl * .5, -22.5 - fl * 2, -9 - fl * 1.3 + w); g.bezierCurveTo(-20 - fl, -12 - fl + w, -18.5 - fl * .5, -18, -16.6, -22); g.closePath(); g.fill();
    // 몸통, 목, 머리를 한 덩어리로
    const nod = m * 1.8 * Math.sin(q + 2.4) + s.hit * 4 * Math.sin(s.hit * 9), hx = mix(23, 28, m * .8), hy = mix(-39, -33.5, m * .8) + nod;
    g.fillStyle = coat; g.beginPath(); g.moveTo(-17.5, -22); g.bezierCurveTo(-17, -28.5, -9, -28.4, -4, -26.4); g.bezierCurveTo(1, -25.4, 5, -27.8, 8, -28.2); g.bezierCurveTo(13, -31, hx - 8, hy - 2.5, hx - 3, hy - 3.2);
    g.lineTo(hx - 2.2, hy - 6.4); g.lineTo(hx - .1, hy - 3.3); g.bezierCurveTo(hx + 3.5, hy - 1.6, hx + 7, hy + 3.4, hx + 8.6, hy + 5.8); g.bezierCurveTo(hx + 9.4, hy + 8.2, hx + 6.8, hy + 9.4, hx + 5, hy + 8.2); g.bezierCurveTo(hx + 2.5, hy + 6.3, hx + .6, hy + 6, hx - 1.8, hy + 5.2);
    g.bezierCurveTo(hx - 5, hy + 8.4, 15.5, -21, 14.2, -16.8); g.bezierCurveTo(12, -12.6, 6, -12.4, 1, -13); g.bezierCurveTo(-5, -13.8, -9, -15.4, -12, -14); g.bezierCurveTo(-16.5, -13, -18, -17, -17.5, -22); g.closePath(); g.fill();
    g.save(); g.clip(); g.fillStyle = '#00000020'; g.beginPath(); g.ellipse(-1, -11.5, 18, 5, 0, 0, 7); g.fill(); g.restore();
    // 갈기, 눈, 굴레와 고삐
    g.fillStyle = dark; g.beginPath(); g.moveTo(hx - 1.4, hy - 4); g.bezierCurveTo(hx - 7, hy - 5.4 - m * 1.5, 14, -33.5 - m * 2, 8, -28.6); g.bezierCurveTo(12, -27, hx - 9, hy + 2, hx - 1.4, hy - 2); g.closePath(); g.fill();
    g.fillStyle = '#120c0a'; g.beginPath(); g.arc(hx + 2.1, hy + .5, .85, 0, 7); g.fill();
    line(g, 1, '#1a1210', hx + 4.6, hy + 1.4, hx + 3.2, hy + 6.4); line(g, 1, '#1a1210', hx - .8, hy - 2.6, hx + .2, hy + 5); line(g, .9, '#1a1210', hx + 3.6, hy + 5, 11.5, -32.5);
    // 안장 깔개
    g.fillStyle = top; g.beginPath(); g.moveTo(-6.5, -27.2); g.quadraticCurveTo(-1, -25.2, 4, -27); g.lineTo(3.4, -19.2); g.quadraticCurveTo(-1, -18, -6.2, -19.6); g.closePath(); g.fill(); line(g, 2.6, '#3a241a', -5, -27.3, 2.6, -26.8);
    g.restore();
    leg(-13, -17, 0, true, false); leg(11, -16.5, .42, false, false);
    // 기수: 달리면 몸을 낮춘다
    g.save(); g.translate(0, -up - m * 1.2); g.rotate(tilt * .4); const sx = mix(-.5, 6.2, m), sy = mix(-41.5, -38.2, m), px = mix(-2, -5, m), py = mix(-29, -31, m);
    line(g, 4.2, '#f4f4f2', px, py, 3, -25.6); line(g, 3.2, '#1a1413', 3, -25.6, -.8, -19.2, 2, -18.8);
    line(g, 6.6, top, px, py - .6, sx, sy + 2); line(g, 3, dim(top, .86), sx, sy + 2.2, mix(4, 7.6, m), mix(-34.4, -32.6, m)); line(g, 2.6, c, mix(4, 7.6, m), mix(-34.4, -32.6, m), 11.2, -32.4);
    const x = sx + mix(.6, 3.4, m), y = sy - mix(5, 3.4, m); g.fillStyle = c; g.beginPath(); g.arc(x + .5, y + .6, 3.3, 0, 7); g.fill(); g.fillStyle = top === '#ffffff' ? '#2344ff' : top; g.beginPath(); g.arc(x, y - .3, 3.9, Math.PI * .93, TAU + .12); g.closePath(); g.fill(); line(g, 1.5, '#15100e', x + 2.4, y, x + 6, y + .5);
    g.restore();
  }

  function ground(o, kind) {
    const { g, W, H, L, R, n, h, dark } = o, a = L, b = W - R;
    if (kind === 'run') {
      for (let i = 0; i < n; i++) { g.fillStyle = dark ? (i % 2 ? '#43378c' : '#4a3d98') : (i % 2 ? '#8d7ce6' : '#9787ec'); g.fillRect(0, h * i, W, h); }
      g.fillStyle = dark ? '#ffffff12' : '#ffffff26'; for (let i = 1; i < 10; i++) g.fillRect(a + 34 + (b - a - 62) * i / 10 + 26, 0, 1.5, H);
      g.fillStyle = dark ? '#ffffffa6' : '#ffffffe6'; for (let i = 1; i < n; i++) g.fillRect(a, h * i - 1, b - a, 2);
      g.fillStyle = '#ffffffd9'; g.fillRect(a + 52, 0, 3, H);
    } else {
      for (let x = a, i = 0; x < b; x += 46, i++) { g.fillStyle = dark ? (i % 2 ? '#1c5a35' : '#20643b') : (i % 2 ? '#58b368' : '#63be72'); g.fillRect(x, 0, 46, H); }
      for (let i = 0; i < n; i++) { const y = h * (i + 1); g.fillStyle = dark ? '#00000030' : '#1b6b3326'; g.fillRect(a, y - h * .2, b - a, h * .2); }
      g.strokeStyle = dark ? '#d5ded8' : '#ffffff'; for (let i = 1; i < n; i++) { const y = h * i; g.lineWidth = 2; g.beginPath(); g.moveTo(a, y - 5); g.lineTo(b, y - 5); for (let x = a + 23; x < b; x += 46) { g.moveTo(x, y - 5); g.lineTo(x, y + 1); } g.stroke(); }
    }
    // 체크무늬 결승선
    const q = 5; for (let y = 0, j = 0; y < H; y += q, j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#15151a' : '#ffffff'; g.fillRect(b - 12 + i * q, y, q, q); }
  }
  const KIND = { run: { step: .3, size: 59, dust: ['#ffffff', '#ffffff'] }, horse: { step: .22, size: 60, dust: ['#3d8f4f', '#7a5a38'] } };
  function figure(g, s, x, y, k, kind, still, time) {
    g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = '#00000030'; g.beginPath(); g.ellipse(kind === 'run' ? 1 : 0, .6, kind === 'run' ? 9 : 21, 2.2, 0, 0, 7); g.fill();
    if (s.hit && !still) g.rotate(s.hit * .1 * Math.sin(time * 34)); g.lineCap = g.lineJoin = 'round';
    (kind === 'run' ? runner : horse)(g, s, Math.min(1, s.v / 40)); g.restore();
  }
  return { KIND, ground, figure };
})();
