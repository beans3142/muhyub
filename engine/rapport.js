// 사람과 사람 사이가 이어지는 일(2026-12-06, 32단계, LIFE.RP). 설계·측정: docs/p32-rapport.md
// 사용자 요구: 「NPC와의 상호작용과 유기성이 좀 더 늘어났으면. 일반적 대화나 가르침, 비무 등 사문 내외부터 해서. 너무 그냥 다 일회성이란 느낌이 강해서」
// 1. 기억(n.mem): 사람마다 나와 겪은 일을 남긴다(비무 승패와 그때 짚인 버릇, 배운 초식, 도운 일·저버린 일, 선물, 다툼, 함께 싸운 일, 빌려준 돈…).
//    그 사람이 다시 나오면 사건 본문 앞에 그 기억을 짚는 한 줄이 붙는다(runTpl·bondev ask 둘 다). 오래 못 보았으면 그새 달라진 내 처지를 묻는다.
// 2. 되풀이되는 사이: 해마다 가까운 사람 하나와 마주치는 장면(사형제 대련, 사부에게 가르침, 사숙의 심부름, 질투하는 동기, 후배 지도,
//    옛 벗과 술, 맞수와 정기 비무, 은인에게 안부, 단골 객잔). 고르지 않는 짧은 마주침(식당 잡담, 객잔, 원수의 그림자)도 있다.
// 3. 먼저 다가오는 사람: 부탁·고민·돈 빌리기·비무 신청·사과·고백·혼담·남 이야기. 들어준 부탁은 은혜 장부(n.owe)에 남아 뒤에 돌아온다.
// 4. 찾아가기: 해마다 한 번 묻는 자리, 또는 인연 탭의 「찾아간다」(P.rpWant). 대화·가르침·비무·선물·부탁·털어놓기. 한 해 두 번까지.
// 5. 인연끼리의 사이(links, bondev와 같은 칸): 사부와 사숙의 앙금, 사형제 파벌, 벗과 정인, 한 사람이 다른 사람 이야기를 하러 온다.
// 6. 오래 안 보면 소원해지고(n.far), 다시 만나면 그동안의 일을 묻는다.
// 7. 인연 카드: 함께 겪은 일 연대기와 「요즘 사이」 한 줄(RP.cardHtml).
(function () {
const RP = LIFE.RP = {};
const I = () => LIFE._in;
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const alive = n => n && n.alive !== false && !n.gone && !n.captive && !n.beast && !n.missing;
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const S = P => P.rp || (P.rp = { nApproach: 0, nVisit: 0, nScene: 0, nFlavor: 0, nMem: 0, nLead: 0, nRepay: 0, nCatch: 0, vY: -1, vN: 0, inn: {} });
RP.st = S;
const bump = (n, v) => { n.bond = (n.bond || 0) + v; };
const know = n => { n.know = Math.min(5, (n.know || 1) + 1); };
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
for (const a of ['숙명의 맞수', '은혜는 돌아온다', '단골', '사부의 숨은 수', '앙금을 잇다', '먼저 찾아온 사람들']) if (LIFE.ACHS && !LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);

// ---------- 숫자 말 ----------
const SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const sino = x => x <= 0 ? '영' : x < 10 ? SINO[x] : x < 100 ? `${x >= 20 ? SINO[Math.floor(x / 10)] : ''}십${SINO[x % 10]}` : String(x);
const NU = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'], NC = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'], NT = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const ord = x => x === 1 ? '첫' : x === 20 ? '스무' : x < 100 ? NT[Math.floor(x / 10)] + NU[x % 10] : String(x);
const card = x => x <= 0 ? '영' : x < 100 ? NT[Math.floor(x / 10)] + NC[x % 10] : String(x);
const adn = x => x === 20 ? '스무' : x < 100 ? NT[Math.floor(x / 10)] + NU[x % 10] : String(x); // 「두 번」처럼 이름씨 앞
RP.ord = ord; RP.card = card; RP.sino = sino;

// ---------- 말씨 ----------
// 짝 대사 [하오, 반말·해라, 합쇼(없으면 하오)] 가운데 그 사람과 나 사이의 말단계로 고른다
function regOf(P, n) { try { return LIFE.SP && LIFE.SP.rel ? LIFE.SP.rel(P, n).reg : ''; } catch (e) { return ''; } }
function ln(P, n, pair) {
  if (typeof pair === 'string') return pair;
  const r = regOf(P, n);
  if (/^(hae|haera|hage)$/.test(r) || (!r && has(n, ['벗', '의형제', '정인', '배우자', '스승', '사부', '사형', '사저', '맞수', '원수', '아버지', '어머니', '형제자매']))) return pair[1];
  if (/^(hapsyo|haeyo)$/.test(r) && pair[2]) return pair[2];
  return pair[0];
}
const relWord = n => { const r = (n.rels || []).find(x => !['아는 사람', '제안자', '습격자', '가족'].includes(x)); return r || ''; };
const named = n => { const P = LIFE._curP, r = LIFE.ORG && LIFE.ORG.relWord && P ? LIFE.ORG.relWord(P, n) : relWord(n); return r && !/사람|이$/.test(r) && r !== n.name ? `${r} ${n.name}` : n.name; };
const myCall = (P, n) => /사제|사매/.test((n.rels || []).join()) ? (P.sex === 'f' ? '사저' : '사형') : /제자/.test((n.rels || []).join()) ? '사부' : '';

// ---------- 1. 기억 ----------
// 갈래마다 무게(오래 남는 정도)와 연대기 글, 다시 만났을 때 그 사람이 짚는 말, 짚기 어려운 자리에서 쓰는 서술을 둔다
const FLAWS = ['왼발이 반 박자 늦었', '세 번째 수 뒤에 숨이 끊겼', '오른 어깨가 먼저 움직였', '물러설 때마다 오른쪽으로 돌았', '칼끝만 쫓느라 어깨를 못 봤', '첫 수를 너무 크게 휘둘렀', '허리가 떠 있었'];
const KIND = {
  spar: { w: 2, chron: e => `비무 — ${e.w ? '내가 이겼다' : '내가 졌다'}${e.f && !e.w ? `(${e.f}다는 말을 들었다)` : ''}`,
    q: e => e.w ? ['지난번엔 내가 졌지만, 그 뒤로 하루도 쉬지 않았소.', '지난번엔 내가 졌지. 그 뒤로 하루도 안 쉬었다.', '지난번엔 제가 졌지요. 그 뒤로 하루도 쉬지 않았습니다.']
      : [`지난번 비무에서 ${e.f}지. 고쳤소?`, `지난번 비무에서 ${e.f}지. 고쳤냐?`, `지난번 비무 때 ${e.f}지요. 고치셨습니까?`],
    nar: (e, n) => e.w ? `${e.a}세 때 비무에서 내게 졌던 ${J(n.name, '이다')}.` : `${e.a}세 때 ${J(n.name, '과와')} 겨뤄 졌다. 그때 ${e.f}다는 말을 들었다.` },
  fought: { w: 4, chron: e => `칼을 맞댔다 — ${e.w ? '내가 이겼다' : '내가 졌다'}`,
    q: e => e.w ? ['그날 빚, 오늘 갚겠소.', '그날 빚, 오늘 갚는다.'] : ['또 왔소? 그날로 모자랐나 보군.', '또 왔냐? 그날로 모자랐나 보지.'],
    nar: (e, n) => `${e.a}세 때 칼을 맞댔던 ${J(n.name, '이다')}. 그때는 ${e.w ? '내가 이겼다' : '내가 졌다'}.` },
  teach: { w: 3, chron: e => e.art ? `「${e.art}」의 한 수를 배웠다` : '가르침을 받았다',
    q: e => e.art ? [`지난번에 일러 준 「${e.art}」의 그 수, 몸에 붙었소?`, `지난번에 일러 준 「${e.art}」의 그 수, 몸에 붙었느냐?`] : ['지난번에 짚어 준 것은 고쳤소?', '지난번에 짚어 준 건 고쳤느냐?'],
    nar: (e, n) => `${e.a}세 때 ${J(n.name, '이가')} ${e.art ? `「${e.art}」의 한 수를` : '내 칼을'} 짚어 주었다.` },
  taught: { w: 3, chron: () => '내가 초식을 일러 주었다',
    q: () => ['일러 준 대로 해 보니 되더이다.', '네가 일러 준 대로 하니까 되더라.', '일러 주신 대로 해 보니 됩니다.'],
    nar: (e, n) => `${e.a}세 때 내가 초식 하나를 붙잡고 가르쳐 준 ${J(n.name, '이다')}.` },
  helped: { w: 4, chron: e => `${e.t ? `「${e.t}」에서 ` : ''}내가 도왔다`,
    q: () => ['그때 진 빚은 잊지 않았소.', '그때 진 빚, 잊지 않았다.', '그때 입은 은혜는 잊지 않았습니다.'],
    nar: (e, n) => `${e.a}세 때 ${e.t ? `「${e.t}」에서 ` : ''}내가 도운 ${J(n.name, '이다')}.` },
  helpMe: { w: 4, chron: e => `${e.t ? `「${e.t}」에서 ` : ''}나를 도왔다`,
    q: () => ['그때 일은 마음에 두지 마시오. 갚으라고 한 일이 아니오.', '그때 일은 마음에 두지 마라. 갚으라고 한 거 아니다.', '그때 일은 마음에 두지 마십시오.'],
    nar: (e, n) => `${e.a}세 때 ${e.t ? `「${e.t}」에서 ` : ''}나를 도와준 ${J(n.name, '이다')}. 그 빚을 아직 다 갚지 못했다.` },
  repaid: { w: 3, chron: e => `옛 은혜를 갚으러 왔다${e.t ? `(${e.t})` : ''}`,
    q: () => ['이제 빚은 갚은 셈이오. 그래도 연은 남았소.', '빚은 갚았다. 그래도 연은 남은 거다.', '빚은 갚았습니다. 그래도 연은 남았지요.'],
    nar: (e, n) => `${e.a}세 때 옛 은혜를 갚겠다며 찾아왔던 ${J(n.name, '이다')}.` },
  betray: { w: 5, chron: e => `${e.t ? `「${e.t}」에서 ` : ''}내가 등을 돌렸다`,
    q: () => ['그날 일, 나는 잊지 않았소.', '그날 일, 나는 안 잊었다.'],
    nar: (e, n) => `${e.a}세 때 ${e.t ? `「${e.t}」에서 ` : ''}내가 등을 돌렸던 ${J(n.name, '이다')}. 눈빛이 아직 차다.` },
  wronged: { w: 5, chron: e => `${e.t || '그가 나를 저버렸다'}`,
    q: () => ['…그때 일은 할 말이 없소.', '…그때 일은, 할 말 없다.'],
    nar: (e, n) => `${e.a}세 때 나를 저버린 ${J(n.name, '이다')}.` },
  gift: { w: 2, chron: e => `${J(e.item || '선물', '을를')} 건넸다`,
    q: e => [`지난번에 준 ${e.item || '선물'}, 아직 잘 쓰고 있소.`, `지난번에 준 ${e.item || '선물'}, 아직 잘 쓰고 있다.`, `지난번에 주신 ${e.item || '선물'}, 아직 잘 쓰고 있습니다.`],
    nar: (e, n) => `${e.a}세 때 ${J(e.item || '선물', '을를')} 건넨 ${J(n.name, '이다')}.` },
  quarrel: { w: 3, chron: e => `${e.t ? e.t + ' — ' : ''}크게 다퉜다`,
    q: () => ['지난번엔 서로 말이 심했소.', '지난번엔 서로 말이 심했지.', '지난번엔 제가 말이 심했습니다.'],
    nar: (e, n) => `${e.a}세 때 다툰 뒤로 ${J(n.name, '과와')}의 사이에 어색한 기운이 남아 있다.` },
  refused: { w: 2, chron: e => `${e.t || '부탁'}을 들어주지 않았다`,
    q: () => ['지난번엔 바쁘다더니, 오늘은 시간이 있소?', '지난번엔 바쁘다더니, 오늘은 한가하냐?', '지난번엔 바쁘시다더니, 오늘은 시간이 되십니까?'],
    nar: (e, n) => `${e.a}세 때 ${n.name}의 부탁을 뿌리쳤었다.` },
  reconcile: { w: 3, chron: () => '사과를 받아 주었다',
    q: () => ['그날 받아 줘서 고마웠소.', '그날 받아 줘서 고마웠다.', '그날 받아 주셔서 고마웠습니다.'],
    nar: (e, n) => `${e.a}세 때 앙금을 털어 낸 ${J(n.name, '이다')}.` },
  together: { w: 4, chron: e => `${e.t ? `「${e.t}」에서 ` : ''}함께 칼을 들었다`,
    q: () => ['그날 등을 맞댔던 것, 기억하오?', '그날 등 맞댔던 거 기억하냐?', '그날 등을 맞댔던 것, 기억하십니까?'],
    nar: (e, n) => `${e.a}세 때 ${e.t ? `「${e.t}」에서 ` : ''}함께 칼을 들었던 ${J(n.name, '이다')}.` },
  drink: { w: 1, chron: () => '술잔을 나눴다',
    q: () => ['지난번 술값은 그쪽 차례였던가?', '지난번 술값은 네 차례였지?'],
    nar: (e, n) => `${e.a}세 때 밤새 술잔을 나눈 ${J(n.name, '이다')}.` },
  confide: { w: 3, chron: e => e.me ? '내 속을 털어놓았다' : '그의 속사정을 들었다',
    q: e => e.me ? ['지난번 털어놓은 그 일은 좀 어떻소?', '지난번 털어놓은 그 일은 좀 어떠냐?', '지난번 말씀하신 그 일은 좀 어떻습니까?'] : ['지난번엔 내 넋두리를 들어 줘서 고마웠소.', '지난번엔 내 넋두리 들어 줘서 고마웠다.', '지난번엔 넋두리를 들어 주셔서 고마웠습니다.'],
    nar: (e, n) => e.me ? `${e.a}세 때 속을 털어놓았던 ${J(n.name, '이다')}.` : `${e.a}세 때 속사정을 들어 준 ${J(n.name, '이다')}.` },
  lend: { w: 3, chron: e => `돈을 빌려주었다${e.v ? `(${I().money(e.v)})` : ''}`,
    q: () => ['빌린 돈은… 조금만 더 기다려 주시오.', '빌린 돈은… 조금만 더 기다려 줘.', '빌린 돈은… 조금만 더 기다려 주십시오.'],
    nar: (e, n) => `${e.a}세 때 내게 돈을 빌려 간 ${J(n.name, '이다')}.` },
  secret: { w: 4, chron: e => `숨은 수의 ${ord(e.n || 1)} 마디를 받았다` },
  talk: { w: 1, chron: e => e.t || '찾아가 이야기를 나눴다' },
  event: { w: 1, chron: e => `「${e.t}」`, nar: (e, n) => `${e.a}세 때 「${e.t}」 일로 얽혔던 ${J(n.name, '이다')}.` },
};
const MEM_MAX = 16;
const memOf = n => n.mem || (n.mem = []);
RP.note = function (P, n, k, o = {}) {
  if (!n || typeof n !== 'object' || n.beast || !P.bonds || !P.bonds.includes(n) || !KIND[k]) return null;
  const l = memOf(n), e = Object.assign({ y: P.year, a: P.age, k }, o);
  if (k === 'confide' && P.age >= 12) n.knowDeep = P.year;  // 속을 들은 사람은 끝까지 안다(ties.js famCap)
  const same = l.find(x => x.y === P.year && x.k === k && (x.t || '') === (e.t || ''));
  if (same) { Object.assign(same, e); return same; }
  l.push(e);
  if (l.length > MEM_MAX) { const i = l.findIndex(x => (KIND[x.k].w || 1) <= 2); l.splice(i >= 0 ? i : 0, 1); }
  return e;
};
// 짚을 기억 하나: 무겁고, 최근이고, 아직 덜 짚은 것
// 따옴표로 짚는 「지난번」은 여섯 해 안의 일만. 서술로 되짚는 것은 그 사람을 두 해 넘게 못 보았을 때만(해마다 보는 사람을 해마다 소개하지 않게)
function pickMem(P, n, quote, gap) {
  const l = (n.mem || []).filter(e => (e.y < P.year || e.m !== P.month) && e.ry !== P.year && !((e.r || 0) >= 2 && P.year - (e.ry || 0) < 5) && (e.r || 0) < 4)
    .filter(e => KIND[e.k] && (quote ? KIND[e.k].q && P.year - e.y <= 6 : KIND[e.k].nar && (gap == null || gap >= 2)));
  if (!l.length) return null;
  return I().wpick(P, l, e => (KIND[e.k].w || 1) * (1 / (1 + Math.max(0, P.year - e.y) / 6)) * (e.r ? 0.3 / e.r : 1));
}
// 그새 달라진 내 처지(경지·별호·소속·혼인·이름)
function snap(P) { return { y: P.year, r: P.realm, ep: P.epithet || null, fid: P.member ? P.member.fid : null, sp: !!(P.spouse && P.spouse.alive !== false), fs: I().stageOf(P.fame || 0), is: I().stageOf(P.infamy || 0), force: P.force ? P.force.name : null }; }
function changes(P, n) {
  const s = n.rpSnap; if (!s) return [];
  const i = I(), out = [];
  if (P.realm > s.r && P.realm >= 2) out.push([`그새 ${J(i.REALMS[P.realm], '이가')} 됐다고?`, `그새 ${J(i.REALMS[P.realm], '이가')} 됐다며?`, `그새 ${J(i.REALMS[P.realm], '이가')} 되셨다고요?`]);
  if (P.epithet && P.epithet !== s.ep) out.push([`「${P.epithet}」라는 이름이 여기까지 들리더군.`, `「${P.epithet}」라는 이름이 여기까지 들리더라.`, `「${P.epithet}」라는 이름이 여기까지 들립니다.`]);
  const fid = P.member ? P.member.fid : null;
  if (fid && fid !== s.fid) { const f = i.facDef(fid); if (f) out.push([`${f.n}에 들었다지?`, `${f.n}에 들었다며?`, `${f.n}에 드셨다지요?`]); }
  else if (!fid && s.fid) out.push(['사문을 나왔다는 말은 들었소.', '사문을 나왔다는 말은 들었다.', '사문을 나오셨다는 말은 들었습니다.']);
  if (P.force && P.force.name !== s.force) out.push([`${J(P.force.name, '을를')} 세웠다면서?`, `${J(P.force.name, '을를')} 세웠다며?`, `${J(P.force.name, '을를')} 세우셨다지요?`]);
  const sp = !!(P.spouse && P.spouse.alive !== false);
  if (sp && !s.sp) out.push(['혼례를 올렸다고?', '혼례 올렸다며?', '혼례를 올리셨다고요?']);
  if (i.stageOf(P.fame || 0) > s.fs && !P.epithet) out.push(['이름이 많이 났더군.', '이름 많이 났더라.', '이름이 많이 나셨습니다.']);
  if (i.stageOf(P.infamy || 0) > s.is) out.push(['…험한 소문도 들리더군.', '…험한 소문도 들리더라.', '…험한 소문도 들립니다.']);
  return out;
}
RP.saw = function (P, n) {
  if (!n || typeof n !== 'object') return;
  n.met = P.year; n.rpSnap = snap(P); n.far = false;
  if (LIFE.BE) n.seenMe = { y: P.year, r: P.realm, f: I().stageOf(P.fame || 0), inf: I().stageOf(P.infamy || 0) }; // bondev의 '그새 한 단계 넘었구나'와 겹치지 않게
};
const SAD = /숨을 거두|숨이 끊|임종|위독|세상을 떠|상여|장례|빈소|조문|시신|주검|부고|피를 토|혼절|습격|복면|칼을 뽑|끌려가|잡혀가|불이 났|물에 빠|목숨을|살려 줘|쓰러/;
const DAILY = (P, n) => (P.age < 18 && has(n, ['아버지', '어머니', '형제자매', '조부모'])) || has(n, ['배우자']) || (P.comp && P.comp === n.id);
// 다시 나온 사람의 첫 줄. { pre: 본문 앞에 붙일 글, q: 따옴표 대사를 썼는가 }
RP.lead = function (P, n, body, t, visit) {
  LIFE._curP = P;
  if (!n || typeof n !== 'object' || !P.bonds.includes(n) || !alive(n) || (n.age != null && n.age < 6)) return null;
  if (!(n.rels || []).length && !(n.mem || []).length) return null;
  const s = S(P); s.nLead++;
  if (SAD.test(body || '') || (t && /^(lf_parent_death|ms_master_dies)$/.test(t.id))) return null;
  if (n.rpLeadY === P.year && P.R() < 0.75) return null;
  const hasQ = /"|“/.test(body || ''), gap = P.year - (n.met ?? n.since ?? P.year);
  let pre = '', q = false;
  const ch = gap >= 3 && !DAILY(P, n) && n.rpSnap ? changes(P, n) : [];
  if (gap >= 3 && !DAILY(P, n) && (n.rels || []).length && (ch.length || P.R() < 0.5)) {
    s.nCatch++;
    if (!hasQ) { const lead = ln(P, n, [`${sino(gap)} 년 만이구려.`, `${sino(gap)} 년 만이구나.`, `${sino(gap)} 년 만입니다.`]), more = ch.length ? ln(P, n, pk(P, ch)) : ''; pre = `${J(n.name, '이가')} ${visit ? '문을 열고 한참 나를 보다가' : '나를 알아보고'} 말했다. "${[lead, more].filter(Boolean).join(' ')}" `; q = true; }
    else pre = `${sino(gap)} 해 만에 보는 ${J(n.name, '이다')}. `;
  } else {
    if (P.R() > 0.7) return null;
    const wantQ = !hasQ && P.R() < 0.75, e = (wantQ && pickMem(P, n, true)) || pickMem(P, n, false, gap);
    if (!e) return null;
    e.r = (e.r || 0) + 1; e.ry = P.year;
    if (wantQ && KIND[e.k].q && P.year - e.y <= 6) { pre = `${J(n.name, '이가')} ${pk(P, ['나를 보자 말했다.', '먼저 입을 열었다.', '나를 알아보고 말했다.'])} "${ln(P, n, KIND[e.k].q(e))}" `; q = true; }
    else if (KIND[e.k].nar) pre = KIND[e.k].nar(e, n) + ' ';
  }
  if (!pre) return null;
  n.rpLeadY = P.year; s.nMem++; s.nMemLead = (s.nMemLead || 0) + 1;
  return { pre, q };
};
// bondev의 장면처럼 글이 이미 다 짜인 곳: 앞에 한 줄을 붙인다
RP.leadText = function (P, n, text) { const r = RP.lead(P, n, text); return r ? r.pre + text : text; };

// ---------- 싸움·사건 뒤에 기억을 남긴다 ----------
const HELP_RE = /돕|도와|구한|구해|살린|살려|대신 (갚|치러|맞|나선)|감싸|업고|치료|약을|맡아 준|숨겨 준|거든|편을 든|막아선|갚아 준|빌려준|데려다/;
const WRONG_RE = /속인|속여|배신|팔아|고발|일러바|고자질|모른 척|외면|버린다|떠넘|훔|빼앗|협박|밀고|뒤통수|등을 돌/;
const GIFT_RE = /선물|건넨다|건네|바친다|보낸다$/;
RP.afterFight = function (P, n, win, stage, opts = {}) {
  if (!n || typeof n !== 'object' || !P.alive || !P.bonds.includes(n) || n.beast || n.alive === false) return;
  if (opts.spar) {
    const t = n.rpSpar || (n.rpSpar = [0, 0]); t[win ? 0 : 1]++;
    RP.note(P, n, 'spar', { w: win, f: pk(P, FLAWS), m: P.month, t: opts.title || '' });
  } else if (!(n.rels || []).some(r => ['배우자', '자식', '아버지', '어머니'].includes(r))) RP.note(P, n, 'fought', { w: win, m: P.month, t: opts.title || '' });
};
RP.afterTpl = function (P, t, c, stage, npc, passed, ally) {
  if (c && (c.rpOwe || c.rpCold || c.rpWarm) && ((npc && P.bonds.includes(npc)) || c.rpBy != null)) RP.afterChoice(P, c, stage, npc);
  if (ally && P.bonds.includes(ally) && alive(ally)) { RP.note(P, ally, 'together', { t: t.n, m: P.month }); RP.saw(P, ally); }
  if (!npc || !P.bonds.includes(npc) || npc.alive === false) return;
  RP.saw(P, npc);
  if (passed || (c && c.c === '싸움')) return; // 싸움은 afterFight가 남겼다
  RP.noteEvent(P, npc, t.n, c && c.t, stage === '대성공' || stage === '성공');
};
RP.noteEvent = function (P, n, title, pick, good) {
  const p = String(pick || '').replace(/<[^>]+>/g, '');
  if (HELP_RE.test(p) && good !== false) { n.owe = (n.owe || 0) + 1; return RP.note(P, n, 'helped', { t: title, m: P.month }); }
  if (WRONG_RE.test(p)) return RP.note(P, n, 'betray', { t: title, m: P.month });
  if (GIFT_RE.test(p)) return RP.note(P, n, 'gift', { item: (p.match(/(비녀|비단|술|약재|차|단도|옥|향낭|가락지|책|칼|검)/) || [])[1] || '선물', m: P.month });
  return RP.note(P, n, 'event', { t: title, m: P.month });
};

// ---------- 기억이 사건의 길을 가른다(2026-12-07) ----------
// 지난번 내가 등을 돌린 사람(betray·wronged, 그 뒤 화해 없음)은 부탁·설득에 차갑다(말로 하는 판정 +15, 실패하면 그날 일을 꺼낸다).
// 내게 빚진 사람(owe, 도움받은 기억)은 말이 잘 먹히고(−10), 「그때의 빚을 꺼낸다」는 숨은 길이 열린다(판정 없이 그 사건의 좋은 결말, 빚 하나를 쓴다).
const TALK_STAT = /^(언변|풍모|성품|설득|흥정|위압)$/;
function sourOf(P, n) {
  const l = (n.mem || []).filter(e => ['betray', 'refused'].includes(e.k) && P.year - e.y <= 15);
  if (!l.length) return null;
  const last = l[l.length - 1], rec = (n.mem || []).some(e => ['reconcile', 'repaid', 'helped'].includes(e.k) && e.y >= last.y && e !== last);
  if (rec) return null;
  return last.k === 'refused' && (n.bond || 0) >= 10 ? null : last;
}
function oweOf(P, n) {
  if ((n.owe || 0) <= 0) return null;
  return (n.mem || []).filter(e => ['helped', 'taught'].includes(e.k)).pop() || { t: '' };
}
RP.sourOf = sourOf;
// 사건에 낀 사람이 아는 사람이 아니어도, 이 고을에 나에게 빚진 사람·나를 미워하는 사람이 있으면 끼어든다(2026-12-07: 0.03/생은 너무 드물었다)
const nearBy = (P, n) => alive(n) && (n.rels || []).length && !n.beast && (n.home === P.place || P.comp === n.id || (P.member && n.fid === P.member.fid));
function sideChoices(P, t, chs) {
  const st = S(P), out = [];
  const best = chs.find(c => c && c.c && c.c !== '싸움' && c.c !== '없음' && (c.ok || []).length && !(c.ok || []).some(e => /^(death|hurt|rel:원수)/.test(e)));
  const r = P.R();
  if (r < 0.10 && best && !chs.some(c => c.c === '싸움')) {
    const h = P.bonds.filter(n => nearBy(P, n) && (n.owe || 0) > 0 && !sourOf(P, n));
    if (h.length) {
      const n = pk(P, h), ev = (oweOf(P, n) || {}).t; st.nOweCh = (st.nOweCh || 0) + 1;
      out.push({ t: `${n.name}에게 손을 빌린다 — ${ev ? `「${ev}」 때의 빚이 있다` : '갚을 것이 있는 사람이다'}`, c: '없음', ok: (best.ok || []).filter(e => !/^bond-/.test(e)), rpOwe: 1, rpBy: n.id,
        r: { ok: `${J(n.name, '을를')} 찾아가 사정을 말했다. ${quote(P, n, ['그때 일을 갚을 날이 왔구려. 맡겨 두시오.', '그때 갚을 날이 왔네. 맡겨 둬.', '이제야 은혜를 갚습니다. 맡겨 주십시오.'])} 일은 생각보다 쉽게 풀렸다.` } });
    }
  } else if (r < 0.40) {
    const h = P.bonds.filter(n => nearBy(P, n) && sourOf(P, n));
    if (h.length) {
      const n = pk(P, h); let hit = 0;
      for (let k = 0; k < chs.length; k++) { const c = chs[k]; if (!c || !c.c || !TALK_STAT.test(c.c) || c.c === '싸움') continue; chs[k] = Object.assign({}, c, { dc: (c.dc || 50) + 10, rpCold: 1, rpBy: n.id }); hit++; }
      if (hit) st.nCold = (st.nCold || 0) + 1;
    }
  }
  return out;
}
RP.choices = function (P, t, chs, npc) {
  if (/^(생업|생업관문|큰|기연)$/.test(t.src || '') || chs.some(c => c.rpOwe) || SAD.test(t.s || '')) return [];
  if (!npc || typeof npc !== 'object' || !P.bonds.includes(npc) || !alive(npc) || !(npc.rels || []).length) return sideChoices(P, t, chs);
  const sour = sourOf(P, npc), owe = !sour && oweOf(P, npc), out = [];
  if (!sour && !owe) return out;
  const st = S(P);
  for (let k = 0; k < chs.length; k++) {
    const c = chs[k];
    if (!c || !c.c || !TALK_STAT.test(c.c) || c.c === '싸움') continue;
    chs[k] = Object.assign({}, c, sour ? { dc: (c.dc || 50) + 15, rpCold: 1 } : { dc: Math.max(20, (c.dc || 50) - 10), rpWarm: 1 });
  }
  if (sour) { st.nCold = (st.nCold || 0) + 1; return out; }
  // 숨은 길: 말로 푸는 좋은 결말이 있는 선택지를 빚으로 대신 연다
  const best = chs.find(c => c && c.c && c.c !== '싸움' && c.c !== '없음' && (c.ok || []).length && !(c.ok || []).some(e => /^(death|hurt|rel:원수)/.test(e)));
  if (!best || chs.some(c => c.c === '싸움') || P.R() > 0.7) return out;
  const nm = npc.name, ev = owe.t ? `「${owe.t}」 때` : '그때';
  st.nOweCh = (st.nOweCh || 0) + 1;
  out.push({ t: `${ev}의 빚을 꺼낸다 — ${J(nm, '은는')} 내게 갚을 것이 있다`, c: '없음', ok: (best.ok || []).filter(e => !/^bond-/.test(e)), rpOwe: 1,
    r: { ok: `${J(nm, '이가')} 잠깐 눈을 감았다. ${quote(P, npc, [`${ev} 일을 꺼내면 내가 할 말이 없소. …알겠소.`, `${ev} 일을 꺼내면 내가 할 말이 없지. …알았다.`, `${ev} 일을 꺼내시면 제가 드릴 말씀이 없습니다. …그리하겠습니다.`])} 더 묻지 않고 내 뜻대로 해 주었다.` } });
  return out;
};
RP.afterChoice = function (P, c, stage, npc) {
  if (c && c.rpBy != null) { const b = P.bonds.find(x => x.id === c.rpBy); if (!b) return; npc = b;
    if (c.rpCold) { if (!(stage === '대성공' || stage === '성공')) { say(P, `뒤늦게 들었다. ${J(b.name, '이가')} 이 고을 사람들에게 미리 내 이야기를 흘려 두었다고 했다. ${pk(P, ['지난 일을 잊지 않은 것이다.', '그날의 앙금이 아직 남아 있었다.'])}`, 'muted'); S(P).nColdBite = (S(P).nColdBite || 0) + 1; } return; } }
  if (!c || !npc || typeof npc !== 'object') return;
  const good = stage === '대성공' || stage === '성공';
  if (c.rpOwe) { npc.owe = Math.max(0, (npc.owe || 0) - 1); RP.note(P, npc, 'repaid', { t: '빚을 꺼낸 날' }); S(P).nOweUse = (S(P).nOweUse || 0) + 1; return; }
  if (c.rpCold && !good) { const e = sourOf(P, npc); say(P, `${J(npc.name, '은는')} 끝까지 차가웠다. ${quote(P, npc, [`${e && e.t ? `「${e.t}」 ` : ''}그날 일을 잊은 줄 아시오?`, `${e && e.t ? `「${e.t}」 ` : ''}그날 일을 잊은 줄 아냐?`])} 처음부터 들어줄 마음이 없던 얼굴이었다.`, 'ng'); S(P).nColdBite = (S(P).nColdBite || 0) + 1; }
  else if (c.rpWarm && good && P.R() < 0.6) say(P, `${J(npc.name, '은는')} 내 말을 길게 듣지도 않고 고개를 끄덕였다. 지난번 진 빚을 아는 얼굴이었다.`, 'bond');
};

// ---------- 6. 멀어지는 사이 ----------
function drift(P) {
  for (const n of P.bonds) {
    if (!alive(n) || !(n.rels || []).length) continue;
    (n.rpH = n.rpH || []).push(Math.round(n.bond || 0)); if (n.rpH.length > 4) n.rpH.shift();
    if (DAILY(P, n) || (P.member && n.fid === P.member.fid) || has(n, ['자식', '원수', '수하'])) continue;
    const gap = P.year - (n.met ?? n.since ?? P.year);
    if (gap >= 4 && (n.bond || 0) > 20 && !(n.contact === 'letter' && P.R() < 0.5)) { bump(n, -(gap >= 8 ? 2 : 1)); n.far = true; }
  }
}

// ---------- 사문 안의 얼굴들: 같은 사문에 아는 사람이 둘은 있게 ----------
const SIB = ['사형', '사저', '사제', '사매', '동문'];
const myFac = P => P.member && I().facDef(P.member.fid);
const sectLife = P => { const f = myFac(P); return f && ['sect', 'clan', 'demon', 'beggar'].includes(f.lad) && !['객경', '고용'].includes(P.member.kind) && P.member.disc !== '속가제자'; };
const sameSect = (P, n) => { const f = myFac(P); if (!f || has(n, ['옛 동문', '전 사형', '전 사저', '전 사제', '전 사매', '옛 사문 어른'])) return false; return n.fid === f.id || (n.fid == null && n.org === f.n); };
const sibs = P => P.bonds.filter(n => alive(n) && has(n, SIB) && sameSect(P, n) && (n.age || 0) >= 10);
const master = P => P.bonds.find(n => alive(n) && has(n, ['스승', '사부']));
const elders = P => P.bonds.filter(n => alive(n) && sameSect(P, n) && (has(n, ['사문 어른', '윗사람', '고참']) || /사숙|장로|교두|당주|사백/.test(n.role || '')) && !has(n, ['스승', '사부']));
function ensureCast(P) {
  if (!sectLife(P) || P.age < 9 || !I().settledIn(P)) return;
  const f = myFac(P), i = I();
  const l = sibs(P);
  if (l.length < 2 && P.R() < 0.7) {
    const older = P.R() < 0.55, fem = P.R() < 0.35;
    const rel = older ? (fem ? '사저' : '사형') : (fem ? '사매' : '사제');
    const n = i.makeNpc(P, rel, older ? [0, 1] : [-1, 0], { band: [Math.max(0, P.realm - 1), Math.min(5, P.realm + 1)], martial: true });
    n.org = f.n; n.fid = f.id; n.sex = fem ? 'f' : 'm'; n.age = Math.max(9, P.age + (older ? 1 + Math.floor(P.R() * 4) : -1 - Math.floor(P.R() * 3)));
    i.meet(P, n, rel); n.bond = Math.max(n.bond || 0, 12); n.rpCast = P.year;
    say(P, `${f.n}에서 날마다 마주치는 얼굴이 하나 생겼다. ${rel} ${J(n.name, '이다')}. ${older ? pk(P, ['나보다 몇 해 먼저 산문에 들었다.', '밥을 늘 빨리 먹고 먼저 연무장에 나간다.', '말수는 적지만 남의 칼을 오래 지켜본다.']) : pk(P, ['나보다 늦게 들어와 아직 목검이 손에 붙지 않았다.', '눈치가 빠르고 말이 많다.', '내 뒤를 졸졸 따라다닌다.'])}`, 'bond');
    return;
  }
  const T = master(P);
  if (T && !elders(P).length && P.R() < 0.5 && P.age >= 11) {
    const n = i.makeNpc(P, '사숙', [0, 2], { band: [Math.max(1, (T.realm || 2) - 1), Math.min(6, (T.realm || 2))], martial: true, keep: true });
    n.org = f.n; n.fid = f.id; n.age = Math.max(36, (T.age || 50) - 2 - Math.floor(P.R() * 8)); n.role = '사숙';
    i.meet(P, n, '사문 어른'); n.bond = Math.max(n.bond || 0, 8); n.rpCast = P.year;
    say(P, `사부 ${T.name}의 사제, 사숙 ${J(n.name, '이가')} 산문에 돌아왔다. 연무장을 한 바퀴 돌며 아이들 칼을 하나하나 보았다. 내 앞에서는 한참 서 있다 갔다.`, 'bond');
  }
}

// ---------- 같은 패: 산채·살막·정보 조직·표국·관영의 얼굴(2026-12-07) ----------
// 사문이 아닌 곳에도 날마다 보는 얼굴이 있다. 관계말은 「동료」, 이름 앞의 직함(role)이 그 곳의 말이다(산채 형님, 같은 조의 살수…)
const GANG = ['bandit', 'shadow', 'info', 'assassin', 'escort', 'guard'];
const gangLife = P => { const f = myFac(P); return !!(f && GANG.includes(f.lad) && P.member.kind !== '객경'); };
const sokga = P => { const f = myFac(P); return !!(f && f.lad === 'sect' && P.member.disc === '속가제자'); };
const mates = P => { const f = myFac(P); return f ? P.bonds.filter(n => alive(n) && has(n, ['동료']) && n.fid === f.id && (n.age || 0) >= 14) : []; };
const GANG_ROLE = { bandit: ['산채 형님', '산채 아우'], shadow: ['같은 조의 선배 살수', '같은 조의 후배 살수'], assassin: ['같은 조의 선배 살수', '같은 조의 후배 살수'], info: ['같은 줄의 선배 정보꾼', '같은 줄의 신참 정보꾼'], escort: ['고참 표사', '신참 표사'], guard: ['고참 군졸', '신참 군졸'] };
const GANG_WHERE = { bandit: ['산채 모닥불 가에서', '망루 교대 때', '털어 온 짐을 나누는 자리에서'], shadow: ['어두운 골목 끝에서', '일을 마치고 돌아오는 지붕 위에서'], assassin: ['어두운 골목 끝에서', '일을 마치고 돌아오는 지붕 위에서'], info: ['찻집 구석 자리에서', '장터 소금 가게 뒤에서'], escort: ['표행 길 노숙 자리에서', '표국 마당에서'], guard: ['성문 망루에서', '병영 취사장에서'] };
const GANG_TALK = {
  bandit: [['이번 몫은 두목이 너무 떼 갔소.', '이번 몫은 두목이 너무 떼 갔다.', '이번 몫은 두목님이 너무 떼 가셨습니다.'], ['아랫마을 과부가 또 떡을 보냈소. 우리가 지켜 준다고.', '아랫마을 과부가 또 떡 보냈다. 우리가 지켜 준다고.'], ['관군이 고개 너머에 진을 쳤다더군.', '관군이 고개 너머에 진 쳤다더라.']],
  shadow: [['어젯밤 일, 손이 반 박자 늦었소.', '어젯밤 일, 손이 반 박자 늦었다.'], ['위에서 또 이름 하나가 내려왔소.', '위에서 또 이름 하나 내려왔다.']],
  assassin: [['어젯밤 일, 손이 반 박자 늦었소.', '어젯밤 일, 손이 반 박자 늦었다.'], ['위에서 또 이름 하나가 내려왔소.', '위에서 또 이름 하나 내려왔다.']],
  info: [['서쪽 객잔 점소이가 입이 헐거워졌소.', '서쪽 객잔 점소이가 입이 헐거워졌다.'], ['요즘 관아 서리가 값을 올렸소.', '요즘 관아 서리가 값을 올렸다.']],
  escort: [['다음 표행은 흑풍령을 넘는다더군.', '다음 표행은 흑풍령 넘는다더라.'], ['국주가 이번엔 몫을 더 준다더군.', '국주가 이번엔 몫 더 준다더라.']],
  guard: [['교위 나리가 오늘 기분이 안 좋소.', '교위 나리 오늘 기분 안 좋다.'], ['다음 달엔 변방으로 빠진다는 말이 있소.', '다음 달엔 변방으로 빠진다는 말이 있더라.']],
};
const SOKGA_TALK = [['사문에 바칠 쌀은 다 모았소?', '사문에 바칠 쌀은 다 모았냐?'], ['초하루 수련 때 사형께서 네 칼을 칭찬하시더군.', '초하루 수련 때 사형이 네 칼 칭찬하더라.'], ['본산 제자들은 우리를 반쪽 제자라 부른다더군.', '본산 제자들은 우리를 반쪽 제자라 부른다더라.']];
function ensureGang(P) {
  if (P.age < 14) return;
  const f = myFac(P); if (!f) return;
  if (gangLife(P) && mates(P).length < 2 && P.R() < 0.6) {
    const older = P.R() < 0.55, [ro, ry] = GANG_ROLE[f.lad] || GANG_ROLE.bandit, role = older ? ro : ry;
    const n = I().makeNpc(P, role, older ? [0, 1] : [-1, 0], { band: [Math.max(0, P.realm - 1), Math.min(5, P.realm + 1)], martial: true });
    n.org = f.n; n.fid = f.id; n.role = role; n.age = Math.max(15, P.age + (older ? 2 + Math.floor(P.R() * 8) : -1 - Math.floor(P.R() * 4)));
    I().meet(P, n, '동료'); n.bond = Math.max(n.bond || 0, 12); n.rpCast = P.year; S(P).nGangCast = (S(P).nGangCast || 0) + 1;
    say(P, `${f.n}에서 날마다 붙어 다니는 얼굴이 생겼다. ${role} ${J(n.name, '이다')}. ${older ? pk(P, ['나보다 먼저 이 바닥에 들어와 길목을 다 안다.', '말은 거칠지만 몫을 나눌 때는 셈이 바르다.', '술이 들어가면 고향 이야기를 한다.']) : pk(P, ['들어온 지 얼마 안 돼 아직 칼끝이 떨린다.', '눈치가 빠르고 내 뒤를 졸졸 따라다닌다.', '말이 많아 늘 한 소리씩 듣는다.'])}`, 'bond');
  } else if (sokga(P) && sibs(P).length < 1 && P.R() < 0.4) {
    const older = P.R() < 0.6, fem = P.R() < 0.35, rel = older ? (fem ? '사저' : '사형') : (fem ? '사매' : '사제');
    const n = I().makeNpc(P, rel, older ? [0, 1] : [-1, 0], { band: [Math.max(0, P.realm - 1), Math.min(4, P.realm + 1)], martial: true });
    n.org = f.n; n.fid = f.id; n.sex = fem ? 'f' : 'm'; n.age = Math.max(12, P.age + (older ? 1 + Math.floor(P.R() * 5) : -1 - Math.floor(P.R() * 3))); n.sokga = 1;
    I().meet(P, n, rel); n.bond = Math.max(n.bond || 0, 10); n.rpCast = P.year; S(P).nSokgaCast = (S(P).nSokgaCast || 0) + 1;
    say(P, `초하루마다 ${f.n}의 속가 제자들이 무관에 모여 수련한다. 그 가운데 자주 마주치는 ${rel} ${J(n.name, '이가')} 있다. ${older ? '장사하는 집 아들인데 칼은 본산 제자 못지않다.' : '농사짓는 집에서 와서 손바닥이 단단하다.'}`, 'bond');
  }
}
// ---------- 고르는 장면의 틀 ----------
// o: [{ t, h, w(자동 진행 가중), need(P, n), go: function*(P, n) }]
function* scene(P, title, text, n, opts, kind) {
  const l = opts.filter(o => !o.need || o.need(P, n));
  if (!l.length) return null;
  const s = S(P);
  if (kind === 'approach') s.nApproach++; else if (kind === 'visit') s.nVisit++; else if (kind === 'repay') s.nRepay++; else s.nScene++;
  let ch;
  if (P.auto) { const w = l.map(o => o.w == null ? 1 : o.w); let r = P.R() * w.reduce((a, b) => a + b, 0); ch = 0; for (let k = 0; k < w.length; k++) if ((r -= w[k]) <= 0) { ch = k; break; } }
  else ch = yield { ask: title, text, month: P.month, who: n, npc: n, options: l.map(o => { const h = (typeof o.h === 'function' ? o.h(P, n) : o.h) || ''; return [o.t, LIFE.READ ? LIFE.READ.soft(P, h, n) : h]; }) }; // npc를 두면 곁말(anyTalk)이 겹쳐 붙지 않는다
  if (!Number.isInteger(ch) || !l[ch]) ch = 0;
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n && typeof n === 'object') { (n.log = n.log || []).push(`${P.age}세 · ${title} — ${String(l[ch].t).replace(/[".]/g, '').slice(0, 14)}`); }
  yield* l[ch].go(P, n);
  if (n && typeof n === 'object') RP.saw(P, n);
  return l[ch].t;
}
// 같은 사람에게 같은 장면은 몇 해에 한 번
const cool = (P, n, k, yrs) => !((n.rpK || {})[k] > P.year - yrs);
const used = (P, n, k) => { (n.rpK = n.rpK || {})[k] = P.year; };
const quote = (P, n, pair) => `"${ln(P, n, pair)}"`;
// 다시 만날 때 이 사람이 하는 첫마디(기억이 있으면 기억으로)
function opener(P, n) { const e = pickMem(P, n, true); if (e && P.R() < 0.8) { e.r = (e.r || 0) + 1; e.ry = P.year; S(P).nMem++; return `${J(n.name, '이가')} 말했다. "${ln(P, n, KIND[e.k].q(e))}"`; } return ''; }

