// 계정 기록은 공통 인증 API에, 손님 기록은 기존 브라우저 저장소에 보관한다.
(function (root) {
  const editionOf = pathname => /\/v[24](?:\/|$)/.test(pathname) ? 'v2' : 'v1';
  const loadFailure = error => error.status === 401 ? '로그인이 만료되었습니다. 다시 로그인하거나 손님으로 시작해 주세요.' : error.status === 403 ? '이 계정의 기록을 열 수 없습니다. 계정을 확인하거나 손님으로 시작해 주세요.' : error.name === 'TimeoutError' ? '계정 응답이 늦습니다. 연결을 확인하고 다시 불러오거나 손님으로 시작해 주세요.' : error.status >= 500 ? '계정 보관소에 문제가 있습니다. 잠시 뒤 다시 불러오거나 손님으로 시작해 주세요.' : '계정 기록에 연결하지 못했습니다. 인터넷 연결을 확인하고 다시 불러오거나 손님으로 시작해 주세요.';
  function createSync({ userId, revision, send, cache, notify }) {
    let latest = null, running = null, blocked = false, failed = false, acknowledged = null;
    function remember(dirty) {
      try { cache(userId, { revision, data: latest && JSON.parse(latest), dirty }); }
      catch { notify('브라우저 임시 보관을 사용할 수 없습니다. 저장 완료를 확인해 주세요.'); }
    }
    async function pump() {
      while (latest !== null && !blocked) {
        const snapshot = latest;
        notify('계정에 기록을 보관하고 있습니다…');
        try {
          const result = await send({ revision, data: JSON.parse(snapshot) });
          revision = result.revision; acknowledged = snapshot; failed = false;
          remember(latest !== snapshot);
          if (latest === snapshot) { latest = null; notify('계정에 기록을 보관했습니다.'); }
        } catch (error) {
          blocked = error.status === 409 || error.status === 401; failed = true;
          remember(true);
          notify(blocked ? '다른 화면에서 기록이 바뀌었거나 로그인이 만료되었습니다. 임시 기록을 내려받고 다시 불러와 주세요.' : '계정에 보관하지 못했습니다. 이 브라우저에 임시 보관 중입니다. 다시 저장해 주세요.');
          break;
        }
      }
    }
    function flush() {
      if (!running && latest !== null && !blocked && !failed) running = pump().finally(() => { running = null; });
      return running || Promise.resolve();
    }
    return {
      save(data) {
        const encoded = JSON.stringify(data);
        if (latest === null && encoded === acknowledged) return;
        latest = encoded; remember(true); void flush();
      },
      flush,
      retry() { if (!blocked) failed = false; return flush(); },
      dirty: () => latest !== null,
    };
  }
  if (typeof module === 'object' && module.exports) { module.exports = { createSync, editionOf, loadFailure }; return; }

  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const auth = local ? `http://${location.hostname}:3003/auth` : 'https://game.daehoon.games/auth';
  const login = local ? `http://${location.hostname}:5173/login` : 'https://daehoon.games/login';
  const edition = editionOf(location.pathname);
  const endpoint = `${auth}/progress/muhyub?edition=${edition}`;
  let sync = null, accountMode = false, current = null;
  const bar = document.createElement('aside'); bar.id = 'account-records'; bar.setAttribute('aria-label', '계정과 기록 저장');
  const message = document.createElement('span'); message.setAttribute('role', 'status');
  const link = document.createElement('a'); link.href = `${login}?return=${encodeURIComponent(location.href)}`; link.textContent = '로그인';
  const retry = document.createElement('button'); retry.type = 'button'; retry.textContent = '다시 저장'; retry.hidden = true;
  const download = document.createElement('button'); download.type = 'button'; download.textContent = '임시 기록 내려받기'; download.hidden = true;
  const reload = document.createElement('button'); reload.type = 'button'; reload.textContent = '다시 불러오기'; reload.hidden = true;
  bar.append(message, link, retry, download, reload); document.body.prepend(bar);
  const style = document.createElement('style'); style.textContent = '#account-records{position:fixed;right:12px;bottom:12px;z-index:900;display:flex;align-items:center;flex-wrap:wrap;gap:10px;max-width:min(560px,calc(100vw - 24px));padding:4px 12px;border:1px solid #b8aa91;border-radius:8px;background:#f5efdfee;color:#302b23;font:13px/1.5 sans-serif;box-shadow:0 4px 16px #0003}#account-records span{min-width:0}#account-records span:empty{display:none}#account-records:has(span:empty){opacity:.35;padding:2px 10px;background:transparent;box-shadow:none;border-color:transparent}#account-records:has(span:empty):hover{opacity:1;background:#f5efdfee;border-color:#b8aa91}@media(max-width:700px){#account-records{padding:3px 10px;font-size:12px}}#account-records a{color:#225e54}#account-records button{padding:3px 9px;border:1px solid #b8aa91;background:transparent;color:inherit;border-radius:4px}#account-records [hidden]{display:none}'; document.head.append(style);
  // 2026-12-15 사용자: 맨 위 띠가 화면을 밀어 아래가 잘린다 → 화면 위에 떠 있는 작은 알림으로. 손님 안내는 잠깐 보이고 「로그인」만 남는다
  let quiet = 0;
  const notify = text => { clearTimeout(quiet); message.textContent = text; if (/^손님 기록은|보관했습니다\.$|계정에 보관합니다\.$/.test(text)) quiet = setTimeout(() => { if (message.textContent === text) message.textContent = ''; }, 5000); retry.hidden = !sync?.dirty(); download.hidden = !sync?.dirty(); reload.hidden = !sync?.dirty(); };
  const cacheKey = id => `daehoon.muhyub.${edition}.${id}`;
  const cache = (id, data) => localStorage.setItem(cacheKey(id), JSON.stringify(data));
  const request = async (url, init = {}) => {
    const response = await fetch(url, { ...init, credentials: 'include', signal: AbortSignal.timeout(8000) });
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error('request failed'), { status: response.status });
    return data;
  };
  download.onclick = () => {
    const blob = new Blob([JSON.stringify(current)], { type: 'application/json' }), url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'muhyub-records.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  retry.onclick = () => void sync?.retry(); reload.onclick = () => location.reload();
  window.addEventListener('beforeunload', event => { if (sync?.dirty()) { event.preventDefault(); event.returnValue = ''; } });

  root.MuhyubAccount = {
    ownsRecords: () => accountMode,
    save(data) { if (accountMode) { current = data; sync?.save(data); } },
    async ready(apply) {
      const go = document.getElementById('goBtn'); if (go) go.disabled = true;
      notify('계정 기록을 확인하고 있습니다…');
      async function load() {
        const view = await request(`${auth}/me`);
        if (!view.user) { notify('손님 기록은 이 브라우저에 보관합니다.'); return; }
        const saved = await request(endpoint);
        let draft = null; try { draft = JSON.parse(localStorage.getItem(cacheKey(view.user.id)) || 'null'); } catch {}
        if (draft?.dirty && draft.revision !== saved.revision) {
          localStorage.setItem(`${cacheKey(view.user.id)}.conflict`, JSON.stringify(draft));
          current = draft.data; download.hidden = false;
          await new Promise(resolve => {
            message.textContent = '임시 기록과 계정 기록이 다릅니다. 임시 기록은 별도로 보관합니다.';
            reload.textContent = '계정 기록으로 시작'; reload.hidden = false; reload.onclick = resolve;
          });
          reload.textContent = '다시 불러오기'; reload.onclick = () => location.reload(); reload.hidden = true;
        }
        accountMode = true;
        sync = createSync({ userId: view.user.id, revision: saved.revision, cache, notify,
          send: body => request(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...body, ownerId: view.user.id }) }) });
        const recover = draft?.dirty && draft.revision === saved.revision ? draft.data : null;
        current = apply(recover || saved.data);
        link.textContent = '계정 바꾸기';
        // The dedicated login page returns immediately for signed-in users; logout here first.
        link.onclick = async event => {
          event.preventDefault(); await sync.flush(); if (sync.dirty()) return;
          try { await request(`${auth}/logout`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }); location.href = link.href; }
          catch { notify('로그아웃하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); }
        };
        notify(`${view.user.name || '로그인한 사용자'} 님의 업적과 지난 생을 계정에 보관합니다.`);
        if (recover) sync.save(current);
      }
      await new Promise(resolve => {
        const attempt = () => load().then(resolve).catch(error => {
          notify(loadFailure(error));
          reload.hidden = false; reload.onclick = () => { reload.hidden = true; void attempt(); };
          const guest = document.createElement('button'); guest.type = 'button'; guest.textContent = '손님으로 시작';
          guest.onclick = () => { guest.remove(); reload.hidden = true; notify('손님 기록은 이 브라우저에 보관합니다.'); resolve(); };
          if (!bar.querySelector('[data-guest]')) { guest.dataset.guest = ''; bar.append(guest); }
        });
        void attempt();
      });
      for (const guest of bar.querySelectorAll('[data-guest]')) guest.remove();
      if (go) go.disabled = false;
    },
  };
})(typeof window === 'object' ? window : {});
