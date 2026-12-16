// v3 기반 어댑터(docs/v3-design.md 3장, 12장 A′). 기존 구조 위에 얹어, 같은 사실을 묻는 길을 한 곳으로 모은다.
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
  const SELF = [['장문인', 'head'], ['산문', 'gate'], ['문규', 'rule'], ['사문', 'org']];
  V.selfWords = function (P, s) {
    const k = myKind(P);
    if (typeof s !== 'string' || !k || k === '문파' || k === '불문' || !/장문인|산문|문규|사문/.test(s)) return s;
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
  const KNOWN_RE = /옆집|이웃|우리 집|한동네|같은 골목|단골|낯익|늘 보던|어릴 적부터|오랜 벗|외삼촌|이모|고모|삼촌/;
  const DISTRESS_RE = /묶[여였이]|묶인|매질|매가 떨어|매를 맞|곤장|끌려가|끌려왔|무릎이 꿇|피를 토|울부짖|숨이 넘어|정신을 잃/;
  V.addOnOk = function (P, n, body) {
    const t = String(body || '').replace(/<[^>]+>/g, '');
    if (!t || !n) return true;
    if (DISTRESS_RE.test(t)) return false;
    const at = n.name ? t.indexOf(n.name) : -1, near = at >= 0 ? t.slice(Math.max(0, at - 40), at + n.name.length + 40) : t;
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
  // 떠나는 순간 그 세력 안의 내 사람들(설계 8.2 「사람들의 반응」). 떠난 길이 열한 곳이어도 반응은 여기 한 곳에서 정한다.
  // 스승은 성품대로(강직: 이름을 지우고 직접 쫓음, 인선: 몰래 놓아줌, 중용: 값을 받고 눈감음, 반골: 웃어넘김, 유아: 목에 값을 검).
  // 나머지는 관계 단계대로: 지기는 따라 나오거나 몰래 돕고, 냉담하면 고발하거나 추살대에 자원한다. 친분은 입을 다문다. 줄은 셋까지
  V.leaveWake = function (P, fid, how) {
    const i = L._in, f = L.facDef && L.facDef(fid), B = L.BOARD; if (!i || !f || !B) return;
    const H = (P.flags.heat || {})[fid], J = i.J, mo = P.month || 1, out = [];
    const mine = (P.bonds || []).filter(n => (n.fid === fid || n.org === f.n) && V.canCast(P, n, { speak: false }) && !n.family);
    const has = (n, rs) => (n.rels || []).some(r => rs.includes(r));
    const up = by => { if (H && H.lv < 4) { H.lv++; H.y = P.year; } if (H && by) H.by = by.id; };
    const down = () => { if (H && H.lv > 1 && H.lv < 4) { H.lv--; H.y = P.year; } };
    const tch = mine.filter(n => has(n, ['스승'])).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
    if (tch) {
      const nat = B.nature(tch), nm = tch.name;
      if (nat === '강직') { i.meet(P, tch, '원수'); up(tch); out.push(`${J(nm, '이가')} ${f.n} 사람들 앞에서 내 이름을 지웠다. 제 손으로 데려오겠다고 했다는 말이 들렸다.`); }
      else if (nat === '인선') { down(); tch.secretAid = P.year; out.push(`나중에 알았다. ${J(nm, '이가')} 나를 쫓는 길목 하나를 일부러 비워 두었다.`); }
      else if (nat === '중용') { const cost = Math.round(30 * (1 + (f.prestige || 1))); if (P.wealth >= cost) { P.wealth -= cost; down(); out.push(`${nm}에게 사람을 넣어 ${J(i.money(cost), '을를')} 보냈다. 그 뒤로 ${nm} 쪽 사람들은 내 행방을 묻지 않았다.`); } else out.push(`${J(nm, '은는')} 아무 말도 하지 않았다. 값을 치를 사람이 나서기를 기다리는 침묵이었다.`); }
      else if (nat === '반골') out.push(`${J(nm, '은는')} 소식을 듣고 혼자 웃었다고 한다. 제 제자다운 짓이라고.`);
      else { i.meet(P, tch, '원수'); up(tch); out.push(`${J(nm, '이가')} 내 목에 값을 걸었다. 가르친 것을 도로 거두겠다고 했다.`); }
    }
    const rest = mine.filter(n => n !== tch && !has(n, ['원수']));
    const pal = rest.filter(n => B.stage(n) === '지기').sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
    if (pal) {
      const go = (pal.age || 20) >= 16 && !pal.seatLv && (/의리|다정/.test(pal.temper || '') || (pal.bond || 0) >= 85) && how !== 'expel';
      if (go) { pal.fid = null; pal.org = null; pal.cutFrom = fid; i.meet(P, pal, '동행'); out.push(`${J(pal.name, '이가')} 짐 하나를 메고 뒤따라 나왔다. 돌아가라고 해도 듣지 않았다.`); }
      else { down(); out.push(`${J(pal.name, '이가')} 몰래 노자와 지름길을 일러 주었다. 들키면 저도 무사하지 못할 일이었다.`); }
    }
    const rat = rest.filter(n => n !== pal && ['냉담', '서먹함'].includes(B.stage(n)) && (n.bond || 0) < 0).sort((a, b) => (a.bond || 0) - (b.bond || 0))[0];
    if (rat && out.length < 3) { up(rat); rat.hostile = P.year; out.push(`${J(rat.name, '이가')} 내가 간 길을 ${f.n}에 일러바치고 추격에 자원했다.`); }
    for (const t of out.slice(0, 3)) i.say(P, t, 'bond', mo);
    if (out.length) (P.v3log || (P.v3log = [])).push({ y: P.year, k: 'wake', fid, n: out.length });
  };
  // 추격에 나선 아는 얼굴(leaveWake가 적어 둔 H.by): 살아 있고 세울 수 있으면 낯선 칼잡이 대신 그 사람이 온다
  V.hunterOf = function (P, fid) { const H = ((P.flags || {}).heat || {})[fid], n = H && H.by != null && (P.bonds || []).find(b => b.id === H.by); return n && V.canCast(P, n, { speak: false }) ? n : null; };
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
      if (how !== 'formal') V.leaveWake(P, last, how);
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
    if (n.storyOnly) return '이야기 속 사람';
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
    if (P.plan === '폐관' || P.closed) s.add('폐관');
    if (P.flags && P.flags.jinsan > P.year) s.add('진산');
    if (L.CULT && L.CULT.inGwan && L.CULT.inGwan(P)) s.add('관생');
    if (f && f.lad === 'bandit') s.add('산적');
    return s;
  };
  // 바깥을 나다니지 못하는 처지: 나들이·찾아가기·실마리 쫓기·산문 밖 사건이 없다
  V.STAY = ['포로', '옥', '폐관', '진산', '관생'];
  V.stayWhy = P => { const s = V.sit(P); return V.STAY.find(x => s.has(x)) || null; };
  V.canGo = P => !V.stayWhy(P);
  V.OUT_AT = /찻집|객잔|장터|저잣거리|관도|기루|노름|주막|나루|시전|고을 어귀|마을 어귀|산길|숲길|들판|저자/;
  // 사건 틀이 지금 처지에 맞는가: 묶인 몸에게 산문 밖 자리의 일은 없고, 산적 무리의 사람에게 산적을 막아 달라는 부탁은 없다
  V.tplSitOk = function (P, t) {
    const s = V.sit(P);
    if (!V.canGo(P) && V.OUT_AT.test(t.at || '')) return false;
    if (s.has('관생') && t.need && t.need.lad === 'demon') return false;
    if (s.has('산적') && /산적|녹림|도적 떼/.test(`${t.n || ''} ${t.s || ''}`) && /막아|막을|물리쳐|토벌|소탕|지켜 달|이끌어 달/.test(t.s || '')) return false;
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
