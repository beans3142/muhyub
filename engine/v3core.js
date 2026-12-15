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
})(typeof window !== 'undefined' ? window : globalThis);
