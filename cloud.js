// 로그인, 기록 동기화, 랭킹. config.js가 비어 있으면 아무것도 하지 않는다.
const Cloud = (() => {
  const on = !!(SB_URL && SB_KEY && self.supabase), $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  if (!on) return { on, init() {}, touch() {}, finish() {}, draw() {}, nick: () => null };
  const params = new URLSearchParams(location.search + '&' + location.hash.slice(1)), linkError = params.get('error_description');
  const sb = supabase.createClient(SB_URL, SB_KEY, { auth: { flowType: 'pkce' } });
  const home = location.origin + location.pathname;
  let user = null, nick = null, app, timer, ready = false, recovering = false, note = '', mode = 'in', metric = 'wpm', week = true, view = '', classes = [], scope = '', msg = '';
  const rpc = async (f, a) => { const { data, error } = await sb.rpc(f, a); if (error) throw error; return data; };
  const KO = { invalid_credentials: '이메일이나 비밀번호가 맞지 않습니다.', email_not_confirmed: '아직 이메일 인증 전입니다. 메일함의 인증 링크를 눌러주세요.', user_already_exists: '이미 가입된 이메일입니다.', weak_password: '더 길고 복잡한 비밀번호를 써주세요.', over_email_send_rate_limit: '인증 메일을 너무 많이 보냈습니다. 잠시 후 다시 시도하세요.', over_request_rate_limit: '요청이 너무 많습니다. 잠시 후 다시 시도하세요.', email_address_invalid: '사용할 수 없는 이메일 주소입니다.', email_address_not_authorized: '지금은 이 주소로 메일을 보낼 수 없습니다. 운영자에게 알려주세요.', same_password: '이전과 다른 비밀번호를 써주세요.' };
  const why = e => KO[e?.code] || '서버에 연결하지 못했습니다. 잠시 후 다시 시도하세요.';

  // 기록 동기화
  const push = async () => { clearTimeout(timer); timer = 0; await rpc('br_save', { p_data: app.get() }); };
  const touch = () => { if (user && ready) { clearTimeout(timer); timer = setTimeout(() => push().catch(() => {}), 1500); } };
  // 여러 탭이 동시에 로그인되면 한 탭씩 차례로 합쳐야 기록이 두 번 더해지지 않는다
  const load = () => navigator.locks ? navigator.locks.request('bandrun-load', pull) : pull();
  async function pull() {
    if (!user) return; const uid = user.id, r = await rpc('br_me'); if (user?.id !== uid) return;
    app.reread();
    nick = r.nick; app.adopt(r.save, uid); ready = true; await push(); header(); app.redraw();
  }
  const header = () => { $('me').textContent = user ? nick || '별명 정하기' : '로그인'; };

  // 로그인 화면
  function account() {
    const box = $('account'), msg = `<p id="aMsg" role="status">${esc(note)}</p>`;
    if (recovering) box.innerHTML = `<h2>새 비밀번호</h2><form id="aForm"><label for="pw">새 비밀번호 (8자 이상)</label><input id="pw" type="password" autocomplete="new-password" minlength="8" required><button class="main">비밀번호 바꾸기</button></form>${msg}`;
    else if (user) box.innerHTML = `<h2>${nick ? esc(nick) : '별명을 정해주세요'}</h2><p>${nick ? '랭킹에는 별명만 보이고 이메일은 공개되지 않습니다.' : '별명을 정하면 기록이 랭킹에 올라갑니다.'}</p><form id="aForm"><label for="nk">별명 (한글, 영어, 숫자, _ 2~12자)</label><input id="nk" value="${esc(nick || '')}" maxlength="12" autocomplete="nickname" required><button class="main">${nick ? '별명 바꾸기' : '이 별명으로 시작'}</button></form>${msg}<div class="row"><button id="out">로그아웃</button><button id="del">밴드런 기록 삭제</button></div><div id="sure" hidden><p>서버의 별명, 랭킹, 연습 기록과 이 기기의 기록이 모두 지워지고 되돌릴 수 없습니다. 내가 만든 반도 없어집니다.</p><div class="row"><button class="main" id="delYes">모두 삭제</button><button id="delNo">취소</button></div></div>`;
    else box.innerHTML = `<h2>${{ in: '로그인', up: '회원가입', reset: '비밀번호 찾기' }[mode]}</h2><p>${mode === 'reset' ? '가입한 이메일로 비밀번호 변경 링크를 보냅니다.' : '로그인하면 랭킹에 참여하고 다른 기기에서도 기록을 이어갑니다.'}</p><form id="aForm"><label for="em">이메일</label><input id="em" type="email" autocomplete="email" required>${mode === 'reset' ? '' : `<label for="pw">비밀번호${mode === 'up' ? ' (8자 이상)' : ''}</label><input id="pw" type="password" autocomplete="${mode === 'up' ? 'new' : 'current'}-password"${mode === 'up' ? ' minlength="8"' : ''} required>`}<button class="main">${{ in: '로그인', up: '가입하기', reset: '링크 보내기' }[mode]}</button></form>${msg}<div class="row">${mode === 'in' ? '<button data-m="up">처음이에요</button><button data-m="reset">비밀번호 찾기</button>' : '<button data-m="in">로그인으로 돌아가기</button>'}</div>${mode === 'up' ? '<p class="fine">이메일은 로그인에만 쓰고, 연습 기록은 랭킹과 기기 간 동기화에 씁니다. 기록은 이 화면에서 언제든 삭제할 수 있습니다.</p>' : ''}`;
    const say = t => { note = t; $('aMsg').textContent = t; };
    box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; note = ''; account(); });
    $('aForm').onsubmit = async e => {
      e.preventDefault(); const btn = $('aForm').querySelector('button'); btn.disabled = true; say('');
      try {
        if (recovering) { const { error } = await sb.auth.updateUser({ password: $('pw').value }); if (error) throw error; recovering = false; note = '비밀번호를 바꿨습니다.'; account(); return; }
        if (user) {
          const v = $('nk').value.trim(), r = await rpc('br_set_nick', { p_nick: v });
          if (r !== 'ok') return say(r === 'taken' ? '이미 쓰고 있는 별명입니다.' : '한글, 영어, 숫자, _ 로 2~12자를 써주세요.');
          nick = v; note = '저장했습니다. 이제부터 완주하면 랭킹에 올라갑니다.'; header(); if (pend.get()) { location.hash = 'class-' + pend.get(); return; } account(); return;
        }
        const email = $('em').value.trim();
        if (mode === 'reset') { const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: home }); if (error) throw error; return say('메일을 보냈습니다. 지금 이 브라우저에서 링크를 열어주세요.'); }
        if (mode === 'up') {
          const { data, error } = await sb.auth.signUp({ email, password: $('pw').value, options: { emailRedirectTo: home } }); if (error) throw error;
          if (!data.session) { mode = 'in'; note = '인증 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인하세요. 이미 가입한 주소라면 바로 로그인하면 됩니다.'; account(); }
          return;
        }
        const { error } = await sb.auth.signInWithPassword({ email, password: $('pw').value }); if (error) throw error;
      } catch (x) { say(why(x)); } finally { btn.disabled = false; }
    };
    if (user && !recovering) {
      $('out').onclick = async () => {
        try { if (ready) await push(); } catch { return say('기록을 서버에 저장하지 못해 로그아웃을 멈췄습니다. 연결을 확인하고 다시 눌러주세요.'); }
        ready = false; await sb.auth.signOut({ scope: 'local' });
      };
      $('del').onclick = () => { $('sure').hidden = false; $('delNo').focus(); };
      $('delNo').onclick = () => { $('sure').hidden = true; $('del').focus(); };
      $('delYes').onclick = async () => { try { clearTimeout(timer); ready = false; await rpc('br_forget'); await sb.auth.signOut({ scope: 'local' }); note = '밴드런 기록을 모두 삭제했습니다.'; account(); } catch (x) { ready = true; say(why(x)); } };
    }
  }

  // 랭킹 화면. scope: ''는 모두, 'new'는 반 추가, 나머지는 반 id
  const PEND = 'bandrun-class', pend = { get: () => { try { return sessionStorage.getItem(PEND); } catch { return null; } }, set: v => { try { v ? sessionStorage.setItem(PEND, v) : sessionStorage.removeItem(PEND); } catch {} } };
  const invited = () => location.hash.match(/^#class-([A-Za-z0-9]{6})$/)?.[1].toUpperCase();
  const CLASS = { none: '없는 반입니다. 코드가 바뀌었을 수 있으니 새 초대 링크를 받아주세요.', format: '반 이름은 한글, 영어, 숫자로 1~20자를 써주세요.', many: '반은 10개까지 참여할 수 있습니다.', full: '반이 가득 찼습니다. 한 반은 100명까지입니다.', nick: '별명을 먼저 정해주세요.' };
  const ban = n => n.endsWith('반') ? n : n + ' 반';
  const gate = () => `<p><a href="#account">${user ? '별명을 정하면' : '로그인하면'} 반에 참여할 수 있습니다</a></p>`;
  let turn = 0;
  const seg = (label, a, list, now) => `<div class="seg" role="group" aria-label="${label}">${list.map(([k, l]) => `<button data-${a}="${esc(k)}" aria-pressed="${k === now}">${esc(l)}</button>`).join('')}</div>`;
  const scopes = () => seg('범위', 'c', [['', '모두'], ...classes.map(c => [c.id, c.name]), ['new', classes.length ? '반 추가' : '우리 반 만들기']], scope);
  function wire(box) { box.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { scope = b.dataset.c; msg = ''; if (location.hash !== '#rank') history.replaceState(null, '', '#rank'); rank(); }); }

  async function rank() {
    const box = $('rank'), me = ++turn, code = invited(), stale = () => me !== turn || view !== 'rank';
    if (code) return invite(box, code, stale);
    if (user && nick) try { const l = await rpc('br_classes'); if (stale()) return; classes = l; } catch {} else classes = [];
    if (scope && scope !== 'new' && !classes.some(c => c.id === scope)) scope = '';
    if (scope === 'new') return adding(box);
    const cl = classes.find(c => c.id === scope), unit = metric === 'wpm' ? 'WPM' : 'XP';
    box.innerHTML = `<h2>${cl ? esc(cl.name) + ', ' : ''}${week ? '이번 주' : '전체'} ${metric === 'wpm' ? '속도' : '학습량'} 랭킹</h2><div class="scope">${scopes()}</div>
    ${cl?.mine ? `<div class="row invite"><button class="main" id="cCopy">초대 링크 복사</button><span>반 코드 <b lang="en">${esc(cl.code)}</b></span><span>${cl.n}명</span></div>` : ''}<p id="cMsg" role="status">${esc(msg)}</p>
    <div class="bar">${seg('기준', 'a', [['wpm', '속도'], ['xp', '학습량']], metric)}${seg('기간', 'b', [['1', '이번 주'], ['0', '전체 기간']], week ? '1' : '0')}</div><ol class="board" id="board" aria-live="polite"><li>불러오는 중입니다.</li></ol><p class="fine">${metric === 'wpm' ? '리딩, 어휘, 라이팅 글을 20초 이상, 정확도 90% 이상으로 친 최고 WPM입니다.' : '연습으로 얻은 XP의 합입니다. 퀴즈 점수는 레벨에만 더해집니다.'} 이번 주 랭킹은 월요일 0시(한국 시간)에 새로 시작합니다.</p>${cl ? `<div class="row"><button id="cOut">${cl.mine ? '반 없애기' : '반에서 나가기'}</button></div><div id="cSure" hidden><p>${cl.mine ? '반과 반 랭킹이 모두에게서 사라집니다. 각자의 연습 기록은 그대로 남습니다.' : '반 랭킹에서 빠집니다. 연습 기록은 그대로 남습니다.'}</p><div class="row"><button class="main" id="cYes">${cl.mine ? '반 없애기' : '나가기'}</button><button id="cNo">취소</button></div></div>` : ''}`;
    msg = ''; wire(box);
    box.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { metric = b.dataset.a; rank(); });
    box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { week = b.dataset.b === '1'; rank(); });
    if (cl) {
      if (cl.mine) $('cCopy').onclick = async () => { const u = home + '#class-' + cl.code; try { await navigator.clipboard.writeText(u); $('cMsg').textContent = '복사했습니다. 학생들에게 보내세요.'; } catch { $('cMsg').textContent = u; } };
      $('cOut').onclick = () => { $('cSure').hidden = false; $('cNo').focus(); }; $('cNo').onclick = () => { $('cSure').hidden = true; $('cOut').focus(); };
      $('cYes').onclick = async () => { try { await rpc('br_class_leave', { p_class: cl.id }); scope = ''; msg = cl.mine ? '반을 없앴습니다.' : '반에서 나왔습니다.'; rank(); } catch (x) { $('cMsg').textContent = why(x); } };
    }
    let html;
    try {
      const rows = cl ? await rpc('br_class_board', { p_class: cl.id, p_metric: metric, p_week: week }) : await rpc('br_board', { p_metric: metric, p_week: week });
      html = rows.map(r => `<li class="${r.me ? 'mine' : ''}${r.pos && r.pos <= 3 ? ' top' : ''}"><b>${r.pos ? esc(r.pos) : '-'}</b><span>${esc(r.nick)}${r.me ? ' (나)' : ''}${cl?.mine ? `<small>${r.runs ? `${esc(r.runs)}회, ${r.mins ? esc(r.mins) + '분' : '1분 미만'}, 정확도 ${esc(r.acc)}%` : '연습 기록 없음'}</small>` : ''}</span>${r.val ? `<em>${esc(r.val)}<small>${unit}</small></em>` : ''}${cl?.mine && !r.me ? `<button data-k="${esc(r.nick)}" aria-label="${esc(r.nick)} 내보내기">내보내기</button>` : ''}</li>`).join('') || '<li>아직 기록이 없습니다. 첫 번째 주자가 되어보세요.</li>';
      if (!rows.some(r => r.me && r.val)) html += `<li><a href="#${user && nick ? 'practice' : 'account'}">${!user ? '로그인하고 랭킹 참여하기' : !nick ? '별명 정하고 참여하기' : '연습하고 순위 올리기'}</a></li>`;
    } catch { html = '<li>랭킹을 불러오지 못했습니다. 잠시 후 다시 열어주세요.</li>'; }
    if (stale() || !$('board')) return;
    $('board').innerHTML = html;
    $('board').querySelectorAll('[data-k]').forEach(b => b.onclick = async () => {
      if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '정말 내보내기'; return; }
      b.disabled = true; try { const ok = await rpc('br_class_kick', { p_class: cl.id, p_nick: b.dataset.k }); msg = ok ? `${b.dataset.k}님을 내보냈습니다. 반 코드가 바뀌었으니 앞으로는 새 링크를 보내세요.` : '이미 나간 사람입니다.'; rank(); } catch (x) { b.disabled = false; $('cMsg').textContent = why(x); }
    });
  }
  function adding(box) {
    box.innerHTML = `<h2>우리 반 랭킹</h2><div class="scope">${scopes()}</div><div class="narrow"><p>반을 만들고 초대 링크를 보내면 반 사람끼리만 보는 랭킹이 생깁니다. 만든 사람은 각자의 연습 횟수, 시간, 정확도도 볼 수 있습니다.</p>${user && nick ? `<form id="cNew"><label for="cName">새 반 이름</label><div class="row"><input id="cName" maxlength="20" autocomplete="off" placeholder="예: 화목 7시반" required><button class="main">반 만들기</button></div></form><form id="cJoin"><label for="cCode">받은 반 코드로 참여</label><div class="row"><input id="cCode" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="6글자" required><button class="main">참여하기</button></div></form>` : gate()}<p id="cMsg" role="status"></p></div>`;
    wire(box); if (!$('cNew')) return;
    $('cNew').onsubmit = async e => { e.preventDefault(); const b = e.submitter || $('cNew').querySelector('button'); b.disabled = true; try { const r = await rpc('br_class_create', { p_name: $('cName').value }); if (r.status !== 'ok') { $('cMsg').textContent = CLASS[r.status]; return; } scope = r.id; msg = '반을 만들었습니다. 초대 링크를 복사해 보내세요.'; rank(); } catch (x) { $('cMsg').textContent = why(x); } finally { b.disabled = false; } };
    $('cJoin').onsubmit = e => { e.preventDefault(); const c = $('cCode').value.trim().toUpperCase(); if (/^[A-Z0-9]{6}$/.test(c)) location.hash = 'class-' + c; else $('cMsg').textContent = '반 코드는 영어와 숫자 6글자입니다.'; };
  }
  async function invite(box, code, stale) {
    const show = (h, body) => { if (!stale()) box.innerHTML = `<div class="narrow"><h2>${h}</h2>${body}<p id="cMsg" role="status"></p></div>`; };
    if (!user || !nick) { pend.set(code); return show('반 초대를 받았습니다', `<p>${user ? '별명을 정하면' : '로그인하거나 가입하면'} 이 반에 참여할 수 있습니다.</p><div class="row"><a class="main btn" href="#account">${user ? '별명 정하기' : '로그인 또는 가입'}</a></div>`); }
    pend.set(null); show('반을 찾는 중입니다', '');
    const enter = r => { scope = r.id; msg = r.status === 'in' ? '' : `${ban(r.name)}에 참여했습니다.`; history.replaceState(null, '', '#rank'); rank(); };
    try {
      const r = await rpc('br_class_join', { p_code: code, p_go: false }); if (stale()) return;
      if (r.status === 'in') return enter(r);
      if (r.status !== 'ask') return show('참여할 수 없습니다', `<p>${CLASS[r.status]}</p><div class="row"><a href="#rank">랭킹으로</a></div>`);
      show(`${esc(ban(r.name))}에 참여할까요?`, '<p>반 사람들에게 별명과 순위가 보입니다. 반을 만든 사람은 연습 횟수, 시간, 정확도도 볼 수 있습니다.</p><div class="row"><button class="main" id="cGo">참여하기</button><a href="#rank">나중에</a></div>');
      $('cGo').onclick = async () => { $('cGo').disabled = true; try { const j = await rpc('br_class_join', { p_code: code, p_go: true }); if (j.status === 'ok' || j.status === 'in') enter(j); else $('cMsg').textContent = CLASS[j.status]; } catch (x) { $('cMsg').textContent = why(x); $('cGo').disabled = false; } };
    } catch (x) { show('연결하지 못했습니다', `<p>${why(x)}</p>`); }
  }
  async function finish(run, el) {
    if (user && !nick) try { nick = (await rpc('br_me')).nick; header(); } catch {} // 다른 탭에서 별명을 정했을 수 있다
    if (!user || !nick) { el.innerHTML = `<a href="#account">${user ? '별명을 정하면' : '로그인하면'} 다음 기록부터 랭킹에 올라갑니다</a>`; return; }
    try {
      const r = await rpc('br_submit', { p_kind: run.kind, p_chars: run.n, p_dur: run.d, p_acc: run.acc, p_won: run.won });
      if (r.status !== 'ok') { el.textContent = '이 기록은 랭킹 조건에 맞지 않아 올리지 않았습니다.'; return; }
      const m = ['r', 'e', 'v'].includes(run.kind) ? 'wpm' : 'xp', me = (await rpc('br_board', { p_metric: m, p_week: true })).find(x => x.me);
      el.innerHTML = `<a href="#rank">${me ? `이번 주 ${m === 'wpm' ? '속도' : '학습량'} ${esc(me.pos)}위` : '랭킹 보기'}</a>`;
    } catch { el.textContent = '연결이 끊겨 랭킹에 올리지 못했습니다. 기록은 이 기기에 저장됐습니다.'; }
  }
  function draw(v) { view = v; if (v === 'rank') rank(); if (v === 'account') { if (linkError && !note) note = '링크가 만료됐거나 이미 사용됐습니다. 다시 시도해주세요.'; account(); } }
  function init(a) {
    app = a; document.querySelectorAll('[data-cloud]').forEach(e => e.hidden = false); header();
    if (linkError) location.hash = 'account';
    sb.auth.onAuthStateChange((ev, session) => {
      const before = user?.id; user = session?.user || null;
      if (ev === 'PASSWORD_RECOVERY') { recovering = true; location.hash = 'account'; }
      // 콜백 안에서 바로 요청하면 인증 잠금과 엉키므로 다음 차례로 미룬다
      if (user?.id !== before) setTimeout(async () => {
        nick = null; ready = false; header();
        if (user) { if (ev === 'SIGNED_IN') note = ''; try { await load(); } catch { note = '기록을 불러오지 못했습니다. 새로고침해 주세요.'; } if (view === 'account' && ev === 'SIGNED_IN' && nick && !recovering) { location.hash = pend.get() ? 'class-' + pend.get() : 'practice'; return; } }
        else { app.clear(); classes = []; scope = ''; }
        draw(view);
      }, 0);
      else if (ev === 'PASSWORD_RECOVERY') draw('account');
    });
    addEventListener('pagehide', () => { if (timer) push().catch(() => {}); });
  }
  return { on, init, touch, finish, draw, sb, nick: () => nick };
})();
