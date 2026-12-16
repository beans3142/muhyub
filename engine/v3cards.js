// v3 사람 카드와 회상(설계 5.4, 9.2).
// 1) 스승 카드: 스승을 처음 모실 때 그 사람을 카드 한 장으로 소개한다. 경지는 말로, 손에 든 병기와 대표 무공, 자리, 성품 한 줄.
//    스승이 생기는 길은 스무 곳이 넘는다. 하나하나 고치지 않고 meet()에서 대기열에 넣고 say()에서 내보낸다(한 층).
// 2) 회상: 해마다 지난해와 견주어 큰일(입문·이탈·혼인·스승의 죽음·전쟁·원수의 끝·자리·경지)을 적어 두고,
//    생이 끝나면 그 가운데 서너 장면과 주요 인물의 뒷이야기를 고른다. 화면 어디에도 숫자는 쓰지 않는다.
(function (root) {
  const LIFE = root.LIFE; if (!LIFE) return;
  const C = LIFE.V3C = {};
  const I = () => LIFE._in || {};
  const J = (w, p) => (I().J ? I().J(w, p) : w + p.slice(-1));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const G = () => root; // 데이터는 window에 바로 붙는다(data/arts.js의 G = window)

  // ---------- 스승 카드 ----------
  // 병기 갈래: 무공의 k를 손에 쥔 것으로 읽는다
  const TOOL = { 검: '검', 도: '도', 창: '창', 봉: '봉', 권: '권', 장: '장', 지: '지', 조: '권', 각: '권', 암기: '암기', 편: '편', 음공: '음공', 진법: '진법', 독공: '독공' };
  const HAND = { 검: '검을 쓴다', 도: '칼을 쓴다', 창: '창을 쓴다', 봉: '봉을 쓴다', 권: '맨주먹을 쓴다', 장: '손바닥을 쓴다', 지: '손가락을 쓴다', 조: '갈퀴처럼 세운 손을 쓴다', 각: '발을 쓴다', 암기: '암기를 던진다', 편: '채찍을 쓴다', 음공: '소리를 쓴다', 진법: '진을 펼친다', 독공: '독을 쓴다' };
  const GRP_K = { 검: '검', 도: '도', 창: '창', 봉: '창', 권: '권', 장: '권', 지: '권', 조: '권', 각: '각', 암기: '암기', 편: '도' };
  const kOf = a => a && (a.k || '').replace(/법$/, '');
  // 경지를 말로(설계 5.4: 「검기를 다룬다」 「일류의 끝에 섰다」)
  function realmWords(r, k) {
    const t = TOOL[k] || '검';
    if (r <= 0) return '무공은 몸 쓰는 요령 정도다';
    if (r === 1) return '기초가 단단하다';
    if (r === 2) return '초식이 손에 붙었다';
    if (r === 3) return '일류의 손속이다';
    if (r >= 4 && r <= 5 && t === '음공') return r === 4 ? '소리에 기를 싣는다' : '소리만으로 사람을 쓰러뜨린다';
    if (r >= 4 && r <= 5 && t === '독공') return r === 4 ? '독기를 손끝에 모은다' : '독기가 몸을 두른다';
    if (r >= 4 && r <= 5 && t === '진법') return r === 4 ? '진 안에서는 여럿을 혼자 막는다' : '진 하나로 고수 여럿을 묶는다';
    if (r === 4) return t === '암기' ? '던진 것에 기를 싣는다' : t === '권' ? '권기를 뿜는다' : t === '장' ? '장풍을 뿜는다' : t === '지' ? '지풍을 쏜다' : `${t}기를 다룬다`;
    if (r === 5) return t === '암기' ? '던진 것이 기의 날을 두른다' : t === '권' || t === '장' ? '주먹에 권강을 두른다' : t === '지' ? '손끝에서 지강이 뻗는다' : `${t}강을 세운다`;
    if (r === 6) return '기운을 안으로 갈무리해 오히려 평범해 보인다';
    return '천하제일을 다투는 사람이다';
  }
  const hearsay = s => /이다$/.test(s) ? s.replace(/이다$/, '이라고들 한다') : s.replace(/다$/, '다고들 한다');
  // 가르칠 때의 성품 한 줄(TEMPER 열둘)
  const TEACH = {
    다정하다: '잘못을 짚을 때도 목소리를 높이지 않는다.', 무뚝뚝하다: '칭찬하는 법이 없다. 고개 한 번 끄덕이면 그것이 칭찬이다.',
    당차다: '망설이는 꼴을 못 본다. 일단 해 보라고 등을 민다.', '수줍음이 많다': '말로 가르치기보다 몸으로 한 번 보여 준다.',
    '고집이 세다': '제 방식이 아니면 처음부터 다시 시킨다.', 쾌활하다: '수련 중에도 농을 던져 숨 돌릴 틈을 준다.',
    차갑다: '뒤처지는 제자를 기다려 주지 않는다.', '욕심이 많다': '제자가 이름을 내야 제 이름도 선다고 여긴다.',
    '의리가 있다': '제 사람이라 여기면 끝까지 감싼다.', '허영심이 있다': '남들 보는 앞에서 가르치기를 좋아한다.',
    '속이 깊다': '말수는 적어도 무엇이 막혔는지 먼저 안다.', 짓궂다: '골탕을 먹여 가며 가르친다. 한 번 당한 것은 잊히지 않는다.',
  };
  // 방회·녹림·수채의 형님이 가르치는 기초(engine/life.js roughBasic과 같은 목록)
  const ROUGH = { gang: ['태조장권', '장권', '개산도법', '태조곤법'], bandit: ['개산도법', '태조곤법', '육합창'] };
  const GI = g => (LIFE.GRADES || []).indexOf(g);
  // 대표 무공: 이미 정해진 것이 있으면 그것, 없으면 그 사람의 세력 무공 가운데 경지에 맞는 가장 높은 공격 무공. 난수를 쓰지 않는다(한 생의 흐름을 바꾸지 않게)
  C.sigArt = function (P, n) {
    const A = G().ARTS || [];
    if (n.arts && n.arts.length) return A.find(a => a.n === n.arts[0]) || null;
    const f = n.fid && LIFE.facDef ? LIFE.facDef(n.fid) : null, h = hash(`${n.name}|${n.id}`);
    // 이름표가 말하는 병기(「음공 고수」가 봉을 가르치지 않게)
    const role = String(n.role || ''), want = /음공/.test(role) ? ['음공'] : /검/.test(role) ? ['검'] : /도객|칼|도부/.test(role) ? ['도'] : /창/.test(role) ? ['창'] : /독/.test(role) ? ['독공', '장', '암기'] : /암기/.test(role) ? ['암기'] : /승|권|주먹/.test(role) ? ['권', '장'] : null;
    // 별호의 끝 글자도 병기를 말한다(「청풍패도」는 칼)
    const ep = String(n.epithet || '').slice(-1), epW = { 검: ['검'], 도: ['도'], 창: ['창'], 권: ['권'], 장: ['장'], 지: ['지'], 각: ['각'] }[ep];
    const want2 = epW || want;
    const fit = l => { const w = want2 ? l.filter(a => want2.includes(kOf(a))) : []; return w.length ? w : l; };
    const best = l => { if (!l.length) return l; const top = Math.max(...l.map(a => GI(a.g))); return l.filter(a => GI(a.g) === top); };
    let pool = [];
    if (f && ROUGH[f.lad]) pool = ROUGH[f.lad].map(x => A.find(a => a.n === x)).filter(Boolean);
    else if (f && LIFE.ARTS_BY_F) {
      const cap = Math.max(0, Math.min(5, (n.realm || 1) - 1));
      const all = (LIFE.ARTS_BY_F[f.id] || []).filter(a => (a.roles || [a.role]).includes('공격') && GI(a.g) >= 0 && !/독문|비전/.test(a.tag || ''));
      pool = best(fit(all.filter(a => GI(a.g) <= cap)));
      // 경지보다 높은 것뿐이면 그 세력의 가장 낮은 무공(사문 사람은 제 집 기초는 안다)
      if (!pool.length && all.length) { const lo = Math.min(...all.map(a => GI(a.g))); pool = fit(all.filter(a => GI(a.g) === lo)); }
    }
    // 세력 없는 고수(떠돌이·은거기인·노승): 일류 이상이면 누구나 익히는 무공 가운데 이름표가 말하는 병기의 것
    if (!pool.length && (n.realm || 0) >= 1 && LIFE.ARTS_BY_F) {
      const cap = Math.max(0, Math.min(4, (n.realm || 1) - 2));
      pool = best(fit((LIFE.ARTS_BY_F.free || []).filter(a => (a.roles || [a.role]).includes('공격') && GI(a.g) >= 0 && GI(a.g) <= cap)));
    }
    if (!pool.length) return null;
    return pool[h % pool.length];
  };
  // 카드의 바탕(HTML 없이). 검사와 기록 내보내기도 이것을 쓴다
  C.teacherFacts = function (P, n) {
    const art = C.sigArt(P, n), k = kOf(art) || (n.wpnG === '권' ? '권' : n.wpnG) || null;
    // 손에 든 것과 가르치는 것이 어긋나지 않게: 대표 무공이 정해지면 그 사람의 병기도 그 갈래다(설계 5.4: 권승이 칼을 가르치는 일)
    if (art && !(n.arts && n.arts.length)) n.arts = [art.n];
    if (art && n.wpn == null && GRP_K[kOf(art)]) n.wpnG = GRP_K[kOf(art)];
    if (!n.temper) n.temper = Object.keys(TEACH)[hash(`${n.name}|t`) % 12]; // 성품이 비어 있던 사람은 여기서 한 번 정한다(뒤로도 같은 성품)
    const pc = LIFE.perceive ? LIFE.perceive(P, n) : { level: 'exact' };
    const sure = pc.level === 'exact' || pc.level === 'realm';
    const rw = realmWords(n.realm || 0, k);
    const seat = n.role && n.org && !String(n.role).includes(n.org) ? `${n.org}의 ${String(n.role).replace(/^(방|산채|수채|채|사문|문|교|가문)의 /, '')}` : (n.role || n.org || ''); // 「흑수방의 방의 형님」이 되지 않게
    return {
      name: n.name, seat, epithet: n.epithet || null,
      realm: sure ? rw : hearsay(rw),
      hand: art ? `${HAND[kOf(art)] || '무기를 쓴다'}. 대표 무공은 「${art.n}」.` : (k && HAND[k] ? `${HAND[k]}.` : '이름 붙은 무공 없이 손에 익은 대로 쓴다.'),
      temper: TEACH[n.temper] || (n.temper ? `${(LIFE.TEMPER_ADN || {})[n.temper] || ''} 사람이다.`.trim() : ''),
    };
  };
  C.teacherCard = function (P, n) {
    const f = C.teacherFacts(P, n);
    return `<div class="tcard"><div class="tc-h"><b>${esc(f.name)}</b>${f.epithet ? ` <i>「${esc(f.epithet)}」</i>` : ''}<small>${esc(f.seat)}</small></div>`
      + `<div class="tc-r"><span>경지</span>${esc(f.realm)}</div><div class="tc-r"><span>손</span>${esc(f.hand)}</div>`
      + (f.temper ? `<div class="tc-r"><span>성품</span>${esc(f.temper)}</div>` : '') + '</div>';
  };
  // meet(P, n, '스승')에서 부른다. 처음 모시는 산 사람만
  C.queueTeacher = function (P, n) {
    if (!n || n.alive === false || n.storyOnly || n.legend || n.family || (n.rels || []).includes('스승')) return;
    const q = P._tcardQ || (P._tcardQ = []);
    if (!q.some(x => x.n === n) && !(P.flags.tcardSeen || []).includes(n.id)) q.push({ n, y: P.year, m: P.month || 1 });
  };
  // say()가 줄을 하나 적은 뒤에 부른다. 그 사람 이름이 나온 줄 바로 뒤에, 아니면 달이 바뀐 뒤 처음 적는 줄 앞에 카드를 꽂는다
  C.flush = function (P, L, t, cls) {
    const q = P._tcardQ; if (!q || !q.length || cls === 'pick' || cls === 'opts') return;
    const s = typeof t === 'string' ? t.replace(/<[^>]+>/g, '') : '';
    for (const x of q.slice()) {
      const stale = x.y !== P.year || x.m !== (P.month || 1);
      if (!stale && !(x.n.name && s.includes(x.n.name))) continue;
      q.splice(q.indexOf(x), 1);
      if (x.n.alive === false) continue;
      (P.flags.tcardSeen = P.flags.tcardSeen || []).push(x.n.id);
      const card = { t: C.teacherCard(P, x.n), cls: 'intro', m: null, card: 'teacher' }; // 소개 줄처럼 달을 달지 않는다
      // 이름이 나온 줄 없이 그 달이 지났으면, 만난 그해 기록 끝에 붙인다(다른 해의 일 사이에 끼지 않게)
      const home = stale ? (P.log || []).find(c => c.year === x.y && c.lines !== L) : null;
      if (home) home.lines.push(card); else if (stale) L.splice(L.length - 1, 0, card); else L.push(card);
    }
  };

  // ---------- 회상: 해마다 큰일을 적는다 ----------
  const W = { join: 6, leave: 8, wed: 6, child: 4, masterDied: 7, kill: 6, foeEnd: 7, feudOff: 6, war: 6, realm: 0, head: 9, title: 3, epithet: 4 };
  function snap(P) {
    const B = P.bonds || [];
    return {
      fid: P.member ? P.member.fid : null, sp: P.spouse ? P.spouse.name : null, kids: P.kids || 0, kills: P.kills || 0, peak: P.peak || 0,
      war: !!(P.chain && P.chain.id === 'war'), head: !!(P.flags && P.flags.leader), titles: (P.titles || []).length, eps: (P.epithets || []).length,
      masters: B.filter(b => (b.rels || []).includes('스승') && b.alive !== false).map(b => b.id),
      foes: B.filter(b => (b.rels || []).includes('원수') && b.alive !== false).map(b => b.id),
    };
  }
  const push = (P, k, t, w) => (P.retro || (P.retro = [])).push({ y: P.year, age: P.age, k, t, w: w != null ? w : W[k] || 3 });
  const byId = (P, id) => (P.bonds || []).find(b => b.id === id);
  C.note = function (P) {
    const now = snap(P), was = P._retroSnap; P._retroSnap = now;
    if (!was) { if (now.fid && LIFE.facDef(now.fid)) push(P, 'join', `${LIFE.facDef(now.fid).n}의 사람으로 자랐다.`, 3); return; }
    if (now.fid && now.fid !== was.fid) { const f = LIFE.facDef(now.fid); if (f) push(P, 'join', was.fid ? `${J(f.n, '으로')} 몸을 옮겼다.` : `${f.n}에 들었다.`); }
    if (was.fid && was.fid !== now.fid) {
      const f = LIFE.facDef(was.fid), lv = (P.v3log || []).filter(x => x.k === 'leave' && x.fid === was.fid).pop(), how = lv ? lv.how : 'formal';
      if (f) push(P, 'leave', how === 'betray' ? `${f.n}에 등을 돌렸다.` : how === 'flee' ? `${f.n}에서 몰래 달아났다.` : how === 'expel' ? `${f.n}에서 쫓겨났다.` : `${J(f.n, '을를')} 떠났다.`, how === 'formal' ? 5 : W.leave);
    }
    if (now.sp && now.sp !== was.sp) push(P, 'wed', `${J(now.sp, '과와')} 혼례를 올렸다.`);
    if (now.kids > 0 && !was.kids) push(P, 'child', '첫아이를 품에 안았다.');
    if (now.kills > 0 && !was.kills) push(P, 'kill', '처음으로 사람의 목숨을 거두었다.');
    for (const id of was.masters) if (!now.masters.includes(id)) { const n = byId(P, id); if (n && n.alive === false) push(P, 'masterDied', `스승 ${J(n.name, '이가')} 세상을 떠났다.`); }
    for (const id of was.foes) if (!now.foes.includes(id)) {
      const n = byId(P, id); if (!n) continue;
      if (n.alive === false) push(P, 'foeEnd', `원수 ${J(n.name, '이가')} 죽었다. 오래 이어진 원한이 거기서 끝났다.`);
      else if (n.feudEnded) push(P, 'feudOff', `원수 ${J(n.name, '과와')} 원한을 풀었다.`);
    }
    if (now.war && !was.war) push(P, 'war', '전쟁터에 나갔다.');
    if (now.peak > was.peak && now.peak >= 4) push(P, 'realm', `${(LIFE.REALMS || [])[now.peak] || ''}에 올랐다.`, now.peak >= 7 ? 9 : now.peak >= 6 ? 7 : now.peak >= 5 ? 5 : 4);
    if (now.head && !was.head) { const f = P.member && LIFE.facDef(P.member.fid); push(P, 'head', f ? `${f.n}의 우두머리가 되었다.` : '한 세력의 우두머리가 되었다.'); }
    if (now.titles > was.titles) { const tl = (P.titles || [])[now.titles - 1]; if (tl && tl.n) push(P, 'title', `${J(tl.n, '이가')} 되었다.`, /장로|문주|방주|가주|당주|각주|원주|총관|채주|교주|맹주|호법|장문/.test(tl.n) ? 5 : 3); }
    if (now.eps > 0 && !was.eps) { const e = (P.epithets || [])[0]; if (e && e.n) push(P, 'epithet', `사람들이 나를 「${e.n}」${(e.n.charCodeAt(e.n.length - 1) - 0xAC00) % 28 ? '이라' : '라'} 부르기 시작했다.`); }
  };

  // 나이를 숫자 없이(「스물 무렵」)
  const TENS = ['열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔', '백'];
  C.ageWord = a => {
    if (a < 10) return '어린 날';
    if (a < 14) return '열 살 남짓';
    if (a < 17) return '열대여섯';
    if (a >= 100) return '백 살을 넘겨';
    const d = Math.floor(a / 10), r = a % 10;
    return r <= 3 ? `${TENS[d - 1]} 무렵` : r <= 6 ? `${TENS[d - 1]} 중반` : `${TENS[d]}을 앞두고`;
  };

  // ---------- 회상: 생이 끝날 때 ----------
  // 큰일 서너 장면: 무게 순으로 고르되 같은 종류는 하나만, 고른 뒤에는 때 순서로
  C.scenes = function (P) {
    const all = (P.retro || []).slice().sort((a, b) => b.w - a.w || a.y - b.y), pick = [], kinds = new Set();
    for (const x of all) { if (pick.length >= 4) break; if (x.w < 4 || kinds.has(x.k)) continue; kinds.add(x.k); pick.push(x); }
    return pick.sort((a, b) => a.y - b.y).map(x => ({ when: C.ageWord(x.age), t: x.t, k: x.k }));
  };
  const has = (n, rs) => (n.rels || []).some(r => rs.includes(r));
  const ALIVE = n => n.alive !== false && !n.dead;
  // 주요 인물의 뒷이야기: 스승·배우자·의형제·제자·원수. 내 뒤에 어떻게 되었는지 한 줄씩
  const pick = (n, l) => l[hash(`${n.name}|${n.id}|${l.length}`) % l.length];
  C.after = function (P) {
    const B = (P.bonds || []).filter(n => !n.storyOnly && !n.legend && n.name), out = [], seen = new Set();
    const add = (n, rel, t) => { if (!n || seen.has(n) || out.length >= 5) return; seen.add(n); out.push({ name: n.name, rel, t }); };
    const top = (rs, k) => B.filter(n => has(n, rs)).sort((a, b) => (b.bond || 0) - (a.bond || 0)).slice(0, k);
    const me = P.peak || P.realm || 0, gone = !P.alive;
    for (const n of top(['스승'], 1)) add(n, '스승', ALIVE(n)
      ? ((n.bond || 0) >= 40 ? pick(n, ['제자를 먼저 보냈다. 그 뒤로는 찾아오는 사람을 잘 들이지 않았다.', '제자를 먼저 보낸 해 겨울, 가르치던 자리를 남에게 넘겼다.', '새 아이들을 받을 때마다 내 이야기를 꺼냈다.'])
        : pick(n, ['내 소식을 듣고도 별말이 없었다. 가르친 아이가 많았다.', '내 이름을 다시 꺼내지 않았다.']))
      : `나보다 먼저 갔다. ${(n.bond || 0) >= 60 ? '가르친 것이 내 손에 남았다.' : '다 배우지 못한 것이 남았다.'}`);
    const sp = P.spouse && B.find(n => n.name === P.spouse.name && has(n, ['배우자']));
    if (sp) add(sp, '배우자', ALIVE(sp)
      ? ((sp.bond || 0) >= 60 ? pick(sp, ['홀로 남아 오래 내 무덤을 돌보았다.', '다시 혼인하지 않았다. 해마다 내 기일에 상을 차렸다.', '아이들을 다 키워 내보낸 뒤에야 내 옷가지를 정리했다.']) : pick(sp, ['상을 치른 뒤 제 집안으로 돌아갔다.', '몇 해 뒤 다른 사람과 살림을 차렸다.']))
      : `나보다 먼저 갔다. 같은 땅에 묻혔다.`);
    for (const n of top(['제자'], 2)) add(n, '제자', !ALIVE(n) ? `나보다 먼저 갔다.`
      : (n.realm || 0) > me ? `스승을 넘어섰다. 사람들은 그를 말할 때 내 이름을 함께 꺼냈다.`
      : (n.realm || 0) >= Math.max(3, me - 1) ? pick(n, ['내 무공을 이어 이름을 얻었다.', '내가 못다 한 초식을 끝내 완성했다.', '제자를 받을 때마다 내 이름부터 가르쳤다.']) : pick(n, ['가르친 것을 지키며 조용히 살았다.', '무공을 내려놓고 저잣거리에서 늙었다. 손버릇만은 그대로였다.']));
    for (const n of top(['의형제', '의자매'], 1)) add(n, '의형제', ALIVE(n) ? pick(n, ['기일마다 술 한 병을 들고 찾아왔다.', '내 자식들을 제 자식처럼 돌보았다.', '내 원수의 이름을 따로 적어 두었다고 한다.']) : `먼저 가서 기다리고 있었다.`);
    for (const n of B.filter(n => has(n, ['원수']) && ALIVE(n)).sort((a, b) => (b.realm || 0) - (a.realm || 0)).slice(0, 1)) add(n, '원수', /차갑다|무뚝뚝하다|속이 깊다/.test(n.temper || '') ? pick(n, ['내 소식을 듣고 한참 말이 없었다.', '내 무덤 앞에 한 번 와서 섰다가 말없이 갔다고 한다.'])
      : /욕심이 많다|허영심이 있다|짓궂다/.test(n.temper || '') ? pick(n, ['내 소식을 듣고 크게 웃었다고 한다.', '내가 쥐고 있던 것부터 챙기러 왔다.']) : pick(n, ['끝내 내 손에 들지 않았다.', '셈을 끝내지 못한 채 늙어 갔다.']));
    const kid = B.filter(n => has(n, ['자식']) && ALIVE(n)).sort((a, b) => (b.age || 0) - (a.age || 0))[0];
    if (kid) add(kid, '자식', (kid.realm || 0) >= 3 ? pick(kid, ['내 이름을 이어 강호에 섰다.', '내 칼을 물려받아 제 이름을 냈다.']) : pick(kid, ['내 뒤를 이어 집을 지켰다.', '무공 대신 살림을 일으켰다.']));
    return out;
  };
  C.retro = function (P) { C.note(P); return { scenes: C.scenes(P), after: C.after(P) }; };
  // 기록 내보내기와 검사용 글
  C.retroText = function (P, r) {
    r = r || (P.end && P.end.retro) || C.retro(P);
    const o = [];
    if (r.scenes.length) { o.push('큰일'); for (const s of r.scenes) o.push(`${s.when} — ${s.t}`); }
    if (r.after.length) { o.push('그 뒤'); for (const a of r.after) o.push(`${a.name}(${a.rel}) — ${a.t}`); }
    return o;
  };
})(typeof window !== 'undefined' ? window : globalThis);