// ---------- 비무: 승패 누적 ----------
function tally(P, n) {
  const t = n.rpSpar || [0, 0], tot = t[0] + t[1];
  if (tot < 2) return '';
  const sc = `${card(t[0])} 대 ${card(t[1])}`;
  return quote(P, n, [`이번이 ${ord(tot)} 번째요. ${t[0] === t[1] ? `${sc}, 아직 승부는 안 났소.` : `${sc}. ${t[0] > t[1] ? '아직은 그쪽이 앞서는군.' : '아직은 내가 앞서오.'}`}`,
    `이번이 ${ord(tot)} 번째다. ${t[0] === t[1] ? `${sc}, 아직 승부는 안 났다.` : `${sc}. ${t[0] > t[1] ? '아직은 네가 앞선다.' : '아직은 내가 앞선다.'}`}`]);
}
function* spar(P, n, title) {
  const i = I();
  if ((P.hurt || 0) >= 2) { say(P, '몸이 성치 않아 칼을 들지 않았다. 다음을 기약했다.', 'muted'); return null; }
  const r = yield* i.fightAsk(P, n, title, { spar: true, quiet: true });
  if (!P.alive || !r || r.retreat) return r;
  const tl = tally(P, n); if (tl) say(P, `${J(n.name, '이가')} 칼을 거두며 말했다. ${tl}`, r.win ? 'ok' : 'muted');
  const t = n.rpSpar || [0, 0];
  if (t[0] + t[1] >= 6 && has(n, ['맞수'])) i.addAch(P, '숙명의 맞수');
  // 맞수는 나를 따라 자란다
  if (P.realm > (n.realm || 0) && P.R() < 0.35 && has(n, ['맞수', '사형', '사저', '사제', '사매'])) { n.realm = (n.realm || 0) + 1; n.rpUp = P.year; }
  return r;
}

