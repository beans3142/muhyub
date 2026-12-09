// ChatGPT image queue runner. Runs inside a chatgpt.com tab with no other helper.
//
// How to run: open chatgpt.com, open DevTools console (F12), paste this whole file,
// press Enter, then pick art/prompts-v2-cast.json in the file dialog that opens
// (or call CQ.load(arrayOfItems) yourself). Each item is {id, chat, prompt}.
//
// What it does: for each item not yet done, it opens a new chat when `chat` changes,
// sends the prompt, waits for the image, and downloads it as <id>.png into the
// browser's download folder. If ChatGPT shows a limit message or no image comes,
// it waits WAIT_LIMIT and sends the same prompt again. Done ids are kept in
// localStorage, so pasting the script again resumes where it stopped.
// CQ.stop() stops after the current item. CQ.status() shows progress.
// Optional: CQ.start(items, {only: ['V2_a_y', ...]}) limits the run to those ids.
// Several tabs: set window.CQ_PART = [k, n] before pasting (k = 0..n-1); each tab then
// takes every n-th character, so tabs never draw the same picture.
(() => {
  const KEY = 'cq_done_v1', WAIT_LIMIT = 20 * 60e3, GAP = 20e3, MAX_GEN = 12 * 60e3;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const done = () => new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  const markDone = id => { const d = done(); d.add(id); localStorage.setItem(KEY, JSON.stringify([...d])); };
  const log = (...a) => { console.log('%c[CQ]', 'color:#c60', new Date().toLocaleTimeString(), ...a); CQ.last = a.join(' '); };
  const busy = () => !!document.querySelector('button[aria-label="중지"], button[aria-label="Stop"], button[data-testid="stop-button"]');
  const imgs = () => [...new Set([...document.querySelectorAll('img')]
    .filter(i => i.naturalWidth >= 500 && /생성된|Generated/i.test(i.alt || '')).map(i => i.src))];
  const lastReply = () => { const a = [...document.querySelectorAll('[data-message-author-role="assistant"]')].pop(); return a ? a.innerText : ''; };

  async function send(text) {
    const e = document.querySelector('.ProseMirror[contenteditable="true"]');
    if (!e) return false;
    e.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, text);
    await sleep(1200);
    const b = document.querySelector('button[data-testid="send-button"], button[aria-label="보내기"], button[aria-label="프롬프트 보내기"], button[aria-label="Send prompt"]');
    if (!b) return false;
    b.click(); await sleep(3000);
    return e.innerText.trim().length < 5;
  }
  async function newChat() {
    const a = document.querySelector('[data-testid="create-new-chat-button"], button[aria-label="새 채팅"], button[aria-label="New chat"], a[href="/"]');
    if (a) a.click(); else location.assign('/');
    for (let k = 0; k < 20 && location.pathname !== '/'; k++) await sleep(500);
    await sleep(3000);
  }
  async function download(src, id) {
    const b = await (await fetch(src)).blob();
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = id + '.png';
    document.body.appendChild(a); a.click(); a.remove();
    return b.size;
  }
  async function one(it) {
    for (let tries = 0; tries < 6 && !CQ.stopped; tries++) {
      const before = new Set(imgs());
      if (!(await send(it.prompt))) { log(it.id, 'send failed, retry in 1 min'); await sleep(60e3); continue; }
      const t0 = Date.now();
      await sleep(10e3);
      while (busy() && Date.now() - t0 < MAX_GEN) await sleep(5e3);
      await sleep(3e3);
      const fresh = imgs().filter(s => !before.has(s));
      if (fresh.length) { const n = await download(fresh[fresh.length - 1], it.id); markDone(it.id); log(it.id, 'saved', n, 'bytes'); return true; }
      const r = lastReply().slice(0, 160).replace(/\s+/g, ' ');
      log(it.id, 'no image:', r, '| waiting', WAIT_LIMIT / 60e3, 'min');
      await sleep(WAIT_LIMIT);
    }
    return false;
  }
  async function start(items, opt = {}) {
    if (CQ.running) return log('already running');
    CQ.items = items; CQ.running = true; CQ.stopped = false;
    let chat = null;
    const part = opt.part || window.CQ_PART;
    const chats = [...new Set(items.map(i => i.chat))];
    for (const it of items) {
      if (CQ.stopped) break;
      if (opt.only && !opt.only.includes(it.id)) continue;
      if (part && chats.indexOf(it.chat) % part[1] !== part[0]) continue;
      if (done().has(it.id)) continue;
      if (it.chat !== chat) { await newChat(); chat = it.chat; }
      CQ.current = it.id;
      const ok = await one(it);
      if (!ok) log(it.id, 'gave up');
      await sleep(GAP);
    }
    CQ.running = false; CQ.current = null; log('finished', CQ.status());
  }
  function load(items, opt) { start(items, opt); return items.length + ' items'; }
  function pick() {
    const f = document.createElement('input'); f.type = 'file'; f.accept = '.json'; f.id = 'cq-file';
    f.style.cssText = 'position:fixed;top:8px;left:8px;z-index:99999;background:#fff';
    f.onchange = async () => { const items = JSON.parse(await f.files[0].text()); f.remove(); log('loaded', items.length); start(items); };
    document.body.appendChild(f);
    return f;
  }
  const CQ = window.CQ = window.CQ || {};
  Object.assign(CQ, {
    start, load, pick,
    stop: () => { CQ.stopped = true; return 'stopping after current item'; },
    reset: () => { localStorage.removeItem(KEY); return 'progress cleared'; },
    status: () => { const d = done(); const part = window.CQ_PART, ch = [...new Set((CQ.items || []).map(i => i.chat))]; const all = (CQ.items || []).filter(i => !part || ch.indexOf(i.chat) % part[1] === part[0]); return `${all.filter(i => d.has(i.id)).length}/${all.length} done, current ${CQ.current || '-'}, last: ${CQ.last || ''}`; },
  });
  if (!CQ.running) { const f = pick(); try { f.click(); } catch (e) { } log('pick the queue json (file box at top-left)'); }
})();
