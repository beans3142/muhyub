// 장로회(2026-12-03 사용자: "본격적인 관리자 수준(장로) 등이라면 문파 운영에 의견을 내거나 해야 하는데 그게 잘 이루어지지 않는 듯함").
// 남의 문파(정파 문파·세가·마교)에 몸담은 내가 장로 줄(사다리 끝에서 넷째 자리 이상)에 오르면 해마다 장로회가 열린다.
// 당주·각주 줄은 일부 회의(출전 제자·문규·흉년·입문 문턱)에 불려 간다. 수장(장문인·가주·교주)이면 결정은 내 몫이고, 장로들의 마음이 따라온다.
// 모든 회의에는 까닭이 있다(누가 무엇을 왜 원하나). 장로 셋은 한 생 동안 같은 사람이다: 대장로(지키자), 집법장로(규율), 외당장로(밀어붙이자).
// 고른 길은 세계의 사문 세력(P.world.F: pow·coh·wealth·fame·rels·state), 사문 평판, 공적, 장로들과의 정, 몇 해 뒤 돌아오는 후속 사건을 바꾼다.
// 장로회 틀은 councilOust(engine/life.js)와 같다: 수장도 장로회의 결의를 거스르면 자리가 흔들린다.
(function () {
const LIFE = (typeof window !== 'undefined' ? window : globalThis).LIFE; if (!LIFE) return;
const G = typeof window !== 'undefined' ? window : globalThis;
const C = LIFE.COUNCIL = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
// 세가·마교에서는 문파 말을 그쪽 말로 바꾼다(조사님→선조님·천마님, 문규→가법·교규 등)
const LOC = {
  clan: [['상대 문파', '상대 세력'], ['두 문파', '두 세력'], ['다른 문파', '다른 세력'], ['그 문파', '그 세력'], ['조사님들', '선조님들'], ['조사님', '선조님'], ['조사전', '사당'], ['문규', '가법'], ['집법당', '가법당'], ['약당', '약방'], [/(?<![가-힣])산문/g, '대문'], ['일대제자', '직계 자제'], ['이대제자', '방계 자제'], ['사제들', '아우들'], ['사제의 팔', '사촌 아우의 팔'], ['입문을 청하', '가문에 들기를 청하'], ['입문제자', '새 식솔'], ['문파', '가문'], ['사문', '가문'], ['산 위', '담 안'], ['산 아래', '담 밖'], ['산을 내려', '집을 나서'], ['하산하는 제자', '집을 떠나는 식솔'], ['장로원', '대청'], ['장로', '원로']],
  demon: [['상대 문파', '상대 세력'], ['두 문파', '두 세력'], ['다른 문파', '다른 세력'], ['그 문파', '그 세력'], ['조사님들', '역대 교주님들'], ['조사님', '천마님'], ['조사전', '천마전'], ['문규', '교규'], ['집법당', '형당'], ['약당', '약전'], [/(?<![가-힣])산문/g, '교단'], ['일대제자', '상급 무사'], ['이대제자', '중급 무사'], ['사제들', '아랫사람들'], ['사제의 팔', '동료의 팔'], ['입문을 청하', '입교를 청하'], ['입문제자', '새 교도'], ['문파', '교단'], ['사문', '교단'], ['하산하는 제자', '교단을 떠나는 교도'], ['장로원', '장로전']],
};
let CUR = null, CURK = null;
// 바꾼 낱말 뒤의 조사는 새 낱말의 받침에 맞춘다(문규가→가법이, 문파는→가문은, 산 위로→담 안으로)
const PART = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와', 으로: '으로', 로: '으로' };
const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const loc = t => {
  if (!CUR || !LOC[CUR.kind] || typeof t !== 'string') return t;
  for (const [a, b] of LOC[CUR.kind]) {
    const re = typeof a === 'string' ? new RegExp(esc(a), 'g') : a;
    t = t.replace(new RegExp(re.source + '(으로|로|이|가|은|는|을|를|과|와)(?=[\\s"\'.,…?!:)]|$)', 'g'), (m, p) => J(b, PART[p]));
    t = t.replace(re, b);
  }
  return t;
};
const say = (P, s, k) => { if (TRACK && (k === 'ok' || k === 'ng')) TRACK[k]++; return I().say(P, loc(s), k || 'bond', P.month); };
C._loc = (k, t) => { const o = CUR; CUR = { kind: k }; const r = loc(t); CUR = o; return r; }; // 검산용
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fx = (P, list, n) => I().applyFx(P, list, n);
const sur = n => String(n.name || '').slice(0, 1);

// ---------- 자리 ----------
const TERMS = {
  sect: { hall: '장로회', room: '장로원', headT: '장문인', elderT: '장로', gate: '산문', lib: '장경각', kid: '제자', roles: ['대장로', '집법장로', '외당장로'] },
  clan: { hall: '가문 회의', room: '대청', headT: '가주', elderT: '원로', gate: '대문', lib: '서고', kid: '자제', roles: ['큰 원로', '집법 원로', '총관'] },
  demon: { hall: '장로전 회의', room: '장로전', headT: '교주', elderT: '장로', gate: '교단', lib: '비고', kid: '교도', roles: ['좌호법', '형당 장로', '외전 장로'] },
};
function seat(P) {
  const m = P.member; if (!m || P.force || P.captivity || !P.alive) return null;
  if (['객경', '속가'].includes(m.kind) || m.disc === '속가제자') return null; // 마교 교도와 외성 무사(kind 고용)도 위로 올라오면 회의에 앉는다
  const f = I().facDef(m.fid); if (!f || !TERMS[f.lad]) return null;
  const lad = I().ladderOf(f), n = lad.length;
  const head = m.rank >= n - 1 || P.flags.leader === f.id;
  const elder = head || m.rank >= n - 4, hall = elder || m.rank >= Math.max(n - 6, 4);
  if (!hall) return null;
  const wf = P.world && P.world.F && P.world.F[f.id] && P.world.F[f.id].alive ? P.world.F[f.id] : null;
  return { f, fid: f.id, lad, kind: f.lad, head, elder, hall, wf, T: TERMS[f.lad], myT: (LIFE.rankName && LIFE.rankName(P)) || lad[m.rank] };
}
C.seat = seat;
const st = (P, s) => { if (!P.cc || P.cc.fid !== s.fid) P.cc = { fid: s.fid, ids: [], cd: {}, due: [], log: [] }; return P.cc; };
const byId = (P, id) => P.bonds.find(b => b.id === id && b.alive && !b.captive);
// 장로 셋: 대장로는 윗배분, 집법은 먼저 들어온 같은 배분, 외당은 나중에 들어온 같은 배분
function roster(P, s) {
  const c = st(P, s), i = I(), out = [];
  const gen = (P.member.gen || 2);
  for (let k = 0; k < 3; k++) {
    let n = byId(P, c.ids[k]);
    if (!n) {
      n = i.makeNpc(P, `${s.f.n}의 ${s.T.roles[k]}`, [0, 1], { martial: true, fac: s.f }); /* 장로회 사람은 그 세력의 장로 폭(2026-12-09: 내 경지를 따라가지 않는다) */
      i.meet(P, n, '동문');
      n.org = s.f.n; n.fid = s.fid; n.cRole = s.T.roles[k];
      n.age = Math.max(30, P.age + [16 + Math.floor(P.R() * 10), 2 + Math.floor(P.R() * 7), -3 - Math.floor(P.R() * 7)][k]);
      n.cGen = k === 0 ? Math.max(1, gen - 1) : gen; n.cElder = k + 1; n.bond = Math.max(n.bond || 0, 20);
      c.ids[k] = n.id;
    }
    out.push(n);
  }
  return out;
}
// 내가 그를 부르는 말(사형제는 들어온 순서, 윗배분은 사숙·사백)
function call(P, s, n) {
  if (s.kind === 'demon') return n.cRole;
  if (s.kind === 'clan') return (n.age - P.age >= 15) ? (n.sex === 'f' ? '고모님' : '숙부님') : n.age > P.age ? (n.sex === 'f' ? '누님' : '형님') : `${n.name} ${n.cRole}`;
  // 사백·사숙·사고·사조는 나이가 아니라 배분과 사부와의 선후로 정한다(2026-12-09 사용자: 사고·태사조 같은 말도 있다)
  return `${sur(n)} ${LIFE.sectCall(P, n, (P.member.gen || 2) - (n.cGen || 2), n.age >= P.age)}`;
}
// 그가 나를 부르는 말
function me(P, s, n) {
  if (s.head) return s.T.headT;
  if (s.kind === 'demon') return `${s.myT}`;
  if (s.kind === 'clan') return n.age - P.age >= 15 ? '자네' : P.age > n.age ? (P.sex === 'f' ? '누님' : '형님') : '자네';
  const up = (P.member.gen || 2) - (n.cGen || 2);
  return LIFE.sectCallMe(P, up, n.age >= P.age) || '자네';
}
const headName = (P, s) => s.head ? null : (s.wf && s.wf.leader ? s.wf.leader.name : null);
const presider = (P, s) => s.head ? '나' : `${s.T.headT}${headName(P, s) ? ' ' + headName(P, s) : ''}`;
const town = (P, s) => { const p = s.f.at && G.PLACES2 && G.PLACES2[s.f.at]; return p ? p.n : `${s.T.gate} 아래 고을`; };

// ---------- 세력 ----------
const W = {
  pow: (s, k) => { if (s.wf) s.wf.pow = Math.max(1, s.wf.pow * (1 + k)); },
  coh: (s, d) => { if (s.wf) s.wf.coh = clamp(s.wf.coh + d, 0, 100); },
  gold: (s, d) => { if (s.wf) s.wf.wealth = clamp(s.wf.wealth + d, 0.2, 2.5); },
  fame: (s, d) => { if (s.wf) s.wf.fame = Math.max(0, s.wf.fame + d); },
};
function others(P, s) {
  if (!P.world) return [];
  return Object.values(P.world.F).filter(x => x && x.alive && x.id !== s.fid && x.foundY != null && x.state !== '멸문' && x.state !== '잠적' && x.t !== '관' && (x.foundY <= P.year));
}
const relOf = (s, x) => (s.wf && s.wf.rels && s.wf.rels[x.id] != null) ? s.wf.rels[x.id] : (((G.RELATION || {})[s.f.t] || {})[x.t] || 0);
function relAdd(P, s, x, d) {
  if (s.wf) { const v = clamp(relOf(s, x) + d, -100, 100); s.wf.rels = s.wf.rels || {}; x.rels = x.rels || {}; s.wf.rels[x.id] = v; x.rels[s.fid] = v; }
  I().repAdd(P, x.id, Math.round(d / 2));
}
function foe(P, s) {
  const l = others(P, s); if (!l.length) return null;
  const riv = (G.RIVALS || []).filter(p => p.includes(s.fid)).map(p => p[0] === s.fid ? p[1] : p[0]);
  const r = l.filter(x => riv.includes(x.id)); if (r.length && P.R() < 0.6) return pk(P, r);
  return l.sort((a, b) => relOf(s, a) - relOf(s, b)).slice(0, 3)[Math.floor(P.R() * Math.min(3, l.length))];
}
function friend(P, s) {
  const l = others(P, s).filter(x => relOf(s, x) > -20 && x.state === '정상'); if (!l.length) return null;
  return l.sort((a, b) => relOf(s, b) - relOf(s, a)).slice(0, 3)[Math.floor(P.R() * Math.min(3, l.length))];
}

// ---------- 다시 열린 회의(2026-12-04): 지난번 고른 길과 그 결과를 장로가 먼저 꺼내고, 이번 선택이 지난번과 같은지 다른지에 따라 한마디가 붙는다 ----------
// MEMO[회의][지난번 고른 길] = [잘 풀렸을 때, 틀어졌을 때]. {a}{b}{c}는 대장로·집법·외당 장로(뒤에 붙은 조사는 받침에 맞춘다), {y}는 몇 해 전
const MEMO = {
  treasury: {
    0: ['{a이} 먼저 {y}년 전 일을 꺼냈다. "그때 고친 장경각 지붕은 아직 물 한 방울 안 새오. 이번엔 다른 데 써도 나는 말리지 않겠소."', '{a이} 한숨부터 쉬었다. "{y}년 전에도 장경각 지붕 말을 했다가 밀렸소. 그 뒤로 젖은 구결이 두 권 더 늘었소."'],
    1: ['{b이} 먼저 말을 꺼냈다. "{y}년 전 영약을 들인 덕에 일대 아이 둘이 벽을 넘었소. 같은 값을 한 번 더 치를 만하오."', '{c이} 장부를 넘기며 비꼬았다. "{y}년 전에 영약을 사자던 말이 밀린 뒤로 일대 아이들은 그대로요. 이번엔 어쩌시겠소."'],
    2: ['{c이} 장부를 두드렸다. "{y}년 전 무사를 사서 장원에 보낸 뒤로 소출이 한 해도 빈 적이 없소. 숫자가 말해 주오."', '{c이} 굳은 얼굴로 말했다. "{y}년 전 무사 말이 밀린 그해 겨울 장원 하나가 털렸소. 기억들 하시오?"'],
  },
  pact: {
    0: ['{c이} 먼저 {y}년 전 맹약 이야기를 꺼냈다. "그때 손을 잡은 덕에 길목 하나가 우리 것이 되었소. 이번에도 망설일 까닭이 없소."', '{a이} 먼저 {y}년 전 맹약을 꺼냈다. "그때 남과 피를 섞자던 말이 결국 우리 아이들 피로 돌아왔소. 이번엔 신중합시다."'],
    1: ['{a이} 말했다. "{y}년 전처럼 길과 장만 나누는 게 제일이오. 그때 맺은 상단 길로 해마다 약재가 싸게 들어오고 있소."', '{c이} 웃었다. "{y}년 전에 반쪽짜리 약조를 내밀었다가 사자가 빈손으로 돌아간 일을 잊었소?"'],
    2: ['{a이} 말했다. "{y}년 전 사양했을 때 다들 걱정했지만, 남의 싸움에 끌려가지 않은 건 그 덕이었소."', '{c이} 혀를 찼다. "{y}년 전 사양한 뒤로 그쪽 사람들이 장터에서 우리 아이들에게 길을 안 비키오. 또 그럴 거요?"'],
  },
  discipline: {
    0: ['{b이} 문규 책을 펼치며 말했다. "{y}년 전 문규대로 한 뒤로 장터에서 우리 아이들 행패 소리가 쑥 들어갔소. 이번에도 같은 잣대요."', '{a이} 먼저 입을 열었다. "{y}년 전 문규대로 하자고들 했지만 끝내 반쪽으로 끝났소. 그러니 아이들이 또 이러는 거요."'],
    1: ['{a이} 조용히 말했다. "{y}년 전 면벽으로 그친 아이는 지금 제 몫을 하고 있소. 사람은 한 번은 고쳐 쓸 수 있소."', '{b이} 문규 책 여백을 짚었다. "{y}년 전 면벽으로 그쳤던 날짜가 여기 적혀 있소. 그때 가볍게 끝냈으니 오늘 또 이 자리에 앉은 거요."'],
    2: ['{b이} 먼저 말했다. "{y}년 전 피해자의 뜻부터 묻자 하셨지요. 그 한 줄이 문규 책에 남아 있소. 이번에도 그 순서대로 합시다."', '{a이} 말했다. "{y}년 전에 피해자를 달래 보겠다고 내려갔다가 은자만 마당에 내던져졌소. 이번엔 장로회가 먼저 정합시다."'],
  },
  heir: {
    0: ['{b이} {y}년 전 일을 꺼냈다. "그때 강한 아이를 세운 덕에 밖에서 우리를 얕보는 소리가 줄었소. 이번에도 그 잣대요."', '{a이} {y}년 전 일을 꺼냈다. "그때 칼만 보고 사람을 세우자 했다가 아래 아이들이 하나둘 짐을 쌌소. 같은 일을 또 하시겠소?"'],
    1: ['{a이} {y}년 전 일을 꺼냈다. "그때 덕 있는 아이를 세우니 입문을 청하는 아이가 늘었소. 문파는 사람으로 서는 거요."', '{b이} {y}년 전 일을 꺼냈다. "그때 사람 좋은 아이를 세웠다가 공개 비무에서 망신을 샀소. 이번엔 칼도 봅시다."'],
    2: ['{c이} {y}년 전 일을 꺼냈다. "그때 장로 제자를 올렸을 때 뒷말이 많았지만, 그 아이가 두 배로 일해 입을 막았지요. 그래도 이번엔 다른 눈으로 봅시다."', '{c이} {y}년 전 일을 꺼냈다. "그때 장로 제자를 올리자는 말이 나왔지요. 그 뒤로 아래 아이들이 장로님 문 앞에만 줄을 서오."'],
    3: ['{a이} 말했다. "{y}년 전 몇 해 더 보자 했던 두 아이가 지금은 다 자랐소. 더 미룰 까닭이 없소."', '{b이} 말했다. "{y}년 전 미룬 뒤로 아이들이 두 패로 갈라 섰소. 오늘은 정해야 하오."'],
  },
  provoke: {
    0: ['{c이} 탁자를 쳤다. "{y}년 전에 똑같이 갚아 줬더니 한동안 아무도 우리 아이들을 못 건드렸소. 그때처럼 합시다."', '{a이} 먼저 말했다. "{y}년 전 갚아 주자던 말이 밀린 뒤로 저쪽이 우리를 우습게 아는 거요."'],
    1: ['{a이} 말했다. "{y}년 전에도 서신 한 장으로 약값과 사과를 받아 냈소. 칼 들 일이 아니오."', '{c이} 코웃음을 쳤다. "{y}년 전 서신을 보냈다가 \'아이들 싸움에 어른이 나서냐\'는 답만 받았소. 또 종이를 보내시겠소?"'],
    2: ['{b이} 말했다. "{y}년 전 개울가 비무로 경계 돌을 박았소. 규칙으로 이기면 뒷말이 없소."', '{c이} 말했다. "{y}년 전 개울가 비무에서 지고 경계를 내줬소. 또 한 판에 걸겠소?"'],
  },
  seal: {
    0: ['{a이} 말했다. "{y}년 전 문을 닫았던 덕에 아이들이 다시 컸소. 그 몇 해가 없었으면 오늘 이 자리도 없소."', '{c이} 말했다. "{y}년 전에도 문을 닫자는 말이 나왔다가 버텼소. 그때 버틴 대가를 지금 치르는 거요."'],
    1: ['{c이} 말했다. "{y}년 전에도 다들 닫자 했지만 버텼고, 장원과 길목을 지켰소. 이번에도 버팁시다."', '{a이} 말했다. "{y}년 전 문을 닫자던 말을 듣지 않고 버틴 뒤로 결속이 더 흐트러졌소. 이번엔 내 말을 들으시오."'],
  },
  famine: {
    0: ['{a이} 먼저 말했다. "{y}년 전 곳간을 열어 준 그 고을에서 이듬해 아이들이 올라왔소. 산 아래를 살리면 산 위가 사오."', '{c이} 장부를 들어 보였다. "{y}년 전에 곳간을 열자던 말이 밀렸지요. 그 고을에서 그 뒤로 입문을 청한 아이가 없소."'],
    1: ['{a이} 말했다. "{y}년 전 직접 내려가 고을을 돌봤던 일을 고을 사람들이 아직 말하오. 이번에도 사람부터 보냅시다."', '{c이} 말했다. "{y}년 전 직접 내려갔다가 들것에 실려 오지 않았소. 이번엔 몸을 아끼시오."'],
    2: ['{c이} 말했다. "{y}년 전 문을 닫았을 때 산 위는 아무 탈이 없었소. 냉정해 보여도 그게 맞는 길이오."', '{a이} 고을 쪽을 보며 말했다. "{y}년 전 문을 닫았을 때 그 고을 사람 열이 굶어 죽었소. 나는 그날을 잊지 않았소."'],
  },
  plot: {
    0: ['{c이} 잔을 채우며 말했다. "{y}년 전에도 {me은} 우리 편이었지. 이번에도 믿겠소."', '{c이} 목소리를 낮췄다. "{y}년 전 일은 표가 모자라 그리됐소. 이번엔 다르오."'],
    1: ['{c이} 잔을 내려놓으며 나를 보았다. "{y}년 전 일러바친 사람이 누군지 다들 아오. 그래도 오늘은 들어 보시오."', '{c이} 웃었다. "{y}년 전 고해바친 일로 장로 하나가 암자로 갔지요. 오늘 이 말도 그리 가져가겠소?"'],
    2: ['{c이} 말했다. "{y}년 전 공론으로 풀자던 {me} 말 덕에 목이 붙어 있소. 그래서 이번에도 {me}부터 찾았소."', '{c이} 말했다. "{y}년 전에 공론으로 하자는 말에 넘어가지 않은 게 다행이었소. 이번에도 뒤에서 하겠소."'],
  },
  plotHead: {
    0: ['{b이} 서찰을 내밀며 말했다. "{y}년 전처럼 정면으로 물으시면 됩니다. 그때 아무도 일어나지 못했지요."', '{b이} 서찰을 내밀며 말했다. "{y}년 전 정면으로 물었다가 장로원이 두 쪽이 났습니다. 이번엔 달리 하셔야 합니다."'],
    1: ['{b이} 말했다. "{y}년 전 장원을 맡겨 달랬더니 한동안 조용했지요. 하지만 고기를 준 개가 또 짖습니다."', '{b이} 말했다. "{y}년 전 장원을 내주며 달랬던 그 사람이 또 이럽니다. 달래서 될 일이 아니었습니다."'],
    2: ['{b이} 말했다. "{y}년 전 바로 끌어내린 뒤로 장로원에서 반대하는 소리가 끊겼지요. 그런데도 또 이런 서찰이 나옵니다."', '{b이} 말했다. "{y}년 전 묻지도 않고 끌어내린 일이 아직 장로들 입에 오르내립니다."'],
    3: ['{b이} 말했다. "{y}년 전 서찰을 서랍에 넣으셨을 때는 다행히 아무 일도 없었습니다. 이번에도 운에 맡기시겠습니까?"', '{b이} 말했다. "{y}년 전 서랍에 넣어 두신 서찰이 결국 장로회 탁자에 올라왔습니다. 이번엔 손을 쓰셔야 합니다."'],
  },
  leak: {
    0: ['{b이} 책을 던지며 말했다. "{y}년 전 종이 한 장으로 범인을 찾으셨지요. 이번에도 맡아 주시오."', '{b이} 말했다. "{y}년 전에도 두 달을 캤지만 손에 잡히는 게 없었소. 이번엔 더 빨리 움직여야 하오."'],
    1: ['{a이} 말했다. "{y}년 전 늙은이 하나 내보내고 끝냈더니 넷째 장이 또 나왔소. 이번엔 손쉬운 데서 범인을 찾지 맙시다."', '{a이} 말했다. "{y}년 전 늙은이 하나에게 덮어씌우고 끝냈소. 그 뒤로도 구결이 새고 있소."'],
    2: ['{a이} 말했다. "{y}년 전 흑시의 책을 다 사들여 태웠지요. 누가 팔았는지 모르니 또 판 거요."', '{a이} 말했다. "{y}년 전 은자 이백 냥으로 덮었던 일이 또 터졌소."'],
  },
  guest: {
    0: ['{c이} 말했다. "{y}년 전 비급은 막고 객경을 받았을 때 산문이 든든했지요. 이번에도 그 조건이면 되오."', '{a이} 말했다. "{y}년 전 비급을 못 보게 하자는 조건에 그 고수는 하룻밤 묵고 떠났소. 조건을 달면 오지 않소."'],
    1: ['{c이} 말했다. "{y}년 전 위층까지 열어 준 객경이 일대 아이들 칼을 다 바로잡았소."', '{a이} 굳은 얼굴로 말했다. "{y}년 전 위층을 열어 준 객경이 새벽에 사라졌소. 우리 초식이 남의 문파에서 나왔다는 말을 들으셨을 거요."'],
    2: ['{a이} 말했다. "{y}년 전에도 외인을 사양했고 그 덕에 비급이 새지 않았소."', '{c이} 말했다. "{y}년 전 사양한 그 고수가 다른 문파 객경이 되었소. 그쪽 아이들 칼이 요즘 매섭다더군."'],
  },
  recruit: {
    0: ['{c이} 말했다. "{y}년 전 문턱을 낮춘 덕에 그때 들어온 아이들 가운데 벌써 이대제자가 나왔소."', '{b이} 말했다. "{y}년 전 문턱을 낮추자던 말이 밀린 뒤로 해마다 입문제자가 손에 꼽소."'],
    1: ['{b이} 말했다. "{y}년 전 시험을 지켜 받은 아홉 가운데 셋이 벌써 일대에 올랐소. 시험은 시험이오."', '{c이} 말했다. "{y}년 전 시험만 고집하다 떨어진 아이들 몇이 이웃 문파로 갔소. 그 아이들이 지금 그쪽 얼굴이오."'],
    2: ['{a이} 말했다. "{y}년 전 속가 학당을 연 뒤로 고을 사람들이 우리를 제 식구처럼 여기오."', '{b이} 말했다. "{y}년 전 속가로 받자던 말이 밀렸지요. 그 아이들 대부분은 그냥 산을 내려갔소."'],
    3: ['{b이} 말했다. "{y}년 전 줄 끝 아이를 손수 따로 들이셨지요. 그 아이가 지금 어떻게 컸는지 다들 보고 있소."', '{b이} 말했다. "{y}년 전 규칙을 비켜 손수 들이신 아이를 두고 아직 뒷말이 있소."'],
  },
  pactCall: {
    0: ['{c이} 말했다. "{y}년 전 약조대로 사람을 보냈던 일로 그쪽은 아직 제삿날에 사람을 보내오. 신의는 그렇게 쌓는 거요."', '{a이} 말했다. "{y}년 전 맹약 값으로 여덟을 잃었소. 그 비석 앞을 지날 때마다 생각하오."'],
    1: ['{a이} 말했다. "{y}년 전 핑계를 대고 미뤘을 때 우리 아이들은 하나도 다치지 않았소."', '{c이} 말했다. "{y}년 전 미룬 뒤로 강호에서 우리 맹세를 종이 맹세라 하오."'],
  },
};
// 이번 선택이 지난번과 같은 길인지 다른 길인지에 따라 붙는 한마디
const ECHO = {
  treasury: ['지난번과 같은 곳에 돈을 쓰자 했다. {c이} "한 우물만 파시는구려" 하고 웃었다.', '지난번과 다른 곳을 짚었다. {b이} "그때와 말씀이 다르시구려"라고 했지만, 그사이 사정이 달라진 것은 다들 알았다.'],
  pact: ['이번에도 지난번과 같은 답을 내놓았다. {a이} 고개를 끄덕였다. "그래도 한결같구려."', '지난번과는 다른 답을 내놓았다. {c이} 눈을 가늘게 떴다. "{y}년 사이에 생각이 바뀌셨구려."'],
  discipline: ['이번에도 지난번과 같은 잣대를 댔다. {b이} 문규 책에 날짜 하나를 더 적었다.', '지난번과 다른 길을 말했다. {b이} 문규 책을 덮었다가 다시 펼쳤다. "사람마다 사정이 다르다는 거요?"'],
  heir: ['지난번과 같은 잣대로 사람을 골랐다. {a이} "그 눈은 변하지 않는구려" 했다.', '지난번과는 다른 사람을 골랐다. {b이} "{y}년 전과는 다른 눈으로 보시는구려"라고 했다.'],
  provoke: ['이번에도 지난번과 같은 길로 가자 했다. {c이} "한 번 통한 수는 또 통하지요" 했다.', '지난번과 다른 길을 말했다. {a이} "그때 일에서 배우셨구려" 하고 작게 웃었다.'],
  seal: ['지난번과 같은 쪽에 섰다. 장로들 가운데 몇이 그때와 똑같이 고개를 저었다.', '지난번과 반대쪽에 섰다. {a이} 놀란 눈으로 나를 보았다. "{y}년 전과는 말씀이 다르구려."'],
  famine: ['이번에도 지난번과 같은 길을 말했다. 촌장이 그 말을 듣고 고개를 깊이 숙였다.', '지난번과 다른 길을 말했다. {a이} 잠시 말이 없다가 "그때 일이 마음에 걸리셨구려"라고 했다.'],
  plot: ['{c}에게 지난번과 같은 답을 주었다.', '{c}에게 지난번과는 다른 답을 주었다. 그가 잔을 든 채로 한참 나를 보았다.'],
  plotHead: ['이번에도 지난번과 같은 수를 쓰기로 했다. {b이} "같은 칼을 두 번 쓰시는군요" 했다.', '지난번과는 다른 수를 쓰기로 했다. {b이} 고개를 끄덕였다. "그때 일을 기억하시는군요."'],
  leak: ['이번에도 지난번과 같은 길을 택했다.', '지난번과 다른 길을 택했다. {b이} "{y}년 전과는 다르게 가 봅시다" 하고 맞장구를 쳤다.'],
  guest: ['이번에도 지난번과 같은 조건을 내걸었다. {a이} 말없이 차를 마셨다.', '지난번과 다른 답을 내놓았다. {c이} "그때와는 다르시구려"라고 했다.'],
  recruit: ['이번에도 지난번과 같은 쪽에 섰다. {b이} "그 고집은 여전하시구려" 했다.', '지난번과 다른 쪽에 섰다. {c이} "그사이 줄 선 아이들 얼굴이 달라 보이셨소?" 하고 웃었다.'],
  pactCall: ['이번에도 지난번과 같은 답을 했다.', '지난번과는 다른 답을 했다. {a이} 나를 오래 보았다.'],
};
function fillM(P, s, str, y) {
  const r = roster(P, s), map = { a: r[0], b: r[1], c: r[2] };
  return str.replace(/\{([abc])(이|은|을|과)?\}/g, (m, w, p) => p ? J(map[w].name, { 이: '이가', 은: '은는', 을: '을를', 과: '과와' }[p]) : map[w].name).replace(/\{me(은)?\}/g, (m, p) => p ? J(me(P, s, r[2]), '은는') : me(P, s, r[2])).replace(/\{y\}/g, String(y));
}
let TRACK = null;

// ---------- 묻고 고르는 틀 ----------
function* ask(P, title, text, who, opts) {
  const l = opts.filter(x => !x.need || x.need(P));
  if (!l.length) return;
  title = loc(title); text = loc(text);
  // 같은 회의가 한 생에 다시 열리면 지난번 일을 먼저 꺼낸다(2026-12-03 QA: 출전 제자가 스물세 해 뒤 같은 말로 되풀이됐다). 출전 제자는 제 안에서 지난 대회 결과를 짚는다
  const c = CUR && P.cc, last = c && CURK && c.last && c.last[CURK];
  // 지난번 고른 길과 그 결과를 장로가 먼저 꺼낸다(2026-12-04: 머리말만 붙고 본문은 같은 말이던 것을 갈래별 대사로)
  const prev = c && CURK && c.res && c.res[CURK], keyOf = x => x.k != null ? x.k : opts.indexOf(x), py = prev ? P.year - prev.y : 0;
  const memo = prev && prev.y < P.year && MEMO[CURK] && MEMO[CURK][prev.k] ? loc(fillM(P, CUR, MEMO[CURK][prev.k][prev.good ? 0 : 1], py)) + ' ' : '';
  if (last && last.y < P.year && CURK !== 'tourney') text = `${P.year - last.y}년 전에도 「${title}」 일로 ${J(CUR.T.hall, '이가')} 열렸다. 그때 나는 「${last.pick}」 쪽이었다. ` + memo + text;
  const ch = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, l) : yield { ask: title, text, month: P.month, who: who || null, options: l.map(x => [loc(x.t), LIFE.READ ? LIFE.READ.soft(P, loc(x.h || ''), who) : loc(x.h || '')]) };
  const k = Number.isInteger(ch) && l[ch] ? ch : 0;
  if (c && CURK) { c.last = c.last || {}; c.last[CURK] = { y: P.year, pick: loc(l[k].t), n: ((c.last[CURK] || {}).n || 0) + 1 }; }
  say(P, text, 'bond'); say(P, `▸ ${loc(l[k].t)}`, 'pick');
  if (memo && ECHO[CURK]) say(P, fillM(P, CUR, ECHO[CURK][keyOf(l[k]) === prev.k ? 0 : 1], py), 'bond');
  const ck = CURK, tr0 = TRACK; TRACK = { ok: 0, ng: 0 };
  yield* l[k].go(P);
  if (c && ck) { c.res = c.res || {}; c.res[ck] = { k: keyOf(l[k]), good: TRACK.ng === 0, y: P.year }; }
  TRACK = tr0;
}
// 내 말이 장로회를 움직이는가. 수장이면 내가 정한다. 공적과 장로들의 정이 말에 무게를 싣는다
function sway(P, s, stat, dc, el) {
  if (s.head) return true;
  const bonus = Math.min(15, (P.merit || 0) / 40) + (el ? el.filter(Boolean).reduce((a, n) => a + ((n.bond || 0) >= 60 ? 4 : (n.bond || 0) < 10 ? -4 : 0), 0) : 0);
  return I().check(P, stat, dc, bonus, `${s.T.hall}에서 의견을 낸다`).ok;
}
const later = (P, s, k, yrs, u) => st(P, s).due.push(Object.assign({ k, y: P.year + yrs, from: P.year }, u || {}));
const ago = (P, d) => { const y = P.year - d.from; return y <= 1 ? '지난해' : `${y}년 전`; };
function kidOf(P, s, el, role, d) {
  const n = I().makeNpc(P, role, d || [-2, -1], { martial: true, fac: s.f, age: 18 + Math.floor(P.R() * 9) });
  n.org = s.f.n; n.fid = s.fid; if (el) n.mst = el.id;
  return n;
}

// ---------- 1 출전 제자 ----------
function* tourney(P, s) {
  const [a, b, c] = roster(P, s);
  const star = kidOf(P, s, c, `${c.name}의 직전제자`, [-1, 0]), plain = kidOf(P, s, null, `${s.f.n}의 ${s.kind === 'demon' ? '중급 무사' : '이대제자'}`, [-2, -1]);
  const mine = P.bonds.find(x => x.alive && !x.captive && x.rels.includes('제자') && (x.age || 0) >= 16 && (x.age || 0) <= 32);
  const stage = s.kind === 'demon' ? '사도와 마도의 젊은 무인들이 피를 보는 혈투장' : '강호 각파의 젊은 고수들이 겨루는 비무 대회';
  // 흠과 장점은 사람마다 다르다. 지난 대회가 있었으면 그 결과가 먼저 입에 오른다
  const flaw = pk(P, ['지난달 비무에서 사제의 팔을 꺾은 아이요. 이기는 법은 알아도 멈추는 법은 모르오.', '진 상대의 등에 대고 침을 뱉은 아이요. 칼은 빠른데 속이 좁소.', '교습 때 사형을 바닥에 눕혀 놓고 웃던 아이요. 위아래를 모르오.', '이기고 나면 사흘을 술에 절어 사는 아이요. 판이 이어지면 무너지오.']);
  const virtue = pk(P, ['재주는 한 수 아래지만 칼끝이 반듯하오.', '진 판에서도 먼저 포권하는 아이요. 이름을 잃을 일은 없소.', '한 번 배운 초식을 백 번 다시 긋는 아이요. 판이 길어질수록 강하오.', '사제들이 다치면 제일 먼저 업고 오는 아이요. 밖에서 문파 얼굴로 세울 만하오.']);
  const tr = st(P, s).tres;
  const memo = !tr ? '' : (() => {
    const y = P.year - tr.y, nm = tr.name;
    if (tr.out === 'harm') return `${J(b.name, '이가')} 먼저 ${y}년 전 일을 꺼냈다. "지난번에 이기는 아이를 내보냈다가 ${J(nm, '이가')} 상대 단전을 쳐서 원수만 얻어 왔소. 또 그러시겠소?" `;
    if (tr.out === 'lose') return `${J(b.name, '이가')} ${y}년 전 일을 꺼냈다. "지난번 ${J(nm, '은는')} 지고 나서 욕까지 하고 왔소. 그 일을 벌써 잊으셨소?" `;
    if (tr.out === 'win') return `${J(c.name, '이가')} ${y}년 전 일을 꺼냈다. "지난번 ${J(nm, '이가')} 넷 안에 든 걸 잊지들 마시오. 이기는 아이가 이름을 가져오는 법이오." `;
    if (tr.out === 'pwin') return `${J(b.name, '이가')} ${y}년 전 일을 꺼냈다. "지난번 ${nm}처럼 반듯한 칼이 넷 안에 들었소. 이번에도 그 길로 갑시다." `;
    if (tr.out === 'plose') return `${J(c.name, '이가')} ${y}년 전 일을 꺼냈다. "지난번 ${s.T.elderT} 말대로 반듯한 아이를 보냈다가 셋째 판에서 떨어졌소. 이번엔 이기는 아이를 보냅시다." `;
    return `${J(c.name, '이가')} ${y}년 전 일을 꺼냈다. "지난번엔 ${s.T.elderT} 제자가 나갔지요. 이번엔 공평하게 합시다." `;
  })();
  const text = `${s.head ? '' : J(presider(P, s), '이가') + ' '}${s.T.room}에 ${s.elder ? s.T.elderT + '들을' : '당주들까지'} 불렀다. ${tr ? '또 ' : ''}내년 봄 ${stage}에 ${s.f.n}의 이름으로 둘을 내보낸다. ${s.wf && s.wf.fame < s.wf.prestige * 20 ? '요 몇 해 문파의 이름이 강호에서 시들했으니 이번에 되찾아야 한다는 말이 먼저 나왔다. ' : ''}${memo}` +
    `${J(c.name, '이가')} ${tr ? '' : '먼저 '}일어났다. "제 제자 ${J(star.name, '이가')} 나가야지요. ${s.f.n}에서 그 또래에 저 아이를 이길 자가 없소." ` +
    `${J(b.name, '이가')} 찻잔을 내려놓았다. "${flaw} 밖에 내보내면 이름을 얻는 만큼 원수도 얻어 올 것이오. 저는 ${J(plain.name, '을를')} 올리겠소. ${virtue}"` +
    ` 눈이 모두 나에게 왔다.${mine ? ` 내 제자 ${mine.name}도 나이가 맞는다는 것을 다들 알고 있다.` : ''}`;
  const pickK = (who, q) => function* () {
    const win = sway(P, s, '풍모', who === 'star' ? 45 : 55, [a, b, c]);
    const go = win ? who : 'star';
    const pickN = who === 'star' ? star : who === 'plain' ? plain : mine;
    if (win) say(P, s.head ? `"${J(pickN.name, '을를')} 내보낸다." 내가 정하자 더 말이 없었다.` : `내 말에 몇이 고개를 끄덕였다. ${J(presider(P, s), '이가')} 마지막에 정했다. "그리하지."`, 'ok');
    else say(P, `"말은 알겠소." ${J(presider(P, s), '이가')} 고개를 저었다. "그래도 이기는 아이를 보내야 하오." ${J(star.name, '이가')} 나가게 되었다.`, 'ng');
    const n = go === 'star' ? star : go === 'plain' ? plain : mine;
    I().meet(P, n);
    if (go === 'star') yield* fx(P, ['bond+8'], c); else if (go === 'plain') yield* fx(P, ['bond+8'], b); else yield* fx(P, ['bond+12'], mine);
    if (go !== 'star') yield* fx(P, ['bond-6'], c);
    if (go === 'mine') { W.coh(s, -3); say(P, `${J(c.name, '이가')} 회의가 끝나고 한마디 남겼다. "제 제자를 밀어 올리는 일은 늘 쉽지요." 웃는 얼굴이 아니었다.`, 'ng'); }
    later(P, s, 'tourney', 1, { who: n.id, kind: go });
    say(P, `${J(n.name, '이가')} 문을 나서기 전 내게 와 절을 했다. "${s.f.n}의 이름에 먹칠하지 않겠습니다."`, 'bond');
  };
  yield* ask(P, '출전 제자', text, star, [
    { t: `${J(star.name, '을를')} 민다`, h: `${c.cRole} 편. 이길 공산이 크나 사고가 날 수 있다`, go: pickK('star') },
    { t: `${J(plain.name, '을를')} 민다`, h: `${b.cRole} 편. 반듯하나 한 수 아래`, go: pickK('plain') },
    { t: `내 제자 ${J(mine ? mine.name : '', '을를')} 민다`, h: '제 식구 챙긴다는 말을 각오한다', need: () => !!mine, go: pickK('mine') },
  ]);
}
function* tourneyAfter(P, s, d) {
  const n = P.bonds.find(x => x.id === d.who);
  const hdr = `${ago(P, d)} ${s.T.hall}에서 출전 제자를 정했다. `;
  if (!n || !n.alive) { say(P, `${hdr}보낸 아이는 대회를 보지 못하고 세상을 떴다. 빈자리를 두고 아무도 말을 꺼내지 않았다.`, 'ng'); return; }
  const r = P.R(), [a, b, c] = roster(P, s);
  st(P, s).tres = { y: d.from, name: n.name, out: d.kind === 'star' ? (r < 0.55 ? 'win' : r < 0.8 ? 'harm' : 'lose') : d.kind === 'plain' ? (r < 0.35 ? 'pwin' : 'plose') : 'mine' };
  if (d.kind === 'star') {
    if (r < 0.55) { say(P, `${hdr}${J(n.name, '이가')} 넷 안에 들었다. 결승에서 진 상대에게도 먼저 포권했다는 소문이 따라왔다. ${J(c.name, '이가')} 장로원에서 처음으로 크게 웃었다.`, 'ok'); W.fame(s, 15); yield* fx(P, ['merit+8', 'rep+5'], null); }
    else if (r < 0.8) { say(P, `${hdr}${J(n.name, '이가')} 셋째 판에서 상대의 단전을 쳐 버렸다. 이겼지만 상대 문파 사람들이 시신 같은 제자를 메고 돌아갔다. 그 문파에서 서신이 왔다. "${J(s.f.n, '은는')} 아이에게 칼만 가르치는가."`, 'ng'); W.fame(s, 5); yield* fx(P, ['bond+5'], b); const x = foe(P, s); if (x) relAdd(P, s, x, -15); }
    else { say(P, `${hdr}${J(n.name, '이가')} 둘째 판에서 졌다. 진 뒤에 상대에게 욕을 하고 대회장을 떠났다. ${J(b.name, '은는')} 아무 말도 하지 않았다. 그게 더 무거웠다.`, 'ng'); W.fame(s, -8); yield* fx(P, ['merit-3'], null); }
  } else {
    if (r < 0.35) { say(P, `${hdr}아무도 기대하지 않던 ${J(n.name, '이가')} 넷 안에 들었다. 지는 판에서도 끝까지 초식을 흐트러뜨리지 않아 구경꾼들이 "${s.f.n}의 칼은 반듯하다"고 했다.`, 'ok'); W.fame(s, 12); yield* fx(P, ['merit+10', 'rep+6'], null); yield* fx(P, ['bond+10'], n); }
    else { say(P, `${hdr}${J(n.name, '은는')} 셋째 판에서 졌다. 돌아와 내 앞에 무릎을 꿇었다. "면목이 없습니다." 진 판에서 상대의 칼을 끝까지 받아 낸 것을 본 사람이 꽤 있었다. 이름은 크게 오르지 않았지만 흠도 남지 않았다.`, 'muted'); W.fame(s, 3); yield* fx(P, ['bond+8'], n); }
  }
}

// ---------- 2 곳간의 쓰임 ----------
function* treasury(P, s) {
  const [a, b, c] = roster(P, s);
  const src = s.kind === 'clan' ? '소작료와 전장의 이문' : s.kind === 'demon' ? '산하 분타가 올려 보낸 공물' : '표국 호위와 산하 장원의 소출';
  const text = `${J(c.name, '이가')} 장부를 펼쳤다. "올해 ${J(src, '이가')} 예년보다 넉넉하오. 쓸 데를 정해 주시오." 말이 끝나기도 전에 셋이 저마다 일어났다. ` +
    `${a.name}: "${s.T.lib} 지붕이 새오. 지난 장마에 아래층 구결 몇 권이 젖었소. 조사님들의 글이 썩는데 무엇을 사겠다는 거요." ` +
    `${b.name}: "젊은 아이들이 정체되어 있소. 영약을 사들여 일대 아이들의 벽을 뚫어 주면 십 년 뒤가 달라지오." ` +
    `${c.name}: "산하 장원에 요즘 도적이 든다오. 무사를 사서 지키지 않으면 내년엔 쓸 돈 자체가 없을 것이오." 셋 다 틀린 말이 아니다.`;
  const opt = (k, who, h) => ({ t: { lib: `${s.T.lib}부터 고치자 한다`, pill: '영약을 사들이자 한다', guard: '장원을 지킬 무사를 사자 한다' }[k], h, go: function* () {
    const win = sway(P, s, '지략', 50, [a, b, c]);
    const got = win ? k : pk(P, ['lib', 'pill', 'guard'].filter(x => x !== k));
    const el = { lib: a, pill: b, guard: c }[got];
    if (!win) say(P, `내 말은 표에서 밀렸다. ${J(el.name, '이가')} 원한 대로 돈이 갔다.`, 'ng');
    else say(P, s.head ? `"그리 쓴다." 내가 정했다. ${J(el.name, '이가')} 허리를 깊이 숙였다.` : `내 말에 표가 기울었다. ${J(presider(P, s), '이가')} 장부에 붓을 댔다.`, 'ok');
    yield* fx(P, ['bond+8'], el);
    for (const o of [a, b, c]) if (o !== el && P.R() < 0.6) yield* fx(P, ['bond-4'], o);
    W.gold(s, -0.25);
    if (got === 'lib') { W.coh(s, 6); say(P, `가을 내내 ${s.T.lib}에 기와를 다시 얹었다. 젖은 구결은 ${J(a.name, '이가')} 손수 베껴 새로 묶었다. 베끼다 말고 그가 한 대목을 가리켰다. "자네도 이것은 읽어 두게." 오래 묵은 글귀였다.`, 'ok'); yield* fx(P, win ? ['merit+6', 'grow:이해'] : ['grow:이해'], null); }
    if (got === 'pill') { W.pow(s, 0.05); say(P, `약재상에서 수레 셋이 올라왔다. 일대 아이들이 차례로 폐관에 들었다. 이듬해 봄 둘이 벽을 넘었다는 말이 돌았다. ${J(b.name, '이가')} 그 둘의 이름을 내게 일러 주었다.`, 'ok'); yield* fx(P, win ? ['merit+6'] : [], null); }
    if (got === 'guard') { W.gold(s, 0.35); say(P, `퇴역한 표사 열둘을 사서 장원마다 나눠 보냈다. 겨울에 도적 떼가 한 번 왔다가 화살 몇 대에 물러났다. 이듬해 소출이 고스란히 산 위로 올라왔다.`, 'ok'); yield* fx(P, win ? ['merit+6', 'rep+3'] : ['rep+2'], null); }
  } });
  yield* ask(P, '곳간의 쓰임', text, c, [opt('lib', a, `${a.cRole} 편. 사문 결속`), opt('pill', b, `${b.cRole} 편. 젊은 전력`), opt('guard', c, `${c.cRole} 편. 살림`)]);
}

// ---------- 3 혼약과 동맹 ----------
function* pact(P, s) {
  const x = friend(P, s); if (!x) return;
  const [a, b, c] = roster(P, s);
  const xr = x.rels || {}, enemy = others(P, s).filter(y => y.id !== x.id && (xr[y.id] != null ? xr[y.id] : 0) <= -30).sort((p, q) => (xr[p.id] || 0) - (xr[q.id] || 0))[0];
  const marry = s.kind === 'clan' || P.R() < 0.3;
  const why = enemy ? `${J(enemy.n, '이가')} 요즘 그쪽 경계를 넘보고 있다는 것은 다 아는 일이다. 등 뒤를 맡길 데가 필요한 것이다.` : `그쪽 수장이 늙어 후계를 앞두고 바깥 힘을 얻어 두려는 속셈이라는 말이 돌았다.`;
  const text = `${x.n}에서 사자가 왔다. ${marry ? `"저희 ${s.kind === 'clan' ? '가주' : '수장'}의 ${J(pk(P, ['둘째', '맏이', '막내']), '과와')} ${s.f.n}의 ${s.T.kid} 한 분을 맺어, 두 집이 한 집처럼 지내고 싶습니다."` : '"서로 등을 맡기는 맹약을 맺고 싶습니다. 어느 한쪽이 칼을 맞으면 다른 쪽이 함께 막는 맹약입니다."'} ${why} ` +
    `사자가 물러가자 ${J(c.name, '이가')} 손뼉을 쳤다. "${x.n}의 땅과 길목이 우리 것처럼 되는 셈이오." ${J(a.name, '이가')} 고개를 저었다. "${enemy ? J(enemy.n, '과와') + ' 원수가 되겠다는 말과 같소. 남의 싸움에 우리 아이들 피를 붓게 되오.' : '남의 집 후계 다툼에 발을 들이는 것이오.'}"`;
  const go = k => function* () {
    const win = sway(P, s, '지략', k === 'cond' ? 60 : 50, [a, c]);
    const res = win ? k : (P.R() < 0.5 ? 'yes' : 'no');
    if (!win) say(P, `장로들의 표가 갈렸고, 내 말은 끝내 다수가 되지 못했다. ${J(presider(P, s), '이가')} ${res === 'yes' ? '받아들이기로' : '사양하기로'} 정했다.`, 'ng');
    if (res === 'yes') { relAdd(P, s, x, 30); if (enemy) relAdd(P, s, enemy, -15); W.fame(s, 6); yield* fx(P, ['bond+8'], c); yield* fx(P, ['bond-6'], a);
      say(P, marry ? `가을에 혼례를 올렸다. ${x.n}의 사람들이 산문까지 가마를 메고 올라왔다. 잔치가 끝날 무렵 ${x.n}의 장로가 내 잔을 채우며 낮게 말했다. "이제 한 집이니, 우리 일이 생기면 모른 척 마시오."` : `두 문파 수장이 피를 섞은 술을 나눠 마셨다. ${x.n}의 장로가 돌아가며 말했다. "언젠가 이 잔 값을 서로 치를 날이 오겠지요."`, 'ok');
      st(P, s).ally = x.id; later(P, s, 'pactCall', 2 + Math.floor(P.R() * 3), { x: x.id, enemy: enemy ? enemy.id : null }); if (win) yield* fx(P, ['merit+5'], null); }
    else if (res === 'cond') { relAdd(P, s, x, 12); W.gold(s, 0.15); yield* fx(P, ['merit+8', 'bond+5'], a);
      say(P, `"칼은 각자 들되, 길과 장은 함께 씁시다." 맹약 대신 상단 길을 함께 쓰고 약재를 서로 싸게 넘기기로 했다. 사자는 아쉬운 얼굴로 돌아갔지만 빈손은 아니었다. ${J(a.name, '이가')} 회의가 끝나고 내 어깨를 두드렸다.`, 'ok'); }
    else { relAdd(P, s, x, -10); yield* fx(P, ['bond+6'], a); yield* fx(P, ['bond-6'], c);
      say(P, `정중히 사양하는 서신을 썼다. 사자는 서신을 받아 들고 한동안 말이 없었다. "${s.f.n}의 뜻은 알겠습니다." 그 뒤로 ${x.n}의 사람들은 장터에서 우리 ${s.T.kid}들을 보면 먼저 길을 비키지 않았다.`, 'muted'); }
  };
  yield* ask(P, marry ? '혼약 제의' : '맹약 제의', text, null, [
    { t: '받아들이자 한다', h: `${J(x.n, '과와')} 가까워진다${enemy ? `, ${J(enemy.n, '과와')} 멀어진다` : ''}`, go: go('yes') },
    { t: '맹약 대신 길과 장만 함께 쓰자 한다', h: '지략. 실리만 챙긴다', go: go('cond') },
    { t: '사양하자 한다', h: `${J(x.n, '이가')} 서운해한다`, go: go('no') },
  ]);
}
function* pactCall(P, s, d) {
  const x = P.world && P.world.F[d.x]; if (!x || !x.alive || st(P, s).ally !== d.x) return;
  const [a, b, c] = roster(P, s);
  const en = d.enemy && P.world.F[d.enemy] && P.world.F[d.enemy].alive ? P.world.F[d.enemy] : null;
  const text = `${ago(P, d)} 맺은 ${J(x.n, '과와')}의 맹약 값을 치를 날이 왔다. ${en ? `${J(en.n, '이가')} ${x.n}의 분타 하나를 불태웠다.` : `${x.n}의 수장이 죽고 후계 다툼에 칼이 오갔다.`} ${x.n}의 장로가 피 묻은 소매로 ${s.T.room}에 들어섰다. "약조대로 사람을 보내 주시오. 쉰이면 됩니다." ${J(c.name, '이가')} 이미 일어나 있었다. ${J(a.name, '은는')} 나를 보았다. "${J(me(P, s, a), '이가')} 밀었던 맹약이네."`;
  yield* ask(P, '맹약의 값', text, null, [
    { t: '약조대로 사람을 보내자 한다', h: '사문 전력이 깎이고 이름과 신의가 오른다', go: function* () {
      W.pow(s, -0.06); relAdd(P, s, x, 20); if (en) relAdd(P, s, en, -25); W.fame(s, 10);
      say(P, `일대제자 쉰이 산을 내려갔다. 석 달 뒤 마흔둘이 돌아왔다. 돌아오지 못한 여덟의 이름을 ${s.T.lib} 앞 비석에 새겼다. ${x.n}에서는 그 뒤로 해마다 제삿날에 사람을 보내왔다.`, 'ok'); yield* fx(P, ['merit+10', 'rep+5', 'fame+80'], null); } },
    { t: '핑계를 대고 미루자 한다', h: '전력은 지키나 신의를 잃는다', go: function* () {
      relAdd(P, s, x, -40); W.fame(s, -10); st(P, s).ally = null;
      say(P, `"올해는 산문 사정이 어렵소." 장로는 한참을 나를 보다가 소매를 털고 일어났다. 반년 뒤 강호에 말이 돌았다. "${J(s.f.n, '과와')} 맹약을 맺느니 종이에 맹세하는 게 낫다." ${J(c.name, '이가')} 장로원 문을 세게 닫고 나갔다.`, 'ng'); yield* fx(P, ['bond-10'], c); yield* fx(P, ['merit-5'], null); } },
  ]);
}

// ---------- 4 문규를 어긴 제자 ----------
function* discipline(P, s) {
  const [a, b, c] = roster(P, s);
  const kid = kidOf(P, s, a, `${a.name}의 손제자`, [-2, -1]);
  const crime = pk(P, [['술에 취해 장터에서 행인을 때려 다리를 부러뜨렸다', '부러진 다리를 끌고 온 아들을 업은 늙은 아비'], ['외상값을 달라는 객잔 주인의 손목을 꺾었다', '손목이 꺾인 객잔 주인과 그 아내'], ['아랫마을 처녀를 희롱하다 말리는 오라비를 칼등으로 쳤다', '머리가 터진 오라비와 그 어미']]);
  const T3 = [['양민에게 무공을 쓴 자는 무공을 거두고 내친다. 조사님 때부터 한 글자도 바뀐 적 없소.', '아이가 저지른 짓이오. 한 번의 잘못으로 십 년 공부를 거두는 건 너무 하오. 면벽 삼 년이면 족하오.', `${a.cRole}의 손제자라서 하시는 말씀 아니오?`],
    ['여기 적힌 대로 읽겠소. 힘없는 이에게 손을 댄 자는 그 손의 힘을 거둔다. 그다음 줄은 없소.', '젊을 때 한 번 엇나가지 않은 사람이 여기 있소? 가르쳐서 고칠 일을 잘라서 끝내자는 거요?', '문밖에 엎드린 사람들 앞에서도 그 말씀을 하실 수 있겠소?'],
    ['지난번에 벌을 받은 아이도 울며 빌었소. 그때 우리가 무어라 했는지 다들 기억하실 거요.', '그때 일로 나는 아직도 잠을 설치오. 같은 후회를 두 번 하자는 말이오?', '그 아이에게는 편들어 줄 어른이 없었지요. 이 아이에게는 있고.']][(P.flags.dcN = (P.flags.dcN || 0) + 1) - 1 & 1 ? 1 : P.flags.dcN > 2 ? 2 : 0];
  const text = `${J(kid.name, '이가')} ${crime[0]}. ${J(crime[1], '이가')} 새벽부터 ${s.T.gate} 앞에 엎드려 있다. ${J(b.name, '이가')} 문규 책을 펼쳤다. "${T3[0]}" ` +
    `${a.name}의 얼굴이 굳었다. ${J(kid.name, '은는')} 그의 제자의 제자다. "${T3[1]}" ` +
    `${b.name}: "${T3[2]}" 장로원이 조용해졌다.`;
  yield* ask(P, '문규를 어긴 제자', text, kid, [
    { t: '문규대로 하자 한다', h: `${b.cRole} 편. ${J(a.cRole, '과와')} 틀어진다`, go: function* () {
      const win = sway(P, s, '풍모', 50, [a, b]);
      if (win) { W.coh(s, -2); W.fame(s, 8); yield* fx(P, ['bond+10'], b); yield* fx(P, ['bond-15', 'align+3', 'merit+6'], a);
        say(P, `${J(kid.name, '은는')} 연무장 한가운데서 단전이 깨졌다. ${J(b.name, '이가')} 직접 손을 댔다. 엎드려 있던 ${J(crime[1].split(' ').pop(), '은는')} 그 소리를 듣고 일어나 고개를 한 번 숙이고 내려갔다. ${J(a.name, '은는')} 그날 저녁상을 받지 않았다. 다음 날 장터에서는 "${J(s.f.n, '은는')} 제 식구에게도 칼을 든다"는 말이 돌았다.`, 'ok'); }
      else { yield* fx(P, ['bond+5'], b); yield* fx(P, ['bond-8'], a);
        say(P, `표가 갈렸다. ${J(presider(P, s), '이가')} 절충했다. 면벽 삼 년에 피해자 집에 은자를 보내는 것으로 끝났다. ${J(b.name, '이가')} 문규 책을 덮으며 나를 보았다. "그래도 ${J(me(P, s, b), '은는')} 말을 했지."`, 'muted'); W.coh(s, -1); }
    } },
    { t: '면벽과 배상으로 그치자 한다', h: `${a.cRole} 편. 문규가 가벼워진다`, go: function* () {
      W.gold(s, -0.05); yield* fx(P, ['bond+10'], a); yield* fx(P, ['bond-10'], b); W.coh(s, -3);
      say(P, `${J(kid.name, '은는')} 뒷산 석굴로 올라갔다. 피해자 집에는 은자 스무 냥과 약당의 의원이 내려갔다. ${J(b.name, '은는')} 그날 문규 책에 무엇인가를 적어 넣었다. 나중에 보니 날짜와 내 이름이었다. ${J(a.name, '이가')} 밤에 술 한 병을 들고 찾아왔다. "고맙네. 이 빚은 잊지 않겠네."`, 'muted'); } },
    { t: '먼저 피해자를 직접 만나 보겠다 한다', h: '풍모. 양쪽 다 살릴 길을 찾는다', go: function* () {
      const r = I().check(P, '풍모', 58, 0, '피해자를 달랜다');
      if (r.ok) { W.coh(s, 3); W.fame(s, 5); yield* fx(P, ['bond+6'], a); yield* fx(P, ['bond+6'], b); yield* fx(P, ['merit+10', 'align+3'], null);
        say(P, `${s.T.gate} 앞에 쪼그려 앉아 그들의 말을 끝까지 들었다. 원하는 것은 무공을 거두는 게 아니라 "다시는 우리 마을에 내려오지 않는 것"과 "다친 사람이 예전처럼 제 몸을 쓰는 것"이었다. 약당의 의원을 반년 동안 그 집에 붙이고, ${J(kid.name, '은는')} 삼 년 동안 산문 밖 출입을 막았다. 장로회는 그 둘을 그대로 받아들였다. ${J(b.name, '이가')} 문규 책 여백에 "피해자의 뜻을 먼저 묻는다"는 한 줄을 보탰다.`, 'ok'); }
      else { W.coh(s, -2); yield* fx(P, ['bond-5'], b);
        say(P, `내려가 말을 걸었지만 ${J(crime[1].split(' ').pop(), '은는')} 고개를 들지 않았다. "칼 찬 사람들 말은 다 같습디다." 결국 장로회는 면벽과 배상으로 끝냈다. 은자를 받아 든 손이 그것을 마당에 내던지고 돌아섰다.`, 'ng'); }
    } },
  ]);
}

// ---------- 5 대제자 지명 ----------
function* heir(P, s) {
  const [a, b, c] = roster(P, s);
  const strong = kidOf(P, s, b, `${s.f.n}의 ${s.kind === 'clan' ? '직계 자제' : s.kind === 'demon' ? '호법 후보' : '일대제자'}`, [-1, 0]); strong.age = 28 + Math.floor(P.R() * 6);
  const kind = kidOf(P, s, a, `${s.f.n}의 ${s.kind === 'clan' ? '직계 자제' : s.kind === 'demon' ? '호법 후보' : '일대제자'}`, [-2, -1]); kind.age = 30 + Math.floor(P.R() * 6);
  const mine = P.bonds.find(x => x.alive && !x.captive && x.rels.includes('제자') && (x.realm || 0) >= 3 && (x.age || 0) >= 22);
  const what = s.kind === 'clan' ? '소가주' : s.kind === 'demon' ? '소교주' : '대제자';
  const text = `${s.head ? '내 나이가 적지 않다는 말이 장로원에서 먼저 나왔다.' : `${J(presider(P, s), '이가')} 기침이 잦아졌다.`} ${J(what, '을를')} 정해 두지 않으면 훗날 칼이 오간다는 것을 다들 안다. ` +
    `${J(b.name, '이가')} ${J(strong.name, '을를')} 올렸다. "무공으로는 이미 장로 몇을 넘었소. 강한 자가 서야 밖에서 얕보지 않소." ${J(strong.name, '은는')} 말수가 적고, 아래 아이들과 밥을 같이 먹지 않는다. ` +
    `${J(a.name, '이가')} ${J(kind.name, '을를')} 올렸다. "한 수 아래지만 사제들이 저 아이 말이라면 듣소. 문파는 칼 하나로 서는 게 아니오." ${mine ? `그리고 누군가 내 제자 ${mine.name}도 있지 않느냐고 슬쩍 말을 흘렸다.` : ''}`;
  const choose = (n, h, el) => ({ t: `${J(n.name, '을를')} ${s.head ? '세운다' : '민다'}`, h, go: function* () {
    const win = sway(P, s, '풍모', n === mine ? 65 : 52, [a, b, c]);
    const got = win ? n : (n === strong ? kind : strong);
    I().meet(P, got);
    if (!win) say(P, `내 말은 받아들여지지 않았다. ${J(presider(P, s), '이가')} ${J(got.name, '을를')} ${J(what, '으로')} 정했다.`, 'ng');
    else say(P, `${s.head ? '내가' : J(presider(P, s), '이가')} ${J(got.name, '을를')} ${J(what, '으로')} 세웠다. 조사전에 향을 올리는 동안 ${J(got.name, '이가')} 세 번 절했다.`, 'ok');
    if (el) yield* fx(P, win ? ['bond+10'] : ['bond+3'], el);
    for (const o of [a, b]) if (o !== el) yield* fx(P, ['bond-5'], o);
    if (got === mine) { W.coh(s, -6); say(P, `${J(c.name, '이가')} 회의가 끝나고 장로원 문턱에서 혼잣말을 했다. "스승이 장로면 제자는 ${J(what, '으로')}구먼." 그 말은 그날 밤 아래 아이들 방까지 내려갔다.`, 'ng'); yield* fx(P, ['bond+20'], mine); }
    yield* fx(P, ['bond+12'], got);
    st(P, s).heir = got.id; later(P, s, 'heirAfter', 3 + Math.floor(P.R() * 3), { who: got.id, kind: got === strong ? 'strong' : got === kind ? 'kind' : 'mine' });
    if (win) yield* fx(P, ['merit+5'], null);
  } });
  const l = [Object.assign(choose(strong, `${b.cRole} 편. 무공 으뜸, 사람이 따르지 않는다`, b), { k: 0 }), Object.assign(choose(kind, `${a.cRole} 편. 덕망, 한 수 아래`, a), { k: 1 })];
  if (mine) l.push(Object.assign(choose(mine, '내 제자. 제 식구 챙긴다는 말이 나온다', null), { k: 2 }));
  l.push({ k: 3, t: '아직 이르다, 몇 해 더 지켜보자 한다', h: '아무도 서운하지 않으나 말이 남는다', go: function* () {
    W.coh(s, -2); say(P, `"몇 해 더 보고 정합시다." 다들 고개를 끄덕였지만, 그날부터 두 아이 주위로 사람이 갈라 서기 시작했다. ${J(strong.name, '은는')} 연무장에, ${J(kind.name, '은는')} 식당에 사람을 모았다.`, 'muted'); } });
  yield* ask(P, `${what} 지명`, text, strong, l);
}
function* heirAfter(P, s, d) {
  const n = P.bonds.find(x => x.id === d.who); if (!n || !n.alive) return;
  const hdr = `${ago(P, d)} ${s.T.hall}에서 ${J(n.name, '을를')} 후계로 세웠다. `;
  if (d.kind === 'strong') { if (P.R() < 0.5) { W.fame(s, 15); W.coh(s, -6); say(P, `${hdr}${J(n.name, '이가')} 강호의 이름난 고수를 꺾어 ${s.f.n}의 이름을 높였다. 그런데 그해 겨울 이대제자 셋이 말도 없이 하산했다. 남긴 쪽지에 "저분 아래서는 숨을 쉴 수가 없습니다"라고 적혀 있었다.`, 'muted'); } else { W.pow(s, 0.04); say(P, `${hdr}${J(n.name, '이가')} 처음으로 아래 아이들과 밥상에 앉았다. 말은 여전히 없었지만 아이들 초식을 하나씩 짚어 주었다. 연무장의 칼소리가 달라졌다.`, 'ok'); } }
  else if (d.kind === 'kind') { if (P.R() < 0.5) { W.coh(s, 8); W.pow(s, 0.03); say(P, `${hdr}${J(n.name, '이가')} 사제들과 함께 산 아래 장원을 돌며 사람을 모았다. 입문을 청하는 아이가 갑절로 늘었다.`, 'ok'); } else { W.fame(s, -8); say(P, `${hdr}${J(n.name, '이가')} 다른 문파의 젊은 고수에게 공개 비무에서 졌다. "${s.f.n}의 후계가 저 정도냐"는 말이 돌았다. 그래도 사제들은 아무도 그를 탓하지 않았다.`, 'muted'); } }
  else { W.coh(s, P.R() < 0.5 ? 4 : -4); say(P, `${hdr}${J(n.name, '은는')} 스승이 나라는 말을 늘 등에 지고 다녔다. 남보다 두 배로 일했고, 그 덕에 뒷말은 조금씩 잦아들었다. 그래도 ${J(roster(P, s)[2].name, '은는')} 끝내 그를 ${s.kind === 'clan' ? '소가주' : s.kind === 'demon' ? '소교주' : '대제자'}라 부르지 않았다.`, 'muted'); yield* fx(P, ['bond+8'], n); }
}

// ---------- 6 도발 ----------
function* provoke(P, s) {
  const x = foe(P, s); if (!x) return;
  const [a, b, c] = roster(P, s);
  const why = pk(P, ['약초 나는 골짜기의 경계', '표행 길목의 통행세', '산하 장원과 맞닿은 논물']);
  const text = `${J(x.n, '과와')}는 ${J(why, '을를')} 두고 몇 해째 말이 오갔다. 지난 장날, ${x.n}의 젊은 무인 여럿이 산 아래 장에서 우리 ${s.T.kid} 셋을 둘러싸 두들겼다. 한 아이는 팔이 부러졌다. 떠나며 그들은 장터 기둥에 "${J(why, '은는')} ${x.n}의 것"이라는 방을 붙였다. ` +
    `${J(c.name, '이가')} 탁자를 쳤다. "오늘 밤 사람을 보내 똑같이 갚아 줍시다." ${a.name}: "그러다 칼이 커지면 누가 책임지오. 서신으로 사과를 받읍시다." ${b.name}: "정식으로 비무를 청해 강호 앞에서 체면을 찾읍시다. 이기면 경계도 우리가 정하는 거요."`;
  yield* ask(P, '이웃의 도발', text, null, [
    { t: '똑같이 갚아 주자 한다', h: `${c.cRole} 편. ${J(x.n, '과와')} 원수가 된다`, go: function* () {
      const win = sway(P, s, '지략', 45, [c]);
      if (!win) { say(P, `${J(presider(P, s), '이가')} 내 말을 막았다. "칼은 아직이오." 서신이 갔고, 답은 오지 않았다. ${J(c.name, '이가')} 내 쪽을 보고 혀를 찼다.`, 'muted'); relAdd(P, s, x, -5); return; }
      relAdd(P, s, x, -25); W.fame(s, 6); yield* fx(P, ['bond+10'], c); yield* fx(P, ['bond-6'], a);
      say(P, `그날 밤 일대제자 열이 내려갔다. 다음 날 아침 ${x.n}의 장터 분점 간판이 두 동강 나 있었고, 방은 우리 것으로 바뀌어 있었다. 아래 아이들은 환호했다. ${J(a.name, '은는')} 창밖을 보며 "이제 시작이네"라고 했다.${relOf(s, x) <= -60 ? ' 그 말대로 산 아래에 낯선 무인들이 오가기 시작했다.' : ''}`, 'ok'); yield* fx(P, ['merit+6'], null); } },
    { t: '서신으로 사과를 받자 한다', h: `${a.cRole} 편. 지략`, go: function* () {
      const r = I().check(P, '지략', 55, 0, '사과 서신');
      if (r.ok) { relAdd(P, s, x, 8); W.coh(s, 2); yield* fx(P, ['bond+8', 'merit+8'], a);
        say(P, `서신을 직접 썼다. 다친 아이의 이름과 부러진 뼈, 그리고 ${why}에 대한 옛 문서를 함께 넣었다. 열흘 뒤 ${x.n}의 장로가 약값을 들고 왔다. "젊은것들이 철이 없었소." 방은 그날로 떼어졌다.`, 'ok'); }
      else { relAdd(P, s, x, -10); W.coh(s, -3); yield* fx(P, ['bond-6'], c);
        say(P, `답장은 짧았다. "아이들 싸움에 어른이 나설 일이오?" 장터 기둥의 방은 그대로였다. 아래 아이들은 장로들이 겁을 먹었다고 수군댔다.`, 'ng'); } } },
    { t: '정식 비무를 청하고 내가 나선다', h: '싸움. 이기면 체면과 경계를 찾는다', go: function* () {
      const foeN = I().makeNpc(P, `${x.n}의 장로`, [0, 0], { martial: true, fac: x }); foeN.org = x.n; foeN.fid = x.id;
      say(P, `한 달 뒤 두 문파 사이 개울가에서 ${x.n}의 장로 ${J(foeN.name, '과와')} 마주 섰다. 양쪽 제자들이 둑에 늘어섰다.`, 'bond');
      const r = yield* I().fightAsk(P, foeN, '경계를 건 비무', { spar: true });
      if (!P.alive) return;
      if (r && r.win) { relAdd(P, s, x, -5); W.fame(s, 12); W.gold(s, 0.1); yield* fx(P, ['bond+8'], b); yield* fx(P, ['merit+12', 'fame+100'], null);
        say(P, `${J(foeN.name, '이가')} 칼을 거두고 포권했다. "약조대로 하겠소." 그날로 ${why}의 경계에 ${s.f.n}의 돌이 박혔다. ${J(b.name, '이가')} "이게 규칙으로 이기는 거요"라고 ${c.name}에게 말했다.`, 'ok'); }
      else { relAdd(P, s, x, -5); W.fame(s, -8); yield* fx(P, ['merit-4'], null);
        say(P, `내가 졌다. ${x.n}의 제자들이 둑 위에서 환호했다. 약조대로 ${J(why, '은는')} 그쪽 몫이 되었다. 돌아오는 길에 아무도 말이 없었다. ${a.name}만 "졌어도 규칙은 지켰네"라고 했다.`, 'ng'); }
    } },
  ]);
}

// ---------- 7 봉문 논의 ----------
function* seal(P, s) {
  const [a, b, c] = roster(P, s), w = s.wf; if (!w) return;
  const why = w.war ? `${J((P.world.F[w.war.with] || { n: '적' }).n, '과와')}의 싸움이 몇 해째 이어지며 일대제자가 셋에 하나꼴로 줄었다` : w.coh < 40 ? '문파 안의 다툼으로 하산하는 제자가 해마다 늘었다' : '몇 해 사이 큰 싸움에서 거듭 밀려 문파의 힘이 예전 같지 않다';
  const text = `${why}. ${J(a.name, '이가')} 오래 아껴 온 말을 꺼냈다. "${J(s.T.gate, '을를')} 닫읍시다. 몇 해 바깥일을 끊고 아이들을 다시 길러야 하오. 지금 같아서는 십 년 뒤에 ${J(s.f.n, '이라')}는 이름이 남아 있을지 모르겠소." ` +
    `${J(c.name, '이가')} 벌떡 일어났다. "봉문은 졌다는 말이오. 문을 닫는 순간 산 아래 장원과 길목은 남의 것이 되오. 다시 열었을 때 우리를 기억하는 사람이 있겠소?" ${s.head ? '모두 나를 보았다. 이 결정은 내 몫이다.' : `${J(presider(P, s), '이가')} 눈을 감고 장로들의 말을 기다렸다.`}`;
  yield* ask(P, '봉문 논의', text, a, [
    { t: s.head ? '봉문한다' : '봉문하자 한다', h: '몇 해 바깥일을 끊고 힘을 기른다. 이름과 땅을 잃는다', go: function* () {
      const win = sway(P, s, '풍모', 55, [a, c]);
      if (!win) { say(P, `표가 갈렸다. ${J(presider(P, s), '이가')} 끝내 문을 닫지 않기로 했다. ${J(a.name, '이가')} 긴 한숨을 쉬었다.`, 'ng'); W.coh(s, -3); return; }
      const yrs = 3 + Math.floor(P.R() * 3);
      if (w.war) { const o = P.world.F[w.war.with]; if (o) o.war = null; w.war = null; }
      w.state = '봉문'; w.sealUntil = P.year + yrs; W.coh(s, 10); W.pow(s, 0.08); W.fame(s, -15); P.flags.cSeal = P.year + yrs;
      yield* fx(P, ['bond+10'], a); yield* fx(P, ['bond-12'], c);
      say(P, `${s.T.gate}에 봉문의 방이 붙었다. ${yrs}년이다. 바깥에 나가 있던 제자들이 하나둘 돌아왔다. 산 아래 장원 둘이 그해 겨울 남의 깃발을 달았다. ${J(c.name, '은는')} 한동안 장로원에 나오지 않았다. 대신 연무장에는 새벽부터 칼소리가 끊이지 않았다.`, 'big');
      P.events.push(`${P.age}세에 ${s.T.hall}에서 ${s.f.n}의 봉문을 정했다`); } },
    { t: s.head ? '버틴다' : '버티자 한다', h: '이름과 땅을 지킨다. 결속이 더 흔들릴 수 있다', go: function* () {
      W.fame(s, 5); W.coh(s, w.coh < 40 ? -5 : 0); yield* fx(P, ['bond+10'], c); yield* fx(P, ['bond-8'], a);
      say(P, `"문을 닫으면 다시 열 힘도 잃소." ${s.head ? '내가 정했다.' : '내 말에 표가 기울었다.'} ${J(a.name, '이가')} 일어나 조사전으로 갔다. 그날 밤 거기서 오래 향이 탔다. 이튿날 ${J(c.name, '이가')} 남은 일대제자들을 모아 장원마다 나눠 보냈다.`, 'muted'); } },
  ]);
}

// ---------- 8 흉년과 역병 ----------
function* famine(P, s) {
  const [a, b, c] = roster(P, s), plague = P.R() < 0.4, tw = town(P, s);
  const text = plague ? `${tw}에 역병이 돌았다. 열흘 사이 상여가 일곱 번 나갔다. 촌장이 ${s.T.gate} 앞에 와서 머리를 조아렸다. "약당 의원님들을 내려보내 주십시오. 저희는 드릴 게 없습니다." ${J(c.name, '이가')} 손을 저었다. "역병이 산 위로 올라오면 우리 아이들도 죽소. 문을 닫아야 하오." ${J(a.name, '은는')} 촌장 쪽을 보고 있었다. "저 고을에서 우리 제자 절반이 났소."`
    : `두 해째 가뭄이다. ${tw}에서 굶어 죽은 사람이 나왔다. 촌장이 빈 자루를 들고 ${s.T.gate}에 올라왔다. "곳간을 조금만 열어 주십시오. 봄에 갚겠습니다." ${J(c.name, '이가')} 장부를 보며 고개를 저었다. "우리 아이들 겨울 양식도 빠듯하오." ${a.name}: "산 아래가 무너지면 산 위도 무너지오."`;
  yield* ask(P, plague ? '산 아래의 역병' : '산 아래의 흉년', text, null, [
    { t: plague ? '약당 의원들을 내려보내자 한다' : '곳간을 열자 한다', h: '살림이 줄고 이름과 민심을 얻는다', go: function* () {
      W.gold(s, -0.25); W.fame(s, 12); yield* fx(P, ['bond+8'], a); yield* fx(P, ['align+4', 'fame+60', 'rep+4', 'merit+6'], null);
      say(P, plague ? `약당 의원 넷과 제자 열이 내려가 고을 어귀에 천막을 쳤다. 두 달 만에 역병이 잦아들었다. 의원 하나가 돌아오지 못했다. 이듬해 봄, 그 고을 아이들 여럿이 입문을 청하러 올라왔다.` : `곳간 문을 반쯤 열었다. 제자들이 쌀가마를 지고 내려가 집집마다 나눴다. 봄에 촌장이 갚으러 왔지만 받지 않았다. 대신 그 해 입문을 청한 아이 가운데 그 고을 아이가 절반이었다.`, 'ok');
      W.pow(s, 0.03); } },
    { t: '내가 직접 내려가 살피겠다 한다', h: plague ? '체력. 병을 얻을 수 있다' : '지략. 곳간을 덜 축낸다', go: function* () {
      const r = I().check(P, plague ? '체력' : '지략', 55, 0, '산 아래 고을을 돌본다');
      if (r.ok) { W.gold(s, -0.1); W.fame(s, 10); yield* fx(P, ['fame+120', 'align+5', 'merit+10', 'rep+5'], null);
        say(P, plague ? `한 달을 고을에서 묵었다. 우물을 막고 새 우물을 팠다. 앓는 집 문에 붉은 천을 매어 드나드는 길을 갈랐다. 역병은 고을 밖으로 번지지 않았다. 내가 산으로 돌아오던 날, 고을 사람들이 어귀까지 따라 나왔다.` : `집집마다 남은 곡식을 장부에 적고, 고을 부자 셋을 찾아가 곳간을 열게 했다. 우리 곳간에서는 모자란 만큼만 나갔다. 겨울을 넘기고 굶어 죽은 사람이 더는 없었다.`, 'ok'); }
      else { yield* fx(P, plague ? ['hurt:경상', 'fame+40', 'align+3'] : ['fame+30', 'align+2'], null); W.gold(s, -0.2);
        say(P, plague ? `고을에 내려간 지 보름 만에 나도 열이 올랐다. 제자들이 들것에 나를 싣고 올라왔다. 역병은 봄이 되어서야 저절로 잦아들었다. 그래도 고을 사람들은 장로가 직접 내려왔던 것을 기억했다.` : `부자들은 문을 열지 않았다. 결국 우리 곳간을 크게 열어야 했다. 겨울을 넘겼지만 산 위의 아이들도 죽을 묽게 먹었다.`, 'muted'); } } },
    { t: `${J(s.T.gate, '을를')} 닫고 지키자 한다`, h: `${c.cRole} 편. 산 위는 안전하다`, go: function* () {
      W.fame(s, -10); yield* fx(P, ['bond+6'], c); yield* fx(P, ['bond-10'], a); yield* fx(P, ['align-4', 'rep-3'], null);
      say(P, `${J(s.T.gate, '이가')} 닫혔다. 촌장은 문 앞에서 한참을 서 있다가 돌아갔다. ${plague ? '역병은 산 위로 올라오지 않았다.' : '겨울을 넘기며 고을 사람 열이 굶어 죽었다.'} 이듬해 그 고을에서 입문을 청하는 아이는 하나도 없었다. ${J(a.name, '은는')} 그해 제삿날 고을 쪽을 향해 따로 술을 부었다.`, 'ng'); } },
  ]);
}

// ---------- 9 장로들의 밀담(장로) / 역모의 기척(수장) ----------
function* plot(P, s) {
  const [a, b, c] = roster(P, s), hn = headName(P, s) || s.T.headT;
  const grudge = pk(P, ['봉문을 미루다 장원 셋을 잃은 일', '제 제자만 요직에 앉힌 일', '이웃 세력에 머리를 숙인 일', '곳간을 혼자 주무른 일']);
  const text = `밤늦게 ${J(c.name, '이가')} 술병을 들고 내 거처에 왔다. 몇 잔이 돌고 나서야 본론이 나왔다. "${me(P, s, c)}, ${s.T.headT}께서 ${J(grudge, '을를')} 두고 장로원이 다 끓고 있소. ${a.cRole}께서도 반대는 안 하실 거요. 다음 ${s.T.hall}에서 물러나 달라 청할 생각이오. ${me(P, s, c)} 한 표면 되오." ` +
    `그는 잔을 내려놓고 내 눈을 보았다. 이 말을 들은 이상 나는 모른다고 할 수 없다.`;
  yield* ask(P, '장로들의 밀담', text, c, [
    { t: '가담한다', h: '수장이 바뀌면 내 자리가 오른다. 실패하면 내가 자리를 잃는다', go: function* () {
      yield* fx(P, ['bond+15'], c); later(P, s, 'plotVote', 1, { side: 'join', c: c.id });
      say(P, `${J(c.name, '이가')} 내 잔을 채웠다. "고맙소. 이 일이 끝나면 ${me(P, s, c)} 몫을 잊지 않겠소." 그가 돌아간 뒤 한참 잠이 오지 않았다.`, 'muted'); } },
    { t: `${s.T.headT}께 알린다`, h: `${J(c.cRole, '과와')} 원수가 된다`, go: function* () {
      yield* fx(P, ['bond-40', 'rel:원수'], c); yield* fx(P, ['merit+20'], null); W.coh(s, -5);
      say(P, `이튿날 새벽 ${J(hn, '을를')} 찾아갔다. ${J(s.T.headT, '은는')} 끝까지 듣고 나서 한참을 말이 없었다. "${J(c.name, '이가')}… 그랬군." 사흘 뒤 ${J(c.name, '은는')} ${c.cRole} 자리를 내놓고 뒷산 암자로 물러났다. 장로원 문 앞에서 그와 마주쳤다. 그는 아무 말 없이 내 옆을 지나갔다.`, 'big');
      c.cRole = `물러난 ${c.cRole}`; st(P, s).ids[2] = null; } },
    { t: `공개 ${s.T.hall}에서 불만을 다 털어놓게 하자 설득한다`, h: '풍모. 칼 없이 푼다', go: function* () {
      const r = I().check(P, '풍모', 60, Math.min(10, (P.merit || 0) / 50), '밀담을 공론으로 돌린다');
      if (r.ok) { W.coh(s, 8); yield* fx(P, ['bond+8'], c); yield* fx(P, ['merit+12'], null);
        say(P, `"뒤에서 표를 모으면 이겨도 역모라 불리오. 앞에서 말하시오. 내가 자리를 만들겠소." ${J(c.name, '은는')} 한참 망설이다 고개를 끄덕였다. 다음 ${s.T.hall}에서 그가 ${J(grudge, '을를')} 조목조목 따졌다. ${J(hn, '은는')} 얼굴이 붉어졌지만 끝까지 들었고, 몇 가지를 고치겠다고 했다. 회의가 끝나고 ${J(c.name, '이가')} 내게 말했다. "${me(P, s, c)} 덕에 목이 붙어 있구먼."`, 'ok'); }
      else { yield* fx(P, ['bond-10'], c);
        say(P, `"그런 자리는 우리를 죽이는 자리요." ${J(c.name, '은는')} 술병을 들고 일어났다. "${J(me(P, s, c), '은는')} 들은 것을 잊으시오." 문을 나서는 그의 등이 차가웠다. 그 일이 어떻게 될지는 모른다.`, 'ng'); later(P, s, 'plotVote', 1, { side: 'none', c: c.id }); } } },
  ]);
}
function* plotVote(P, s, d) {
  const c = P.bonds.find(x => x.id === d.c); const hn = headName(P, s) || s.T.headT;
  const w = s.wf, odds = 0.35 + (w ? (50 - w.coh) / 100 : 0) + (d.side === 'join' ? 0.15 : 0);
  const hdr = `${ago(P, d)} ${c ? J(c.name, '이가') : '장로 하나가'} 밤에 찾아와 꺼낸 말이 ${s.T.hall}에 올라왔다. `;
  if (P.R() < odds) {
    if (w) { w.gen = (w.gen || 0) + 1; w.leader = { name: c ? c.name : I().makeNpc(P, '장로', [0, 0]).name, age: c ? c.age : 55, from: P.year, gen: w.gen }; w.coh = clamp(w.coh - 10, 0, 100); }
    if (c) { c.cRole = s.T.headT; st(P, s).ids[2] = null; } // 새 수장은 장로 자리를 비운다
    say(P, `${hdr}장로들이 하나씩 일어나 ${hn}께 물러나 달라 청했다. ${J(hn, '은는')} 인장을 내려놓고 조사전에 절한 뒤 산문을 나섰다. 새 ${J(s.T.headT, '은는')} ${c ? c.name : '그'}였다.`, 'big');
    if (d.side === 'join') { const m = P.member, lad = s.lad; if (m.rank < lad.length - 2) { m.rank += 1; say(P, `<b>${J(lad[m.rank], '으로')} 올랐다.</b> ${J(c ? c.name : '새 수장', '이가')} 약조를 지켰다.`, 'ok'); } if (c) yield* fx(P, ['bond+10'], c); }
    P.events.push(`${P.age}세에 ${s.T.hall}의 결의로 ${s.f.n}의 수장이 바뀌는 것을 지켜보았다`);
  } else {
    say(P, `${hdr}표는 모이지 않았다. ${J(hn, '은는')} 회의 끝에 조용히 말했다. "누가 이 일을 꾸몄는지 나는 안다." ${c ? J(c.name, '은는') + ' 그달로 자리를 내놓았다.' : ''}`, 'big');
    if (c) { c.cRole = `물러난 ${c.cRole}`; st(P, s).ids[2] = null; }
    if (d.side === 'join' && LIFE._expel) LIFE._expel(P, `${J(s.T.headT, '을를')} 끌어내리려는 밀담에 이름을 올렸다.`);
  }
}
function* plotHead(P, s) {
  const [a, b, c] = roster(P, s);
  const text = `${J(b.name, '이가')} 문을 닫고 들어와 서찰 한 장을 내밀었다. ${J(c.name, '이가')} 장원 관리인들에게 보낸 것이다. "다음 ${s.T.hall} 전에 장부를 모두 내게 가져오라." ${J(b.name, '이가')} 낮게 말했다. "요 석 달 ${J(c.name, '이가')} 밤마다 장로들 거처를 돌았습니다. ${a.name} 장로께도 두 번 갔습니다. ${s.T.headT}께서 물러나셔야 한다는 말이 오갔다 합니다." ` +
    `서찰의 필체는 틀림없이 ${c.name}의 것이다. 하지만 ${J(a.name, '이가')} 거기에 무엇이라 답했는지는 모른다.`;
  yield* ask(P, '역모의 기척', text, c, [
    { t: `${J(s.T.hall, '을를')} 열어 정면으로 묻는다`, h: '풍모. 뜻대로 되면 결속이 단단해진다', go: function* () {
      const r = I().check(P, '풍모', 58, Math.min(10, (P.merit || 0) / 50), '장로회에서 정면으로 묻는다');
      if (r.ok) { W.coh(s, 8); yield* fx(P, ['bond+10'], b); yield* fx(P, ['bond+6'], a); c.cRole = `물러난 ${c.cRole}`; st(P, s).ids[2] = null;
        say(P, `장로들 앞에 서찰을 펼쳤다. "나를 끌어내리고 싶은 사람은 지금 일어나시오. 뒤에서가 아니라 여기서." 아무도 일어나지 않았다. ${J(a.name, '이가')} 먼저 입을 열었다. "${J(c.name, '이가')} 찾아온 것은 맞소. 나는 거절했소." ${J(c.name, '은는')} 고개를 숙이고 인장을 내려놓았다. 회의가 끝나고 ${J(a.name, '이가')} 내 잔을 채웠다. "이렇게 하는 게 맞소."`, 'ok'); }
      else { W.coh(s, -12); yield* fx(P, ['bond-15', 'rel:원수'], c); yield* fx(P, ['bond-6'], a);
        say(P, `서찰을 펼치자 ${J(c.name, '이가')} 웃었다. "장부를 보자는 게 역모요? ${s.T.headT}께서 곳간을 어찌 쓰셨는지 다들 궁금해하오." 장로 둘이 그 말에 고개를 끄덕였다. 회의는 고성으로 끝났다. 그날부터 장로원은 두 쪽으로 갈렸다.`, 'ng');
        if (P.R() < 0.35 && LIFE._expel) LIFE._expel(P, `${J(s.T.hall, '이가')} 갈라졌다.`); } } },
    { t: `${J(c.name, '을를')} 따로 불러 외당 살림을 더 맡긴다`, h: '회유. 당장은 조용해진다', go: function* () {
      W.coh(s, 3); W.gold(s, -0.1); yield* fx(P, ['bond+20'], c); yield* fx(P, ['bond-8'], b);
      say(P, `${J(c.name, '을를')} 불러 차를 따랐다. "장원 일은 앞으로 자네가 다 보시오. 장부도 자네가 맡고." ${J(c.name, '은는')} 잠시 내 눈을 보다가 허리를 숙였다. "${s.T.headT}의 뜻을 받들겠습니다." ${J(b.name, '은는')} 그 소식을 듣고 집법당 문을 닫아걸었다. "물린 개에게 고기를 더 주시는군요."`, 'muted'); } },
    { t: `${J(c.name, '을를')} 바로 끌어내린다`, h: '숙청. 결속은 금이 가고 두려움이 남는다', go: function* () {
      W.coh(s, -8); yield* fx(P, ['bond-40', 'rel:원수'], c); yield* fx(P, ['align-4'], null); c.cRole = `물러난 ${c.cRole}`; st(P, s).ids[2] = null;
      say(P, `집법당 제자들이 새벽에 ${c.name}의 거처를 에워쌌다. 그는 저항하지 않았다. 뒷산 석실로 옮겨지며 그가 말했다. "물어보지도 않으시는구려." 장로원에서는 그 뒤로 누구도 내 말에 반대하지 않았다. 반대하지 않는 것과 따르는 것은 다르다.`, 'big'); } },
    { t: '모른 척 지켜본다', h: '아무 일도 없을 수도, 있을 수도 있다', go: function* () {
      say(P, `서찰을 접어 서랍에 넣었다. ${J(b.name, '은는')} 아무 말 없이 물러갔다.`, 'muted'); later(P, s, 'plotHeadAfter', 1, { c: c.id }); } },
  ]);
}
function* plotHeadAfter(P, s, d) {
  const c = P.bonds.find(x => x.id === d.c), w = s.wf;
  if (!c || !c.alive) return;
  const hdr = `${ago(P, d)} 서랍에 넣어 둔 ${c.name}의 서찰 일이 돌아왔다. `;
  if (P.R() < 0.4 + (w ? (50 - w.coh) / 100 : 0)) { say(P, `${hdr}${s.T.hall}에서 ${J(c.name, '이가')} 장부를 펼쳐 놓고 내 허물을 하나씩 짚었다. 장로들이 하나둘 고개를 끄덕였다.`, 'big'); if (LIFE._expel) LIFE._expel(P, '장로들이 등을 돌렸다.'); }
  else { W.coh(s, -3); say(P, `${hdr}${J(c.name, '이가')} 표를 모으지 못했다. 그는 끝내 아무 말도 꺼내지 않았지만, 장로원에 감도는 찬 기운은 한동안 걷히지 않았다.`, 'muted'); }
}

// ---------- 10 흘러나간 구결 ----------
function* leak(P, s) {
  const [a, b, c] = roster(P, s);
  const keeper = kidOf(P, s, null, `${J(s.T.lib, '을를')} 지키는 늙은 제자`, [-2, -1]); keeper.age = 55 + Math.floor(P.R() * 10);
  const cub = kidOf(P, s, c, `${c.name}의 직전제자`, [-1, 0]);
  const text = `${J(b.name, '이가')} 헌 책 한 권을 탁자에 던졌다. 흑시에서 사 온 것이다. ${s.f.n} 비전의 구결 셋째 장이 그대로 베껴져 있다. "${s.T.lib}에서 나간 것이오." ` +
    `의심이 가는 사람은 둘이다. ${J(s.T.lib, '을를')} 삼십 년 지킨 ${keeper.name}. 앓는 노모의 약값으로 빚이 많다. 그리고 ${c.name}의 제자 ${cub.name}. 요 몇 달 씀씀이가 커졌고, 지난달 ${s.T.lib} 출입 기록에 이름이 두 번 있다. ` +
    `${J(c.name, '이가')} 먼저 말했다. "빚진 늙은이가 팔았겠지요. 뻔한 일 아니오."`;
  yield* ask(P, '흘러나간 구결', text, keeper, [
    { t: '내가 맡아 끝까지 캐겠다 한다', h: '지략. 진짜 범인을 찾는다', go: function* () {
      const r = I().check(P, '지략', 60, Math.min(10, (P.real || 0) / 100), '구결 유출을 캔다');
      if (r.ok) { W.coh(s, 4); yield* fx(P, ['merit+15'], null); yield* fx(P, ['bond+8'], b); yield* fx(P, ['bond-12'], c); I().meet(P, keeper); yield* fx(P, ['bond+15', 'rel:은혜 입은 이'], keeper);
        say(P, `흑시의 책을 다시 보았다. 베낀 종이가 ${s.T.lib}의 누런 종이가 아니라 장터 지물포에서 파는 흰 종이였다. 지물포 주인은 그 종이를 넉 달 전 젊은 무인에게 한 묶음 팔았다고 했다. 생김새를 듣고 나니 더 물을 것이 없었다. ${J(cub.name, '은는')} 노름빚을 갚으려 했다고 털어놓았다. ${J(keeper.name, '은는')} 그 말을 듣고 서고 바닥에 주저앉아 울었다. ${J(c.name, '은는')} 제 제자를 직접 집법당에 넘겼다. 얼굴은 잿빛이었다.`, 'ok'); }
      else { W.coh(s, -3);
        say(P, `두 달을 캤지만 손에 잡히는 것이 없었다. 흑시의 상인은 산 사람의 얼굴을 기억하지 못한다고 했다. 결론 없이 ${s.T.lib} 자물쇠만 바뀌었다. ${J(keeper.name, '은는')} 그 뒤로 눈을 내리깔고 다녔다.`, 'muted'); } } },
    { t: `${keeper.name}에게 책임을 묻자 한다`, h: '빠르게 끝난다. 틀렸다면 억울한 사람이 생긴다', go: function* () {
      yield* fx(P, ['bond+6'], c); yield* fx(P, ['align-5'], null);
      say(P, `${J(keeper.name, '은는')} 변명하지 않았다. "삼십 년 지킨 곳에서 쫓겨나는구려." 그는 그날로 보따리를 쌌다. 반년 뒤, 흑시에 셋째 장에 이어 넷째 장이 나왔다. ${J(keeper.name, '이가')} 산을 내려간 뒤에 베낀 것이었다. ${J(b.name, '이가')} 나를 보았지만 아무 말도 하지 않았다.`, 'ng'); W.coh(s, -4); W.pow(s, -0.02); } },
    { t: '흑시에 나온 것을 다 사들여 덮자 한다', h: '곳간이 줄고 일은 묻힌다', go: function* () {
      W.gold(s, -0.2); yield* fx(P, ['bond+4'], a);
      say(P, `외당 사람을 흑시에 풀어 나온 책을 모두 사들였다. 은자 이백 냥이 들었다. ${J(a.name, '이가')} 사들인 책을 화로에 넣으며 말했다. "누가 팔았는지 모르면 또 팔 거요." 그 말이 오래 귀에 남았다.`, 'muted'); } },
  ]);
}

// ---------- 11 객경 청 ----------
function* guest(P, s) {
  const [a, b, c] = roster(P, s);
  const g = I().makeNpc(P, '떠도는 고수', [0, 1], { martial: true, age: 50 + Math.floor(P.R() * 15) });
  const text = `강호에 이름이 알려진 ${J(g.name, '이가')} ${s.T.gate}에 찾아왔다. 사문이 망해 홀로 떠돈 지 이십 년이라 했다. "늙어 몸 둘 곳을 찾소. ${s.f.n}의 객경이 되어 아이들 칼을 봐 주겠소. 대신 해마다 은자 백 냥과, ${s.T.lib} 위층을 한 번 보게 해 주시오." ` +
    `${J(c.name, '이가')} 눈을 빛냈다. "저만한 고수가 우리 편에 서면 이웃이 함부로 못 하오." ${J(a.name, '이가')} 고개를 저었다. "조사님의 비급을 외인에게 보이는 건 문을 열어 주는 것이오."`;
  yield* ask(P, '객경 청', text, g, [
    { t: '받되 비급은 보이지 말자 한다', h: '풍모. 조건을 받아들이게 해야 한다', go: function* () {
      const r = I().check(P, '풍모', 55, 0, '객경과 조건을 맞춘다');
      if (r.ok) { W.pow(s, 0.04); W.gold(s, -0.08); I().meet(P, g); yield* fx(P, ['bond+12', 'rel:벗'], g); yield* fx(P, ['bond+6'], a); yield* fx(P, ['merit+6'], null);
        say(P, `"비급은 안 되오. 대신 객경의 처소를 ${s.T.lib} 옆에 드리겠소. 조사님들의 무공이 어떻게 쓰이는지는 아이들 칼끝에서 보실 수 있을 거요." ${J(g.name, '이가')} 한참 웃었다. "말이 재밌구먼. 좋소." 그해 겨울부터 연무장에 낯선 지적이 오갔다.`, 'ok'); later(P, s, 'guestAfter', 2 + Math.floor(P.R() * 3), { g: g.id, open: false }); }
      else { say(P, `${J(g.name, '은는')} 조건을 듣고 웃음을 거두었다. "비급도 못 볼 거면 왜 이 산에 있겠소." 그는 하룻밤 묵고 떠났다.`, 'muted'); } } },
    { t: '위층까지 허락하자 한다', h: `${c.cRole} 편. 전력이 크게 늘고 비급이 위태롭다`, go: function* () {
      W.pow(s, 0.07); W.coh(s, -5); I().meet(P, g); yield* fx(P, ['bond+15'], g); yield* fx(P, ['bond+8'], c); yield* fx(P, ['bond-12'], a);
      say(P, `${J(g.name, '이가')} ${s.T.lib} 위층에 사흘을 머물렀다. 나와서는 아무 말 없이 연무장으로 가 일대제자들의 칼을 하나씩 바로잡았다. ${J(a.name, '은는')} 그 사흘 동안 ${s.T.lib} 문 앞을 떠나지 않았다.`, 'muted'); later(P, s, 'guestAfter', 2 + Math.floor(P.R() * 3), { g: g.id, open: true }); } },
    { t: '사양하자 한다', h: `${a.cRole} 편`, go: function* () {
      yield* fx(P, ['bond+6'], a); yield* fx(P, ['bond-4'], c);
      say(P, `${J(g.name, '은는')} 담담했다. "그럴 줄 알았소." 산문을 나서며 그가 한마디 남겼다. "문을 닫은 집은 오래 가지만 크지는 못하오." 몇 해 뒤 그가 다른 문파의 객경이 되었다는 말이 들렸다.`, 'muted'); } },
  ]);
}
function* guestAfter(P, s, d) {
  const g = P.bonds.find(x => x.id === d.g); if (!g || !g.alive) return;
  const hdr = `${ago(P, d)} 객경으로 받아들인 ${J(g.name, '이가')} `;
  if (d.open && P.R() < 0.45) { W.pow(s, -0.03); W.coh(s, -5); I().repAdd(P, s.fid, -5); say(P, `${hdr}어느 새벽 말없이 떠났다. 한 해 뒤, 다른 문파에서 ${s.f.n}의 초식과 꼭 닮은 무공이 나왔다는 말이 들렸다. ${J(roster(P, s)[0].name, '은는')} 그 소식을 듣고 나를 보지 않았다.`, 'ng'); return; }
  W.fame(s, 8); W.pow(s, 0.02);
  say(P, `${hdr}산문 앞에 쳐들어온 낭인 무리를 혼자 막아 섰다. 제자 하나 다치지 않았다. 그날 밤 그가 내게 술을 따르며 말했다. "늙은이에게 집을 준 값이오."`, 'ok'); yield* fx(P, ['bond+10'], g);
}

// ---------- 12 입문 문턱 ----------
function* recruit(P, s) {
  const [a, b, c] = roster(P, s), tw = town(P, s);
  const kid = I().makeNpc(P, '입문을 청하는 아이', [-3, -2], { band: [0, 0] }); kid.age = 10 + Math.floor(P.R() * 4);
  const text = `${pk(P, ['난리를 피해 온 피란민들이', '흉년 끝에 먹고살 길을 찾는 집들이', '이웃 문파가 무너진 뒤 갈 곳 없는 아이들이'])} ${s.T.gate} 앞에 줄을 섰다. 입문을 청하는 아이가 백을 넘는다. 근골 시험을 통과할 아이는 열도 안 된다. ` +
    `${c.name}: "문턱을 낮춥시다. 사람이 힘이오. 열에 하나만 남아도 십 년 뒤엔 일대제자가 열이오." ${b.name}: "아무나 받으면 문규가 무너지오. 시험은 시험이오." ${a.name}: "속가로 받아 글과 기본 권법만 가르치고 쌀값을 받으면 어떻소." ` +
    `줄 끝에 ${J(kid.name, '이가')} 서 있었다. 근골은 시험에 못 미치지만, 아까부터 연무장 쪽 초식을 눈으로 따라 그리고 있다.`;
  const takeKid = { t: `시험은 그대로 두되, ${J(kid.name, '을를')} 내 문하에 따로 들인다`, h: '장로는 직접 제자를 둘 수 있다', need: () => s.elder, go: function* () {
    I().meet(P, kid, '제자'); kid.mst = 'me'; yield* fx(P, ['bond+15'], kid); yield* fx(P, ['bond-4'], b);
    say(P, `${J(kid.name, '을를')} 줄에서 불러냈다. "아까 무엇을 보고 있었느냐." 아이가 더듬으며 방금 본 초식 셋을 손으로 그렸다. 순서가 맞았다. ${J(b.name, '이가')} "규칙이 있는데"라고 했지만 장로의 직전제자는 장로가 정한다. 아이는 그날 밤 내 처소 아랫방에서 잤다.`, 'ok'); } };
  yield* ask(P, '입문 문턱', text, kid, [
    { t: '문턱을 낮추자 한다', h: `${c.cRole} 편. 사람이 늘고 결속은 묽어진다`, go: function* () {
      const win = sway(P, s, '풍모', 50, [b, c]); if (!win) { say(P, `내 말은 표에서 밀렸다. 시험은 그대로였다. 떨어진 아이들이 산길을 내려가는 동안 ${J(c.name, '이가')} 창가에서 혀를 찼다.`, 'ng'); return; }
      W.pow(s, 0.05); W.coh(s, -4); W.gold(s, -0.1); yield* fx(P, ['bond+8'], c); yield* fx(P, ['bond-6'], b);
      say(P, `그해 입문제자가 예년의 다섯 배가 되었다. 숙소가 모자라 창고를 비웠다. 반년 만에 셋에 하나는 고된 수련을 못 견디고 내려갔지만, 남은 아이들 가운데 눈에 띄는 녀석이 몇 있었다.`, 'ok'); } },
    { t: '시험은 시험이라 한다', h: `${b.cRole} 편`, go: function* () {
      W.coh(s, 2); yield* fx(P, ['bond+8'], b);
      say(P, `시험은 그대로였다. 아홉이 남았다. 떨어진 아이들 몇이 산문 앞에서 사흘을 버티다 내려갔다. ${J(b.name, '은는')} 그 아홉의 이름을 문규 책 뒷장에 적었다.`, 'muted'); } },
    { t: '속가로 받자 한다', h: `${a.cRole} 편. 살림이 늘고 이름이 퍼진다`, go: function* () {
      W.gold(s, 0.15); W.fame(s, 5); yield* fx(P, ['bond+8'], a);
      say(P, `산 아래에 속가 학당을 열었다. 아이들은 아침엔 글을, 오후엔 기본 권법을 배웠다. 쌀값은 그 집들이 형편대로 냈다. ${tw} 사람들은 그 뒤로 ${J(s.f.n, '을를')} "우리 ${s.kind === 'clan' ? '집안 어른들' : '산'}"이라 불렀다.`, 'ok'); } },
    takeKid,
  ]);
}

// ---------- 해마다 ----------
const EVENTS = [
  ['tourney', tourney, 0.7, s => s.hall],
  ['treasury', treasury, 1.0, s => s.elder],
  ['pact', pact, 0.8, s => s.elder],
  ['discipline', discipline, 1.0, s => s.hall],
  ['heir', heir, 0.6, s => s.elder],
  ['provoke', provoke, 0.9, s => s.elder],
  ['seal', seal, 1.5, s => s.elder && s.wf && s.wf.state === '정상' && (s.wf.war || s.wf.coh < 40 || s.wf.pow < s.wf.target * 0.6)],
  ['famine', famine, 0.8, s => s.hall],
  ['plot', plot, 0.6, s => s.elder && !s.head],
  ['plotHead', plotHead, 0.6, s => s.head],
  ['leak', leak, 0.7, s => s.elder],
  ['guest', guest, 0.7, s => s.elder],
  ['recruit', recruit, 0.9, s => s.hall],
];
const AFTER = { tourney: tourneyAfter, pactCall, heirAfter, plotVote, plotHeadAfter, guestAfter };
C.EVENTS = EVENTS.map(e => e[0]);
C.year = function* (P) {
  const s = seat(P); if (!s) return;
  const c = st(P, s); CUR = s;
  // 몇 해 뒤 돌아오는 일 먼저
  const due = c.due.find(d => d.y <= P.year);
  if (due) { c.due = c.due.filter(d => d !== due); const fn = AFTER[due.k]; if (fn) { CURK = due.k; yield* fn(P, s, due); CURK = null; c.log.push([P.year, due.k]); } return; }
  // 늙으면 물러난다(2026-12-03 QA: 아흔넷 장로가 출전 제자를 고르고 있었다). 장로는 일흔여덟에 회의 자리를 내놓고(문파는 태상장로로 오른다), 수장은 여든다섯부터 큰일만 본다
  const old = s.head ? P.age >= 85 : P.age >= 78;
  if (old && !s.head && !c.retired) {
    c.retired = P.year; const m = P.member, n = s.lad.length;
    if (s.kind === 'sect' && m.rank < n - 2) { m.rank = n - 2; s.myT = s.lad[m.rank]; }
    say(P, s.kind === 'sect' ? `나이 일흔여덟, ${s.T.hall}의 자리를 내놓았다. <b>태상장로로 뒷방에 앉는다.</b> 문파의 앞날이 걸린 일이 아니면 이제 부르지 않는다.` : `나이 일흔여덟, ${s.T.hall}의 자리를 내놓았다. 이제 뒷방의 늙은이다. 큰일이 아니면 부르지 않는다.`, 'big');
    P.events.push(`${P.age}세에 ${s.f.n}의 ${s.T.hall}에서 물러났다`);
    return;
  }
  const p = old ? 0.15 : s.head ? 0.55 : s.elder ? 0.5 : 0.25;
  if (P.R() > p) return;
  // 같은 회의는 한 생에 세 번까지, 두 번째부터는 사이를 더 둔다
  const l = EVENTS.filter(e => e[3](s) && !(c.cd[e[0]] > P.year) && ((c.last && c.last[e[0]] && c.last[e[0]].n) || 0) < 3 && (!old || ['heir', 'seal', 'plotHead'].includes(e[0])));
  if (!l.length) return;
  const e = I().wpick(P, l, x => x[2]);
  const again = c.last && c.last[e[0]] ? 4 : 0;
  c.cd[e[0]] = P.year + (e[0] === 'heir' ? 15 : e[0] === 'seal' ? 12 : e[0] === 'tourney' ? 8 : 6) + again;
  c.log.push([P.year, e[0]]);
  CURK = e[0]; yield* e[1](P, s); CURK = null;
};
})();