// ---------- 2. 되풀이되는 장면 ----------
const REG = [];
const reg = (k, w, find, run) => REG.push({ k, w, find, run });
// 같은 패의 일: 몫 다툼, 뒤를 봐 달라는 부탁, 모닥불 가의 고향 이야기
reg('gang', 0.9, P => gangLife(P) && P.age >= 15 ? mates(P).filter(n => cool(P, n, 'gang', 2)) : [], function* (P, n) {
  const f = myFac(P), i = I(), r = P.R();
  if (r < 0.35) {
    const text = `털어 온 몫을 나누는 자리. ${relWord(n) || ''} ${J(n.name, '이가')} 제 몫이 적다며 칼자루를 쥐었다. 맞은편 사내도 일어섰다. 모두의 눈이 나를 본다.`.replace(/  +/g, ' ');
    if (f.lad !== 'bandit') { /* 산채가 아닌 곳은 품삯·상금으로 */ }
    yield* scene(P, '몫 다툼', text.replace('털어 온 몫', f.lad === 'bandit' ? '털어 온 몫' : f.lad === 'escort' ? '표행 품삯' : f.lad === 'guard' ? '포상금' : '일삯'), n, [
      { t: `${n.name} 편을 든다`, w: 1, go: function* (P, n) { say(P, `${n.name} 쪽에 섰다. 맞은편 사내가 침을 뱉고 앉았다. 그날 밤 ${J(n.name, '이가')} 술병을 들고 왔다.`, 'muted'); yield* fx(P, ['bond+6'], n); } },
      { t: '셈을 처음부터 다시 맞춘다', h: '언변·정교', w: 0.9, go: function* (P, n) { if (ok(P, '언변', 50)) { say(P, '장부를 펴 놓고 하나씩 다시 셈했다. 누가 덜 받았는지 드러나자 칼자루를 쥐었던 손들이 풀렸다.', 'ok'); yield* fx(P, ['bond+4'], n); P.merit = (P.merit || 0) + 2; } else { say(P, '셈은 맞췄지만 아무도 믿지 않았다. 다툼은 다음 날로 넘어갔다.', 'muted'); } } },
      { t: '내 몫을 떼어 준다', h: '재산 조금', w: 0.6, go: function* (P, n) { P.wealth = Math.max(0, P.wealth - 0.5); say(P, `내 몫에서 한 줌을 떼어 ${n.name} 앞에 놓았다. ${J(n.name, '이가')} 머쓱하게 웃었다. "${ln(P, n, ['이러면 내가 뭐가 되오.', '이러면 내가 뭐가 되냐.'])}"`, 'bond'); n.owe = (n.owe || 0) + 1; RP.note(P, n, 'helped', { t: '몫 다툼' }); yield* fx(P, ['bond+8'], n); } },
    ]);
  } else if (r < 0.7) {
    const slip = pk(P, f.lad === 'bandit' ? ['망을 보다 졸아 관군 척후를 놓쳤', '털어 온 짐 하나를 몰래 빼돌렸'] : f.lad === 'escort' ? ['표물 상자 하나를 잃어버렸', '길을 잘못 들어 하루를 늦췄'] : f.lad === 'guard' ? ['순찰 중에 술을 마셨', '죄수 하나를 놓쳤'] : ['일을 그르쳐 꼬리를 밟혔', '받은 돈 일부를 노름에 썼']);
    const text = `${J(n.name, '이가')} 밤에 찾아와 무릎을 꿇었다. ${quote(P, n, [`${slip}소. 윗선이 알면 손목이 날아가오. 한 번만 덮어 주시오.`, `${slip}다. 위에서 알면 손목 날아간다. 한 번만 덮어 줘.`])}`;
    yield* scene(P, '덮어 달라는 부탁', text, n, [
      { t: '덮어 주고 뒷수습을 돕는다', h: '들키면 나도 벌을 받는다', w: 1, go: function* (P, n) { if (ok(P, '지략', 45)) { say(P, '둘이 밤새 일을 메웠다. 아무도 몰랐다.', 'ok'); n.owe = (n.owe || 0) + 1; RP.note(P, n, 'helped', { t: '덮어 준 일' }); yield* fx(P, ['bond+10'], n); } else { say(P, '들켰다. 둘이 나란히 매를 맞았다. 그래도 그 뒤로 둘은 형제처럼 붙어 다녔다.', 'ng'); P.merit = Math.max(0, (P.merit || 0) - 3); yield* fx(P, ['bond+12'], n); } } },
      { t: '윗선에 알린다', w: 0.4, go: function* (P, n) { say(P, `윗선에 알렸다. ${J(n.name, '은는')} 끌려가며 나를 보았다. 윗선은 나를 다시 보았고, 동료들은 나를 피했다.`, 'ng'); P.merit = (P.merit || 0) + 4; RP.note(P, n, 'betray', { t: '덮어 달라는 부탁' }); yield* fx(P, ['bond-25'], n); for (const m of mates(P)) if (m !== n) bump(m, -4); } },
      { t: '스스로 털어놓으라 한다', w: 0.7, go: function* (P, n) { const g = P.R() < 0.5; say(P, g ? `${J(n.name, '은는')} 이튿날 스스로 윗선을 찾아갔다. 벌은 가벼웠다. "네 말이 맞았다."` : `${J(n.name, '은는')} 털어놓지 못했다. 며칠 뒤 다른 데서 일이 드러났다.`, g ? 'ok' : 'muted'); yield* fx(P, [g ? 'bond+5' : 'bond-3'], n); } },
    ]);
  } else {
    const text = `${pk(P, GANG_WHERE[f.lad] || GANG_WHERE.bandit)} ${J(n.name, '이가')} 술병을 내밀었다. ${quote(P, n, ['이 바닥에 들어오기 전엔 나도 땅 파먹던 놈이었소.', '이 바닥 들어오기 전엔 나도 땅 파먹던 놈이었다.'])} 이야기가 고향으로, 두고 온 식구로 흘렀다.`;
    yield* scene(P, '같은 패의 밤', text, n, [
      { t: '끝까지 들어 준다', w: 1, go: function* (P, n) { RP.note(P, n, 'confide', { me: false }); say(P, `${J(n.name, '은는')} 이 일을 그만두면 고향에 작은 국숫집을 내겠다고 했다. 둘 다 그 말이 얼마나 먼지 알았다.`, 'bond'); yield* fx(P, ['bond+6'], n); } },
      { t: '내 이야기도 꺼낸다', w: 0.8, go: function* (P, n) { RP.note(P, n, 'confide', { me: true }); say(P, '처음으로 이 바닥에 들어온 까닭을 말했다. 모닥불이 사위도록 둘 다 말이 없었다.', 'bond'); yield* fx(P, ['bond+7', 'grow:정신력'], n); } },
    ]);
  }
});

