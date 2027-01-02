// 실시간 대결. 방마다 Supabase Realtime 채널 하나를 쓰고 DB에는 아무것도 남기지 않는다.
const Duel = (() => {
  const no = () => {};
  if (!Cloud.on) return { on: false, init: no, draw: no, progress: no, done: no, quit: no, others: () => [], bind: no };
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const MAX = 6, ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', id = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(36)).join('');
  const num = (v, a, b) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : a, tidy = s => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, 12) || '손님';
  let app, ch = null, code = '', joined = 0, people = [], cfg = { k: 'r', i: 0, t: 'env', s: 0, e: 1, x: true }, race = null, note = '', view = '', sent = 0, tries;
  const myName = () => tidy(Cloud.nick() || localStorage.getItem('bandrun-guest') || '손님');
  const host = () => people[0], hostName = () => host().name === '손님' ? '방장이' : host().name + '님이', isHost = () => host()?.id === id;
  const okCfg = c => c && app.valid(c) ? { k: c.k, i: c.i, t: c.t, s: c.s, e: c.e, x: c.x === true } : null;
  const send = (event, payload) => ch?.send({ type: 'broadcast', event, payload });
  // 접속 정보(presence)는 짧은 시간에 몇 번만 바꿔도 서버가 채널을 닫는다. 이름에만 쓰고 글 설정은 broadcast로 알린다.
  const track = () => ch?.track({ name: myName(), joined });
  let telling; const tell = () => { clearTimeout(telling); telling = setTimeout(() => { if (ch && isHost()) send('cfg', { from: id, cfg }); }, 250); };

  function join(c, again) {
    const old = { joined, race, people }; leave(true); code = c; note = '';
    if (again) ({ joined, race, people } = old);
    const mine = ch = Cloud.sb.channel('bandrun:' + c, { config: { broadcast: { self: false }, presence: { key: id } } });
    const enter = () => { if (ch !== mine || joined) return; joined = Math.max(Date.now(), ...people.map(p => p.joined + 1)); track(); };
    mine.on('presence', { event: 'sync' }, () => {
      if (ch !== mine) return; const st = mine.presenceState(), before = people.map(p => p.id).join();
      people = Object.entries(st).map(([k, v]) => ({ id: k, name: tidy(v[0].name), joined: num(v[0].joined, 0, 9e15) })).sort((a, b) => a.joined - b.joined || (a.id < b.id ? -1 : 1));
      if (!joined) { if (people.length >= MAX) { leave(true); note = '방이 가득 찼습니다. 한 방에는 6명까지 들어올 수 있어요.'; location.hash = 'duel'; return draw(view); } return enter(); }
      if (isHost() && people.map(p => p.id).join() !== before) tell();
      if (race) for (const p of race.list) if (!p.fin && p.id !== id) p.left = !people.some(x => x.id === p.id);
      draw(view); standings();
    });
    mine.on('broadcast', { event: 'cfg' }, ({ payload: m }) => { const c2 = okCfg(m?.cfg); if (ch === mine && c2 && m.from === host()?.id && !isHost()) { cfg = c2; draw(view); } });
    mine.on('broadcast', { event: 'start' }, ({ payload: m }) => { const c2 = okCfg(m?.cfg); if (ch === mine && c2 && m.from === host()?.id && Array.isArray(m.list)) begin(m.race, c2, m.list.slice(0, MAX), num(m.wait, 1000, 6000)); });
    mine.on('broadcast', { event: 'p' }, ({ payload: m }) => { const p = race && m?.race === race.id && race.list.find(x => x.id === m.id); if (!p || p.fin || p.id === id) return; const now = performance.now(), n = num(m.n, 0, 20000); p.rate = num((n - p.n) / Math.max(.3, (now - p.at) / 1000), 0, 25); p.n = n; p.at = now; p.wpm = num(m.w, 0, 400); });
    mine.on('broadcast', { event: 'done' }, ({ payload: m }) => { const p = race && m?.race === race.id && race.list.find(x => x.id === m.id); if (!p || p.id === id) return; Object.assign(p, { fin: true, left: false, rate: 0, n: num(m.n, 0, 20000), wpm: Math.round(num(m.wpm, 0, 400)), acc: Math.round(num(m.acc, 0, 100)), ok: m.ok === true }); standings(); });
    mine.on('broadcast', { event: 'quit' }, ({ payload: m }) => { const p = race && m?.race === race.id && race.list.find(x => x.id === m.id); if (p && !p.fin && p.id !== id) { p.left = true; standings(); } });
    mine.subscribe(s => {
      if (ch !== mine) return;
      if (s === 'SUBSCRIBED') { note = ''; if (joined) track(); else { clearTimeout(tries); tries = setTimeout(enter, 1500); } }
      else if (s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') note = '연결이 끊겼습니다. 다시 연결하는 중입니다.';
      else if (s === 'CLOSED') { note = '연결이 끊겼습니다. 다시 연결하는 중입니다.'; tries = setTimeout(() => { if (ch === mine) join(c, true); }, 3000); }
      draw(view);
    });
  }
  function leave(quiet) { const c = ch; ch = null; clearTimeout(tries); if (race && !quiet) app.end(); race = null; code = ''; people = []; joined = 0; if (c) Cloud.sb.removeChannel(c); }

  function start() {
    if (!isHost() || people.length < 2) return;
    if (cfg.x) cfg = app.draw(cfg);
    if (cfg.k === 'v') cfg.e = 1 + Math.floor(Math.random() * 1e6);
    const m = { from: id, race: id + Date.now().toString(36), cfg, wait: 4000, list: people.slice(0, MAX).map(p => ({ id: p.id, name: p.name })) };
    send('start', m); begin(m.race, cfg, m.list, m.wait);
  }
  function begin(rid, c, list, wait) {
    if (!list.some(p => p?.id === id)) return;
    cfg = { ...c }; sent = 0;
    race = { id: String(rid), list: list.map(p => ({ id: String(p.id), name: tidy(p.name), n: 0, at: performance.now(), rate: 0, show: 0, wpm: 0 })) };
    app.begin(cfg, wait);
  }
  // 소식이 오는 사이에는 직전 속도로 이어서 보여준다. 뒤로 가지는 않는다.
  const others = () => race ? race.list.filter(p => p.id !== id).map((p, k) => ({ id: 'v' + k, name: p.name, at: () => p.show = Math.max(p.show, p.n + (p.left ? 0 : p.rate * Math.min(1, (performance.now() - p.at) / 1000))), wpm: () => Math.round(p.wpm) })) : [];
  function progress(n, w) { const t = performance.now(); if (race && t - sent > 500) { sent = t; send('p', { race: race.id, id, n, w }); } }
  function done(r) { const p = race?.list.find(x => x.id === id); if (!p) return; Object.assign(p, r, { fin: true }); send('done', { race: race.id, id, ...r }); }
  function quit() { if (race && !race.list.find(p => p.id === id)?.fin) send('quit', { race: race.id, id }); race = null; }

  function standings() {
    const box = $('vs'); if (!race || !box) return;
    const live = p => !p.fin && !p.left, s = [...race.list].sort((a, b) => !!b.fin - !!a.fin || !!b.ok - !!a.ok || b.wpm - a.wpm), wait = s.filter(live).length;
    const place = p => 1 + s.filter(x => x.fin && x.ok && x.wpm > p.wpm).length, me = s.find(p => p.id === id);
    $('rh').textContent = !me.ok ? '정확도가 낮아 순위에서 빠졌습니다' : wait ? `지금 ${place(me)}위, ${wait}명 남음` : `${s.filter(p => p.fin).length}명 중 ${place(me)}위`;
    box.innerHTML = s.map(p => `<li class="${p.id === id ? 'mine' : ''}"><b>${p.fin && p.ok ? place(p) : '-'}</b><span>${esc(p.name)}${p.id === id ? ' (나)' : ''}</span>${p.fin ? `<small>정확도 ${p.acc}%</small><em>${p.wpm}<small>WPM</small></em>` : `<small>${p.left ? '나갔습니다' : '헤엄치는 중'}</small>`}</li>`).join('');
    const b = $('rematch'); b.hidden = !isHost(); b.disabled = people.length < 2; b.textContent = wait ? '기다리지 않고 한 판 더' : '한 판 더';
    $('vsMsg').textContent = isHost() ? people.length < 2 ? '상대가 모두 나갔습니다.' : '' : host() ? `${hostName()} 다음 판을 시작할 수 있습니다.` : '';
  }
  const bind = () => { $('rematch').onclick = start; $('lobby').onclick = () => { location.hash = 'room-' + code; }; standings(); };

  function draw(v) {
    view = v; if (v !== 'duel') return;
    const m = location.hash.match(/^#room-([A-Za-z0-9]{5})$/), want = m && m[1].toUpperCase(); if (want && want !== code) { join(want); }
    const box = $('duel'), act = document.activeElement, keep = act && box.contains(act) && act.tagName === 'INPUT' ? [act.id, act.value] : null;
    const nameRow = Cloud.nick() ? '' : `<label class="nm">내 이름 <input id="gn" maxlength="12" value="${esc(myName() === '손님' ? '' : myName())}" placeholder="손님" autocomplete="nickname"></label>`;
    if (!ch) {
      box.innerHTML = `<h2>실시간 대결</h2><p>방을 만들고 링크를 보내면 같은 글로 동시에 출발합니다. 한 방에 6명까지, 가입하지 않아도 참여할 수 있습니다.</p>${nameRow}<div class="row"><button class="main" id="mk">방 만들기</button></div><form id="jf"><label for="jc">방 코드로 들어가기</label><div class="row"><input id="jc" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="5글자"><button class="main">들어가기</button></div></form><p role="status">${esc(note)}</p>`;
      $('mk').onclick = () => { location.hash = 'room-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), b => ABC[b % ABC.length]).join(''); };
      $('jf').onsubmit = e => { e.preventDefault(); const c = $('jc').value.trim().toUpperCase(); if (/^[A-Z0-9]{5}$/.test(c)) location.hash = 'room-' + c; else { note = '방 코드는 영어와 숫자 5글자입니다.'; draw(v); } };
    } else {
      const H = isHost(), busy = race && race.list.some(p => !p.fin && !p.left);
      box.innerHTML = `<h2>방 ${esc(code)}</h2><div class="row"><button class="main" id="cp">초대 링크 복사</button><button id="lv">방 나가기</button><span id="cpMsg" role="status"></span></div>${nameRow}<ol class="board">${people.map((p, i) => `<li class="${p.id === id ? 'mine' : ''}"><span>${esc(p.name)}${p.id === id ? ' (나)' : ''}</span>${i ? '' : '<small>방장</small>'}</li>`).join('') || '<li>연결하는 중입니다.</li>'}</ol>
      <div class="opts set"><label>내 경주 화면 <select id="dView"></select></label></div>${H ? `<div class="opts set"><label>글 <select id="dText">${app.texts()}</select></label><label>시간 <select id="dTime"><option value="0">끝까지</option><option value="30">30초</option><option value="60">60초</option></select></label></div><div class="row"><button class="main go" id="st"${people.length < 2 ? ' disabled' : ''}>${people.length < 2 ? '상대를 기다리는 중' : '시작'}</button></div>` : people.length ? `<p class="wait">${esc(app.label(cfg))}, ${cfg.s ? cfg.s + '초' : '끝까지'}. ${esc(hostName())} 시작하면 바로 출발합니다.</p>` : ''}<p role="status">${esc(note || (busy ? '경기가 진행 중입니다.' : ''))}</p>`;
      $('lv').onclick = () => { leave(); note = ''; location.hash = 'duel'; draw(v); };
      $('cp').onclick = async () => { const u = location.origin + location.pathname + '#room-' + code; try { await navigator.clipboard.writeText(u); $('cpMsg').textContent = '복사했습니다. 친구에게 보내세요.'; } catch { $('cpMsg').textContent = u; } };
      if (H) {
        $('dText').value = cfg.k + ':' + (cfg.x ? '*' : cfg.k === 'v' ? cfg.t : cfg.i); $('dTime').value = cfg.s;
        $('dText').onchange = e => { const [k, x] = e.target.value.split(':'); const any = x === '*'; cfg = { ...cfg, k, x: any, i: k === 'v' || any ? 0 : +x, t: k === 'v' && !any ? x : 'env' }; tell(); };
        $('dTime').onchange = e => { cfg = { ...cfg, s: +e.target.value }; tell(); };
        $('st').onclick = start;
      }
    }
    if ($('dView')) { $('dView').innerHTML = $('view').innerHTML; $('dView').value = app.view(); $('dView').onchange = e => app.view(e.target.value); }
    if ($('gn')) { $('gn').onchange = e => { try { localStorage.setItem('bandrun-guest', tidy(e.target.value)); } catch {} if (ch && joined) track(); }; }
    if (keep && $(keep[0])) { $(keep[0]).value = keep[1]; $(keep[0]).focus(); }
  }
  return { on: true, init(a) { app = a; }, draw, progress, done, quit, others, bind };
})();
