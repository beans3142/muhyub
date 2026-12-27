// v3 기반 어댑터(docs/design/systems/v3-design.md 3장, 12장 A′). 기존 구조 위에 얹어, 같은 사실을 묻는 길을 한 곳으로 모은다.
//  - kindOf(f): 세력 종류 열하나(문파·불문·세가·방회·녹림·수채·교·관·표국·방·상단, 그리고 연합·암)
//  - sideOf(P|n|f): 정·사·마·관·중
//  - LEX: 종류마다 같은 자리를 부르는 말. 사건 글의 {head}{elder}{sib}{gate}{rule}{expel}{punish}{org} 토큰을 푼다
//  - selfWords(P, s): 문파가 아닌 소속에게 문파 낱말(산문·장문인·문규·사문·파문·면벽)이 제 집 이야기로 나오면 제 집 말로 바꾼다
//  - alive(n), deathY(n), canCast(P, n, o): 사람을 사건·대화·엔딩에 세우는 공통 검사
(function (G) {
  'use strict';
  const L = G.LIFE, V = L.V3 = {};
  const BUDDHIST = /소림|아미|포달랍|보타|천룡사|불|사$/;
  V.kindOf = function (f) {
    if (!f) return null;
    if (typeof f === 'string') f = (G.FACTIONS || []).find(x => x.id === f);
    if (!f) return null;
    switch (f.lad) {
      case 'sect': return BUDDHIST.test(f.n || '') && !/검|파$/.test(f.n || '') || f.id === 'shaolin' || f.id === 'potala' ? '불문' : '문파';
      case 'clan': return '세가';
      case 'gang': return f.id === 'sado' ? '연합' : '방회';
      case 'bandit': return /수로|수채|해사|낭인/.test(f.n || '') || ['river', 'haisha'].includes(f.id) ? '수채' : '녹림';
      case 'demon': return '교';
      case 'guard': return '관';
      case 'escort': return '표국';
      case 'beggar': return '방';
      case 'info': return f.t === '중' ? '상단' : '방';
      case 'league': return '연합';
      case 'shadow': return '암';
      default: return f.t === '관' ? '관' : null;
    }
  };
  const SIDE_T = { 정: '정', 사: '사', 마: '마', 관: '관', 중: '중', 암: '사' };
  V.sideOf = function (x) {
    if (!x) return null;
    if (x.lad || x.cat) return SIDE_T[x.t] || '중'; // 세력
    const fid = x.member ? x.member.fid : x.fid; // 주인공이거나 사람
    const f = fid && (G.FACTIONS || []).find(y => y.id === fid);
    if (f) return SIDE_T[f.t] || '중';
    if (x.v2 && G.V2 && G.V2.W && G.V2.W.STARTS) { const s = G.V2.W.STARTS[x.v2.start]; if (s && s.side) return s.side; }
    return x.t ? SIDE_T[x.t] || null : null;
  };
  // 종류마다 같은 자리의 말. org는 「우리 ○○」의 ○○
  V.LEX = {
    문파: { head: '장문인', elder: '장로', sib: '사형', gate: '산문', rule: '문규', expel: '파문', punish: '면벽', org: '사문' },
    불문: { head: '방장', elder: '장로승', sib: '사형', gate: '산문', rule: '계율', expel: '파계', punish: '참회', org: '사문' },
    세가: { head: '가주', elder: '원로', sib: '종형', gate: '본가 대문', rule: '가법', expel: '족보에서 지움', punish: '가법 집행', org: '가문' },
    방회: { head: '방주', elder: '당주', sib: '형님', gate: '총단', rule: '방규', expel: '방에서 내침', punish: '손가락을 자름', org: '방' },
    녹림: { head: '채주', elder: '두령', sib: '형님', gate: '산채', rule: '산채의 법', expel: '산채에서 내침', punish: '매질', org: '산채' },
    수채: { head: '총채주', elder: '수령', sib: '형님', gate: '수채', rule: '물의 법', expel: '채에서 내침', punish: '물고문', org: '채' },
    교: { head: '교주', elder: '장로', sib: '교우', gate: '신궁', rule: '교리', expel: '배교자 낙인', punish: '형당', org: '교' },
    관: { head: '지휘사', elder: '천호', sib: '동료', gate: '위소', rule: '군율', expel: '파직', punish: '곤장', org: '위소' },
    표국: { head: '국주', elder: '표두', sib: '형님', gate: '표국', rule: '표국의 규율', expel: '표국에서 내침', punish: '벌금', org: '표국' },
    방: { head: '방주', elder: '장로', sib: '형님', gate: '총타', rule: '방규', expel: '방에서 내침', punish: '매질', org: '방' },
    상단: { head: '행수', elder: '대방', sib: '동료', gate: '상단', rule: '상단의 규약', expel: '상단에서 내침', punish: '벌금', org: '상단' },
  };
  const myKind = P => P && P.member ? V.kindOf(P.member.fid) : null;
  V.lex = function (P, key) {
    const f = P && P.member && (G.FACTIONS || []).find(x => x.id === P.member.fid), k = myKind(P);
    if (key === 'head' && f && ['문파', '불문', '세가', '교'].includes(k) && L.ED && L.ED.headTitle) return L.ED.headTitle(f); // 궁주·방장 같은 이름은 그 세력 것으로
    return ((V.LEX[k] || V.LEX.문파)[key]) || key;
  };
  // 토큰은 받침이 바뀔 수 있으므로 뒤의 조사를 다시 붙인다
  const PART = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와', 으로: '으로', 로: '으로' };
  V.tok = function (P, s) {
    if (typeof s !== 'string' || !/\{(head|elder|sib|gate|rule|expel|punish|org)\}/.test(s)) return s;
    const J = L._in && L._in.J;
    return s.replace(/\{(head|elder|sib|gate|rule|expel|punish|org)\}(?:(으로|이|가|은|는|을|를|과|와|로)(?![가-힣]))?/g, (_, k, p) => { const w = V.lex(P, k); return p && J ? J(w, PART[p]) : w + (p || ''); });
  };
  // 문파 낱말 바꾸기: 같은 문장에 다른 세력 이름이 없을 때만(「모산파의 장문인」은 남의 집 이야기다). 따옴표 안 남의 말도 남의 집일 수 있어 건드리지 않는다
  let FNAMES = null;
  const names = () => FNAMES || (FNAMES = new RegExp((G.FACTIONS || []).flatMap(f => [f.n, String(f.n || '').replace(/(사|파|세가|가|문|궁|곡|방)$/, '')]).filter(n => n && n.length >= 2).sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + '|[가-힣]{2,4}파(?=의|에서|에|은|는|이|가| )'));
  const SELF = [['장문인', 'head'], ['산문', 'gate'], ['문규', 'rule'], ['사문', 'org'], ['사형(?![제님])', 'sib']]; // 방회·산채 사람에게 「사형」은 없다. 제 집의 손윗사람 말로(원장 L-A053)
  V.selfWords = function (P, s) {
    const k = myKind(P);
    if (typeof s !== 'string' || !k || k === '문파' || k === '불문' || !/장문인|산문|문규|사문|사형/.test(s)) return s;
    return s.split(/("[^"]*")/).map(seg => seg.startsWith('"') ? seg : seg.split(/(?<=[.!?])\s+/).map(sen => {
      if (names().test(sen) || /강호 소문|소문:/.test(sen)) return sen;
      let out = sen;
      for (const [w, key] of SELF) out = out.replace(new RegExp(w + '(?:(으로|이|가|은|는|을|를|과|와|로)(?![가-힣]))?', 'g'), (_, p) => { const v = V.lex(P, key); return p && PART[p] && L._in ? L._in.J(v, PART[p]) : v + (p || ''); });
      return out;
    }).join(' ')).join('');
  };
  // 구역(설계 8장): 지금 있는 고을을 누가 쥐고 있고, 나는 그 세력의 사람인가.
  // 습격·상납·뒷골목 일처럼 「고을의 주인」이 달라지면 장면이 달라지는 일은 모두 이 한 곳에 묻는다.
  //  own: 고을을 쥔 세력의 정의(FACTIONS 항목)   mine: 내가(또는 내가 난 집이) 그 세력의 사람   house: 내가 난 집의 세력
  V.turf = function (P, place) {
    place = place || P.place;
    const w = P.world, FS = G.FACTIONS || [], alive = f => f && f.alive !== false && f.state !== '멸문';
    const st = P.v2 && G.V2 && G.V2.W && G.V2.W.STARTS ? G.V2.W.STARTS[P.v2.start] : null;
    const house = st && st.fid && place === st.home ? FS.find(f => f.id === st.fid) : null;
    const memberOf = P.member && P.member.fid;
    // 큰 고을에는 여러 세력이 함께 산다(무창: 신의문·쌍룡문·흑수방). 내 세력이 이 고을에 뿌리를 두었으면 그 세력이 내 쪽 주인이다
    const myId = memberOf || (house && house.id), myRt = myId && w && w.F ? w.F[myId] : null;
    if (alive(myRt) && (myRt.home === place || (Array.isArray(myRt.places) && myRt.places.includes(place)))) return { own: FS.find(f => f.id === myId), house, mine: true, memberOf };
    const key = w && w.owner && w.owner[place], rt = key != null && w.F ? w.F[key] : null;
    const own = alive(rt) ? (rt.def || FS.find(f => f.id === key)) : null;
    return { own, house, mine: false, memberOf };
  };
  // 무리를 부르는 말: 녹림은 산적, 수채는 수적, 방회는 왈패, 마적은 마적
  V.thugWord = function (orgName) {
    const f = (G.FACTIONS || []).find(x => x.n === orgName), k = f ? V.kindOf(f) : null;
    return f && f.id === 'mazei' ? '마적' : k === '수채' ? '수적' : k === '방회' || k === '방' ? '왈패' : '산적';
  };
  // 글 원장(설계 7장, 감사 audit_text 1번): 한 생에서 같은 꼴의 문장이 되풀이되지 않게 say() 한 곳에서 막는다.
  // 꼴(지문)은 사람 이름·「」 안·숫자를 가린 문장이다. 같은 꼴이 LIMIT번 나온 뒤에는 장식 갈래(배움·인연·흐린 줄·평서)의 그 문장을 뺀다.
  // 결과(ok·ng)·큰일(big)·고른 줄(pick)·세상 소식(world)·죽음은 빼지 않고 세기만 한다: 이야기의 사실이기 때문이다
  const LIMIT = 2, DROP = new Set(['', 'art', 'bond', 'muted', 'path', 'talk', 'fx', 'act']);
  const maskOf = P => {
    const ns = (P.bonds || []).map(b => b && b.name).filter(n => n && n.length >= 2);
    if (P.name) ns.push(P.name);
    if (!P._fpNames || P._fpNames.n !== ns.length) P._fpNames = { n: ns.length, re: ns.length ? new RegExp(ns.sort((a, b) => b.length - a.length).map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g') : null };
    return P._fpNames.re;
  };
  V.fp = (P, sen) => { const re = maskOf(P); let k = sen.replace(/<[^>]+>/g, '').replace(/「[^」]*」/g, '「」').replace(/\d+/g, '#'); if (re) k = k.replace(re, '@'); return k.replace(/[@]?(이|가|은|는|을|를|과|와|의|에게)(?=\s)/g, '@').replace(/\s+/g, ' ').trim(); };
  V.ledger = function (P, t, cls) {
    if (typeof t !== 'string' || !P || P._noLedger) return t;
    const book = P._fp || (P._fp = Object.create(null)), drop = DROP.has(cls || '');
    /* 문장은 따옴표 밖에서만 나눈다. 따옴표 안 문장 하나를 빼 「학원 진인이 말을 걸었다. 조심해."」처럼 대사가 깨졌다(2026-12-15 회귀 #28).
       태그 속성의 따옴표(data-by="…")는 세지 않고, 대사가 든 단위는 빼지 않는다: 말한 내용은 이야기의 사실이다 */
    const parts = []; { let q = false, s0 = 0;
      for (let i = 0; i < t.length; i++) { const ch = t[i];
        if (ch === '<') { const e = t.indexOf('>', i); if (e > 0) { i = e; continue; } }
        if (ch === '"') { q = !q; continue; }
        if (!q && (ch === '.' || ch === '!' || ch === '?') && /\s/.test(t[i + 1] || '')) { let j = i + 1; while (j < t.length && /\s/.test(t[j])) j++; if (j < t.length && t[j] !== '"' && t[j] !== '<') { parts.push(t.slice(s0, i + 1)); s0 = j; i = j - 1; } }
      }
      parts.push(t.slice(s0)); }
    let changed = false;
    const keep = parts.filter(sen => {
      if (sen.replace(/<[^>]+>/g, '').length < 18 || /"/.test(sen.replace(/<[^>]+>/g, ''))) return true;
      const k = cls === 'art' ? 'art\u0001' + sen.replace(/<[^>]+>/g, '').trim() : V.fp(P, sen), c = book[k] || 0; book[k] = c + 1;
      if (drop && c >= LIMIT) { changed = true; return false; }
      return true;
    });
    if (!changed) return t;
    if (keep.length && keep[0] !== parts[0]) return t;
    return keep.length ? keep.join(' ') : null;
  };
  // 사건 글이 기대는 사실(설계 3.3, 감사 audit_text C): 글이 내 식구·스승을 「움직이는 사람」으로 쓰면 그 사람이 살아 있어야 한다.
  // 템플릿마다 조건을 손으로 달지 않고, 글에서 읽는다. 따옴표 안의 말(「우리 아버지가 깎아 준」)과 남의 식구(「그의 아버지가」)는 보지 않는다
  const ACTOR = [['아버지', ['아버지']], ['어머니', ['어머니']], ['사부', ['스승']], ['스승님', ['스승']], ['스승', ['스승']]];
  V.factWhy = function (P, s) {
    if (typeof s !== 'string' || !P || !P.bonds) return null;
    const plain = s.replace(/"[^"]*"/g, ' ').replace(/<[^>]+>/g, '');
    for (const [w, rels] of ACTOR) {
      const re = new RegExp('(?:^|[.!?]\\s*|\\s)(?<!의 |그 |제 |남의 |우리 |저 )' + w + '(?:가|께서|는|은|이)\\s');
      if (!re.test(plain)) continue;
      if (!P.bonds.some(b => b && b.alive !== false && !b.dead && (b.rels || []).some(r => rels.includes(r)))) return `${w} 없음`;
    }
    return null;
  };
  // 덧말 관문(v3 감사 2026-12-15): 엔진이 방금 만든 인물(wasNew)이라고 나에게 낯선 사람은 아니다. 장면 글이 이미 아는 사이로 쓰거나
  // (옆집·이웃·우리 집에 쌀을 꿔 준 사람) 그 사람이 말할 처지가 아니면(기둥에 묶여 매를 맞는 중) 첫인사·길손 인사를 붙이지 않는다
  const KNOWN_RE = /옆집|이웃|우리 집|한동네|같은 골목|단골|낯익|늘 보던|어릴 적부터|오랜 벗|외삼촌|이모|고모|삼촌|해마다|몇 해째|여러 해|오래 알|오래 본/; // 오래 본 사람에게 처음 본 얼굴 반응(「눈을 피했다」)을 붙이지 않는다(원장 L-A252)
  const DISTRESS_RE = /묶[여였이]|묶인|매질|매가 떨어|매를 맞|곤장|끌려가|끌려왔|무릎이 꿇|피를 토|울부짖|숨이 넘어|정신을 잃/;
  V.addOnOk = function (P, n, body) {
    const t = String(body || '').replace(/<[^>]+>/g, '');
    if (!t || !n) return true;
    if (DISTRESS_RE.test(t)) return false;
    if (/소문이 (돈다|돌았다|퍼졌다)|기별이 (왔다|닿았다)|편지가 (왔다|닿았다)|서신이|전갈이|인편에/.test(t)) return false; // 편지·전갈로만 오간 사람도 앞에 없다(원장 L-A252) // 말로만 들은 사람은 앞에 없다(「절대고수의 후인」 소문에 본인이 말을 걸었다, 2026-12-24)
    const at = n.name ? t.indexOf(n.name) : -1, near = at >= 0 ? t.slice(Math.max(0, at - 40), at + n.name.length + 40) : t;
    const rk = String(n.role || '').split(' ').pop(), ra = at < 0 && rk.length >= 2 ? t.indexOf(rk) : -1, near2 = ra >= 0 ? t.slice(Math.max(0, ra - 40), ra + rk.length + 40) : '';
    if ((at >= 0 ? near : near2) && /없었다|보이지 않|자취를 감추|사라졌|사라지고|떠나고 없|비어 있/.test(at >= 0 ? near : near2)) return false; // 장면 글이 그 사람이 그 자리에 없다고 쓴 뒤에는 인사를 붙이지 않는다(원장 L-A428: 숙소에 없던 졸개가 고개를 까딱)
    return !KNOWN_RE.test(near);
  };
  // 메뉴 머리말의 개수(「해 볼 만한 일이 세 가지 있다」)는 선택지를 줄이는 감싸개가 여럿이라(특성 막힘·매인 몸의 수소문 빼기) 맨 마지막에 다시 센다
  const MENU_N = ['', '하나', '두 가지', '세 가지', '네 가지', '다섯 가지'];
  V.recountMenu = function (v) {
    if (!v || typeof v.text !== 'string' || !Array.isArray(v.options) || !/해 볼 만한 일이 [가-힣 ]+ 있다/.test(v.text)) return v;
    const n = v.options.length - 1; // 맨 끝은 늘 「하던 대로」나 그 소속의 일과다(소속마다 이름이 달라 낱말로 거르면 「사문의 일을 돌본다」를 일로 셌다)
    return Object.assign({}, v, { text: v.text.replace(/해 볼 만한 일이 [가-힣 ]+? 있다(\. 하나만 고를 수 있다)?/, n <= 1 ? '해 볼 만한 일이 하나 있다' : `해 볼 만한 일이 ${MENU_N[n] || '여럿'} 있다. 하나만 고를 수 있다`) });
  };
  // 떠난 뒤(설계 8.2): 소속을 끊는 길은 열한 군데에 흩어져 있다. 그 자리마다 고치지 않고, 해마다 지난해의 소속과 지금을 견주어
  // 어떻게 떠났는지를 깃발로 읽는다(등짐·파문·도주·배신·정식 하산·세력이 사라짐). 새 이탈 경로가 생겨도 이 층이 잡는다.
  // 수배 단계: 1 소문 → 2 수배 → 3 추살 → 4 고정 악명. 엄한 세력일수록 높이 오르고 오래 간다. 고정 악명은 식지 않는다
  V.STRICT = { 교: 3, 수채: 3, 녹림: 3, 암: 3, 방회: 2, 연합: 2, 세가: 2, 관: 2, 문파: 1, 표국: 1, 방: 1, 불문: 0, 상단: 0 };
  V.HEAT_WORD = ['', '소문', '수배', '추살', '고정 악명'];
  V.mark = function (P, fid, how) {
    const f = LIFE.facDef && LIFE.facDef(fid); if (!f) return 0;
    const st = V.STRICT[V.kindOf(f)] ?? 1, lv = how === 'betray' ? 4 : how === 'flee' ? Math.max(1, st) : how === 'expel' ? Math.min(2, st) : 0;
    if (!lv) return 0;
    const H = P.flags.heat || (P.flags.heat = {}), cur = H[fid];
    H[fid] = { lv: Math.max(lv, cur ? cur.lv : 0), y: P.year, how };
    return H[fid].lv;
  };
  // 떠날 때 그 세력 안의 내 사람들(설계 8.2): 지기는 따라 나오거나 몰래 돕고, 친분은 침묵하고, 냉담 이하는 고발하거나 추살대에 선다.
  // 스승은 성품대로: 강직은 직접 쫓고, 인선은 몰래 놓아주고(수배 한 단계 내림), 중용은 값을 받고 눈감는다. 정식 하산에는 아무 일도 없다
  V.leaveEcho = function (P, fid, how) {
    if (how === 'formal' || !P.alive) return;
    const B = LIFE.BOARD, i = LIFE._in, f = LIFE.facDef(fid); if (!B || !i || !f) return;
    const J = i.J, say = (t, c) => i.say(P, t, c || 'bond', P.month);
    const mine = (P.bonds || []).filter(n => V.alive(n) && n.fid === fid && !n.family && !(n.rels || []).includes('원수'));
    let follow = 0, told = 0; const lv = V.heatOf(P, fid); // 수배 단계: 추살(셋 이상)이 아니면 쫓아오지 않고 말로만 등을 돌린다
    for (const n of mine) {
      const st = B.stage(n), nat = B.nature(n), master = (n.rels || []).some(r => ['스승', '사부'].includes(r));
      if (master) {
        if (nat === '강직') { n.rels = n.rels.filter(r => !['스승', '사부'].includes(r)).concat('옛 스승', ...(lv >= 2 ? ['추적자'] : [])); n.bond = Math.min(n.bond || 0, -30); say(lv >= 2 ? `${J(n.name, '이가')} 내 이름을 문서에서 지웠다는 말이 들렸다. 그리고 직접 나를 찾아 나섰다고 했다. 가르친 사람이 거둬들이겠다는 것이다.` : `${J(n.name, '이가')} 내 이름을 문서에서 지웠다는 말이 들렸다. 그 뒤로 누가 내 이름을 꺼내면 자리를 떴다고 한다.`, 'ng'); }
        else if (nat === '인선') { const H = P.flags.heat && P.flags.heat[fid]; if (H && H.lv > 1 && H.lv < 4) H.lv--; i.addAch(P, '문을 열어 둔 스승'); say(`떠나던 밤 ${J(n.name, '이가')} 뒷문 빗장을 열어 두었다. 아무 말도 하지 않았다. 쫓는 이들은 그 문 쪽을 맨 나중에 뒤졌다.`); }
        else if (nat === '중용') { const c = Math.max(0.5, Math.round((P.wealth || 0) * 0.1 * 100) / 100), H = P.flags.heat && P.flags.heat[fid]; if ((P.wealth || 0) >= c) { P.wealth -= c; if (H && H.lv > 1 && H.lv < 4) H.lv--; say(`${J(n.name, '이가')} 사람을 보내 값을 불렀다. ${i.money(c)}을 건네자 ${J(n.name, '은는')} 내가 간 길을 모른다고 했다.`, 'muted'); } }
        else { n.rels = n.rels.filter(r => !['스승', '사부'].includes(r)).concat('옛 스승'); n.bond = Math.min(n.bond || 0, -10); say(`${J(n.name, '은는')} 내가 떠났다는 말을 듣고 한동안 아무것도 하지 않았다고 했다. 그 뒤로 내 이름을 입에 올리지 않았다.`, 'muted'); }
        continue;
      }
      if (st === '지기' && follow < 2) {
        if (['강직', '인선'].includes(nat) && (n.age == null || n.age >= 15)) { follow++; n.fid = null; n.org = null; n.followed = { fid, y: P.year }; if (!n.rels.includes('동행')) n.rels.push('동행'); if (!P.comp) P.comp = n; say(`${J(n.name, '이가')} 짐을 싸 들고 따라 나왔다. "혼자 보낼 수는 없지." 이제 ${f.n}에서는 ${n.name}도 쫓기는 이름이다.`); }
        else { n.helpY = P.year; say(`${J(n.name, '이가')} 몰래 노잣돈과 쫓는 이들의 길목을 적은 쪽지를 보내왔다. ${f.n}에 남아서 할 수 있는 만큼이었다.`); }
      } else if ((st === '냉담' || (st === '서먹함' && nat === '유아')) && told < 1) {
        told++; n.bond = Math.min(n.bond || 0, -30);
        if (lv >= 3) { if (!n.rels.includes('추적자')) n.rels.push('추적자'); say(`${J(n.name, '이가')} 내가 떠난 길을 윗사람에게 고했다는 말이 들렸다. 추살대에 제 이름을 먼저 올렸다고 한다.`, 'ng'); }
        else say(`${J(n.name, '이가')} ${f.n} 안에서 내 험담을 늘어놓는다는 말이 들렸다. 내가 왜 떠났는지는 그 입에서 엉뚱하게 바뀌어 돌았다.`, 'muted');
      }
    }
  };
  V.heatOf = (P, fid) => (((P.flags || {}).heat || {})[fid] || {}).lv || 0;
  // 지난해 소속과 견주어 떠난 방식을 읽는다
  V.watchMember = function (P) {
    const last = P.flags.memLast, cur = P.member ? P.member.fid : null, fl = P.flags;
    if (last != null && last !== cur && LIFE.facDef && LIFE.facDef(last)) {
      const recent = y => y != null && P.year - y <= 1;
      const how = fl.turncoat != null && recent(fl.turncoat) && fl.turncoatFrom === last ? 'betray'
        : fl.fledFrom && fl.fledFrom.fid === last && recent(fl.fledFrom.y) ? 'flee'
        : fl.apostate && fl.apostate.fid === last && recent(fl.apostate.y) ? 'flee'
        : fl.expelled === last ? 'expel'
        : 'formal';
      const lv = V.mark(P, last, how);
      (P.v3log || (P.v3log = [])).push({ y: P.year, k: 'leave', fid: last, how, lv });
      V.leaveEcho(P, last, how);
    }
    fl.memLast = cur;
  };
  // 목숨 관문(v3 감사 2026-12-15: 서른 전에 셋 중 둘이 죽고, 조심히 골라도 줄지 않았다). 상처가 덧나 죽는 길은 모두 여기서 배수를 받는다.
  // 몸을 추스르는 해(요양·폐관)는 덧날 틈이 적고, 사문·세가·교 안에서는 의원과 약이 곁에 있다. 막 나온 젊은 몸은 상처를 잘 이긴다.
  // 싸움에서 지는 길은 각오(신중·사생결단)가 이미 고르는 몫이라 여기서 건드리지 않는다
  V.lethal = function (P, kind, base) {
    let m = 1; const f = P.member && LIFE.facDef && LIFE.facDef(P.member.fid), k = f ? V.kindOf(f) : null;
    if (kind === 'wound' || kind === 'stack') {
      if (P.plan === '요양' || P.closed) m *= 0.45;
      if (k && ['문파', '불문', '세가', '교'].includes(k)) m *= 0.8; else if (P.wealth >= 50) m *= 0.85;
      if (P.age < 30) m *= 0.75;
    }
    return Math.min(0.95, base * m);
  };
  // 사람
  V.deathY = n => !n ? null : n.died ?? n.diedY ?? null;
  V.alive = n => !!n && n.alive !== false && !n.dead;
  // canCast(P, n, { rel, near, speak }): 사건에 세울 수 있는가. 까닭을 돌려준다(검사기가 쓴다)
  V.castWhy = function (P, n, o = {}) {
    if (!n) return '없는 사람';
    if (!V.alive(n)) return '죽은 사람';
    if (n.missing) return '행방불명';
    if (n.captiveWith && n.home !== P.place) return '그곳에 매인 사람'; // 산동 기루에 두고 온 사람이 섬서의 기루에서 귓속말을 했다
    if (n.storyOnly) return '이야기 속 사람';
    if (n.jail && (P.year || 0) < n.jail) return '옥에 갇힌 사람'; // 관에 넘긴 사람은 풀려나기 전에 장면에 나오지 않는다(원장 L-A464)
    if (o.speak !== false && n.beast) return '짐승';
    if (o.rel && !(n.rels || []).includes(o.rel)) return `${o.rel} 기록 없음`;
    if (o.near && (n.captive || n.far || n.apart)) return '곁에 없음';
    if (o.near && L.CONT && L.CONT.contact && L.CONT.contact(P, n) !== 'visit') return '만날 수 없음';
    return null;
  };
  V.canCast = (P, n, o) => !V.castWhy(P, n, o);
  // 처지: 지금 내 몸이 어디에 묶여 있는가
  V.sit = function (P) {
    const s = new Set(), f = P.member && L.facDef && L.facDef(P.member.fid);
    if (P.captivity) s.add('포로'); if (P.jail) s.add('옥');
    if (P.chain && !P.chain.paused) s.add(P.chain.id === 'war' ? '전장' : '사슬');
    if (P.plan === '폐관' || P.closed) s.add('폐관'); if (P.road) s.add('길');
    if (P.flags && P.flags.jinsan > P.year) s.add('진산');
    if (L.CULT && L.CULT.inGwan && L.CULT.inGwan(P)) s.add('관생');
    if (f && f.lad === 'bandit') s.add('산적');
    return s;
  };
  // 바깥을 나다니지 못하는 처지: 나들이·찾아가기·실마리 쫓기·산문 밖 사건이 없다
  V.STAY = ['포로', '옥', '폐관', '진산', '관생', '전장', '길']; // 출정·포위 중에도 평시 장터·저잣거리 일은 없다(원장 L-A244)
  V.stayWhy = P => { const s = V.sit(P); return V.STAY.find(x => s.has(x)) || null; };
  V.canGo = P => !V.stayWhy(P);
  V.OUT_AT = /찻집|객잔|장터|저잣거리|관도|기루|노름|주막|나루|시전|고을 어귀|마을 어귀|산길|숲길|들판|저자/;
  // 사건 틀이 지금 처지에 맞는가: 묶인 몸에게 산문 밖 자리의 일은 없고, 산적 무리의 사람에게 산적을 막아 달라는 부탁은 없다
  // 템플릿 분류(설계 7.3, tools/generators/tpl_classify.js → data/tplclass.js): 가둠은 그 세력 종류에서만, 합침은 한 줄기에 한 번만, 뺌은 그 고장 밖에서 내지 않는다
  V.tplClassOk = function (P, t) {
    const C = G.TPL_CLASS, c = C && C[t.id]; if (!c || c[0] === '살림') return true;
    if (c[0] === '가둠') { const f = P.member && LIFE.facDef && LIFE.facDef(P.member.fid), k = f ? V.kindOf(f) : null; return c[1] === '문파' ? ['문파', '불문'].includes(k) : ['문파', '불문', '세가'].includes(k); }
    if (c[0] === '합침') { const sib = V.mergeSibs()[t.id] || [], U = P.used || {}; return !sib.some(id => id !== t.id && U[id]); }
    if (c[0] === '뺌') { const reg = (P.region || (P.home && P.home.r) || ''); return c[1] === '사막' ? /서역|새외|감숙|대막|서장|신강|청해|돈황|하서/.test(P.region || '') : /북해|새외|요동|흑룡/.test(P.region || reg); }
    return true;
  };
  // 사람 카드와 관계 기록(설계 3.1·3.2)을 읽는 한 길. 기존 NPC 꼴(alive·died·rels·bond·temper·org·role)을 바꾸지 않고, 새 코드는 이 둘로만 읽는다
  // card(n): 이름·성별·사망(died: {y, known})·자리 이력·경지·성품·장기(forte)·말씨
  V.card = function (n) {
    if (!n) return null;
    const B = LIFE.BOARD, dy = V.deathY(n), f = n.fid ? LIFE.facDef && LIFE.facDef(n.fid) : null;
    return {
      id: n.id, name: n.name, sex: n.sex || 'm', age: n.age,
      died: !V.alive(n) ? { y: dy, known: n.missing ? false : true } : null,
      seat: n.org || f ? [{ fid: n.fid || null, kind: f ? V.kindOf(f) : null, role: n.role || '', from: n.since ?? null }] : [],
      realm: n.realm || 0, nature: B ? B.nature(n) : '중용',
      forte: { art: n.art || null, weapon: LIFE.QC && LIFE.QC.foeW ? LIFE.QC.foeW(LIFE._curP, n) : null },
      flags: { captive: !!n.captive, missing: !!n.missing, gone: !!n.gone },
    };
  };
  // edge(P, n): 단계(원수~지기 일곱)·정·관계 종류·은혜 원장(누가 누구에게 빚졌나). 은인·은혜 입은 이는 이름표가 아니라 원장으로 읽는다
  const STAGE7 = b => b >= 70 ? '지기' : b >= 40 ? '정분' : b >= 15 ? '친분' : b > -10 ? '면식' : b > -30 ? '냉담' : '불화';
  // 은혜의 원장(설계 3.2): 은혜는 방향이 있는 기록 한 줄이다. cr 'me'는 내가 베푼 것(그 사람이 빚짐), 'them'은 그 사람이 베푼 것.
  // 「은인」·「은혜 입은 이」 이름표는 이 원장에서 나오는 표시일 뿐이다. 데이터의 rel:은인·rel:은혜 입은 이 효과는 모두 meet를 거쳐 여기에 적힌다
  V.debt = function (P, n, cr, what) {
    if (!n || typeof n !== 'object') return;
    (n.ledger = n.ledger || []).push({ cr, y: P.year, what: what || P._tplName || '' });
    if (n.ledger.length > 12) n.ledger.splice(0, n.ledger.length - 12);
    if (cr === 'me') n.owe = (n.owe || 0) + 1; else n.iowe = (n.iowe || 0) + 1;
    const tag = cr === 'me' ? '은혜 입은 이' : '은인'; n.rels = n.rels || []; if (!n.rels.includes(tag) && !n.rels.includes('원수')) n.rels.push(tag);
  };
  // 갚았다: 가장 오래된 갚지 않은 빚 하나를 지운다(보은·은혜 갚기)
  V.repay = function (P, n, cr) { const x = (n && n.ledger || []).find(e => e.cr === cr && !e.paid); if (!x) return false; x.paid = P.year; if (cr === 'me') n.owe = Math.max(0, (n.owe || 0) - 1); else n.iowe = Math.max(0, (n.iowe || 0) - 1); return true; };
  V.edge = function (P, n) {
    if (!n) return null;
    const rels = n.rels || [], foe = rels.some(r => ['원수', '숙적'].includes(r));
    const ledger = (n.ledger || []).map(x => ({ creditor: x.cr === 'me' ? 'me' : n.id, debtor: x.cr === 'me' ? n.id : 'me', what: x.what || '은혜', y: x.y, paid: x.paid || null }));
    if (!(n.ledger || []).length) { // 원장이 생기기 전 기록(옛 저장)은 이름표에서 읽는다
      if (rels.includes('은인')) ledger.push({ creditor: n.id, debtor: 'me', what: '은혜' });
      if (rels.includes('은혜 입은 이')) ledger.push({ creditor: 'me', debtor: n.id, what: '은혜' }); }
    if (n.owes != null) ledger.push({ creditor: 'me', debtor: n.id, what: '빚', y: n.owes });
    return { stage: foe ? '원수' : STAGE7(n.bond || 0), favor: n.bond || 0, kinds: rels.filter(r => !['은인', '은혜 입은 이'].includes(r)), ledger, since: n.since ?? null };
  };
  // 합침 줄기: 같은 제목을 나눠 쓰는 사건끼리 서로를 형제로 둔다(한 번 만들어 둔다)
  V.mergeSibs = function () {
    if (V._sib) return V._sib;
    const by = {}, o = {}; for (const [id, c] of Object.entries(G.TPL_CLASS || {})) if (c[0] === '합침') (by[c[1]] = by[c[1]] || []).push(id);
    for (const l of Object.values(by)) for (const id of l) o[id] = l;
    return (V._sib = o);
  };
  // 설계 7.3 「먼저 볼 사건」에서 처지가 어긋나게 나오던 것(2026-12-16 아흔여섯 생 계측): 그 사건만의 조건
  const kindNow = P => { const f = P.member && LIFE.facDef && LIFE.facDef(P.member.fid); return f ? V.kindOf(f) : null; };
  const bigHouse = P => { const f = P.member && LIFE.facDef && LIFE.facDef(P.member.fid); return !!f && ['sect', 'clan'].includes(f.lad) && (f.prestige || 1) >= 2; };
  V.FIT = {
    m_find_runaway: P => P.age >= 18, // 열다섯 아이에게 부호가 달아난 첩을 잡아 오라 하지 않는다
    st_deviation: P => { const rp = P.realmPractice; return !!(rp && rp.enteredYear != null && P.year - rp.enteredYear <= 3); }, // 「근래 경지를 서둘러 밀어붙였다」: 근래 경지에 든 사람만
    sc_c_judge: (P, s) => !s.has('산적') && kindNow(P) !== '교', // 성의 비무대회 심판석은 마교 사람·산적에게 오지 않는다
    // 명문(위상 둘 이상) 문파·세가의 제자에게 동네 무관 도장 깨기는 오지 않는다(원장 L-A070)
    rm_martial_hall: P => !bigHouse(P), w_sect_exam: P => !bigHouse(P),
    xy_tyrant_son: P => kindNow(P) !== '세가', // 「세가 망나니」가 내 세가 사람·총관을 모르는 체하던 것: 세가에 든 사람에게는 이 행패 사건을 내지 않는다(원장 L-A242)
  };
  V.tplSitOk = function (P, t) {
    if (!V.tplClassOk(P, t)) return false;
    const s = V.sit(P);
    if (!V.canGo(P) && V.OUT_AT.test(t.at || '')) return false;
    if (s.has('관생') && t.need && t.need.lad === 'demon') return false;
    if (s.has('산적') && /산적|녹림|도적 떼/.test(`${t.n || ''} ${t.s || ''}`) && /막아|막을|물리쳐|토벌|소탕|지켜 달|이끌어 달|동행을 청|호위/.test(t.s || '')) return false;
    const fit = V.FIT[t.id]; if (fit && !fit(P, s)) return false;
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