// 사형제와 대련
reg('sib_spar', 1.2, P => sectLife(P) && P.age >= 11 ? sibs(P).filter(n => cool(P, n, 'sib_spar', 1)) : [], function* (P, n) {
  const rel = relWord(n), op = opener(P, n);
  const text = `새벽 연무장. ${rel} ${J(n.name, '이가')} 목검 두 자루를 들고 왔다. ${op || quote(P, n, ['한 판 합시다.', '한 판 하자. 오늘은 안 봐준다.', '한 수 부탁드립니다.'])}${n.rpUp === P.year - 1 ? ` 지난해보다 기세가 달라져 있었다.` : ''}`;
  yield* scene(P, '새벽 대련', text, n, [
    { t: '전력으로 맞선다', h: '비무', w: 1.4, go: function* (P, n) { yield* spar(P, n, '새벽 대련'); yield* fx(P, ['bond+3'], n); } },
    { t: '서로 초식을 하나씩 짚어 준다', h: '이해', w: 1, go: function* (P, n) { if (ok(P, '이해', 45)) { say(P, `세 번 맞대고 앉아 서로의 빈틈을 말했다. ${J(n.name, '이가')} 내 왼쪽을, 나는 ${n.name}의 발을 짚었다. 그날 저녁 둘 다 같은 자리에서 같은 초식을 되풀이했다.`, 'ok'); RP.note(P, n, 'teach', { art: (I().mainArt(P) || { def: {} }).def.n }); yield* fx(P, ['bond+6', 'grow:정교'], n); } else { say(P, `짚어 준다는 것이 말다툼이 됐다. "네 발이 문제지." "네 손목이 문제고." 해가 뜨자 둘 다 웃고 말았다.`, 'muted'); yield* fx(P, ['bond+2'], n); } } },
    { t: '오늘은 몸이 무겁다며 사양한다', w: 0.4, go: function* (P, n) { say(P, `${J(n.name, '이가')} 목검을 어깨에 걸고 혼자 연무장 끝으로 갔다. ${quote(P, n, ['다음엔 피하지 마시오.', '다음엔 빼지 마라.', '다음엔 꼭 받아 주십시오.'])}`, 'muted'); RP.note(P, n, 'refused', { t: '대련' }); yield* fx(P, ['bond-2'], n); } },
  ]);
});
// 사부에게 가르침을 청한다(초식 교정 → 성취, 숨은 수는 여러 해에 걸쳐 조금씩)
reg('master', 1.0, P => { const T = master(P); return T && P.age >= 10 && cool(P, T, 'master', 1) ? [T] : []; }, function* (P, T) {
  const i = I(), m = i.mainArt(P), op = opener(P, T), away = P.member && T.fid != null && T.fid !== P.member.fid;
  const text = `${away ? `옛 스승 ${J(T.name, '을를')} 찾아갔다. ` : `저녁 무렵 사부 ${T.name}의 처소에 불이 켜져 있었다. `}${op || (m ? `「${m.def.n}」의 한 대목이 몇 달째 막혀 있다.` : '물을 것이 쌓여 있다.')}`;
  const secretOk = (P, T) => (T.bond || 0) >= 50 && (T.realm || 0) >= P.realm && (T.rpSecret || 0) < 3 && !away;
  yield* scene(P, away ? '옛 스승을 찾아서' : '사부의 처소', text, T, [
    { t: m ? `「${m.def.n}」의 막힌 대목을 묻는다` : '기초부터 다시 묻는다', h: '성취가 오른다', w: 1.3, go: function* (P, T) {
      const ls = LIFE.lesson ? LIFE.lesson(P, T) : null;
      if (m && (T.realm || 0) >= P.realm) { const cap = i.sungCap(P, m) / 12 * i.artMax(m.def); m.sung = Math.min(Math.max(cap, m.sung), m.sung + i.artMax(m.def) / 30); }
      say(P, `${ls || `${J(T.name, '이가')} 내 손목을 잡아 한 번 고쳐 주었다. "${m ? '거기서 반 치 더 들어가라' : '다시'}."`} 밤이 깊도록 같은 동작을 되풀이했다.`, 'ok');
      RP.note(P, T, 'teach', { art: m ? m.def.n : '' }); yield* fx(P, ['bond+3'], T); } },
    { t: '사부가 아껴 두는 수를 청한다', h: '사이가 깊어야 한다. 이해', w: 1, need: secretOk, go: function* (P, T) {
      if (ok(P, '이해', 50, (T.bond || 0) / 10)) {
        T.rpSecret = (T.rpSecret || 0) + 1; RP.note(P, T, 'secret', { n: T.rpSecret });
        const L = [`${J(T.name, '이가')} 한참 나를 보다가 검집째로 한 걸음을 보여 주었다. 처음 보는 걸음이었다. "오늘은 여기까지다. 누구에게도 말하지 마라."`,
          `${J(T.name, '이가')} 지난해 보여 준 걸음 뒤에 손 하나를 더 얹었다. "이것이 두 번째 마디다. 셋째는 네 손이 익으면 보여 주마."`,
          `${J(T.name, '이가')} 문을 닫고 처음부터 끝까지 한 번에 이어 보였다. 지난 몇 해 동안 한 마디씩 받은 것이 하나로 꿰였다. "이제 네 것이다."`];
        say(P, L[T.rpSecret - 1], 'ok');
        if (T.rpSecret >= 3) { i.giveArt(P, '다음 등급', T, `사부 ${J(T.name, '이가')} 여러 해에 걸쳐 한 마디씩 풀어 준 숨은 수`); i.addAch(P, '사부의 숨은 수'); T.taught2 = 1; }
        yield* fx(P, ['bond+4'], T);
      } else { say(P, `${J(T.name, '이가')} 고개를 저었다. "아직 네 손이 그걸 담지 못한다. 내년에 다시 오너라."`, 'muted'); } } },
    { t: '사부의 젊은 날 이야기를 청한다', w: 0.7, go: function* (P, T) { know(T); say(P, `${J(T.name, '이가')} 찻잔을 굴리며 ${pk(P, ['처음 칼을 잡던 날', '자기 사부에게 크게 혼났던 날', '강호에서 처음 사람을 베던 날', '목숨을 빚진 벗 이야기'])}을 꺼냈다. 처음 듣는 이야기였다. 등잔이 두 번 꺼졌다.`, 'bond'); RP.note(P, T, 'confide', { me: false }); yield* fx(P, ['bond+5'], T); } },
    { t: '이번에는 혼자 풀어 보겠다며 물러난다', w: 0.3, go: function* (P, T) { say(P, '문 앞까지 갔다가 돌아섰다. 막힌 데는 혼자 부딪쳐 보기로 했다.', 'muted'); if (ok(P, '이해', 55)) say(P, '보름 뒤 그 대목이 저절로 풀렸다.', 'ok'); } },
  ]);
});
// 사숙의 심부름
reg('errand', 0.6, P => sectLife(P) && P.age >= 10 ? elders(P).filter(n => cool(P, n, 'errand', 2)) : [], function* (P, E) {
  const what = pk(P, ['산 아래 약방에 맡겨 둔 약재를 찾아오너라', '이 서신을 아랫마을 촌장에게 전하고 답을 받아 오너라', '장경각 뒤 창고를 정리해라. 책 한 권이 없어졌다', '내 칼을 대장간에 맡기고 오너라. 날을 잘 봐 두어라']);
  const text = `${relWord(E) === '사문 어른' ? (E.role || '사문 어른') : relWord(E)} ${J(E.name, '이가')} 나를 불러 세웠다. ${opener(P, E) || ''} "${what}."`.replace(/  +/g, ' ');
  const sib = sibs(P)[0];
  yield* scene(P, '어른의 심부름', text, E, [
    { t: '곧장 다녀온다', h: '공이 조금 쌓인다', w: 1.4, go: function* (P, E) { const luck = P.R() < 0.25; say(P, `${luck ? pk(P, ['돌아오는 길에 약방 노인이 덤으로 환약 한 알을 쥐여 주었다.', '대장장이가 칼날을 보다 말고 내 손을 보았다. "자네도 칼을 쓰는군. 손목을 아끼게." 한마디가 오래 남았다.']) : '해 지기 전에 돌아왔다.'} ${J(E.name, '이가')} 말없이 고개를 끄덕였다. 다음 날 연무장에서 내 칼을 한 번 더 보고 갔다.`, 'ok'); P.merit = (P.merit || 0) + 2; RP.note(P, E, 'helped', { t: '심부름' }); E.owe = (E.owe || 0) + 1; yield* fx(P, ['bond+5'], E); } },
    { t: `${sib ? sib.name + '에게' : '아랫사람에게'} 떠넘긴다`, need: () => !!sib, w: 0.4, go: function* (P, E) { say(P, `${J(sib.name, '이가')} 투덜대며 다녀왔다. 며칠 뒤 ${J(E.name, '이가')} 나를 보고 혀를 찼다. 누가 다녀왔는지 다 알고 있었다.`, 'muted'); bump(sib, -3); RP.note(P, sib, 'quarrel', { t: '떠넘긴 심부름' }); yield* fx(P, ['bond-3'], E); } },
    { t: '수련을 핑계로 빠진다', w: 0.3, go: function* (P, E) { say(P, `"수련이 급해서…" ${J(E.name, '이가')} 대꾸하지 않고 돌아섰다.`, 'muted'); RP.note(P, E, 'refused', { t: '심부름' }); yield* fx(P, ['bond-4'], E); } },
  ]);
});
// 질투하는 동기
reg('jealous', 0.5, P => sectLife(P) && P.age >= 13 ? sibs(P).filter(n => cool(P, n, 'jealous', 4) && (P.realm > (n.realm || 0) || (P.member && P.member.noticed)) && Math.abs((n.age || P.age) - P.age) <= 6) : [], function* (P, n) {
  const T = master(P);
  const text = `요즘 ${relWord(n)} ${J(n.name, '이가')} 나를 보는 눈이 곱지 않다. ${P.realm > (n.realm || 0) ? `내가 먼저 ${I().REALMS[P.realm]}에 오른 뒤로` : '장로들이 내 이름을 물은 뒤로'} 말을 걸어도 대답이 짧고, ${T ? `사부 ${T.name} 앞에서는 일부러 내 앞에 선다` : '연무장에서 늘 내 옆자리를 피한다'}.`;
  yield* scene(P, '어긋난 동기', text, n, [
    { t: '술 한 병 들고 먼저 찾아간다', h: '언변', w: 1.2, go: function* (P, n) { if (ok(P, '언변', 50, (n.bond || 0) / 8)) { say(P, `${J(n.name, '이가')} 처음엔 등을 돌리고 있었다. 세 잔째에 입을 열었다. "…너만 보면 내가 작아져서 그랬다." 새벽까지 마셨다.`, 'ok'); RP.note(P, n, 'drink'); yield* fx(P, ['bond+8'], n); } else { say(P, `"동정하러 왔냐?" ${J(n.name, '이가')} 술병을 밀어냈다. 문이 닫혔다.`, 'ng'); RP.note(P, n, 'quarrel', { t: '밀어낸 술병' }); yield* fx(P, ['bond-3'], n); } } },
    { t: '비무로 매듭을 짓자고 한다', h: '비무', w: 1, go: function* (P, n) { const r = yield* spar(P, n, '동기와의 비무'); if (r && !r.retreat) { say(P, r.win ? `${J(n.name, '이가')} 바닥을 짚고 한참 숨을 골랐다. 그러고는 손을 내밀었다. "…인정한다."` : `이긴 ${J(n.name, '이가')} 한결 편한 얼굴로 웃었다. "이제 좀 살겠다."`, 'ok'); yield* fx(P, ['bond+5'], n); } } },
    { t: '모른 척한다', w: 0.8, go: function* (P, n) { say(P, '모른 척했다. 그 뒤로 둘 사이에는 말없이 지나가는 날이 늘었다.', 'muted'); n.rpJeal = P.year; yield* fx(P, ['bond-4'], n); } },
  ]);
});
// 후배 지도
reg('junior', 0.6, P => sectLife(P) && P.realm >= 1 && P.age >= 14 ? sibs(P).filter(n => has(n, ['사제', '사매']) && cool(P, n, 'junior', 2) && (n.realm || 0) <= P.realm) : [], function* (P, n) {
  const text = `${relWord(n)} ${J(n.name, '이가')} 연무장 구석에서 초식 하나를 붙들고 쩔쩔맨다. 몇 번째 같은 자리에서 칼이 꺾인다. 나를 보자 얼른 목검을 감추었다. ${opener(P, n)}`.trim();
  yield* scene(P, '후배의 막힌 초식', text, n, [
    { t: '해 질 때까지 붙잡고 가르친다', h: '하루를 쓴다', w: 1.3, go: function* (P, n) { const up = (n.realm || 0) < P.realm - 1 && P.R() < 0.18; if (up) n.realm = (n.realm || 0) + 1; say(P, `발 디딜 자리를 바닥에 그어 주고, 손목을 잡아 같은 동작을 백 번 시켰다. 해가 질 무렵 ${n.name}의 칼이 처음으로 꺾이지 않았다. ${quote(P, n, ['고맙소.', '고마워.', `고맙습니다, ${myCall(P, n) || '선배'}.`])}${up ? ` 그해 가을 ${J(n.name, '이가')} 한 단계 올라섰다.` : ''}`, 'ok'); RP.note(P, n, 'taught'); n.owe = (n.owe || 0) + 1; yield* fx(P, ['bond+8'], n); } },
    { t: '요령만 일러 주고 간다', w: 0.8, go: function* (P, n) { say(P, `"거기서 숨을 먼저 뱉어라." 한마디만 하고 지나갔다. 뒤에서 ${J(n.name, '이가')} 몇 번이고 숨을 뱉는 소리가 들렸다.`, 'bond'); RP.note(P, n, 'taught'); yield* fx(P, ['bond+3'], n); } },
    { t: '스스로 깨치게 둔다', w: 0.4, go: function* (P, n) { const got = P.R() < 0.2; say(P, got ? `사흘 뒤 ${J(n.name, '이가')} 혼자 그 대목을 넘었다. 나를 보더니 괜히 으쓱했다.` : '지나쳤다. 그날 밤에도 연무장 구석에서 목검 소리가 났다.', 'muted'); yield* fx(P, [got ? 'bond+1' : 'bond-1'], n); } },
  ]);
});
// 옛 벗과 술
reg('drink', 1.0, P => P.age >= 16 ? P.bonds.filter(n => alive(n) && has(n, ['벗', '의형제']) && cool(P, n, 'drink', 2) && (n.age || 20) >= 16) : [], function* (P, f) {
  const i = I(), lover = P.bonds.find(b => alive(b) && has(b, ['정인', '배우자']) && b !== f), sour = lover && ['jealous', 'cold', 'feud'].includes((f.links || {})[lover.id]);
  const ft = LIFE.friendTalk ? LIFE.friendTalk(P, f) : '', op = opener(P, f);
  const text = `${J(f.name, '이가')} ${pk(P, ['술 두 병을 들고 찾아왔다.', '저잣거리 주막에서 손을 흔들었다.', '해 질 녘 문을 두드렸다.'])} ${op || ft}${sour ? ` 술이 몇 순배 돌자 ${J(f.name, '이가')} 슬쩍 물었다. "${lover.name}은 요즘도 내 얘기 하면 얼굴 굳히냐?"`.replace(`${lover.name}은`, J(lover.name, '은는')) : ''}`;
  yield* scene(P, '옛 벗과 술', text, f, [
    { t: '밤새 마신다', w: 1.2, go: function* (P, f) { say(P, `${pk(P, ['어릴 적 얘기', '서로 처음 만난 날 얘기', '강호에서 본 바보들 얘기'])}로 밤이 샜다. 새벽에 ${J(f.name, '이가')} 탁자에 엎드려 코를 골았다.`, 'bond'); RP.note(P, f, 'drink'); yield* fx(P, ['bond+6'], f); } },
    { t: '요즘 내 고민을 털어놓는다', w: 0.9, go: function* (P, f) { say(P, `"${pk(P, ['칼이 어디로 가는지 모르겠다', '사람을 벤 뒤로 잠이 얕다', '나는 누구 편인지 모르겠다', '이 길 끝에 뭐가 있을지 모르겠다'])}." ${J(f.name, '이가')} 한참 잔을 굴리다 말했다. ${quote(P, f, ['모르니까 가는 거요. 알면 재미없지.', '모르니까 가는 거지. 알면 재미없잖아.'])}`, 'bond'); RP.note(P, f, 'confide', { me: true }); yield* fx(P, ['bond+5', 'grow:정신력'], f); } },
    { t: '그의 사정을 묻는다', w: 0.9, go: function* (P, f) { know(f); const tr = P.R() < 0.4; say(P, tr ? `${J(f.name, '이가')} 술잔을 내려놓았다. ${pk(P, ['집에 빚이 쌓였다', '사문에서 자리를 잃었다', '아버지가 앓아누웠다'])}고 했다. 도와 달라는 말은 끝까지 하지 않았다.` : `${J(f.name, '이가')} ${pk(P, ['요즘 배우는 칼', '마음에 둔 사람', '고향 소식'])} 이야기를 오래 했다. 처음 듣는 얼굴이었다.`, 'bond'); RP.note(P, f, 'confide', { me: false }); if (tr) f.rpNeed = P.year; yield* fx(P, ['bond+4'], f); } },
    ...(sour ? [{ t: `${lover.name} 편을 든다`, w: 0.3, go: function* (P, f) { say(P, `"그 사람 탓하지 마라." ${J(f.name, '이가')} 웃었지만 잔을 일찍 내려놓았다.`, 'muted'); yield* fx(P, ['bond-4'], f); bump(lover, 3); } }] : []),
  ]);
});
// 맞수와 정기 비무
reg('rival', 1.2, P => P.realm >= 1 && P.age >= 15 ? P.bonds.filter(n => alive(n) && has(n, ['맞수']) && cool(P, n, 'rival', 1) && (n.realm || 0) >= 1 && !(n.cut && n.cut.m === 'hostile')) : [], function* (P, n) {
  const t = n.rpSpar || [0, 0], tot = t[0] + t[1];
  const text = `맞수 ${n.name}에게서 서신이 왔다. "${tot ? `올해도 ${pk(P, ['그 다리', '그 산마루', '그 버드나무 아래'])}에서 기다린다. 지난번 일은 안 잊었다.` : '한번 제대로 붙어 보자. 날은 네가 정해라.'}"${tot >= 2 ? ` 지금까지 ${adn(tot)} 번 겨뤄 ${t[0] ? adn(t[0]) + ' 번 이겼다' : '한 번도 못 이겼다'}.` : ''}`;
  yield* scene(P, '맞수와의 약속', text, n, [
    { t: '나간다', h: '비무', w: 1.6, go: function* (P, n) { yield* spar(P, n, '맞수와의 비무'); yield* fx(P, ['bond+2'], n); } },
    { t: '올해는 미룬다', w: 0.3, go: function* (P, n) { say(P, `답장을 보냈다. 열흘 뒤 짧은 서신이 다시 왔다. "도망치는 거냐." 한 줄뿐이었다.`, 'muted'); RP.note(P, n, 'refused', { t: '비무 약속' }); yield* fx(P, ['bond-2'], n); } },
  ]);
});
// 은인에게 안부
reg('benefactor', 0.6, P => P.age >= 16 ? P.bonds.filter(n => alive(n) && (has(n, ['은인']) || (n.iowe || 0) > 0) && cool(P, n, 'benefactor', 3)) : [], function* (P, n) {
  const i = I(), c = Math.max(0.5, Math.round(P.wealth * 0.05 * 100) / 100), how = LIFE.SOC && LIFE.SOC.howText ? LIFE.SOC.howText(P, n) : '';
  const text = `${n.name}. ${how ? `${how.replace(/\.?$/, '.')} ` : ''}${(n.iowe || 0) > 0 ? '그 사람에게 진 빚이 아직 남아 있다.' : '은혜를 입은 뒤로 제대로 찾아뵌 적이 없다.'}`;
  yield* scene(P, '은인에게 안부', text, n, [
    { t: '선물을 들고 직접 찾아간다', h: () => i.money(c), w: 1, need: P => P.wealth >= c + 0.3, go: function* (P, n) { P.wealth -= c; const item = pk(P, ['좋은 술 한 병', '이름난 차 한 봉', '약재 한 꾸러미', '비단 한 필']); say(P, `${J(item, '을를')} 들고 찾아갔다. ${J(n.name, '이가')} 문밖까지 나와 맞았다. ${quote(P, n, ['이런 걸 왜 들고 왔소. …앉으시오.', '이런 걸 왜 들고 와. …앉아라.', '이런 걸 다… 앉으십시오.'])}`, 'ok'); if ((n.iowe || 0) > 0) n.iowe--; RP.note(P, n, 'gift', { item: item.replace(/ 한 .+$/, '') }); yield* fx(P, ['bond+8'], n); } },
    { t: '안부 서신을 보낸다', w: 0.8, go: function* (P, n) { say(P, `서신 한 장을 보냈다. 한 달 뒤 짧은 답이 왔다. "잘 지내니 됐다. 몸 아껴라."`, 'bond'); yield* fx(P, ['bond+2'], n); } },
  ]);
});
// 단골 객잔(고르는 자리는 몇 해에 한 번)
reg('inn', 0.4, P => { const n = innOf(P, false); return n && (n.bond || 0) >= 18 && cool(P, n, 'inn', 3) ? [n] : []; }, function* (P, n) {
  const i = I();
  const text = `${J(n.name, '이가')} 술을 따르다 말고 목소리를 낮췄다. ${quote(P, n, ['손님, 단골이니 하는 말인데…', '자네, 단골이니 하는 말인데…', '손님, 단골이시니 드리는 말씀인데요…'])} ${pk(P, ['요즘 밤마다 왈패들이 가게 앞에서 행패를 부린다고 한다.', '이 고을에 낯선 무인들이 모여든다고 한다.', '건넛집 노인이 귀한 물건을 내놓았다고 한다.'])}`;
  yield* scene(P, '단골 객잔', text, n, [
    { t: '주인의 근심을 덜어 준다', h: '싸움', w: 1, need: P => P.realm >= 1, go: function* (P, n) { const f = i.makeNpc(P, '객잔 앞 왈패 우두머리', [-1, 0], { martial: true }); const r = yield* i.fightAsk(P, f, '객잔 앞의 왈패', {}); if (!P.alive) return; if (r && r.win) { say(P, `왈패들이 다시는 가게 앞에 오지 않았다. ${J(n.name, '이가')} 그 뒤로 술값을 받지 않으려 했다.`, 'ok'); n.owe = (n.owe || 0) + 1; RP.note(P, n, 'helped', { t: '객잔 앞의 왈패' }); yield* fx(P, ['bond+10'], n); } else { say(P, `왈패들에게 밀렸다. ${J(n.name, '이가')} 젖은 수건을 건넸다. "괜히 나 때문에…"`, 'ng'); yield* fx(P, ['bond+4'], n); } } },
    { t: '귀띔해 줘서 고맙다며 술값을 더 얹는다', w: 1, need: P => P.wealth >= 0.3, go: function* (P, n) { P.wealth -= 0.2; say(P, `엽전 몇 닢을 더 얹었다. ${J(n.name, '이가')} 웃으며 안주 한 접시를 더 내왔다.`, 'bond'); yield* fx(P, ['bond+3', 'grow:수읽기'], n); } },
    { t: '듣기만 하고 잔을 비운다', w: 0.6, go: function* (P, n) { say(P, '고개만 끄덕이고 잔을 비웠다.', 'muted'); } },
  ]);
});
// 인연끼리: 사부와 사숙의 해묵은 앙금
const link = (a, b, k) => { (a.links = a.links || {})[b.id] = k; (b.links = b.links || {})[a.id] = k; };
reg('elders', 0.35, P => { const T = master(P); if (!T || !sectLife(P) || P.age < 13 || !sameSect(P, T)) return []; const E = elders(P).find(e => !['friend', 'learn'].includes((e.links || {})[T.id]) && cool(P, e, 'elders', 5)); return E ? [E] : []; }, function* (P, E) {
  const T = master(P), why = pk(P, ['젊은 날 같은 여인을 마음에 두었다', '장문인 자리를 두고 갈라섰다', '한 사람이 비무에서 다른 사람의 팔을 다치게 했다', '돌아가신 사조의 비급 한 권이 사라졌다']);
  if (!(E.links || {})[T.id]) link(T, E, 'feud');
  const text = `사부 ${J(T.name, '과와')} ${E.role || '사숙'} ${J(E.name, '은는')} 같은 스승 밑에서 자랐다. 그런데 수십 년째 한 상에 앉지 않는다. 동문들 말로는 ${why}고 한다. 오늘 연무장에서 ${J(E.name, '이가')} 내 초식을 보다 혀를 찼다. "${T.name} 사형 버릇이 그대로구나."`;
  yield* scene(P, '어른들의 앙금', text, E, [
    { t: '사부의 칼을 두고 하는 말이냐고 맞선다', w: 0.8, go: function* (P, E) { link(T, E, 'feud'); say(P, `${J(E.name, '이가')} 눈썹을 치켜올렸다. 그날 저녁 사부가 나를 불렀다. 꾸중인 줄 알았는데 찻잔 하나를 더 놓았다.`, 'muted'); yield* fx(P, ['bond-6'], E); bump(T, 6); } },
    { t: '두 분 사이를 잇는 다리가 되어 본다', h: '언변. 여러 해가 걸린다', w: 0.9, go: function* (P, E) { const n0 = (T.rpBridge = (T.rpBridge || 0) + 1); if (ok(P, '언변', 62 - n0 * 6)) { link(T, E, n0 >= 2 ? 'learn' : 'cold'); say(P, n0 >= 2 ? `사부의 생일날, ${J(E.name, '이가')} 처음으로 산문 위 처소에 올라왔다. 두 분은 말없이 바둑만 두었다. 판이 끝나자 사부가 말했다. "…네 수는 여전히 느리구나." ${J(E.name, '이가')} 웃었다.` : `사숙의 말을 사부께, 사부의 말을 사숙께 조금씩 덜어 전했다. 아직 한자리에 앉지는 않지만, 서로의 안부는 묻기 시작했다.`, 'ok'); if (n0 >= 2) I().addAch(P, '앙금을 잇다'); yield* fx(P, ['bond+5'], E); bump(T, 3); } else { say(P, `"어린 것이 끼어들 일이 아니다." 두 분 다 같은 말을 했다. 그것만은 닮았다.`, 'ng'); yield* fx(P, ['bond-2'], E); } } },
    { t: '못 들은 척 칼을 고쳐 잡는다', w: 0.6, go: function* (P, E) { say(P, '못 들은 척 같은 초식을 다시 했다. 사숙이 한 번 더 보고 갔다.', 'muted'); } },
  ]);
});
// 인연끼리: 사형제 파벌
reg('faction', 0.3, P => { if (!sectLife(P) || P.age < 15) return []; const l = sibs(P).filter(n => cool(P, n, 'faction', 6)); return l.length >= 2 && !(l[0].links || {})[l[1].id] ? [l[0]] : []; }, function* (P, A) {
  const B = sibs(P).filter(n => n !== A)[0];
  const text = `${pk(P, ['대사형 자리', '이번 비무대회에 나갈 자리', '장로의 친전 자리'])}를 두고 동문들이 둘로 갈렸다. 한쪽은 ${relWord(A)} ${A.name}, 한쪽은 ${relWord(B)} ${B.name}. 식당에서도 앉는 자리가 갈렸다. 양쪽에서 나를 쳐다본다.`;
  yield* scene(P, '동문의 두 갈래', text, A, [
    { t: `${A.name} 쪽에 앉는다`, w: 0.8, go: function* (P, A) { link(A, B, 'feud'); bump(A, 8); bump(B, -8); RP.note(P, B, 'quarrel', { t: '갈린 자리' }); say(P, `${J(A.name, '이가')} 내 밥그릇에 고기 한 점을 얹었다. 건너편에서 ${J(B.name, '이가')} 젓가락을 내려놓았다.`, 'muted'); } },
    { t: `${B.name} 쪽에 앉는다`, w: 0.8, go: function* (P, A) { link(A, B, 'feud'); bump(B, 8); bump(A, -8); RP.note(P, A, 'quarrel', { t: '갈린 자리' }); say(P, `${J(B.name, '이가')} 말없이 옆자리를 비켜 주었다. ${J(A.name, '은는')} 그날 나를 보지 않았다.`, 'muted'); } },
    { t: '둘을 한자리에 불러 앉힌다', h: '언변', w: 0.6, go: function* (P, A) { if (ok(P, '언변', 58)) { link(A, B, 'rival'); bump(A, 4); bump(B, 4); say(P, `"자리는 칼로 정하면 된다. 밥은 같이 먹자." 둘이 마지못해 웃었다. 갈림은 맞수 사이로 바뀌었다.`, 'ok'); } else { link(A, B, 'feud'); say(P, '둘 다 먼저 일어섰다. 내 편이 아니면 남의 편이라는 눈치였다.', 'ng'); bump(A, -3); bump(B, -3); } } },
    { t: '어느 쪽에도 앉지 않는다', w: 0.7, go: function* (P, A) { link(A, B, 'cold'); say(P, '구석 자리에서 혼자 밥을 먹었다. 양쪽 다 아쉬운 얼굴이었지만 누구도 탓하지 않았다.', 'muted'); } },
  ]);
});
// 인연끼리: 벗과 정인
reg('pair', 0.3, P => { const f = P.bonds.find(b => alive(b) && has(b, ['벗', '의형제'])), l = P.bonds.find(b => alive(b) && has(b, ['정인', '배우자'])); return f && l && cool(P, f, 'pair', 6) && !(f.links || {})[l.id] ? [f] : []; }, function* (P, f) {
  const l = P.bonds.find(b => alive(b) && has(b, ['정인', '배우자']));
  const text = `${J(f.name, '과와')} ${J(l.name, '이가')} 처음으로 한자리에 앉았다. ${J(f.name, '이가')} 내 어릴 적 실수담을 꺼내자 ${J(l.name, '이가')} ${P.R() < 0.5 ? '웃음을 참지 못했다' : '나를 흘깃 보았다'}.`;
  yield* scene(P, '벗과 내 사람', text, f, [
    { t: '셋이 밤늦도록 술잔을 나눈다', w: 1, go: function* (P, f) { const g = P.R() < 0.6; link(f, l, g ? 'friend' : 'cold'); say(P, g ? `헤어질 때 ${J(l.name, '이가')} ${f.name}에게 다음에 또 오라고 했다. ${J(f.name, '이가')} 나에게만 들리게 말했다. "좋은 사람 만났다."` : `${J(l.name, '은는')} 끝까지 예의만 지켰다. 돌아오는 길에 한마디 했다. "저 사람이랑 다니면 당신이 다칠 것 같아요."`, g ? 'ok' : 'muted'); RP.note(P, f, 'drink'); yield* fx(P, ['bond+4'], f); } },
    { t: '각자 따로 만난다', w: 0.6, go: function* (P, f) { say(P, '굳이 엮지 않았다. 벗은 벗대로, 내 사람은 내 사람대로였다.', 'muted'); } },
  ]);
});

