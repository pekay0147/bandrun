{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const clean = w => w.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

// ---------- 저장 ----------
const KEY = 'bandrun1';
const DB = { xp: 0, runs: [], best: {}, hit: {}, miss: {}, bad: {}, own: '', set: { kind: 'r', i: 0, topic: 'env', secs: 0, blind: false, pace: 40, view: 'swim' } };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) Object.assign(DB, o, { set: { ...DB.set, ...o.set } }); } catch {}
let live = null; // 실시간 대결 중이면 {set: 원래 설정}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(live ? { ...DB, set: live.set } : DB)); } catch {} Cloud.touch(); };
const S = DB.set;
if (S.kind === 'f' || S.kind === 'd') S.kind = 'r';

// ---------- 글 만들기 ----------
const GLOSS = {};
[...READING, ...WRITING].forEach(p => Object.assign(GLOSS, p.gloss));
const ENTRIES = Object.values(VOCAB).flatMap(v => v[1]);
ENTRIES.forEach(([w, ko]) => GLOSS[w] = ko);
const normal = t => t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/\s+/g, ' ').trim();
function shuffle(list, seed) { // 같은 시드면 친구와 같은 순서가 나온다
  const a = [...list];
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const WORDS = Object.fromEntries(ENTRIES);
// 같은 단어도 글마다 뜻이 다르므로 그 글의 뜻풀이를 먼저 쓴다
const plain = (t, own = GLOSS) => normal(t).split(' ').map(x => { const w = clean(x), g = Object.hasOwn(own, w) ? own[w] : Object.hasOwn(WORDS, w) && WORDS[w]; return { t: x, g: g ? w + ' ' + g : undefined }; });
const phrases = list => list.flatMap(([w, ko, ph]) => ph.split(' ').map((x, i, a) => ({ t: x + (i === a.length - 1 ? ',' : ''), g: w + ' ' + ko, blindG: ko, head: x === w })));
function weakKeys() {
  return Object.keys(DB.hit).filter(c => /[a-z]/.test(c) && DB.hit[c] >= 8 && DB.miss[c] > 0)
    .map(c => [c, DB.miss[c] / DB.hit[c]]).sort((a, b) => b[1] - a[1]).slice(0, 5);
}
function weakList() {
  const k = Object.fromEntries(weakKeys());
  return ENTRIES.map(e => [e, [...e[2]].reduce((s, c) => s + (k[c] || 0), 0) / e[2].length + (DB.bad[e[0]] ? 1 : 0)])
    .sort((a, b) => b[1] - a[1]).slice(0, 10).map(x => x[0]);
}
let seed = 1 + Math.floor(Math.random() * 1e6), friend = null, customText = DB.own;
function build() {
  const min = S.secs * 3; let words = [], n = 0;
  const fill = f => { do words.push(...f(n++)); while (words.length < min); };
  if (S.kind === 'r' || S.kind === 'e') { const L = S.kind === 'r' ? READING : WRITING; fill(k => { const p = L[(S.i + k) % L.length]; return plain(p.text, p.gloss); }); }
  else if (S.kind === 'v') fill(k => phrases(shuffle(friend?.old ? VOCAB[S.topic][1].slice(0, 12) : VOCAB[S.topic][1], seed + k).slice(0, 10)));
  else if (S.kind === 'd') fill(() => phrases(weakList()));
  else fill(() => plain(customText));
  words.at(-1).t = words.at(-1).t.replace(/,$/, '');
  return words;
}
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
const bestKey = () => [S.kind, S.kind === 'v' ? S.topic + (S.blind ? 'b' : '') : S.kind === 'c' ? hash(customText) : S.i, S.secs].join('_');

// ---------- 경주 상태 ----------
let R, timer;
const ghostAt = (g, t) => { // g = {d: 걸린 초, c: 2초 간격 누적 글자 수, n: 최종 글자 수}
  if (t >= g.d) return g.n;
  const i = Math.floor(t / 2), a = i ? g.c[i - 1] ?? g.n : 0, b = g.c[i] ?? g.n, t0 = i * 2, t1 = g.c[i] === undefined ? g.d : t0 + 2;
  return a + (b - a) * Math.min(1, (t - t0) / Math.max(.1, t1 - t0));
};
const wpmOf = g => Math.round(g.n / 5 / (g.d / 60));
function reset() {
  clearInterval(timer); document.body.classList.remove('typing');
  const words = build();
  R = { words, typed: '', keys: 0, good: 0, start: 0, done: false, samples: [], wrong: new Set(), at: 0, total: words.reduce((s, w) => s + w.t.length + 1, -1), best: DB.best[bestKey()] };
  $('inp').value = ''; $('result').hidden = true; $('play').hidden = false;
  $('text').innerHTML = words.map(() => '<span class="w"></span>').join(' ') + '<div id="caret"></div>';
  words.forEach((_, i) => drawWord(i));
  $('text').scrollTo({ top: 0, behavior: 'instant' });
  $('clock').textContent = S.secs; $('acc').textContent = 100;
  $('hint').textContent = '글자를 입력하면 바로 출발합니다.';
  $('next').textContent = S.kind === 'v' ? '다른 단어' : '다음 지문'; $('next').hidden = S.kind === 'c' || S.kind === 'd';
  drawTrack(); drawGloss(); moveCaret();
}
function moveCaret() {
  const i = parts().length - 1, el = $('text').children[i]; if (!R.words[i]) return;
  const c = el.children[parts()[i].length];
  $('caret').style.transform = `translate(${c ? c.offsetLeft - 2 : el.offsetLeft + el.offsetWidth}px,${el.offsetTop + 2}px)`;
  const line = parseFloat(getComputedStyle($('text')).lineHeight), row = Math.round((el.offsetTop - $('text').children[0].offsetTop) / line);
  $('text').scrollTop = Math.max(0, row - 1) * line;
}
const parts = () => R.typed.split(' ');
function drawWord(i) {
  const el = $('text').children[i], w = R.words[i]; if (!el || !w) return;
  const p = parts(), now = p.length - 1, mine = p[i] ?? '', past = i < now;
  let h = '';
  for (let k = 0; k < Math.max(w.t.length, mine.length); k++) {
    const typed = k < mine.length, ok = typed && mine[k] === w.t[k];
    const ch = k >= w.t.length ? mine[k] : S.blind && S.kind === 'v' && w.head && k > 0 && !typed && !past ? '_' : w.t[k];
    h += `<i class="${typed ? ok ? 'ok' : 'no' : ''}">${esc(ch)}</i>`;
  }
  el.innerHTML = h;
  el.className = 'w' + (w.g && (S.kind !== 'v' && S.kind !== 'd' || w.head) ? ' g' : '') + (past && mine !== w.t ? ' err' : '');
}
function netChars() {
  const p = parts(); let n = 0;
  p.forEach((x, i) => {
    const t = R.words[i]?.t; if (!t) return;
    if (i < p.length - 1) { if (x === t) n += t.length + 1; }
    else { let k = 0; while (k < x.length && x[k] === t[k]) k++; n += k; }
  });
  return Math.min(n, R.total);
}
const elapsed = () => R.start ? (performance.now() - R.start) / 1000 : 0;
function drawGloss() {
  const w = R.words[parts().length - 1];
  $('gloss').textContent = w?.g ? (S.kind === 'v' && S.blind ? w.blindG : w.g) : '';
}

// ---------- 트랙 ----------
function racers() {
  if (live) return [{ id: 'me', name: '나', at: () => netChars(), wpm: () => elapsed() > 1 ? Math.round(netChars() / 5 / (elapsed() / 60)) : 0 }, ...Duel.others()];
  const a = [{ id: 'me', name: '나', at: () => netChars(), wpm: () => elapsed() > 1 ? Math.round(netChars() / 5 / (elapsed() / 60)) : 0 }];
  if (friend) a.push({ id: 'fr', name: friend.name, at: t => ghostAt(friend.g, t), wpm: () => wpmOf(friend.g) });
  if (R.best) a.push({ id: 'best', name: '내 최고', at: t => ghostAt(R.best, t), wpm: () => wpmOf(R.best) });
  if (S.pace) a.push({ id: 'pace', name: '페이스', at: t => S.pace * 5 / 60 * t, wpm: () => S.pace });
  return a;
}
const SCENES = ['swim', 'run', 'horse'];
function drawTrack() {
  R.racers = racers();
  const swim = SCENES.includes(S.view); $('track').className = swim ? 'pool' : '';
  $('track').innerHTML = (swim ? '<canvas aria-hidden="true"></canvas>' : '') + R.racers.map(r => `<div class="lane ${r.id}"><span>${esc(r.name)}</span><div class="rail"><div class="run"></div></div><b>${r.wpm()}</b></div>`).join('');
  if (swim) Swim.mount($('track').firstChild, R.racers, S.view);
  moveTrack();
}
function moveTrack() {
  const t = elapsed();
  // 시간 제한 모드의 결승선은 가장 빠른 상대보다 조금 앞에 둔다
  const goal = S.secs ? Math.max(40, ...R.racers.slice(1).map(r => r.wpm())) * 1.15 * 5 * S.secs / 60 : R.total;
  const lanes = $('track').querySelectorAll('.lane'), pos = [];
  R.racers.forEach((r, i) => {
    const n = r.at(t), p = Math.min(1, n / goal), el = lanes[i].querySelector('.run');
    el.style.width = p * 100 + '%'; pos.push({ p, n });
    if (!i || live) lanes[i].querySelector('b').textContent = r.wpm();
  });
  if (SCENES.includes(S.view)) Swim.update(pos);
}

// ---------- 입력 ----------
function tick() {
  const t = elapsed();
  while (R.samples.length < Math.floor(t / 2)) R.samples.push(netChars());
  if (S.secs && t >= S.secs) return finish(S.secs);
  if (live && t > 300) return finish(t);
  if (t > 1200) return reset();
  if (live) Duel.progress(netChars(), R.racers[0].wpm());
  $('clock').textContent = S.secs ? Math.ceil(S.secs - t) : Math.floor(t);
  moveTrack();
}
$('inp').addEventListener('input', () => {
  if (R.done) return;
  const inp = $('inp'); let v = inp.value;
  if (live && !R.start) { inp.value = ''; return; }
  if (/[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/.test(v)) { inp.blur(); inp.value = R.typed; $('hint').textContent = '한글로 입력되고 있어요. 한/영 키를 누르고 다시 시작하세요.'; setTimeout(() => { inp.value = R.typed; inp.focus(); }, 30); return; }
  v = v.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u00a0/g, ' ').replace(/^ +/, '').replace(/ {2,}/g, ' ');
  if (v.length - R.typed.length > 30) v = R.typed;
  const old = R.typed; let k = 0; while (k < v.length && v[k] === old[k]) k++;
  if (!R.start && v) { R.start = performance.now(); timer = setInterval(tick, 200); $('hint').textContent = ''; }
  const before = parts().length - 1;
  for (let i = k; i < v.length; i++) {
    const head = v.slice(0, i), wi = head.split(' ').length - 1, pos = i - (head.lastIndexOf(' ') + 1), w = R.words[wi]?.t;
    if (!w) break;
    const want = pos < w.length ? w[pos] : pos === w.length ? ' ' : '', ok = v[i] === want;
    if (SCENES.includes(S.view)) Swim.stroke(ok);
    R.keys++; if (ok) R.good++; else R.wrong.add(wi);
    const c = want.toLowerCase();
    if (/[a-z]/.test(c)) { DB.hit[c] = (DB.hit[c] || 0) + 1; if (!ok) DB.miss[c] = (DB.miss[c] || 0) + 1; }
  }
  R.typed = v; if (inp.value !== v) inp.value = v;
  const now = parts().length - 1;
  for (let i = Math.min(before, now); i <= Math.max(before, now); i++) drawWord(i);
  $('acc').textContent = R.keys ? Math.round(R.good / R.keys * 100) : 100;
  document.body.classList.add('typing');
  moveCaret(); drawGloss(); moveTrack();
  const last = R.words.length - 1;
  if (now > last || now === last && parts()[last] === R.words[last].t) finish(elapsed());
});
$('inp').addEventListener('paste', e => e.preventDefault());
$('inp').addEventListener('keydown', e => { if (/^(Arrow|Home|End|Page)/.test(e.key)) e.preventDefault(); });
$('inp').addEventListener('pointerup', () => { const n = $('inp').value.length; $('inp').setSelectionRange(n, n); });
let px = 0, py = 0;
addEventListener('pointermove', e => { if (Math.abs(e.screenX - px) + Math.abs(e.screenY - py) > 6) document.body.classList.remove('typing'); px = e.screenX; py = e.screenY; });
new ResizeObserver(() => { if (R && !$('play').hidden && !$('practice').hidden) moveCaret(); }).observe($('stage'));
document.fonts?.addEventListener('loadingdone', () => { if (R && !$('play').hidden) moveCaret(); });
addEventListener('keydown', e => {
  if (e.key === 'Tab') document.body.classList.remove('typing');
  if ($('practice').hidden || e.isComposing) return;
  if (e.key === 'Escape' && live) return;
  if (e.key === 'Escape') { e.preventDefault(); reset(); $('inp').focus(); return; }
  const a = document.activeElement;
  if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey && !$('play').hidden && (a === document.body || a.tagName === 'BUTTON' || a.tagName === 'A')) $('inp').focus();
});

