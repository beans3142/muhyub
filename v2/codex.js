// 인물첩: 여러 생에서 실제로 마주친 사람의 그림을 모아 보는 화면(2026-12-28).
// 기록은 rec.faces = { 그림: [이름, 자리] }에 남아 다음 생과 계정으로 이어진다. 이름은 통성명한 뒤에만 적는다.
// 만나지 못한 주요 인물은 그림자로만 보이고 누구인지 말하지 않는다. 그 밖의 사람은 만난 사람만 보인다.
(function (G) {
  'use strict';
  const cast = G.V2_CAST_PORTRAITS || {}, META = () => G.PORTRAIT_META || {}, h = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const STAGE = ['어린 시절', '소년기', '전성기', '중년기', '노년기'];
  const GROUP = [['정파와 무림맹', 'sect mart tao monk clan'], ['표국과 무관', 'escort'], ['사파와 녹림', 'black shady'], ['마교', 'demon'], ['살수와 새외', 'shadow foreign'], ['관아와 궁중', 'gov court'], ['개방', 'beggar'],
    ['글과 의술', 'scholar med geo story'], ['장사와 객잔', 'merchant inn smith craft'], ['놀이패와 기루', 'artist troupe'], ['마을 사람', 'civ village farm fish hunt herb porter steward']];
  const groupOf = id => { const c = (META()[id] || {}).cls; return (GROUP.find(([, l]) => l.split(' ').includes(c)) || ['그 밖의 사람'])[0]; };
  // 주연 한 사람의 그림: 나이 판(stages)과 같은 뿌리의 옷 그림
  const people = Object.entries(cast).filter(([, c]) => c.stages && c.stages.length).map(([name, c]) => {
    const roots = new Set(c.stages.map(([, id]) => id.replace(/_s\d$/, ''))), base = new Map(c.stages.map(([s, id]) => [id, STAGE[s]]));
    const wear = Object.keys(META()).filter(k => !base.has(k) && [...roots].some(r => k.startsWith(r + '_')) && hasArt(k));
    return { who: name, pics: [...[...base].map(([id, t]) => ({ id, t })), ...wear.map(id => ({ id, t: id.endsWith('_white') ? '머리가 센 뒤' : '다른 옷' }))] };
  });
  const owner = new Map(people.flatMap(p => p.pics.map(x => [x.id, p.who])));
  const faces = () => rec.faces || (rec.faces = {});
  const ME = '나';
  let timer = 0;
  const later = () => { if (!timer) timer = setTimeout(() => { timer = 0; save(); }, 4000); };
  // 장면에 얼굴이 선 순간 적는다. 이름을 모르고 지나친 사람은 자리만, 나중에 이름을 알면 이름을 채운다
  function see(id, name, role) {
    const k = id && artFile(id); if (!k || /^SIL_/.test(k)) return;
    const F = faces(), old = F[k], nm = name && name !== '???' && !(typeof unkName === 'function' && unkName(name)) ? String(name).slice(0, 14) : '';
    const now = [nm || old && old[0] || '', String(role || '').slice(0, 16) || old && old[1] || ''];
    if (role === ME && old) return; // 어린 시절의 내 그림은 마을 아이와 같은 그림을 쓴다. 먼저 만난 사람이 있으면 그대로 둔다
    if (old && old[0] === now[0] && old[1] === now[1]) return;
    F[k] = now; later();
  }
  // 색을 칠해야 하는 그림(키 색 옷)은 대표 색을 입혀 보인다
  const shown = id => /^K_sect|^P_.*_sect$/.test(id) ? id + '~jeong' : (META()[id] || {}).pal ? keyPal(id, id, 1) : id;
  const known = who => people.find(p => p.who === who).pics.some(x => (faces()[x.id] || [])[0]);
  // 주연의 작은 그림은 상반신만 있는 180픽셀짜리라 인물첩에는 원본을 쓴다. 만나지 못한 사람의 그림자는 작은 그림으로 충분하다
  const pic = (id, met) => imgTag(met ? shown(id) : id, '', met && /^V2_/.test(id)).replace('<img ', '<img loading="lazy" decoding="async" ');
  const TABS = ['이름난 사람', '스친 사람', '나의 모습'];
  let el = null, tab = 0, list = [], at = 0, sub = 0;
  function cards() {
    const F = faces();
    if (tab === 0) return [['', people.map(p => ({ who: p.who, pics: p.pics, met: p.pics.some(x => F[x.id]) })).sort((a, b) => b.met - a.met)]];
    const mine = tab === 2, ids = Object.keys(F).filter(k => !owner.has(k) && (/^P_/.test(k) || F[k][1] === ME) === mine && hasArt(k)), by = new Map(), same = new Map();
    const old = id => (META()[id] || {}).age || 20;
    for (const id of ids.sort((a, b) => old(a) - old(b))) {
      const [nm, role] = F[id], key = !mine && nm ? nm + '|' + role : id, pic = { id, t: STAGE[faceStage(old(id))] };
      if (same.has(key)) { same.get(key).pics.push(pic); continue; } // 같은 사람의 나이별 모습은 한 장에 묶는다
      const g = mine ? '' : groupOf(id), c = { pics: [pic], met: true }; same.set(key, c); by.has(g) || by.set(g, []); by.get(g).push(c);
    }
    return mine ? [...by] : GROUP.map(([g]) => [g, by.get(g)]).concat([['그 밖의 사람', by.get('그 밖의 사람')]]).filter(x => x[1]);
  }
  const titleOf = c => { const F = faces(); if (c.who) return c.met ? known(c.who) ? c.who : '이름을 모르는 사람' : '아직 만나지 못한 사람'; const f = F[c.pics[0].id] || []; return tab === 2 ? STAGE[faceStage((META()[c.pics[0].id] || {}).age || 20)] : f[0] || f[1] || '이름을 모르는 사람'; };
  const roleOf = (c, id) => { const f = faces()[id] || []; return tab === 2 ? '' : c.who ? known(c.who) ? f[1] || '' : '' : f[0] ? f[1] || '' : ''; };
  const cover = c => { const F = faces(), got = c.pics.filter(x => F[x.id] && x.t !== '다른 옷'); return (got.length ? got.find(x => x.t === '전성기') || got[got.length - 1] : c.pics.find(x => F[x.id]) || c.pics.find(x => x.t === '전성기') || c.pics[0]).id; }; // 겉장은 본 적 있는 전성기 모습, 없으면 가장 나이 든 모습
  function draw() {
    const groups = cards(); list = groups.flatMap(g => g[1]); let i = 0;
    el.querySelector('.cx-tabs').innerHTML = TABS.map((t, k) => `<button type="button" role="tab" aria-selected="${k === tab}" data-tab="${k}">${t}</button>`).join('');
    el.querySelector('.cx-body').innerHTML = groups.map(([g, L]) => `<section>${g ? `<h3>${h(g)}</h3>` : ''}<div class="cx-grid">${L.map(c => { const t = titleOf(c); return `<button type="button" class="cx-card${c.met ? '' : ' un'}" data-i="${i++}" data-ids="${h(c.pics.map(x => x.id).join('|'))}"${c.met ? '' : ' disabled'} aria-label="${h(t)}"><span class="cx-pic">${pic(cover(c), c.met)}</span><b>${c.met ? h(t) : '???'}</b></button>`; }).join('')}</div></section>`).join('')
      || `<p class="cx-none">${tab === 2 ? '아직 남은 모습이 없다. 한 생을 살면 그때그때의 모습이 여기에 남는다.' : '아직 마주친 사람이 없다. 강호에서 만난 사람이 여기에 남는다.'}</p>`;
    el.querySelector('.cx-body').scrollTop = 0;
  }
  function show(i, k) {
    const c = list[i]; if (!c || !c.met) return; at = i; sub = k != null ? k : c.pics.findIndex(x => x.id === cover(c));
    const F = faces(), x = c.pics[sub], role = roleOf(c, x.id), v = el.querySelector('.cx-view');
    // 큰 그림은 줄인 그림이 아니라 원본이다. 원본보다 크게 늘리지 않는다
    v.dataset.id = x.id;
    v.innerHTML = `<div class="cx-big">${imgTag(shown(x.id), '', true)}</div><div class="cx-side"><h2>${h(titleOf(c))}</h2>${x.t && tab !== 2 ? `<p>${h(x.t)}</p>` : ''}${role && role !== titleOf(c) ? `<p>${h(role)}</p>` : ''}${c.pics.length > 1 ? `<div class="cx-ages">${c.pics.map((y, n) => F[y.id] ? `<button type="button" data-k="${n}" aria-pressed="${n === sub}" aria-label="${h(y.t)}">${pic(y.id, true)}<small>${h(y.t)}</small></button>` : y.t === '다른 옷' ? '' : `<span class="un">${pic(y.id, false)}<small>???</small></span>`).join('')}</div>` : ''}<div class="cx-go"><button type="button" data-go="-1">이전 사람</button><button type="button" data-go="1">다음 사람</button><button type="button" data-back>목록으로</button></div></div>`;
    el.classList.add('one');
  }
  const step = d => { for (let n = 1; n <= list.length; n++) { const i = (at + d * n + list.length * n) % list.length; if (list[i].met) return show(i); } };
  const back = () => { el.classList.remove('one'); const b = el.querySelector(`[data-i="${at}"]`); if (b) b.focus(); };
  function build() {
    el = document.createElement('dialog'); el.id = 'codex'; el.setAttribute('aria-label', '인물첩');
    el.innerHTML = '<header><h1>인물첩</h1><div class="cx-tabs" role="tablist"></div><button type="button" class="cx-x" data-x>닫기</button></header><div class="cx-body"></div><div class="cx-view"></div>';
    document.body.append(el);
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target.closest('.cx-big') && e.target.tagName === 'IMG') e.target.closest('.cx-big').classList.toggle('full'); return; } const d = b.dataset;
      if ('x' in d) el.close(); else if (d.tab) { tab = +d.tab; el.classList.remove('one'); draw(); } else if (d.i) show(+d.i); else if (d.k) show(at, +d.k); else if (d.go) step(+d.go); else if ('back' in d) back(); });
    el.addEventListener('cancel', e => { if (el.classList.contains('one')) { e.preventDefault(); back(); } });
    // 게임의 단축키가 인물첩 뒤에서 눌리지 않게 막는다
    el.addEventListener('keydown', e => { e.stopPropagation(); if (el.classList.contains('one') && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); } });
  }
  function open() { if (!el) build(); el.classList.remove('one'); draw(); if (!el.open) el.showModal(); }
  const CODEX = G.CODEX = { see, open, people, faces };
  const btn = document.getElementById('codexBtn'); if (btn) btn.onclick = open;
  addEventListener('pagehide', () => { if (timer) { clearTimeout(timer); timer = 0; save(); } });
})(window);