// ---------- 고르지 않는 짧은 마주침 ----------
function innOf(P, make) {
  const s = S(P); const id = s.inn[P.place]; let n = id != null ? P.bonds.find(b => b.id === id) : null;
  if (n && alive(n)) return n;
  if (!make || I().orgBound(P) || P.age < 16) return null;
  const i = I(); n = i.makeNpc(P, '객잔 주인', [0, 0], { band: [0, 0] }); n.home = P.place; n.age = 35 + Math.floor(P.R() * 25);
  i.meet(P, n, '단골'); n.bond = 10; s.inn[P.place] = n.id; n.rpInnN = 0;
  return n;
}
function flavor(P) {
  const i = I(), s = S(P);
  // 같은 패(산채·살막·정보 조직·표국·관영)와 속가 제자의 얼굴: 한마디씩
  if ((gangLife(P) || sokga(P)) && P.R() < 0.4) {
    const l = mates(P).concat(sokga(P) ? sibs(P) : []); if (l.length) {
      const n = pk(P, l), e = pickMem(P, n, true), f = myFac(P);
      const where = sokga(P) ? pk(P, ['초하루 속가 수련 자리에서', '무관 마당에서', '사문에 공물 바치러 가는 길에']) : pk(P, GANG_WHERE[f.lad] || GANG_WHERE.bandit);
      const line = e && P.R() < 0.6 ? (e.r = (e.r || 0) + 1, e.ry = P.year, s.nMem++, ln(P, n, KIND[e.k].q(e))) : ln(P, n, pk(P, sokga(P) ? SOKGA_TALK : (GANG_TALK[f.lad] || GANG_TALK.bandit)));
      say(P, `${where} ${relWord(n) || '동료'} ${J(n.name, '이가')} 말을 걸었다. "${line}"`, 'bond'); bump(n, 1); RP.saw(P, n); s.nFlavor++; s.nGang = (s.nGang || 0) + 1;
      return;
    }
  }
  // 옛 고을의 단골 객잔 주인이 다시 나온다: 분점을 내거나, 물건을 떼러 왔다가, 옛 고을 소식을 들고
  if (!i.orgBound(P) && P.age >= 17 && P.R() < 0.12) {
    const old = Object.entries(s.inn || {}).filter(([pl]) => pl !== String(P.place)).map(([pl, id]) => [pl, P.bonds.find(b => b.id === id)]).filter(([pl, n]) => n && alive(n) && (n.bond || 0) >= 14 && !(n.rpInnBack > P.year - 4));
    if (old.length) {
      const [pl, n] = pk(P, old); n.rpInnBack = P.year; s.nInnBack = (s.nInnBack || 0) + 1; s.nFlavor++;
      const where = i.placeName(isNaN(+pl) ? pl : +pl) || '옛 고을';
      const moved = !s.inn[P.place] && P.R() < 0.4;
      if (moved) { s.inn[P.place] = n.id; n.home = P.place; delete s.inn[pl]; }
      say(P, moved ? `낯익은 목소리가 내 이름을 불렀다. ${where} 단골 객잔의 주인 ${n.name}. 이 고을에 분점을 냈다고 했다. "${ln(P, n, ['손님 자리는 여기도 비워 두겠소.', '자네 자리는 여기도 비워 두지.', '손님 자리는 여기도 비워 두겠습니다.'])}"`
        : `장터에서 ${where} 단골 객잔 주인 ${J(n.name, '과와')} 마주쳤다. 물건을 떼러 왔다고 했다. ${pk(P, ['옛 고을 소식을 한참 들었다. 그 고을 왈패 두목이 바뀌었다고 한다.', '"요즘 손님 같은 단골이 없어 장사가 재미없소." 둘이 한참 웃었다.', '술 한 병을 억지로 쥐여 주고 갔다.'])}`, 'bond');
      bump(n, 3); RP.saw(P, n); if (P.R() < 0.35) s.innNews = 1;
      return;
    }
  }
  // 사문 안: 식당·연무장 잡담
  if (sectLife(P) && P.R() < 0.45) {
    const l = sibs(P).concat(elders(P)); if (l.length) {
      const n = pk(P, l), e = pickMem(P, n, true);
      const where = pk(P, ['저녁 공양 자리에서', '물 길러 가는 길에', '연무장 가 그늘에서', '장경각 계단에서']);
      const line = e && P.R() < 0.7 ? (e.r = (e.r || 0) + 1, e.ry = P.year, s.nMem++, ln(P, n, KIND[e.k].q(e))) : ln(P, n, pk(P, [['오늘 집법당 장로님 기분이 안 좋으시오. 조심하시오.', '오늘 집법당 장로님 기분 안 좋으시더라. 조심해.', '오늘 집법당 장로님 기분이 안 좋으십니다.'], ['아랫마을에 새 국숫집이 생겼다더군.', '아랫마을에 국숫집 새로 생겼대.', '아랫마을에 국숫집이 새로 생겼답니다.'], ['요즘 잠이 안 오오. 벽 하나가 안 넘어가서.', '요즘 잠이 안 온다. 벽 하나가 안 넘어가.', '요즘 잠이 안 옵니다. 벽 하나가 안 넘어가서요.'], ['다음 달에 대비무가 있다던데, 들었소?', '다음 달에 대비무 있다던데, 들었냐?', '다음 달에 대비무가 있다던데요.']]));
      say(P, `${where} ${relWord(n) || '동문'} ${J(n.name, '이가')} 말을 걸었다. "${line}"`, 'bond'); bump(n, 1); RP.saw(P, n); s.nFlavor++;
      return;
    }
  }
  // 단골 객잔
  if (!i.orgBound(P) && P.age >= 16 && P.R() < 0.35) {
    const n = innOf(P, true); if (n) {
      n.rpInnN = (n.rpInnN || 0) + 1; bump(n, 2); s.nFlavor++;
      const first = n.rpInnN === 1;
      say(P, first ? `${i.placeName(P.place)}에 머무는 동안 자주 가는 객잔이 생겼다. 주인 ${J(n.name, '은는')} 두 번째부터 내 자리를 비워 두었다.` : `${i.placeName(P.place)}의 단골 객잔. ${J(n.name, '이가')} 묻지도 않고 ${P.age < 20 ? '국수' : pk(P, ['데운 술', '따뜻한 국밥', '늘 먹던 안주'])}부터 내왔다. "${ln(P, n, pk(P, [['이번엔 오래 안 보이더니.', '이번엔 오래 안 보이더니.', '이번엔 오래 안 보이셨습니다.'], ['요즘 이 고을에 칼 찬 사람이 부쩍 늘었소.', '요즘 이 고을에 칼 찬 사람이 부쩍 늘었다.', '요즘 이 고을에 칼 찬 손님이 부쩍 늘었습니다.'], ['손님 자리는 늘 비워 두오.', '자네 자리는 늘 비워 두네.', '손님 자리는 늘 비워 둡니다.']]))}"`, 'bond');
      RP.saw(P, n); if (n.rpInnN >= 4) i.addAch(P, '단골');
      if (n.rpInnN >= 3 && P.R() < 0.18) { s.innNews = 1; say(P, `${J(n.name, '이가')} 잔을 채우다 목소리를 낮췄다. 손님들 사이에 도는 이야기 하나를 귀띔해 주었다.`, 'muted'); }
      return;
    }
  }
  // 원수의 그림자
  const foe = P.bonds.find(b => alive(b) && has(b, ['원수']) && P.year - (b.met ?? b.since ?? P.year) >= 2);
  if (foe && P.R() < 0.18) { s.nFlavor++; say(P, `${pk(P, ['장터 인파 사이로', '나루터 건너편에', '객잔 이층 창가에'])} ${foe.name}을 닮은 얼굴이 스쳤다. 다시 보았을 때는 없었다. ${pk(P, ['그날 일을 아직 잊지 않았을 것이다.', '그 뒤로 며칠 동안 잠자리에서도 칼을 곁에 두었다.', '누군가 내 뒤를 묻고 다닌다는 말이 들렸다.'])}`.replace(`${foe.name}을`, J(foe.name, '을를')), 'ng'); }
}