// ---------- 결과 ----------
const level = () => Math.floor(Math.sqrt(DB.xp / 60)) + 1;
function streak() {
  const days = new Set(DB.runs.map(r => r.day)), d = new Date(); let n = 0;
  if (!days.has(day(d))) d.setDate(d.getDate() - 1);
  while (days.has(day(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function drawLevel() { const l = level(), a = 60 * (l - 1) ** 2, b = 60 * l ** 2; $('level').innerHTML = `<b>레벨 ${l}</b><i style="--p:${(DB.xp - a) / (b - a) * 100}%"></i><span>다음까지 ${b - DB.xp} XP</span>${streak() > 1 ? `<span>${streak()}일 연속</span>` : ''}`; }
function finish(d) {
  clearInterval(timer); d = Math.max(d, 1);
  const n = netChars(); moveTrack(); R.done = true;
  document.body.classList.remove('typing');
  const g = { d: +d.toFixed(1), c: R.samples, n }, wpm = wpmOf(g), acc = R.keys ? Math.round(R.good / R.keys * 100) : 0;
  const valid = acc >= 60 && n >= 15, rivals = R.racers.slice(1), rank = 1 + rivals.filter(r => r.wpm() > wpm).length;
  const won = rivals.some(r => r.id !== 'best') && rivals.filter(r => r.id !== 'best').every(r => r.wpm() <= wpm);
  const isBest = valid && (!R.best || wpm > wpmOf(R.best));
  const reached = parts().length;
  const missed = [...new Set([...R.wrong, ...R.words.slice(0, reached - 1).map((w, i) => parts()[i] !== w.t ? i : -1).filter(i => i >= 0)].map(i => clean(R.words[i].t)).filter(Boolean))];
  let xp = 0;
  if (valid) {
    xp = Math.round(n / 5 * acc / 100) + (won ? 20 : 0); DB.xp += xp;
    DB.runs.push({ t: Date.now(), day: day(), wpm, acc, won, kind: S.kind }); DB.runs = DB.runs.slice(-300);
    if (isBest && S.kind !== 'd') DB.best[bestKey()] = g;
    missed.forEach(w => DB.bad[w] = (DB.bad[w] || 0) + 1);
    const fine = new Set(R.words.slice(0, reached).map(w => clean(w.t)));
    fine.forEach(w => { if (DB.bad[w] && !missed.includes(w) && --DB.bad[w] <= 0) delete DB.bad[w]; });
  }
  save(); drawLevel();
  const means = {}; R.words.forEach(w => { const k = clean(w.t); if (w.g?.startsWith(k + ' ')) means[k] = w.g.slice(k.length + 1); });
  const quiz = S.kind === 'r' && !S.secs && valid && !live ? READING[S.i].quiz : [];
  const line = !valid ? '정확도가 60%보다 낮거나 너무 짧아서 기록하지 않았습니다.' : rivals.length ? `${rivals.length + 1}명 중 ${rank}위${isBest && R.best ? ', 내 최고 기록 경신' : ''}` : isBest ? '이 코스의 최고 기록입니다' : '완주했습니다';
  $('play').hidden = true; $('result').hidden = false;
  $('result').innerHTML = `<div class="score"><div><h2 tabindex="-1" id="rh">${line}</h2><p class="big">${wpm}<small>WPM</small></p><p>정확도 ${acc}%, ${Math.round(d)}초, +${xp} XP</p><p id="place" role="status"></p></div><div><svg class="chart" id="rc" role="img" aria-label="시간에 따른 속도 변화"></svg></div></div>
  ${live ? '<div class="row acts"><button class="main" id="rematch" hidden></button><button id="lobby">대기실로</button><span id="vsMsg" role="status"></span></div><ol class="board" id="vs"></ol>' : ''}<div class="row acts"${live ? ' hidden' : ''}><button class="main" id="go1">${S.kind === 'c' || S.kind === 'd' ? '한 번 더' : '다음으로'}</button><button id="go2">같은 글 다시</button>${valid ? '<label>별명 <input id="nick" maxlength="12" size="10"></label><button id="share">도전 코드 복사</button>' : ''}<span id="shareMsg" role="status"></span></div><textarea id="codeOut" rows="3" readonly hidden aria-label="도전 코드"></textarea>
  ${quiz.length ? '<h3>읽은 내용 확인: True, False, Not Given</h3><div id="quiz"></div>' : ''}
  ${missed.length ? `<h3>틀린 단어</h3><ul class="list">${missed.slice(0, 24).map(w => `<li><b lang="en">${esc(w)}</b>${esc(means[w] || (Object.hasOwn(GLOSS, w) ? GLOSS[w] : ''))}</li>`).join('')}</ul>` : ''}`;
  const pts = g.c.map((c, i) => [(i + 1) * 2, Math.round((c - (g.c[i - 3] || 0)) / 5 / (Math.min(i + 1, 3) * 2 / 60))]);
  chart($('rc'), pts.length > 1 ? pts : [[0, wpm], [d, wpm]], '초');
  $('go1').onclick = () => { advance(); $('inp').focus(); };
  $('go2').onclick = () => { reset(); $('inp').focus(); };
  if (valid) {
    $('nick').value = DB.nick || '';
    const snap = { v: friend?.old ? 1 : 2, k: S.kind, i: S.i, t: S.topic, s: S.secs, b: S.blind ? 1 : 0, e: seed, g };
    if (S.kind === 'c') snap.x = customText;
    if (S.kind === 'd') { snap.k = 'c'; snap.x = R.words.map(w => w.t).join(' ').slice(0, 3000); }
    $('share').onclick = async () => {
      DB.nick = $('nick').value.trim(); save();
      const code = encode({ ...snap, n: DB.nick || '친구' });
      try { await navigator.clipboard.writeText(code); $('shareMsg').textContent = '복사했습니다. 친구에게 보내세요.'; }
      catch { $('codeOut').hidden = false; $('codeOut').value = code; $('codeOut').select(); $('shareMsg').textContent = '아래 코드를 직접 복사하세요.'; }
    };
  }
  if (quiz.length) drawQuiz(quiz);
  if (live) { Duel.done({ n, wpm, acc, ok: valid }); Duel.bind(); }
  if (valid) Cloud.finish({ kind: S.kind, n, d: g.d, acc, won }, $('place'));
  // 마지막 키가 버튼을 누르지 않도록 제목에 초점을 둔다
  $('rh').focus({ preventScroll: true });
}
function drawQuiz(quiz) {
  $('quiz').innerHTML = quiz.map((q, i) => `<div class="q" data-i="${i}"><p lang="en">${esc(q[0])}</p><div class="seg">${[['T', 'True'], ['F', 'False'], ['N', 'Not Given']].map(([k, l]) => `<button data-k="${k}">${l}</button>`).join('')}</div><p role="status"></p></div>`).join('');
  $('quiz').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const box = b.closest('.q'), q = quiz[box.dataset.i], ok = b.dataset.k === q[1];
    box.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.dataset.k === q[1]) x.className = 'right'; });
    if (!ok) b.className = 'wrong'; else { DB.xp += 10; save(); drawLevel(); }
    box.lastElementChild.textContent = (ok ? '정답, +10 XP. ' : '오답. ') + q[2];
  };
}
function chart(svg, pts, unit) {
  const W = svg.clientWidth || 300, H = 190, L = 34, B = 24, mx = Math.max(20, ...pts.map(p => p[1])) * 1.1, x0 = pts[0][0], x1 = pts.at(-1)[0];
  const X = v => L + (v - x0) / (x1 - x0 || 1) * (W - L - 12), Y = v => H - B - v / mx * (H - B - 10), step = [10, 20, 25, 50, 100, 200].find(v => mx / v <= 4.5) || 400;
  let h = ''; for (let v = 0; v <= mx; v += step) h += `<path d="M${L} ${Y(v)}H${W}" stroke="var(--line)"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  svg.innerHTML = h + `<path d="M${pts.map(p => X(p[0]) + ' ' + Y(p[1])).join('L')}V${Y(0)}H${X(x0)}Z" fill="var(--me)" opacity=".14"/><path d="M${pts.map(p => X(p[0]) + ' ' + Y(p[1])).join('L')}" fill="none" stroke="var(--me)" stroke-width="3" stroke-linejoin="round"/><circle cx="${X(x1)}" cy="${Y(pts.at(-1)[1])}" r="5" fill="var(--me)"/><text x="${L}" y="${H - 4}">WPM</text><text x="${W - 4}" y="${H - 4}" text-anchor="end">${Math.round(x1)}${unit}</text>`;
}

// ---------- 도전 코드 ----------
function encode(o) { let s = ''; for (const b of new TextEncoder().encode(JSON.stringify(o))) s += String.fromCharCode(b); return 'BR1.' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function decode(str) {
  const m = str.replace(/\s/g, '').match(/^BR1\.([\w-]+)$/); if (!m || m[1].length > 20000) return null;
  try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))), num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b;
    const len = o.k === 'r' ? READING.length : o.k === 'e' ? WRITING.length : 1e9;
    const ok = (o.v === 1 || o.v === 2) && ['r', 'e', 'v', 'c'].includes(o.k) && Number.isInteger(o.i) && num(o.i, 0, len - 1) && [0, 30, 60].includes(o.s) && Object.hasOwn(VOCAB, o.t) && Number.isInteger(o.e) && num(o.g?.d, 1, 1300) && num(o.g.n, 1, 20000) && Array.isArray(o.g.c) && o.g.c.length < 700 && o.g.c.every(v => num(v, 0, 20000)) && wpmOf(o.g) <= 300 && (o.k !== 'c' || typeof o.x === 'string' && o.x.trim() && o.x.length <= 3000);
    return ok ? o : null;
  } catch { return null; }
}
$('friendBtn').onclick = () => { const f = $('friend'); f.hidden = !f.hidden; $('friendBtn').setAttribute('aria-expanded', !f.hidden); if (!f.hidden) $('code').focus(); };
$('friend').onsubmit = e => {
  e.preventDefault(); const o = decode($('code').value);
  if (!o) { $('codeMsg').textContent = '읽을 수 없는 코드입니다. BR1.으로 시작하는 코드 전체를 붙여넣었는지 확인하세요.'; return; }
  Object.assign(S, { kind: o.k, i: o.k === 'r' || o.k === 'e' ? o.i : 0, topic: o.t, secs: o.s, blind: !!o.b }); seed = o.e; if (o.k === 'c') customText = o.x;
  friend = { name: String(o.n || '친구').slice(0, 12), g: o.g, old: o.v === 1 }; // v1은 주제마다 단어가 12개이던 때의 코드
  $('code').value = ''; $('codeMsg').textContent = ''; $('friend').hidden = true; $('friendBtn').setAttribute('aria-expanded', false);
  controls(); reset(); $('hint').textContent = `${friend.name}의 기록 ${wpmOf(o.g)} WPM에 도전합니다. 입력하면 출발합니다.`; $('inp').focus();
};

// ---------- 설정 ----------
const option = (k, l) => `<option value="${k}">${esc(l)}</option>`, group = (l, body) => body && `<optgroup label="${l}">${body}</optgroup>`;
const byLevel = (f, pre = '') => ['쉬움', '보통', '어려움'].map((l, n) => group(pre + l, READING.map((p, i) => p.level === n + 1 ? f(p, i) : '').join(''))).join('');
const byTask = (f, pre = '') => ['Task 1', 'Task 2'].map(l => group(pre + l, WRITING.map((p, i) => p.title.startsWith(l) ? f(p, i) : '').join(''))).join('');
const KINDS = { r: '리딩 지문', v: '어휘', e: '라이팅 표현', c: '내 지문', d: '약점 드릴' };
function controls() {
  $('kinds').innerHTML = Object.entries(KINDS).map(([k, l]) => `<button data-k="${k}" aria-pressed="${S.kind === k}">${l}</button>`).join('');
  $('times').innerHTML = [[0, '끝까지'], [30, '30초'], [60, '60초']].map(([k, l]) => `<button data-s="${k}" aria-pressed="${S.secs === k}">${l}</button>`).join('');
  $('pick').innerHTML = S.kind === 'v' ? Object.entries(VOCAB).map(([k, v]) => option(k, v[0])).join('') : S.kind === 'e' ? byTask((p, i) => option(i, p.ko + ' · ' + p.title.replace(/^Task \d: /, ''))) : byLevel((p, i) => option(i, p.ko + ' · ' + p.title)); $('pick').value = S.kind === 'v' ? S.topic : S.i;
  $('pickL').hidden = S.kind === 'c' || S.kind === 'd'; $('pickL').firstChild.data = S.kind === 'v' ? '주제 ' : '지문 ';
  $('blindL').hidden = S.kind !== 'v'; $('blind').checked = S.blind;
  $('pace').innerHTML = [0, 20, 30, 40, 50, 60, 70, 80, 100].map(v => `<option value="${v}">${v ? v + ' WPM' : '없음'}</option>`).join(''); $('pace').value = S.pace;
  $('view').value = S.view; $('own').hidden = S.kind !== 'c'; save();
}
function change(keepFriend) {
  if (!keepFriend) friend = null;
  controls(); if (S.kind === 'c' && !customText) { clearInterval(timer); $('play').hidden = true; $('result').hidden = true; } else reset();
  if (S.kind === 'd') $('hint').textContent = weakKeys().length ? `자주 틀리는 글자 ${weakKeys().map(k => k[0]).join(', ')}가 많은 표현입니다.` : '아직 기록이 적어 일반 표현을 보여드립니다. 몇 번 연습하면 약점에 맞춰집니다.';
}
function advance() {
  friend = null;
  if (S.kind === 'r') S.i = (S.i + 1) % READING.length; else if (S.kind === 'e') S.i = (S.i + 1) % WRITING.length; else seed++;
  change();
}
$('kinds').onclick = e => { const k = e.target.dataset.k; if (k) { S.kind = k; S.i = 0; change(); } };
$('times').onclick = e => { const k = e.target.dataset.s; if (k) { S.secs = +k; change(); } };
$('pick').onchange = e => { if (S.kind === 'v') S.topic = e.target.value; else S.i = +e.target.value; change(); };
$('blind').onchange = e => { S.blind = e.target.checked; change(); };
$('pace').onchange = e => { S.pace = +e.target.value; change(true); };
$('view').onchange = e => { S.view = e.target.value; save(); drawTrack(); };
$('again').onclick = () => { reset(); $('inp').focus(); };
$('next').onclick = () => { advance(); $('inp').focus(); };
$('ownText').value = DB.own;
$('ownText').oninput = e => { DB.own = e.target.value; save(); };
$('own').onsubmit = e => {
  e.preventDefault(); const t = normal($('ownText').value);
  if (t.length < 20 || /[^\x20-\x7e]/.test(t)) { $('ownMsg').textContent = t.length < 20 ? '20자 이상 넣어 주세요.' : '영어 키보드로 칠 수 없는 글자가 있습니다: ' + [...new Set(t.match(/[^\x20-\x7e]/g))].slice(0, 5).join(' '); return; }
  $('ownMsg').textContent = ''; customText = t; friend = null; reset(); $('inp').focus();
};

// ---------- 내 기록, 단어장 ----------
function drawStats() {
  const runs = DB.runs, today = runs.filter(r => r.day === day()), last = runs.slice(-10), avg = k => Math.round(last.reduce((s, r) => s + r[k], 0) / last.length);
  const quests = [['오늘 3번 완주', Math.min(3, today.length), 3], ['정확도 95% 이상으로 완주', +today.some(r => r.acc >= 95), 1], ['페이스메이커나 친구 이기기', +today.some(r => r.won), 1]];
  const weak = weakKeys(), bad = Object.entries(DB.bad).sort((a, b) => b[1] - a[1]).slice(0, 18);
  $('stats').innerHTML = (runs.length ? `<div class="score"><div><h2>최근 ${last.length}번 평균</h2><p class="big">${avg('wpm')}<small>WPM</small></p><p>정확도 ${avg('acc')}%, 최고 ${Math.max(...runs.map(r => r.wpm))} WPM, 총 ${runs.length}번</p></div><div>${runs.length > 1 ? '<svg class="chart" id="hc" role="img" aria-label="연습별 속도 변화"></svg>' : '<p>한 번 더 연습하면 속도 변화 그래프가 나타납니다.</p>'}</div></div>` : '<h2>아직 기록이 없습니다</h2><p>한 번 완주하면 속도 변화와 약한 글자가 여기에 쌓입니다.</p>')
  + `<div class="two"><div><h3>오늘의 도전</h3>${quests.map(q => `<div class="quest${q[1] >= q[2] ? ' done' : ''}"><span>${q[0]}</span><span>${q[1] >= q[2] ? '완료' : q[1] + ' / ' + q[2]}</span></div>`).join('')}</div><div><h3>자주 틀리는 단어</h3>${bad.length ? `<p lang="en">${bad.map(b => esc(b[0])).join(', ')}</p>` : '<p>틀린 단어가 여기에 모입니다.</p>'}</div></div>
  <h3>글자별 오타율</h3><div class="kb">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map(r => `<div>${[...r].map(c => { const h = DB.hit[c] || 0, p = h ? (DB.miss[c] || 0) / h : 0; return `<span style="background:color-mix(in oklab,var(--field) ${Math.min(100, Math.round(p * 500))}%,var(--lift));${p > .1 ? 'color:#fff' : ''}">${c}<small>${h ? Math.round(p * 100) + '%' : '-'}</small></span>`; }).join('')}</div>`).join('')}</div>
  <div class="row" style="margin-top:16px"><button class="main" id="drill">약점 드릴 시작</button><span>${weak.length ? '지금 가장 약한 글자: ' + weak.map(w => w[0]).join(', ') : ''}</span></div>`;
  if ($('hc')) chart($('hc'), runs.slice(-50).map((r, i) => [i + 1, r.wpm]), '번째');
  $('drill').onclick = () => { S.kind = 'd'; change(); location.hash = 'practice'; };
}
function drawWords() {
  $('words').innerHTML = `<h2>주제별 어휘 ${ENTRIES.length}개</h2>` + '<label>찾기 <input id="find" type="search" placeholder="영어 또는 뜻"></label><div id="wl"></div>';
  const draw = () => {
    const q = $('find').value.trim().toLowerCase();
    $('wl').innerHTML = Object.entries(VOCAB).map(([k, [name, list]]) => { const l = list.filter(e => !q || e.join(' ').toLowerCase().includes(q)); return l.length ? `<div class="row topic"><h3>${name}</h3><button data-t="${k}">이 주제 연습</button></div><ul class="list">${l.map(e => `<li><b lang="en">${e[0]}</b>${e[1]}<small lang="en">${e[2]}</small></li>`).join('')}</ul>` : ''; }).join('') || '<p style="margin-top:16px">찾는 단어가 없습니다.</p>';
  };
  $('find').oninput = draw; draw();
  $('wl').onclick = e => { const t = e.target.dataset.t; if (t) { S.kind = 'v'; S.topic = t; change(); location.hash = 'practice'; } };
}
function route() {
  const views = ['stats', 'words', ...(Cloud.on ? ['duel', 'rank', 'account'] : [])], h = Duel.on && location.hash.startsWith('#room-') ? 'duel' : Cloud.on && location.hash.startsWith('#class-') ? 'rank' : location.hash.slice(1), v = views.includes(h) ? h : 'practice';
  if (v !== 'practice' && live) endLive();
  if (v !== 'practice' && R?.start && !R.done) reset();
  ['practice', 'stats', 'words', 'duel', 'rank', 'account'].forEach(s => $(s).hidden = s !== v);
  document.querySelectorAll('nav a, #me').forEach(a => a.hash === '#' + v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (v === 'stats') drawStats(); if (v === 'words') drawWords(); Cloud.draw(v); Duel.draw(v);
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
// ---------- 계정과 합치기 ----------
const blank = () => ({ xp: 0, runs: [], best: {}, hit: {}, miss: {}, bad: {}, own: '', nick: '', owner: null });
const mine = o => Object.fromEntries(Object.keys(blank()).map(k => [k, o[k] ?? blank()[k]]));
const redraw = () => { drawLevel(); if (!$('stats').hidden) drawStats(); };
const sum = (a, b) => { const o = { ...a }; for (const k in b) o[k] = (o[k] || 0) + b[k]; return o; };
// ---------- 실시간 대결 ----------
function endLive() { Duel.quit(); Object.assign(S, live.set); live = null; document.body.classList.remove('racing'); $('count').hidden = true; change(); }
const recent = {};
Duel.init({
  valid: c => ['r', 'e', 'v'].includes(c.k) && Number.isInteger(c.i) && c.i >= 0 && c.i < (c.k === 'r' ? READING : c.k === 'e' ? WRITING : [0]).length && Object.hasOwn(VOCAB, c.t) && [0, 30, 60].includes(c.s) && Number.isInteger(c.e),
  texts: () => group('무작위', option('r:*', '무작위 리딩 지문') + option('v:*', '무작위 어휘') + option('e:*', '무작위 라이팅')) + byLevel((p, i) => option('r:' + i, p.ko), '리딩 ') + group('어휘', Object.entries(VOCAB).map(([k, v]) => option('v:' + k, v[0])).join('')) + byTask((p, i) => option('e:' + i, p.ko), '라이팅 '),
  // 무작위는 시작할 때 정한다. 최근에 나온 글은 절반이 지나기 전까지 다시 나오지 않는다.
  draw: c => {
    const all = c.k === 'v' ? Object.keys(VOCAB) : [...(c.k === 'r' ? READING : WRITING).keys()], old = recent[c.k] ||= [], left = all.filter(x => !old.includes(x)), x = left[Math.floor(Math.random() * left.length)];
    old.push(x); if (old.length > all.length / 2) old.shift();
    return c.k === 'v' ? { ...c, t: x } : { ...c, i: x };
  },
  label: c => c.x ? { r: '무작위 리딩 지문', v: '무작위 어휘', e: '무작위 라이팅' }[c.k] : c.k === 'v' ? '어휘 ' + VOCAB[c.t][0] : c.k === 'r' ? '리딩 ' + READING[c.i].ko : '라이팅 ' + WRITING[c.i].ko,
  end: () => { if (live) endLive(); },
  view: v => { if (v) { (live ? live.set : S).view = S.view = v; save(); controls(); } return S.view; },
  begin(c, wait) {
    const go = performance.now() + wait, me = live = { set: live ? live.set : { ...S } };
    Object.assign(S, { kind: c.k, i: c.i, topic: c.t, secs: c.s, blind: false }); seed = c.e; friend = null;
    document.body.classList.add('racing'); location.hash = 'practice'; $('practice').hidden = false; ['stats', 'words', 'duel', 'rank', 'account'].forEach(v => $(v).hidden = true);
    reset(); $('inp').focus({ preventScroll: true }); $('hint').textContent = '휴대폰이라면 글을 눌러 키보드를 미리 열어두세요.';
    const tickDown = () => {
      if (live !== me) return; const left = go - performance.now();
      if (left > 0) { $('count').hidden = false; $('count').textContent = Math.ceil(left / 1000); return setTimeout(tickDown, Math.min(100, left)); }
      $('count').hidden = true; $('hint').textContent = ''; $('inp').value = ''; R.start = performance.now(); timer = setInterval(tick, 200); $('inp').focus({ preventScroll: true }); moveTrack();
    };
    tickDown();
  }
});
const reread = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) Object.assign(DB, mine(o)); } catch {} };
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { reread(); redraw(); } });
Cloud.init({
  reread,
  get: () => mine(DB), redraw,
  clear() { Object.assign(DB, blank()); save(); $('ownText').value = ''; redraw(); },
  adopt(server, uid) {
    const here = mine(DB), guest = !here.owner; let o = here;
    if (server) {
      const there = mine(server);
      if (guest && here.runs.length) { // 로그인 전에 이 기기에서 연습한 기록을 계정에 더한다
        o = { ...there, xp: there.xp + here.xp, runs: [...there.runs, ...here.runs].sort((a, b) => (a.t || 0) - (b.t || 0)).slice(-300), best: { ...there.best }, hit: sum(there.hit, here.hit), miss: sum(there.miss, here.miss), bad: sum(there.bad, here.bad), own: here.own || there.own };
        for (const k in here.best) if (!o.best[k] || wpmOf(here.best[k]) > wpmOf(o.best[k])) o.best[k] = here.best[k];
      } else o = here.owner === uid && here.xp > there.xp ? here : there;
    } else if (!guest && here.owner !== uid) o = blank();
    Object.assign(DB, o, { owner: uid }); save(); $('ownText').value = DB.own;
    if (R && !R.start && !$('play').hidden) { R.best = DB.best[bestKey()]; drawTrack(); }
  }
});
if (Cloud.on) $('where').textContent = '로그인하면 기록이 계정에도 저장됩니다.';
change(); drawLevel(); route();
}