// ---------- 3. 먼저 다가오는 사람 ----------
const APP = [];
const app = (k, w, find, run) => APP.push({ k, w, find, run });
const warm = (P, min) => P.bonds.filter(n => alive(n) && (n.bond || 0) >= min && (n.rels || []).length && !has(n, ['원수', '습격자']) && (n.age || 20) >= 14 && !(n.cut && n.cut.m === 'hostile'));
app('favor', 1, P => P.age >= 15 ? warm(P, 20).filter(n => cool(P, n, 'favor', 3)) : [], function* (P, n) {
  const i = I(), c = Math.max(0.5, Math.round(P.wealth * 0.06 * 100) / 100);
  const what = pk(P, [{ s: '조카가 관아에 잘못 붙잡혀 갔다. 말 한마디만 넣어 달라', c: '풍모', t: '관아에 잡혀간 조카' }, { s: '가게 앞에 왈패들이 들러붙었다. 한 번만 쫓아 달라', c: '위압', t: '가게 앞 왈패' }, { s: '먼 친척이 남긴 땅 문서를 두고 다툼이 났다. 같이 가서 증인이 되어 달라', c: '언변', t: '땅 문서 다툼' }, { s: '약값이 모자란다. 이번 달만 돌봐 달라', c: 'money', t: '약값' }].filter(x => x.c !== '위압' || P.realm >= 1));
  const text = `${J(named(n), '이가')} 찾아왔다. ${opener(P, n)} ${quote(P, n, [`부탁이 있어 왔소. ${what.s}.`, `부탁이 있어서 왔다. ${what.s}.`, `부탁드릴 게 있어 왔습니다. ${what.s}.`])}`.replace(/  +/g, ' ');
  yield* scene(P, '찾아온 부탁', text, n, [
    { t: '들어준다', h: what.c === 'money' ? i.money(c) : what.c, w: 1.3, need: P => what.c !== 'money' || P.wealth >= c + 0.3, go: function* (P, n) { const g = what.c === 'money' ? (P.wealth -= c, true) : ok(P, what.c, 50); if (g) { n.owe = (n.owe || 0) + 1; RP.note(P, n, 'helped', { t: what.t }); say(P, `일은 잘 풀렸다. ${J(n.name, '이가')} 몇 번이고 고개를 숙였다. ${quote(P, n, ['이 은혜는 꼭 갚겠소.', '이 은혜 꼭 갚는다.', '이 은혜는 꼭 갚겠습니다.'])}`, 'ok'); yield* fx(P, ['bond+8'], n); } else { RP.note(P, n, 'event', { t: '들어주려 했던 부탁' }); say(P, `애는 썼지만 일이 꼬였다. ${J(n.name, '이가')} 괜찮다며 웃었다. 그래도 내가 나서 준 것은 기억할 것이다.`, 'muted'); yield* fx(P, ['bond+3'], n); } } },
    { t: '사정이 있어 거절한다', w: 0.5, go: function* (P, n) { RP.note(P, n, 'refused', { t: what.t }); say(P, `${J(n.name, '이가')} 알겠다며 돌아섰다. 문을 나서는 어깨가 조금 처져 있었다.`, 'muted'); yield* fx(P, ['bond-5'], n); } },
  ], 'approach');
});
const ELDER = (P, n) => has(n, ['아버지', '어머니', '스승', '사부', '사문 어른', '조부모', '장인어른']) || (n.age || 30) >= P.age + 18;
app('counsel', 0.8, P => P.age >= 15 ? warm(P, 40).filter(n => cool(P, n, 'counsel', 3)) : [], function* (P, n) {
  const w = ELDER(P, n) ? pk(P, ['몸이 예전 같지 않다', '젊은 날 저지른 일이 요즘 자꾸 꿈에 나온다', '옛 벗 하나와 의가 상했는데 먼저 손을 내밀 수가 없다', '가진 것을 누구에게 물려줘야 할지 모르겠다'])
    : pk(P, ['혼처가 정해졌는데 마음이 내키지 않는다', '지금 있는 곳을 떠날까 한다', '아버지와 크게 다퉜다', '스스로 재주가 없는 것 같다', '빚진 사람을 배신해야 할 처지다']);
  const text = `밤늦게 ${J(named(n), '이가')} 찾아왔다. 한참 말이 없다가 입을 열었다. ${quote(P, n, [`…${w}. 누구한테 말할 데가 없어 왔소.`, `…${w}. 너 말고 말할 데가 없다.`, `…${w}. 여쭐 데가 없어서 왔습니다.`])}`;
  yield* scene(P, '털어놓는 밤', text, n, [
    { t: '끝까지 들어 준다', w: 1.3, go: function* (P, n) { know(n); RP.note(P, n, 'confide', { me: false }); say(P, `말을 끊지 않고 들었다. 등잔 기름이 다 닳았다. 돌아가는 ${n.name}의 걸음이 올 때보다 가벼웠다.`, 'bond'); yield* fx(P, ['bond+6'], n); } },
    { t: '내 생각을 솔직하게 말한다', h: '언변', w: 0.9, go: function* (P, n) { if (ok(P, '언변', 50, (n.bond || 0) / 10)) { RP.note(P, n, 'confide', { me: false }); say(P, `"내가 보기엔…" 한참을 이야기했다. ${J(n.name, '이가')} 고개를 끄덕였다. ${quote(P, n, ['…그 말이 듣고 싶었나 보오.', '…그 말이 듣고 싶었나 보다.', '…그 말씀이 듣고 싶었나 봅니다.'])}`, 'ok'); yield* fx(P, ['bond+8'], n); } else { RP.note(P, n, 'quarrel', { t: '건넨 충고' }); say(P, `말이 지나쳤다. ${J(n.name, '이가')} 얼굴을 굳히고 일어섰다. ${quote(P, n, ['위로를 바란 거였소.', '위로해 달라는 거였다.', '위로를 바란 거였습니다.'])}`, 'ng'); yield* fx(P, ['bond-3'], n); } } },
    { t: '피곤하다며 돌려보낸다', w: 0.3, go: function* (P, n) { RP.note(P, n, 'refused', { t: '털어놓으러 온 밤' }); say(P, `${J(n.name, '이가')} 미안하다며 돌아갔다. 그 뒤로 한동안 찾아오지 않았다.`, 'muted'); yield* fx(P, ['bond-4'], n); } },
  ], 'approach');
});
app('borrow', 0.6, P => P.wealth >= 3 && P.age >= 16 ? warm(P, 15).filter(n => cool(P, n, 'borrow', 5) && !n.debt && !has(n, ['스승', '사부', '아버지', '어머니'])) : [], function* (P, n) {
  const i = I(), v = Math.max(1, Math.round(P.wealth * 0.12));
  const text = `${J(named(n), '이가')} 머뭇거리다 말을 꺼냈다. ${quote(P, n, [`${i.money(v)}만 빌려줄 수 있겠소? 석 달이면 갚겠소.`, `${i.money(v)}만 빌려줄 수 있냐? 석 달이면 갚는다.`, `${i.money(v)}만 빌려주실 수 있겠습니까? 석 달이면 갚겠습니다.`])}`;
  yield* scene(P, '돈을 빌리러 온 사람', text, n, [
    { t: '빌려준다', h: i.money(v), w: 1, go: function* (P, n) { P.wealth -= v; n.debt = v; n.debtY = P.year; RP.note(P, n, 'lend', { v }); say(P, `돈을 건넸다. ${J(n.name, '이가')} 두 손으로 받았다.`, 'bond'); yield* fx(P, ['bond+5'], n); } },
    { t: '절반만 빌려준다', h: i.money(v / 2), w: 0.6, go: function* (P, n) { P.wealth -= v / 2; n.debt = v / 2; n.debtY = P.year; RP.note(P, n, 'lend', { v: v / 2 }); say(P, `절반만 건넸다. ${J(n.name, '이가')} 잠깐 굳었다가 고맙다고 했다.`, 'bond'); yield* fx(P, ['bond+1'], n); } },
    { t: '돈 거래는 하지 않는다', w: 0.6, go: function* (P, n) { RP.note(P, n, 'refused', { t: '돈 부탁' }); say(P, `"돈이 끼면 사람을 잃는다." ${J(n.name, '이가')} 쓴웃음을 지었다.`, 'muted'); yield* fx(P, ['bond-6'], n); } },
  ], 'approach');
});
app('challenge', 0.7, P => P.realm >= 1 && P.age >= 15 ? P.bonds.filter(n => alive(n) && (n.realm || 0) >= 1 && Math.abs((n.realm || 0) - P.realm) <= 1 && has(n, ['맞수', '사형', '사저', '사제', '사매', '벗', '동문']) && cool(P, n, 'challenge', 2) && !has(n, ['원수'])) : [], function* (P, n) {
  const op = opener(P, n);
  const text = `${J(named(n), '이가')} 연무장으로 나를 찾아왔다. ${op || ''} ${quote(P, n, ['한 수 청하오. 요즘 손이 근질거려서.', '한판 붙자. 요즘 손이 근질근질하다.', '한 수 가르침을 청합니다.'])}`.replace(/  +/g, ' ');
  yield* scene(P, '비무 신청', text, n, [
    { t: '받는다', h: '비무', w: 1.5, go: function* (P, n) { yield* spar(P, n, '비무 신청'); yield* fx(P, ['bond+2'], n); } },
    { t: '다음으로 미룬다', w: 0.4, go: function* (P, n) { RP.note(P, n, 'refused', { t: '비무 신청' }); say(P, `${J(n.name, '이가')} 칼을 어깨에 걸쳤다. "다음엔 빼지 마라."`, 'muted'); yield* fx(P, ['bond-1'], n); } },
  ], 'approach');
});
app('apology', 1.2, P => P.bonds.filter(n => alive(n) && (n.rels || []).length && !has(n, ['원수', '습격자']) && !(n.cut && n.cut.m === 'hostile') && cool(P, n, 'apology', 4) && ((n.bond || 0) < 0 || (n.mem || []).some(e => e.k === 'quarrel' && P.year - e.y <= 3))), function* (P, n) {
  const e = (n.mem || []).filter(x => x.k === 'quarrel').pop();
  const text = `${J(named(n), '이가')} 문 앞에 서 있었다. 한참 망설이다가 고개를 숙였다. ${quote(P, n, [`${e && e.t ? `그날 「${e.t}」 일은` : '지난번 일은'} 내가 잘못했소.`, `${e && e.t ? `그날 「${e.t}」 일은` : '지난번 일은'} 내가 잘못했다.`, `${e && e.t ? `그날 「${e.t}」 일은` : '지난번 일은'} 제가 잘못했습니다.`])}`;
  yield* scene(P, '사과하러 온 사람', text, n, [
    { t: '받아들인다', w: 1.4, go: function* (P, n) { n.bond = Math.max(n.bond || 0, 5) + 6; RP.note(P, n, 'reconcile'); say(P, `"나도 말이 심했다." 둘이 동시에 웃었다. 묵은 체기가 내려간 것 같았다.`, 'ok'); } },
    { t: '아직은 마음이 풀리지 않는다', w: 0.4, go: function* (P, n) { say(P, `대답하지 않았다. ${J(n.name, '은는')} 한참 서 있다 돌아갔다.`, 'muted'); yield* fx(P, ['bond-4'], n); } },
  ], 'approach');
});
app('confess', 0.25, P => P.age < 15 ? [] : warm(P, 25).filter(n => has(n, ['사형', '사저', '사제', '사매', '벗', '동문']) && !n.rpConfess), function* (P, n) {
  n.rpConfess = P.year;
  const e = (n.mem || []).find(x => x.k === 'event' || x.k === 'refused' || x.k === 'quarrel');
  const w = e && e.t ? `그해 「${e.t}」 일, 뒤에서 말을 흘린 게 나였` : pk(P, ['그해 벌을 받은 일, 사부께 일러바친 게 나였', '몫이 줄었던 그 일, 장로께 먼저 말을 넣은 게 나였', '앞길을 막은 그 소문, 처음 퍼뜨린 게 나였']);
  const text = `${J(named(n), '이가')} 술에 취해 찾아왔다. 눈을 피한 채 말했다. ${quote(P, n, [`…${w}소. 몇 해를 품고 살았소.`, `…${w}다. 몇 해를 품고 살았다.`, `…${w}습니다. 몇 해를 품고 살았습니다.`])}`;
  yield* scene(P, '뒤늦은 고백', text, n, [
    { t: '털어놓은 것을 용서한다', w: 1, go: function* (P, n) { n.owe = (n.owe || 0) + 1; RP.note(P, n, 'reconcile'); say(P, `한참을 말없이 앉아 있었다. "…말해 줘서 고맙다." ${J(n.name, '이가')} 고개를 묻고 울었다.`, 'ok'); yield* fx(P, ['bond+6'], n); } },
    { t: '다시는 보지 말자고 한다', w: 0.5, go: function* (P, n) { RP.note(P, n, 'wronged', { t: '털어놓은 옛 배신' }); say(P, `"나가라." ${J(n.name, '은는')} 대꾸 없이 나갔다. 그 뒤로 길에서 마주쳐도 서로 고개를 돌렸다.`, 'ng'); yield* fx(P, ['bond-25'], n); } },
    { t: '웃어넘긴다', w: 0.6, go: function* (P, n) { say(P, `"다 지난 일이다." 웃어 주었다. ${J(n.name, '이가')} 멍하니 나를 보다가 따라 웃었다.`, 'bond'); yield* fx(P, ['bond+3'], n); } },
  ], 'approach');
});
app('match', 0.5, P => { if (P.age < 18 || P.age > 34 || (P.spouse && P.spouse.alive !== false) || P.bonds.some(b => alive(b) && has(b, ['정인', '정혼자', '마음에 둔 사람'])) || (S(P).matchY > P.year - 4) || (LIFE.SOC && LIFE.SOC.mourning && LIFE.SOC.mourning(P))) return []; return warm(P, 30).filter(n => (n.age || 30) >= P.age + 8 || has(n, ['어머니', '아버지', '스승', '벗'])); }, function* (P, n) {
  S(P).matchY = P.year; const i = I();
  const who = P.sex === 'f' ? pk(P, ['이웃 고을 의원 댁 둘째 아들', '표국 표두의 아들', '서당 훈장의 맏아들']) : pk(P, ['이웃 고을 의원 댁 셋째 딸', '포목점 주인의 딸', '표국 국주의 조카딸']);
  const text = `${J(named(n), '이가')} 은근히 말을 꺼냈다. ${quote(P, n, [`${LIFE._in.J(who, '이가')} 참하다더군. 한번 만나 보지 않겠소?`, `${LIFE._in.J(who, '이가')} 참하다더라. 한번 만나 볼래?`, `${LIFE._in.J(who, '이가')} 참하답니다. 한번 만나 보시겠습니까?`])}`;
  yield* scene(P, '혼담', text, n, [
    { t: '만나 본다', h: '풍모', w: 0.9, go: function* (P, n) { const m = i.makeNpc(P, who, [-3, 0], { band: [0, 1] }); m.sex = P.sex === 'f' ? 'm' : 'f'; m.age = Math.max(16, P.age - 3 + Math.floor(P.R() * 6)); if (ok(P, '풍모', 50)) { i.meet(P, m, '마음에 둔 사람'); m.bond = 22; m.heart = Math.max(m.heart || 0, 0.4); say(P, `찻집에서 처음 마주 앉았다. ${J(m.name, '이가')} 찻잔을 든 채 몇 번이고 나를 훔쳐보았다. 헤어질 때 다음 장날을 먼저 말한 것은 그쪽이었다.`, 'ok'); } else { i.meet(P, m, '아는 사람'); m.bond = 6; say(P, `${J(m.name, '과와')} 마주 앉았지만 이야기가 이어지지 않았다. 찻잔만 두 번 비웠다.`, 'muted'); } RP.note(P, n, 'helpMe', { t: '혼담' }); yield* fx(P, ['bond+3'], n); } },
    { t: '아직은 생각이 없다며 사양한다', w: 0.8, go: function* (P, n) { say(P, `${J(n.name, '이가')} 혀를 찼다. ${quote(P, n, ['나이는 기다려 주지 않소.', '나이는 기다려 주지 않는다.', '나이는 기다려 주지 않습니다.'])}`, 'muted'); } },
  ], 'approach');
});
// 인연끼리의 앙금이 나를 찾아온다(링크가 있는 두 사람)
app('complain', 0.6, P => P.age < 14 ? [] : P.bonds.filter(a => alive(a) && (a.bond || 0) >= 15 && Object.entries(a.links || {}).some(([id, k]) => ['feud', 'jealous', 'cold'].includes(k) && P.bonds.some(b => b.id === +id && alive(b)))).filter(a => cool(P, a, 'complain', 3)), function* (P, A) {
  const [id, k] = Object.entries(A.links).find(([id, k]) => ['feud', 'jealous', 'cold'].includes(k) && P.bonds.some(b => b.id === +id && alive(b)));
  const B = P.bonds.find(b => b.id === +id);
  const text = `${J(named(A), '이가')} 찾아와 ${named(B)} 이야기를 꺼냈다. ${quote(P, A, [`${k === 'jealous' ? '요즘 그 사람 곁에만 있다면서요.' : `${B.name}이 또 내 일을 막았소.`} 대체 누구 편이오?`, `${k === 'jealous' ? '요즘 그 사람 곁에만 있다며.' : `${B.name}이 또 내 일을 막았다.`} 너 누구 편이냐?`, `${k === 'jealous' ? '요즘 그분 곁에만 계신다면서요.' : `${B.name} 님이 또 제 일을 막았습니다.`} 누구 편이십니까?`]).replace(`${B.name}이 또`, `${J(B.name, '이가')} 또`)}`;
  yield* scene(P, '두 사람 사이에서', text, A, [
    { t: `${A.name}의 편을 든다`, w: 0.8, go: function* (P, A) { bump(A, 5); bump(B, -5); RP.note(P, B, 'quarrel', { t: `${A.name}의 편을 든 일` }); say(P, `${J(A.name, '이가')} 그제야 얼굴을 폈다. 그 말은 ${B.name}의 귀에도 들어갔을 것이다.`, 'muted'); } },
    { t: `${B.name}을 감싼다`.replace(`${B.name}을`, J(B.name, '을를')), w: 0.7, go: function* (P, A) { bump(A, -4); bump(B, 3); RP.note(P, A, 'quarrel', { t: `${J(B.name, '을를')} 감싼 일` }); say(P, `${J(A.name, '이가')} 말없이 나를 보다 돌아섰다.`, 'muted'); } },
    { t: '둘을 한자리에 불러 매듭짓는다', h: '언변', w: 0.6, go: function* (P, A) { if (ok(P, '언변', 58)) { link(A, B, 'friend'); bump(A, 4); bump(B, 4); I().addAch(P, '앙금을 잇다'); say(P, `셋이 마주 앉았다. 처음엔 서로 다른 데를 보았다. 해가 질 무렵 ${J(B.name, '이가')} 먼저 잔을 채워 주었다.`, 'ok'); } else { say(P, '자리는 더 나빠졌다. 둘 다 나를 원망하며 일어섰다.', 'ng'); bump(A, -2); bump(B, -2); } } },
  ], 'approach');
});

// ---------- 은혜 장부: 들어준 부탁이 돌아온다 ----------
function* repay(P) {
  const i = I();
  // 빌려준 돈
  const d = P.bonds.find(n => alive(n) && n.debt && P.year - (n.debtY || P.year) >= 1);
  if (d && P.R() < 0.55) {
    const v = d.debt, r = P.R(); d.debt = 0;
    if (r < 0.65) { P.wealth += v * 1.2; RP.note(P, d, 'repaid', { t: '빌린 돈' }); say(P, `${J(named(d), '이가')} 빌려 간 돈을 들고 왔다. 얹어 온 이자까지 ${i.money(v * 1.2)}였다. "늦어서 미안하다."`, 'ok'); bump(d, 5); }
    else if (r < 0.85) { P.wealth += v * 0.5; d.debt = v * 0.5; d.debtY = P.year; say(P, `${J(named(d), '이가')} 빌려 간 돈의 절반만 가져왔다. 나머지는 내년에 갚겠다며 고개를 숙였다.`, 'muted'); }
    else { RP.note(P, d, 'wronged', { t: '빌려준 돈을 떼였다' }); say(P, `${J(named(d), '이가')} 빌려 간 돈을 갚지 않고 고을을 떴다. 남은 것은 빈 집과 소문뿐이었다.`, 'ng'); bump(d, -20); }
    S(P).nRepay++; RP.saw(P, d); return true;
  }
  const n = P.bonds.filter(b => alive(b) && (b.owe || 0) > 0 && (b.bond || 0) >= 5 && (b.age || 20) >= 12).sort((a, b) => (b.owe || 0) - (a.owe || 0))[0];
  if (!n || P.R() > 0.4) return false;
  n.owe--; S(P).nRepay++;
  const e = (n.mem || []).filter(x => x.k === 'helped' || x.k === 'taught').pop();
  const lead = `${J(named(n), '이가')} 찾아왔다. ${quote(P, n, [`${e && e.t ? `「${e.t}」 때 ` : ''}진 빚은 잊지 않았소.`, `${e && e.t ? `「${e.t}」 때 ` : ''}진 빚, 잊지 않았다.`, `${e && e.t ? `「${e.t}」 때 ` : ''}입은 은혜는 잊지 않았습니다.`])}`;
  const strong = (n.realm || 0) > P.realm, rich = /상인|행수|주인|객주|부자|대행수/.test(n.role || '') || P.R() < 0.3;
  let how;
  if (strong && P.arts.length && P.R() < 0.5) { const m = i.mainArt(P); if (m) m.sung = Math.min(Math.max(i.sungCap(P, m) / 12 * i.artMax(m.def), m.sung), m.sung + i.artMax(m.def) / 25); how = `${J(n.name, '이가')} 연무장에 나를 세우고 사흘 동안 내 칼을 보아 주었다. ${m ? `「${m.def.n}」의 막혔던 데가 뚫렸다.` : ''}`; }
  else if (rich) { const v = Math.max(1, Math.round(P.wealth * 0.08 + 1)); P.wealth += v; how = `보따리를 내려놓았다. ${i.money(v)}어치 은자와 약재였다. 손사래를 쳐도 기어이 두고 갔다.`; }
  else if (P.member) { P.merit = (P.merit || 0) + 3; how = `내가 모르는 사이 ${J(n.name, '이가')} 사문 어른들 앞에서 내 이야기를 좋게 했다고 한다. 장로 하나가 내 이름을 기억했다.`; }
  else { i.addFame(P, 15); how = `${J(n.name, '이가')} 가는 곳마다 내 이야기를 했다. 처음 보는 사람이 내 이름을 알았다.`; }
  say(P, `${lead} ${how}`, 'ok');
  RP.note(P, n, 'repaid', { t: e && e.t }); RP.saw(P, n); bump(n, 3);
  if (S(P).nRepay >= 3) i.addAch(P, '은혜는 돌아온다');
  return true;
}

// ---------- 4. 찾아가기 ----------
const VISIT_CAP = 2;
const ACTS = [
  { k: 'talk', t: '이야기를 나눈다', need: () => true },
  { k: 'teach', t: '가르침을 청한다', need: (P, n) => (n.realm || 0) >= 1 && P.arts.length > 0 },
  { k: 'spar', t: '비무를 청한다', need: (P, n) => (n.realm || 0) >= 1 && P.realm >= 1 && P.age >= 12 && (P.hurt || 0) < 2 && !has(n, ['아버지', '어머니', '배우자']) },
  { k: 'gift', t: '선물을 건넨다', need: P => P.wealth >= 0.8 },
  { k: 'ask', t: '부탁을 한다', need: (P, n) => (n.bond || 0) >= 30 },
  { k: 'confide', t: '속을 털어놓는다', need: (P, n) => (n.bond || 0) >= 25 && P.age >= 14 },
  { k: 'heart', t: '둘이서 시간을 보낸다', need: (P, n) => !!(LIFE.ROM && LIFE.ROM.isMate(P, n)) }, // 배우자·정인과의 장면(engine/court.js)
];
RP.canVisit = (P, n) => !!(P && n && alive(n) && P.alive && P.age >= 10 && (n.rels || []).length && !has(n, ['원수', '습격자', '추적자']) && !(n.cut && n.cut.m === 'hostile') && !n.beast && (n.age == null || n.age >= 6) && !P.jail && !P.captivity);
RP.visitsLeft = P => { const s = S(P); return s.vY === P.year ? Math.max(0, VISIT_CAP - s.vN) : VISIT_CAP; };
RP.want = function (P, id) { const n = P.bonds.find(b => b.id === +id); if (!n || !RP.canVisit(P, n) || !RP.visitsLeft(P)) return false; P.rpWant = n.id; return true; };
function useVisit(P) { const s = S(P); if (s.vY !== P.year) { s.vY = P.year; s.vN = 0; } s.vN++; }
function natural(P, n) {
  if (LIFE.ROM && LIFE.ROM.isMate(P, n) && P.R() < 0.7) return 'heart';
  if (has(n, ['스승', '사부'])) return 'teach';
  if (has(n, ['맞수'])) return P.realm >= 1 ? 'spar' : 'talk';
  if (has(n, ['은인'])) return P.wealth >= 0.8 ? 'gift' : 'talk';
  if (has(n, ['사형', '사저', '동문']) && P.realm >= 1) return 'spar';
  if (has(n, ['벗', '의형제'])) return P.R() < 0.5 && (n.bond || 0) >= 25 ? 'confide' : 'talk';
  return 'talk';
}
const ACT_T = { heart: '둘이서 시간을 보낸다', talk: '찾아가 이야기를 나눈다', teach: '찾아가 가르침을 청한다', spar: '찾아가 비무를 청한다', gift: '선물을 들고 찾아간다', ask: '찾아가 부탁을 한다', confide: '찾아가 속을 털어놓는다' };
function* doAct(P, n, k, lead0) {
  const i = I(); useVisit(P);
  const gap = P.year - (n.met ?? n.since ?? P.year), lead = lead0 !== undefined ? lead0 : RP.lead(P, n, '', null, true);
  const open = `${J(named(n), '을를')} 찾아갔다. ${lead ? lead.pre : ''}`;
  if (k === 'heart') { yield* LIFE.ROM.visit(P, n); RP.saw(P, n); return; }
  if (k === 'talk') {
    const line = LIFE.bondTalk && !lead ? LIFE.bondTalk(P, n) : '';
    say(P, `${open}${line}`.replace(/  +/g, ' '), 'bond');
    say(P, `${pk(P, ['차를 두 번 우렸다.', '마당 평상에 앉아 해가 질 때까지 이야기했다.', '저잣거리를 함께 걸었다.'])} ${gap >= 3 ? '그동안의 일을 서로 묻느라 시간 가는 줄 몰랐다.' : pk(P, ['별 이야기는 없었지만 돌아오는 길이 가벼웠다.', `${n.name}의 요즘 걱정을 처음 들었다.`, '서로 웃을 일이 많았다.'])}`, 'bond');
    know(n); RP.note(P, n, 'talk', { t: '찾아가 이야기를 나눴다' }); yield* fx(P, ['bond+4'], n);
  } else if (k === 'teach') {
    const m = i.mainArt(P), up = (n.realm || 0) >= P.realm;
    if (up) { const ls = LIFE.lesson ? LIFE.lesson(P, n) : null; if (m) { const cap = i.sungCap(P, m) / 12 * i.artMax(m.def); m.sung = Math.min(Math.max(cap, m.sung), m.sung + i.artMax(m.def) / 36); }
      say(P, `${open}가르침을 청했다. ${ls || `${J(n.name, '이가')} 내 초식을 세 번 보고 한 군데를 짚었다.`}`, 'ok'); RP.note(P, n, 'teach', { art: m ? m.def.n : '' }); yield* fx(P, ['bond+3'], n); }
    else { say(P, `${open}가르침을 청하러 갔지만 몇 수 나누다 보니 오히려 ${J(n.name, '이가')} 내 칼을 보며 배웠다. ${quote(P, n, ['…이젠 내가 배울 차례인가 보오.', '…이젠 내가 배울 차례구나.', '…이젠 제가 배워야겠습니다.'])}`, 'bond'); if (LIFE.talk && n.tk) n.tk.yielded = n.tk.yielded || 'taught'; RP.note(P, n, 'taught'); yield* fx(P, ['bond+4'], n); }
  } else if (k === 'spar') {
    say(P, `${open}비무를 청했다.`, 'bond'); yield* spar(P, n, '찾아가 청한 비무'); if (P.alive) yield* fx(P, ['bond+2'], n);
  } else if (k === 'gift') {
    const c = Math.max(0.5, Math.round(P.wealth * 0.05 * 100) / 100), lk = n.likes;
    const item = lk && P.R() < 0.6 ? lk : pk(P, ['좋은 술 한 병', '이름난 차 한 봉', '비단 한 필', '손수 고른 단도', '약재 한 꾸러미']), hit = lk && item === lk;
    P.wealth -= c; RP.note(P, n, 'gift', { item: item.replace(/ 한 .+$/, '') });
    say(P, `${open}${J(item, '을를')} 건넸다. ${hit ? `${J(n.name, '이가')} 눈을 크게 떴다. ${quote(P, n, ['내가 이걸 좋아하는 걸 어찌 알았소?', '내가 이거 좋아하는 거 어떻게 알았냐?', '제가 이걸 좋아하는 걸 어찌 아셨습니까?'])}` : `${J(n.name, '이가')} 웃으며 받았다.`}`, hit ? 'ok' : 'bond');
    yield* fx(P, [hit ? 'bond+10' : 'bond+5'], n); if (hit) know(n);
  } else if (k === 'ask' && sourOf(P, n)) {
    const e = sourOf(P, n);
    say(P, `${open}부탁을 꺼내기도 전에 ${J(n.name, '이가')} 손을 들었다. ${quote(P, n, [`${e.t ? `「${e.t}」 ` : ''}그날 내 부탁은 어찌 됐소? 돌아가시오.`, `${e.t ? `「${e.t}」 ` : ''}그날 내 부탁은 어떻게 됐더라? 돌아가.`])} 문이 닫혔다.`, 'ng');
    RP.note(P, n, 'refused', { t: '찾아가 한 부탁을 거절당했다' }); S(P).nColdBite = (S(P).nColdBite || 0) + 1; yield* fx(P, ['bond-2'], n);
  } else if (k === 'ask') {
    const rich = /상인|행수|주인|객주|대행수/.test(n.role || '') || (n.wealth || 0) > P.wealth;
    if (rich && P.R() < 0.6) { const v = Math.max(1, Math.round(1 + P.wealth * 0.1)); P.wealth += v; n.iowe = (n.iowe || 0) + 1; RP.note(P, n, 'helpMe', { t: '찾아가 한 부탁' }); say(P, `${open}어렵게 돈 이야기를 꺼냈다. ${J(n.name, '이가')} 말없이 ${i.money(v)}을 내주었다. "갚을 생각은 천천히 해라."`, 'ok'); }
    else if ((n.realm || 0) > P.realm && P.arts.length) { const m = i.mainArt(P); if (m) m.sung = Math.min(Math.max(i.sungCap(P, m) / 12 * i.artMax(m.def), m.sung), m.sung + i.artMax(m.def) / 30); n.iowe = (n.iowe || 0) + 1; RP.note(P, n, 'helpMe', { t: '수련을 봐 달라는 부탁' }); say(P, `${open}한 철만 수련을 봐 달라고 청했다. ${J(n.name, '이가')} 한숨을 쉬고 연무장으로 나왔다. ${m ? `석 달 뒤 ${LIFE._in.J('「' + m.def.n + '」', '이가')} 한결 매끄러워졌다.` : ''}`, 'ok'); }
    else { n.iowe = (n.iowe || 0) + 1; RP.note(P, n, 'helpMe', { t: '사람을 이어 달라는 부탁' }); P.flags.rpIntro = (P.flags.rpIntro || 0) + 1; i.addFame(P, 5); say(P, `${open}아는 사람을 이어 달라고 부탁했다. ${J(n.name, '이가')} 서신 두 통을 써 주었다. 그 서신 덕에 몇 집 문이 쉽게 열렸다.`, 'ok'); }
    yield* fx(P, ['bond+1'], n);
  } else if (k === 'confide') {
    const w = pk(P, ['칼이 어디로 가는지 모르겠다', '사람을 벤 뒤로 잠이 얕다', '내가 가는 길이 맞는지 모르겠다', '집을 떠난 뒤로 늘 쫓기는 꿈을 꾼다']);
    say(P, `${open}"${w}." 처음으로 그 말을 입 밖에 냈다. ${J(n.name, '이가')} 끝까지 듣고 나서 말했다. ${quote(P, n, ['나도 그랬소. 그래도 멈추지 마시오.', '나도 그랬다. 그래도 멈추지 마라.', '저도 그랬습니다. 그래도 멈추지 마십시오.'])}`, 'bond');
    RP.note(P, n, 'confide', { me: true }); know(n); yield* fx(P, ['bond+6', 'grow:정신력'], n);
  }
  RP.saw(P, n);
}
// 인연 탭에서 고른 사람: 그달에 찾아간다
RP.visitNow = function* (P) {
  LIFE._curP = P;
  const id = P.rpWant; P.rpWant = null;
  const n = P.bonds.find(b => b.id === id); if (!n || !RP.canVisit(P, n) || !RP.visitsLeft(P)) return;
  const l = ACTS.filter(a => a.need(P, n)), lead = RP.lead(P, n, '', null, true);
  const text = `${J(named(n), '을를')} 찾아가기로 했다. ${(n.home && n.home !== P.place) ? `${I().placeName(n.home)}까지 길을 나섰다. ` : ''}${lead ? lead.pre : ''}무엇을 하러 갈까. (올해 ${RP.visitsLeft(P)}번 남았다)`;
  let ch = 0;
  if (P.auto) { const k = natural(P, n); ch = Math.max(0, l.findIndex(a => a.k === k)); }
  else ch = yield { ask: '찾아가기', text, month: P.month, who: n, npc: n, options: l.map(a => [a.t, a.k === 'spar' ? '비무' : a.k === 'gift' ? '재산 조금' : a.k === 'ask' ? '들어주면 빚이 생긴다' : '']) };
  if (!l[ch]) ch = 0;
  S(P).nVisit++; say(P, `▸ ${l[ch].t}`, 'pick');
  (n.log = n.log || []).push(`${P.age}세 · 찾아가다 — ${l[ch].t.slice(0, 12)}`);
  yield* doAct(P, n, l[ch].k, lead || null);
};
// 해마다 한 번 묻는 자리: 올해 누구를 찾아갈까
function* visitAsk(P) {
  if (!RP.visitsLeft(P)) return false;
  const loose = n => (n.rels || []).every(r => ['아는 사람', '제안자', '습격자', '가족', '친척', '단골'].includes(r));
  const pool = P.bonds.filter(n => RP.canVisit(P, n) && !DAILY(P, n) && !has(n, ['자식', '수하']) && (!loose(n) || (n.bond || 0) >= 40));
  if (!pool.length) return false;
  const w = n => Math.abs(n.bond || 0) + (has(n, ['스승', '사부', '맞수', '은인', '의형제']) ? 30 : 0) + (n.far ? 20 : 0) + ((n.owe || 0) + (n.iowe || 0)) * 8;
  const top = pool.sort((a, b) => w(b) - w(a)).slice(0, 4);
  const opts = top.map(n => { const k = natural(P, n); return { n, k, t: `${named(n)} — ${ACT_T[k]}` }; });
  const fl = top.filter(n => n.far).map(n => n.name).slice(0, 2);
  const text = `${pk(P, ['봄이 오자', '농한기가 되자', '한 해의 일이 대강 끝나자'])} 오래 미뤄 둔 걸음들이 떠올랐다. ${fl.length ? `${fl.slice(0, -1).map(x => x + '·').join('')}${J(fl[fl.length - 1], '과와')}는 연락이 뜸해졌다. ` : ''}올해는 누구를 찾아갈까.`;
  let ch;
  if (P.auto) ch = P.R() < 0.3 ? opts.length : 0;
  else ch = yield { ask: '올해 찾아갈 사람', text, month: P.month, options: opts.map(o => [o.t, o.n.far ? '연락이 뜸했다' : '']).concat([['올해는 혼자 지낸다', '']]) };
  say(P, text, 'bond');
  if (!opts[ch]) { say(P, '▸ 올해는 혼자 지낸다', 'pick'); return true; }
  say(P, `▸ ${opts[ch].t}`, 'pick'); S(P).nVisit++;
  (opts[ch].n.log = opts[ch].n.log || []).push(`${P.age}세 · 찾아가다 — ${ACT_T[opts[ch].k].slice(0, 12)}`);
  yield* doAct(P, opts[ch].n, opts[ch].k);
  return true;
}

// ---------- 한 해 ----------
function pickFrom(P, list) {
  const pool = [];
  for (const x of list) { let c; try { c = x.find(P) || []; } catch (e) { c = []; } c = c.filter(n => n && alive(n)); if (c.length) pool.push({ x, n: pk(P, c), w: x.w }); }
  return pool.length ? I().wpick(P, pool, q => q.w) : null;
}
RP.year = function* (P) {
  LIFE._curP = P;
  if (P.age < 10 || P.captivity || P.jail || (P.hurt || 0) >= 3 || P.plan === '폐관') return;
  const mo0 = P.month; P.month = 2 + Math.floor(P.R() * 9);
  try {
    drift(P); ensureCast(P); ensureGang(P); flavor(P);
    if (S(P).innNews) { S(P).innNews = 0; yield* fx(P, ['rumor:any']); if (!P.alive) return; } // 객잔 주인의 귀띔(소문)
    if (P._askN && P._askN.y === P.year && P._askN.n >= 7) return;
    if (yield* repay(P)) return;
    const r = P.R();
    // 한 해에 고르는 장면은 하나까지(먼저 찾아옴 20% · 되풀이 30% · 찾아가기 10%). 한 해 사건이 늘어지지 않게 나머지 해는 짧은 마주침만
    if (r < 0.20) { const x = pickFrom(P, APP); if (x) { used(P, x.n, x.x.k); yield* x.x.run(P, x.n); return; } }
    if (r < 0.50) { const x = pickFrom(P, REG); if (x) { used(P, x.n, x.x.k); yield* x.x.run(P, x.n); return; } }
    if (r >= 0.50 && r < 0.60 && P.age >= 14) yield* visitAsk(P);
  } finally { if (P.alive) P.month = mo0; }
};

// ---------- 7. 인연 카드: 함께 겪은 일과 요즘 사이 ----------
RP.lately = function (P, n) {
  if (n.alive === false) return '';
  const out = [], h = n.rpH || [], d = h.length >= 3 ? (n.bond || 0) - h[0] : 0, gap = P.year - (n.met ?? n.since ?? P.year);
  if (n.far || (gap >= 4 && !DAILY(P, n))) out.push(`${sino(gap)} 년째 얼굴을 못 봤다. 사이가 조금 멀어졌다`);
  else if (d >= 12) out.push('요즘 부쩍 가까워졌다');
  else if (d <= -12) out.push('요즘 사이가 서먹해졌다');
  else if (gap <= 1 && (n.rels || []).length) out.push('요즘도 자주 본다');
  const t = n.rpSpar; if (t && t[0] + t[1] >= 2) out.push(`비무 ${adn(t[0] + t[1])} 번, ${t[0]}승 ${t[1]}패`);
  if ((n.owe || 0) > 0) out.push('내게 진 빚을 마음에 두고 있다');
  if ((n.iowe || 0) > 0) out.push('내가 이 사람에게 빚이 있다');
  if (n.debt) out.push(`빌려준 돈 ${I().money(n.debt)}이 남았다`);
  if (n.rpSecret) out.push(`숨은 수 ${ord(n.rpSecret)} 마디까지 받았다`.replace('첫 마디까지', '첫 마디를'));
  const LW = { friend: '벗', rival: '맞수', cold: '서먹한 사이', jealous: '서로 꺼리는 사이', learn: '서로 배우는 사이', feud: '앙숙' };
  for (const [id, k] of Object.entries(n.links || {}).slice(0, 2)) { const b = P.bonds.find(x => x.id === +id); if (b) out.push(`${J(b.name, '과와')}는 ${LW[k] || '아는 사이'}`); }
  return out.join(' · ');
};
RP.chronicle = function (P, n) {
  return (n.mem || []).slice().sort((a, b) => a.y - b.y).map(e => `${e.a}세 · ${KIND[e.k].chron(e)}`);
};
RP.cardHtml = function (P, n, esc) {
  LIFE._curP = P;
  const ch = RP.chronicle(P, n), la = RP.lately(P, n);
  let h = '';
  if (la) h += `<p class="rplate"><b>요즘 사이</b> ${esc(la)}</p>`;
  if (ch.length) h += `<div class="rpchron"><b>함께 겪은 일</b><ol>${ch.slice(-10).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>`;
  if (RP.canVisit(P, n)) { const left = RP.visitsLeft(P); h += P.rpWant === n.id ? '<p class="rpvis mut">곧 찾아갈 생각이다.</p>' : left ? `<button class="rpvis" data-visit="${n.id}">찾아간다 <small>올해 ${left}번 남음</small></button>` : '<p class="rpvis mut">올해는 더 찾아갈 틈이 없다.</p>'; }
  return h;
};
})();
