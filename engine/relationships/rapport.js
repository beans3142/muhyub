// 사람과 사람 사이가 이어지는 일(2026-12-06, 32단계, LIFE.RP). 설계·측정: docs/phases/p32-rapport.md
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
const G = typeof window !== 'undefined' ? window : globalThis;
const I = () => LIFE._in;
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const alive = n => n && n.alive !== false && !n.gone && !n.captive && !n.beast && !n.missing&&!n.storyOnly;
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const S = P => P.rp || (P.rp = { nApproach: 0, nVisit: 0, nScene: 0, nFlavor: 0, nMem: 0, nLead: 0, nRepay: 0, nCatch: 0, vY: -1, vN: 0, inn: {} });
RP.st = S;
const bump = (n, v) => { n.bond = (n.bond || 0) + v; };
const know = n => { n.know = Math.min(5, (n.know || 1) + 1); };
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0, P._ckCtx || '').ok; // 고른 길의 글이 판정 라벨이 된다(2026-12-24)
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
const tOk = e => e.t && e.t.length <= 12 && !/다$/.test(e.t);
const KIND = {
  spar: { w: 2, chron: e => `비무 — ${e.w ? '내가 이겼다' : '내가 졌다'}${e.f && !e.w ? `(${e.f}다는 말을 들었다)` : ''}`,
    q: e => e.w ? ['지난번엔 내가 졌지만, 그 뒤로 하루도 쉬지 않았소.', '지난번엔 내가 졌지. 그 뒤로 하루도 안 쉬었다.', '지난번엔 제가 졌지요. 그 뒤로 하루도 쉬지 않았습니다.']
      : [`지난번 비무에서 ${e.f}지. 고쳤소?`, `지난번 비무에서 ${e.f}지. 고쳤냐?`, `지난번 비무 때 ${e.f}지요. 고치셨습니까?`],
    nar: (e, n) => e.w ? `${e.a}세 때 비무에서 내게 졌던 ${J(n.name, '이다')}.` : `${e.a}세 때 ${J(n.name, '과와')}의 겨룸에서 졌다. 그때 ${e.f}다는 말을 들었다.` },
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
  /* 사건 이름이 문장째(「…심부름을 맡았다」)면 따옴표로 박지 않는다(2026-12-16 정독) */
  together: { w: 4, chron: e => `${tOk(e) ? `「${e.t}」에서 ` : ''}함께 ${e.fight !== false && (tOk(e) || !e.t) ? '칼을 들었다' : '일을 치렀다'}`,
    q: e => e && e.fight === false || (e && e.t && !tOk(e)) ? ['그날 같이 애썼던 것, 기억하오?', '그날 같이 고생한 거 기억하냐?', '그날 함께 애쓴 일, 기억하십니까?'] : ['그날 등을 맞댔던 것, 기억하오?', '그날 등 맞댔던 거 기억하냐?', '그날 등을 맞댔던 것, 기억하십니까?'], /* 싸움이 아니었던 일(심부름·잡일)에 「등 맞댔던」이라 했다(2026-12-16 정독) */
    nar: (e, n) => `${e.a}세 때 ${tOk(e) ? `「${e.t}」에서 ` : ''}함께 ${e.fight !== false && (tOk(e) || !e.t) ? '칼을 들었던' : '일을 치렀던'} ${J(n.name, '이다')}.` },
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
  if (e.t && /제\d+장|(?<![가-힣])제[일이삼사오육칠팔구십]+장(?![가-힣])/.test(e.t)) delete e.t; // 숙명의 장 이름은 엔딩 전에 드러내지 않는다(tools/checks/check_story.js)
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
    .filter(e => KIND[e.k] && (quote ? KIND[e.k].q && P.year > e.y && P.year - e.y <= 6 && !e.r /* 같은 지난 일을 입에 올리는 건 한 번(2026-12-16 정독: 「그날 등 맞댔던 거 기억하냐?」가 해마다) */ : KIND[e.k].nar && (gap == null || gap >= 2)));
  const qk = P._qKindY || (P._qKindY = {}), l2 = quote ? l.filter(e => !(qk[e.k] > P.year - 4)) : l; /* 같은 꼴의 회상 대사(「그날 등 맞댔던 거 기억하냐?」)는 사람이 달라도 네 해에 한 번(2026-12-16 정독: 한 생에 여섯 번) */
  if (!l2.length) return null;
  const e = I().wpick(P, l2, e => (KIND[e.k].w || 1) * (1 / (1 + Math.max(0, P.year - e.y) / 6)) * (e.r ? 0.3 / e.r : 1));
  if (quote && e) qk[e.k] = P.year;
  return e;
}
// 그새 달라진 내 처지(경지·별호·소속·혼인·이름)
function snap(P) { return { y: P.year, r: P.realm, ep: P.epithet || null, fid: P.member ? P.member.fid : null, sp: !!(P.spouse && P.spouse.alive !== false), fs: I().stageOf(P.fame || 0), is: I().stageOf(P.infamy || 0), force: P.force ? P.force.name : null }; }
function changes(P, n) {
  const s = n.rpSnap; if (!s) return [];
  const i = I(), out = [];
  if (P.realm > s.r && P.realm >= 2) out.push([`그새 ${J(i.REALMS[P.realm], '이가')} 됐다고?`, `그새 ${J(i.REALMS[P.realm], '이가')} 됐다며?`, `그새 ${J(i.REALMS[P.realm], '이가')} 되셨다고요?`]);
  { const ep = LIFE.seenAs ? LIFE.seenAs(P, n).name : P.epithet; /* 그 사람 진영이 부르는 별호(T53) */ if (ep && P.epithet !== s.ep) out.push([`「${ep}」라는 이름이 여기까지 들리더군.`, `「${ep}」라는 이름이 여기까지 들리더라.`, `「${ep}」라는 이름이 여기까지 들립니다.`]); }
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
  n.lastPhysical=P.year;n.met = P.year; n.rpSnap = snap(P); n.far = false;
  if (LIFE.BE) n.seenMe = { y: P.year, r: P.realm, f: I().stageOf(P.fame || 0), inf: I().stageOf(P.infamy || 0) }; // bondev의 '그새 한 단계 넘었구나'와 겹치지 않게
};
const SAD = /숨을 거두|숨이 끊|임종|위독|세상을 떠|상여|장례|빈소|조문|시신|주검|부고|피를 토|혼절|습격|복면|칼을 뽑|끌려가|잡혀가|불이 났|물에 빠|목숨을|살려 줘|쓰러/;
const DAILY = (P, n) => (P.age < 18 && has(n, ['아버지', '어머니', '형제자매', '조부모']) && !n.far && (!n.home || n.home === P.place) && !(I().settledIn && I().settledIn(P))) /* 집을 나와 산문에 든 열다섯~열일곱에게 부모·형제는 날마다 보는 사람이 아니다(원장 L-A458) */ || has(n, ['배우자']) || (P.comp && P.comp === n.id) || (P.member && n.fid === P.member.fid && P.plan !== '폐관' && LIFE.orgBound && LIFE.orgBound(P) && has(n, ['사형', '사저', '사제', '사매', '스승', '사부', '동료'])); /* 한 산문에서 사는 사형제·사부를 「몇 해 만」으로 맞지 않는다(2026-12-16 정독: 봄 점검에 함께 선 사제가 「사 년 만이에요」) */
// 그 사람이 찾아왔거나 우연히 마주친 장면인가
RP.ARRIVE = /찾아왔|찾아와|마주쳤|마주친|다시 만났|들렀다|들러 |문을 두드|문 앞에 서|문간에 서|들어섰다|걸어 들어왔|불러 세웠|앞에 나타났|앉아 있었다/;
// 다시 나온 사람의 첫 줄. { pre: 본문 앞에 붙일 글, q: 따옴표 대사를 썼는가 }
RP.lead = function (P, n, body, t, visit) {
  LIFE._curP = P;
  if (!n || typeof n !== 'object' || !P.bonds.includes(n) || !alive(n) || (n.age != null && n.age < 6)) return null;
  if (!(n.rels || []).length && !(n.mem || []).length) return null;
  const s = S(P); s.nLead++;
  // 이미 말하고 있는 사람·한집이나 한 산문에서 날마다 보는 사람·실려 오거나 다친 사람에게는 인사를 붙이지 않는다. 찾아왔거나 마주친 장면, 내가 찾아간 자리(visit)에서만(2026-12-24 docs/design/story/scene-craft.md)
  if (/"|“/.test(body || '') || DAILY(P, n) || (!visit && !RP.ARRIVE.test(body || '')) || /실려|업혀|들것|부축|피투성|상처|다쳐|다친|신음|갇혀|갇힌|끌려/.test(body || '')) return null;
  if (SAD.test(body || '') || (t && /^(lf_parent_death|ms_master_dies)$/.test(t.id))) return null;
  if (/전갈|기별이 왔|앓아누웠다는|편지가 왔|글월이 왔|남에게 들었|전해 들|소문이|말이 줄었|아무 말도 하지 않|눈을 피|등을 돌|소식이 왔|서신이 왔|빚쟁이|금이 갔|틀어졌/.test(body || '')) return null; // 그 사람이 눈앞에 없거나 사이가 틀어진 장면에서 '그때 진 빚, 잊지 않았다'를 하지 않는다(2026-12-08)
  // 지난 일(선물·넋두리)을 꺼내는 말은 지금 물음과 상관이 없어 뺐다. 남은 것은 오랜만에 본 사람의 첫마디뿐이다
  if (n.rpLeadY === P.year) return null;
  const last = n.lastPhysical ?? n.met, gap = last == null ? 0 : Math.max(0, P.year - last); let pre = '', q = false;
  const ch = gap >= 3 && n.rpSnap ? changes(P, n) : [];
  if (gap >= 3 && (n.rels || []).length) {
    s.nCatch++;
    const lead = ln(P, n, [`${sino(gap)} 년 만이구려.`, `${sino(gap)} 년 만이구나.`, `${sino(gap)} 년 만입니다.`]), more = ch.length ? ln(P, n, pk(P, ch)) : ''; pre = `${J(n.name, '이가')} ${visit ? '문을 열고 한참 나를 보다가' : '나를 알아보고'} 말했다. "${[lead, more].filter(Boolean).join(' ')}" `; q = true;
  }
  if (!pre) return null;
  n.rpLeadY = P.year; s.nMem++; s.nMemLead = (s.nMemLead || 0) + 1;
  return { pre, q };
};
// bondev의 장면처럼 글이 이미 다 짜인 곳: 앞에 한 줄을 붙인다
RP.leadText = function (P, n, text) { const r = RP.lead(P, n, text); return r ? LIFE.CHX ? LIFE.CHX.afterName(text, n.name, r.pre.trim()) : r.pre + text : text; };

// ---------- 싸움·사건 뒤에 기억을 남긴다 ----------
// 기억은 실제로 일어난 일에서만 생긴다(v3 설계 3.2). 예전에는 고른 길의 글귀를 정규식으로 읽어 「도왔다·등을 돌렸다」를 짐작했다.
// 지금은 그 장면이 실제로 바꾼 것으로 정한다: 원장(은혜를 누가 누구에게 졌나), 원수가 됨, 호감이 크게 떨어짐, 내 돈이 그 사람에게 감.
const GIFT_ITEM = /(비녀|비단|술|약재|차|단도|옥|향낭|가락지|책|칼|검)/;
RP.afterFight = function (P, n, win, stage, opts = {}) {
  if (!n || typeof n !== 'object' || !P.alive || !P.bonds.includes(n) || n.beast || n.alive === false) return;
  if (opts.spar) {
    const t = n.rpSpar || (n.rpSpar = [0, 0]); t[win ? 0 : 1]++;
    RP.note(P, n, 'spar', { w: win, f: pk(P, FLAWS), m: P.month, t: opts.title || '' });
  } else if (!(n.rels || []).some(r => ['배우자', '자식', '아버지', '어머니'].includes(r))) RP.note(P, n, 'fought', { w: win, m: P.month, t: opts.title || '' });
};
RP.afterTpl = function (P, t, c, stage, npc, passed, ally) {
  // 사건 이름에 붙은 고른 길·돈('형제의 빚: 넉넉히 쥐여 주고… (3냥 440문)')은 떼고, 칼을 든 일이 아니면 '함께 겪은 일'로 남긴다(2026-12-13 QA)
  if (ally && P.bonds.includes(ally) && alive(ally)) { const tn = String(t.n || '').split(/[:：]/)[0].replace(/\s*\([^)]*\)\s*/g, '').trim(); RP.note(P, ally, c && c.c === '싸움' ? 'helped' : 'event', { t: tn, m: P.month }); /* 그 사람 일로 내가 따로 선 상대와 싸웠다. 곁에서 함께 싸운 게 아니므로 「등 맞댔던」이 아니라 「도왔다」(v3-left: 진태천) */ RP.saw(P, ally); }
  if (!npc || !P.bonds.includes(npc) || npc.alive === false) return;
  RP.saw(P, npc);
  if (passed || (c && c.c === '싸움')) return; // 싸움은 afterFight가 남겼다
  const good = stage === '대성공' || stage === '성공', effs = (c && (good ? c.ok : c.bad)) || [];
  const bd = effs.reduce((v, e) => { const m = /^bond([+-])(\d+)$/.exec(e); return m ? v + (m[1] === '-' ? -m[2] : +m[2]) : v; }, 0);
  RP.noteEvent(P, npc, t.n, c && c.t, good, { bond: bd, gave: effs.some(e => /^wealth-/.test(e)) && bd > 0, enemy: effs.includes('rel:원수') });
};
RP.noteEvent = function (P, n, title, pick, good, d = {}) {
  const p = String(pick || '').replace(/<[^>]+>/g, '');
  const led = (n.ledger || []).filter(x => x.y === P.year && !x.noted); // 이 장면에서 생긴 빚(meet가 원장에 적는다)
  const last = led[led.length - 1]; if (last) { led.forEach(x => { x.noted = 1; }); return RP.note(P, n, last.cr === 'me' ? 'helped' : 'helpMe', { t: title, m: P.month }); }
  if (d.enemy) return RP.note(P, n, 'betray', { t: title, m: P.month });
  if ((d.bond || 0) <= -15) return RP.note(P, n, 'quarrel', { t: title, m: P.month });
  if (d.gave) return RP.note(P, n, 'gift', { item: (p.match(GIFT_ITEM) || [])[1] || '선물', m: P.month });
  return RP.note(P, n, 'event', { t: title, m: P.month });
};

// ---------- 6. 멀어지는 사이 ----------
function drift(P) {
  for (const n of P.bonds) {
    if (n.jail && P.year >= n.jail && alive(n)) { n.jail = 0; if (has(n, ['원수'])) say(P, `${J(n.name, '이가')} 옥에서 풀려났다는 말이 들렸다.`, 'muted'); } // 옥에 넣은 원수는 풀려난 소식이 먼저 온다(원장 L-A464)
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
const sibs = P => P.bonds.filter(n => alive(n) && has(n, SIB) && sameSect(P, n) && (!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit') && (n.age || 0) >= 10);
const master = P => P.bonds.find(n => alive(n) && has(n, ['스승', '사부'])&&(!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit'));
const elders = P => P.bonds.filter(n => alive(n) && sameSect(P, n) && (!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit') && (has(n, ['사문 어른', '윗사람', '고참']) || /사숙|장로|교두|당주|사백/.test(n.role || '')) && !has(n, ['스승', '사부']));
function ensureCast(P) {
  if (!sectLife(P) || P.age < 9 || !I().settledIn(P)) return;
  const f = myFac(P), i = I();
  const l = sibs(P);
  if (l.length < 2 && P.age <= 60 /* 사형제는 함께 자란 사람이다. 백서른 살에 새 사저가 생기고, 바닥난 도호를 죽은 동문에게서 도로 가져왔다(2026-12-30) */ && P.R() < 0.7) {
    const older = P.R() < 0.55, fem = P.R() < 0.35;
    const rel = older ? (fem ? '사저' : '사형') : (fem ? '사매' : '사제');
    const n = i.makeNpc(P, rel, older ? [0, 1] : [-1, 0], { martial: true });
    n.org = f.n; n.fid = f.id; n.sex = fem ? 'f' : 'm'; n.age = Math.max(9, P.age + (older ? 1 + Math.floor(P.R() * 4) : -1 - Math.floor(P.R() * 3)));
    i.meet(P, n, rel); n.bond = Math.max(n.bond || 0, 12); n.rpCast = P.year;
    say(P, `${f.n}에서 날마다 마주치는 얼굴이 하나 생겼다. ${rel} ${J(n.name, '이다')}. ${older ? pk(P, ['나보다 몇 해 먼저 산문에 들었다.', '밥을 늘 빨리 먹고 먼저 연무장에 나간다.', '말수는 적지만 남의 칼을 오래 지켜본다.']) : pk(P, ['나보다 늦게 들어와 아직 목검이 손에 붙지 않았다.', '눈치가 빠르고 말이 많다.', '내 뒤를 졸졸 따라다닌다.'])}`, 'bond');
    return;
  }
  const T = master(P);
  if (T && !elders(P).length && P.R() < 0.5 && P.age >= 11) {
    const fem = P.R() < 0.3, n = i.makeNpc(P, fem ? '사고' : '사숙', [0, 2], { band: [Math.max(1, (T.realm || 2) - 1), Math.min(6, (T.realm || 2))], martial: true, keep: true, sex: fem ? 'f' : 'm' });
    n.org = f.n; n.fid = f.id; n.sex = fem ? 'f' : 'm'; n.age = Math.max(36, (T.age || 50) - 2 - Math.floor(P.R() * 8));
    if (f.lad === 'sect' && f.rel === '도' && /[진인도장자]$/.test(T.name || '')) n.secular = n.secular || n.name, n.name = LIFE.religiousName(P, f, true, LIFE.kinGen(P, f, Math.max(0, (P.member.gen || 3) - 1))); /* 사부가 도호로 불리는 문파면 사숙도 도호로(2026-12-09) */
    const call = LIFE.sectCall(P, n, 1); n.role = call; /* 사부의 사제는 사숙, 사매는 사고(2026-12-09 사용자: 사고·사저 같은 말도 있다) */
    i.meet(P, n, '사문 어른'); n.bond = Math.max(n.bond || 0, 8); n.rpCast = P.year;
    say(P, `사부 ${T.name}의 ${fem ? '사매' : '사제'}, ${call} ${J(n.name, '이가')} 산문에 돌아왔다. 연무장을 한 바퀴 돌며 아이들 칼을 하나하나 보았다. 내 앞에서는 한참 서 있다 갔다.`, 'bond');
  }
}

// ---------- 고르는 장면의 틀 ----------
// o: [{ t, h, w(자동 진행 가중), need(P, n), go: function*(P, n) }]
function* scene(P, title, text, n, opts, kind) {
  if (n && (n.alive === false || n.gone)) return null; // 고른 뒤 같은 해에 죽은 사람은 장면에 오지 않는다(2026-12-21 회귀: 봄에 부고가 온 의형제가 가을에 술을 들고 찾아왔다)
  if(LIFE.CONT&&n&&LIFE.CONT.contact(P,n)!=='visit')return null;
  const l = opts.filter(o => !o.need || o.need(P, n));
  if (!l.length) return null;
  const s = S(P);
  if (kind === 'approach') s.nApproach++; else if (kind === 'visit') s.nVisit++; else if (kind === 'repay') s.nRepay++; else s.nScene++;
  let ch;
  if (P.auto) { const w = l.map(o => o.w == null ? 1 : o.w); let r = P.R() * w.reduce((a, b) => a + b, 0); ch = 0; for (let k = 0; k < w.length; k++) if ((r -= w[k]) <= 0) { ch = k; break; } }
  else ch = yield { ask: title, text, month: P.month, who: n, npc: n, _own: 1, options: l.map(o => { const h = (typeof o.h === 'function' ? o.h(P, n) : o.h) || ''; return [o.t, LIFE.READ ? LIFE.READ.soft(P, h, n) : h]; }) }; // npc를 두면 곁말(anyTalk)이 겹쳐 붙지 않는다
  if (!Number.isInteger(ch) || !l[ch]) ch = 0;
  if (!P.auto && P._dpOwn) { const pk0 = P.curPick; if (n && typeof n === 'object') { (n.log = n.log || []).push(`${P.age}세 · ${title}`); RP.saw(P, n); } LIFE.CONT?.shared(P,n,'rapport',title,{event:title,choice:pk0}); return pk0; } // 고른 수가 그 자리의 끝이면 바탕 길은 걷지 않는다
  P.curPick=l[ch].t;
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  LIFE.CONT?.shared(P,n,'rapport',title,{event:title,choice:l[ch].t});
  if (n && typeof n === 'object') { (n.log = n.log || []).push(`${P.age}세 · ${title} — ${String(l[ch].t).replace(/[".]/g, '').slice(0, 14)}`); }
  { const pc = P._ckCtx; P._ckCtx = LIFE.ctxLabel(`${title} · ${l[ch].t}`); try { yield* l[ch].go(P, n); } finally { P._ckCtx = pc; } }
  if (n && typeof n === 'object') RP.saw(P, n);
  return l[ch].t;
}
// 같은 사람에게 같은 장면은 몇 해에 한 번
const cool = (P, n, k, yrs) => !((n.rpK || {})[k] > P.year - yrs);
const used = (P, n, k) => { (n.rpK = n.rpK || {})[k] = P.year; };
const quote = (P, n, pair) => { const t = ln(P, n, pair), f = n && n.v2id && (window.LEAD_REG || {})[n.v2id]; return `"${f && LIFE.SP ? LIFE.SP.fit(t, f(P, n)) : t}"`; }; RP.quote = quote;
// 다시 만날 때 이 사람이 하는 첫마디(기억이 있으면 기억으로)
function opener(P, n) { const e = pickMem(P, n, true); if (e && P.R() < 0.8) { e.r = (e.r || 0) + 1; e.ry = P.year; S(P).nMem++; return `${J(n.name, '이가')} 말했다. "${ln(P, n, KIND[e.k].q(e))}"`; } return ''; }

// ---------- 비무: 승패 누적 ----------
function tally(P, n) {
  const t = n.rpSpar || [0, 0], tot = t[0] + t[1];
  if (tot < 2 || n.rpTot === tot) return ''; n.rpTot = tot; // 판수가 그대로면 같은 셈을 다시 말하지 않는다
  if (LIFE.NV) return LIFE.NV.tally(P, n, t); // 셈을 말하는 투는 성격마다 다르다(engine/relationships/npcsay.js)
  return '';
}
function* spar(P, n, title) {
  const i = I();
  if ((P.hurt || 0) >= 2) { say(P, '몸이 성치 않아 칼을 들지 않았다. 다음을 기약했다.', 'muted'); return null; }
  const r = yield* i.fightAsk(P, n, title, { spar: true, quiet: true });
  if (!P.alive || !r || r.retreat) return r;
  const own = LIFE.LEV && LIFE.LEV.line ? LIFE.LEV.line(P, n, r.win ? '비무짐' : '비무이김') : null, tl = own ? `"${own}"` : tally(P, n); if (tl) say(P, `${J(n.name, '이가')} ${J(LIFE.QC ? LIFE.QC.foeW(P, n) : '칼', '을를')} 거두며 말했다. ${tl}`, r.win ? 'ok' : 'muted');
  const t = n.rpSpar || [0, 0];
  if (t[0] + t[1] >= 6 && has(n, ['맞수'])) i.addAch(P, '숙명의 맞수');
  return r;
}

// ---------- 2. 되풀이되는 장면 ----------
// 비무를 청하는 말은 그 사람의 성격대로(engine/relationships/npcsay.js). 맞는 말이 떨어지면 원래 말
const askSpar = (P, n, old) => LIFE.NV ? LIFE.NV.or(P, n, '비무청', () => quote(P, n, old)) : quote(P, n, old);
const REG = [];
const reg = (k, w, find, run) => REG.push({ k, w, find, run });
// 사형제와 대련
reg('sib_spar', 1.2, P => sectLife(P) && P.age >= 11 && !(P.hurt > 0) ? sibs(P).filter(n => !(n.hurt > 0) && cool(P, n, 'sib_spar', 1)) : [], function* (P, n) {
  const rel = relWord(n), op = opener(P, n);
  const ranged=/암기|독/.test(I().mainArt(P)?.def.k||'');
  const text = ranged?`새벽 연무장. ${rel} ${J(n.name,'이가')} 나무 표적과 끝을 무디게 한 연습침을 준비했다. 서로 던지는 손과 발의 위치를 보고, 실제 독은 바르지 않기로 했다.`:`새벽 연무장. ${rel} ${J(n.name, '이가')} 목검 두 자루를 들고 왔다. ${op || askSpar(P, n, ['한 판 합시다.', '한 판 하자. 오늘은 안 봐준다.', '한 수 부탁드립니다.'])}${n.rpUp === P.year - 1 ? ` 지난해보다 기세가 달라져 있었다.` : ''}`;
  yield* scene(P, '새벽 대련', text, n, [
    { t: '전력으로 맞선다', h: '비무', w: 1.4, go: function* (P, n) { yield* spar(P, n, '새벽 대련'); yield* fx(P, ['bond+3'], n); } },
    { t: '서로 초식을 하나씩 짚어 준다', h: '이해', w: 1, go: function* (P, n) { if (ok(P, '이해', 45)) { say(P, `세 번 맞대고 앉아 서로의 빈틈을 말했다. ${J(n.name, '이가')} 내 왼쪽을, 나는 ${n.name}의 발을 짚었다. 그날 저녁 둘 다 같은 자리에서 같은 초식을 되풀이했다.`, 'ok'); RP.note(P, n, 'teach', { art: (I().mainArt(P) || { def: {} }).def.n }); yield* fx(P, ['bond+6', 'grow:정교'], n); } else { say(P, `짚어 준다는 것이 말다툼이 됐다. "네 발이 문제지." "네 손목이 문제고." 해가 뜨자 둘 다 웃고 말았다.`, 'muted'); yield* fx(P, ['bond+2'], n); } } },
    { t: '오늘은 몸이 무겁다며 사양한다', w: 0.4, go: function* (P, n) { say(P, `${J(n.name, '이가')} 목검을 어깨에 걸고 혼자 연무장 끝으로 갔다. ${quote(P, n, ['다음엔 피하지 마시오.', '다음엔 빼지 마라.', '다음엔 꼭 받아 주십시오.'])}`, 'muted'); RP.note(P, n, 'refused', { t: '대련' }); yield* fx(P, ['bond-2'], n); } },
  ]);
});
const craftM = T => /약방|지관|의원|장인|대장|목수|훈장|객주|상인/.test(T.role || ''); // 무공이 아니라 생업을 가르치는 사부
// 사부에게 가르침을 청한다(초식 교정 → 성취, 숨은 수는 여러 해에 걸쳐 조금씩)
reg('master', 1.0, P => { const T = master(P); return T && P.age >= 10 && cool(P, T, 'master', 1) && !(P.member && T.fid != null && T.fid !== P.member.fid && LIFE.orgBound(P) && (T.rpAway || 0) >= 2) /* 사문에 매인 몸이 남의 문파 사람에게 해마다 배우러 다니지 않는다. 두 번까지(원장 L-A473) */ && G.ACT_LEFT(P, 'px_master', { cast: { n: T }, away: P.member && T.fid != null && T.fid !== P.member.fid, boss: LIFE.ACT.sapa(LIFE.ACT.bucket(P)), craft: craftM(T) }) ? [T] : []; }, function* (P, T) {
  const i = I(), m = i.mainArt(P), away = P.member && T.fid != null && T.fid !== P.member.fid;
  // 장면은 data/act_deep.js의 px_master
  if (LIFE.CONT && LIFE.CONT.contact(P, T) !== 'visit') return;
  S(P).nScene++; T.rpVisit = (T.rpVisit || 0) + 1; if (away && LIFE.orgBound(P)) T.rpAway = (T.rpAway || 0) + 1;
  yield* LIFE.ACT.run(P, { id: 'px_master', n: craftM(T) ? '일 가르치는 사부' : away ? '옛 스승을 찾아서' : '사부의 처소', arg: { cast: { n: T }, art: m && m.def.n, away, boss: LIFE.ACT.sapa(LIFE.ACT.bucket(P)), craft: craftM(T), secret: (T.bond || 0) >= 50 && (T.realm || 0) >= P.realm && (T.rpSecret || 0) < 3 && !away, sn: T.rpSecret || 0, label: { art: m ? m.def.n : '' }, done: k => {
    if (k === 'ask') { const ls = LIFE.lesson ? LIFE.lesson(P, T) : null; if (m && (T.realm || 0) >= P.realm) { const cap = i.sungCap(P, m) / 12 * i.artMax(m.def); m.sung = Math.min(Math.max(cap, m.sung), m.sung + i.artMax(m.def) / 30); } RP.note(P, T, 'teach', { art: m ? m.def.n : '' }); return ls; }
    if (k === 'secret') { T.rpSecret = (T.rpSecret || 0) + 1; RP.note(P, T, 'secret', { n: T.rpSecret }); if (T.rpSecret >= 3) { i.giveArt(P, '다음 등급', T, `사부 ${J(T.name, '이가')} 여러 해에 걸쳐 한 마디씩 풀어 준 숨은 수`); i.addAch(P, '사부의 숨은 수'); T.taught2 = 1; } }
    if (k === 'past') { know(T); RP.note(P, T, 'confide', { me: false }); }
    if (k === 'back') T.rpBack = P.year;
  } } }, P.month);
  RP.saw(P, T);
});
// 사숙의 심부름
/* 2026-12-14 사용자: 방계 아이가 가주를 너무 쉽게 만나 잡일을 받는다. 가주·장문인·교주 같은 수장은 심부름을 시키지 않는다 */
const headSeat = n => /가주|장문인|교주|방주|맹주|채주|국주|태상/.test(`${n.role || ''} ${n.title || ''}`);
reg('errand', 0.6, P => sectLife(P) && P.age >= 10 ? elders(P).filter(n => cool(P, n, 'errand', 2) && !headSeat(n)) : [], function* (P, E) {
  const WHAT = ['산 아래 약방에 맡겨 둔 약재를 찾아오너라', '이 서신을 아랫마을 촌장에게 전하고 답을 받아 오너라', '장경각 뒤 창고를 정리해라. 책 한 권이 없어졌다', '이 낡은 비수를 대장간에 맡기고 오너라. 날과 자루를 살펴보아라', '뒷산 샘에 누가 돌을 던져 넣었다. 건져 내고 물이 맑아지는 것까지 보고 오너라', '아랫마을 다리가 흔들린다더라. 몇 사람이 붙어야 고칠지 세어 오너라', '손님방 창호지가 다 뜯겼다. 새로 바르되 구멍 낸 놈이 누구인지는 묻지 마라', '산문 앞 돌계단을 세어 오너라. 어제 온 손님이 나와 다른 수를 대더구나', '고개 너머 암자에 쌀을 져다 드려라. 돌아올 때 빈 지게로 오지 말고', '창고 쥐가 약재에 손을 댔다. 고양이를 빌려 오든 네가 고양이가 되든 해라', '묵은 장부를 볕에 말려라. 바람에 한 장이라도 날리면 네가 다시 써야 한다', '장터에서 먹 한 자루 사 오너라. 냄새를 맡아 보고, 비린 것은 도로 물려라'], used = P.flags.errW || (P.flags.errW = []); /* 한 생에 같은 심부름을 두 번 시키지 않는다 */
  let left = WHAT.filter((w, k) => !used.includes(k)); if (!left.length) { used.length = 0; left = WHAT; } const what = pk(P, left); used.push(WHAT.indexOf(what));
  const text = `${relWord(E) === '사문 어른' ? (E.role || '사문 어른') : relWord(E)} ${J(E.name, '이가')} 나를 불러 세웠다. "${what}."`.replace(/  +/g, ' ');
  const sib = sibs(P)[0];
  yield* scene(P, '어른의 심부름', text, E, [
    { t: '곧장 다녀온다', h: '공이 조금 쌓인다', w: 1.4, go: function* (P, E) { const luck = P.R() < 0.25; say(P, `${luck ? pk(P, ['돌아오는 길에 약방 노인이 덤으로 환약 한 알을 쥐여 주었다.', '대장장이가 맡긴 비수를 살피다 내 손을 보았다. "자네도 칼을 쓰는군. 손목을 아끼게." 한마디가 오래 남았다.']) : '해 지기 전에 돌아왔다.'} ${J(E.name, '이가')} 말없이 고개를 끄덕였다. 다음 날 연무장에서 내 칼을 한 번 더 보고 갔다.`, 'ok'); P.merit = (P.merit || 0) + 2; RP.note(P, E, 'helped', { t: '심부름' }); E.owe = (E.owe || 0) + 1; yield* fx(P, ['bond+5'], E); } },
    { t: `${sib ? sib.name + '에게' : '아랫사람에게'} 떠넘긴다`, need: () => !!sib, w: 0.4, go: function* (P, E) { say(P, `${J(sib.name, '이가')} 투덜대며 다녀왔다. 며칠 뒤 ${J(E.name, '이가')} 나를 보고 혀를 찼다. 누가 다녀왔는지 다 알고 있었다.`, 'muted'); bump(sib, -3); RP.note(P, sib, 'quarrel', { t: '떠넘긴 심부름' }); yield* fx(P, ['bond-3'], E); } },
    { t: '수련을 핑계로 빠진다', w: 0.3, go: function* (P, E) { say(P, pk(P, [`"수련이 급해서…" ${J(E.name, '이가')} 대꾸하지 않고 돌아섰다.`, `"오늘은 연무장에 가 봐야 해서요." ${J(E.name, '이가')} 짧게 혀를 찼다.`, `수련을 핑계로 고개를 숙였다. ${J(E.name, '은는')} 다른 사람을 불렀다. 다음부터는 나를 찾지 않을지도 모른다.`]), 'muted'); RP.note(P, E, 'refused', { t: '심부름' }); yield* fx(P, ['bond-4'], E); } },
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
reg('junior', 0.6, P => sectLife(P) && P.realm >= 1 && P.age >= 14 ? sibs(P).filter(n => has(n, ['사제', '사매']) && cool(P, n, 'junior', 2) && (n.realm || 0) <= P.realm && (!LIFE.TC || LIFE.TC.canJunior(P, n))) : [], function* (P, n) {
  if (LIFE.TC) { yield* LIFE.TC.junior(P, n); return; } // v2/engine/activities/teach.js
  const text = `${relWord(n)} ${J(n.name, '이가')} 연무장 구석에서 초식 하나를 붙들고 쩔쩔맨다. 몇 번째 같은 자리에서 칼이 꺾인다. 나를 보자 얼른 목검을 감추었다.`;
  yield* scene(P, '후배의 막힌 초식', text, n, [
    { t: '해 질 때까지 붙잡고 가르친다', h: '하루를 쓴다', w: 1.3, go: function* (P, n) { const up = (n.realm || 0) < P.realm && !!LIFE.GROW && LIFE.GROW.teach(P, n, 0.5); say(P, `발 디딜 자리를 바닥에 그어 주고, 손목을 잡아 같은 동작을 백 번 시켰다. 해가 질 무렵 ${n.name}의 칼이 처음으로 꺾이지 않았다. ${quote(P, n, ['고맙소.', '고마워.', `고맙습니다, ${myCall(P, n) || '선배'}.`])}${up ? ` 그해 가을 ${J(n.name, '이가')} 한 단계 올라섰다.` : ''}`, 'ok'); RP.note(P, n, 'taught'); n.owe = (n.owe || 0) + 1; yield* fx(P, ['bond+8'], n); } },
    { t: '요령만 일러 주고 간다', w: 0.8, go: function* (P, n) { say(P, `"거기서 숨을 먼저 뱉어라." 한마디만 하고 지나갔다. 뒤에서 ${J(n.name, '이가')} 몇 번이고 숨을 뱉는 소리가 들렸다.`, 'bond'); RP.note(P, n, 'taught'); yield* fx(P, ['bond+3'], n); } },
    { t: '스스로 깨치게 둔다', w: 0.4, go: function* (P, n) { const got = P.R() < 0.2; say(P, got ? `사흘 뒤 ${J(n.name, '이가')} 혼자 그 대목을 넘었다. 나를 보더니 괜히 으쓱했다.` : '지나쳤다. 그날 밤에도 연무장 구석에서 목검 소리가 났다.', 'muted'); yield* fx(P, [got ? 'bond+1' : 'bond-1'], n); } },
  ]);
});
// 고민의 실제 내용에 응답한다. 살생 경험은 확인된 경우에만 꺼낸다.
RP.confession=function(P){
 const list=[{t:'내가 가는 길이 맞는지 모르겠다',r:['답을 재촉하지 마시오. 무엇을 지키고 싶은지부터 함께 짚어 봅시다.','답을 재촉하지 마. 네가 지키고 싶은 것부터 같이 짚어 보자.','무엇을 지키고 싶으신지부터 들려주십시오. 함께 생각하겠습니다.']}];
 if((P.kills||0)>0)list.push({t:'사람을 벤 뒤로 잠이 얕다',r:['없던 일로 여기라 하지는 않겠소. 잠 못 이루는 밤이면 나를 찾아오시오.','잊으라고는 못 하겠다. 잠 안 오는 밤이면 나를 찾아와.','잊으시라는 말씀은 못 드리겠습니다. 잠 못 드시는 날에는 저를 찾아주십시오.']});
 if(P.hurt>0)list.push({t:'몸이 예전처럼 움직이지 않아 조급하다',r:['성한 척할 필요 없소. 오늘은 쉬고, 내일 할 수 있는 일부터 봅시다.','괜찮은 척하지 마. 오늘은 쉬고, 내일 할 수 있는 것부터 보자.','성한 척하지 않으셔도 됩니다. 내일 할 수 있는 일부터 함께 찾겠습니다.']});
 return pk(P,list);
};
// 옛 벗과 술. 불문에 든 사람과는 술상을 펴지 않는다
const dry = (P, n) => { const fid = n === P ? P.member && P.member.fid : n.fid, d = fid != null && I().facDef(fid); return !!(d && d.rel === '불'); };
reg('drink', 1.0, P => P.age >= 16 && !dry(P, P) && LIFE.BE.left(P, 'old_drink') ? P.bonds.filter(n => alive(n) && has(n, ['벗', '의형제']) && cool(P, n, 'drink', 2) && (n.age || 20) >= 16 && !dry(P, n)) : [], function* (P, f) {
  const lover = P.bonds.find(b => alive(b) && has(b, ['정인', '배우자']) && b !== f), sour = !!(lover && ['jealous', 'cold', 'feud'].includes((f.links || {})[lover.id]));
  const far = P.member && P.bonds.some(b => alive(b) && has(b, ['아버지', '어머니']) && ['letter', 'lost'].includes(b.contact));
  const worry = pk(P, [(P.kills || 0) > 0 && 'kill', P.hurt > 0 && 'hurt', far && 'home', P.realm >= 1 && P.realm <= 3 && 'slow', P.realm >= 5 && 'top', 'way'].filter(Boolean));
  if (LIFE.CONT && LIFE.CONT.contact(P, f) !== 'visit') return;
  S(P).nScene++;
  // 장면은 data/act_circle.js의 old_drink. 한 생에 같은 글이 다시 오지 않는다
  yield* LIFE.BE.act(P, 'old_drink', '옛 벗과 술', f, { sour, worry, need: P.R() < 0.4, old: P.year - (f.since ?? P.year) >= 5, fighter: P.realm >= 1 && (f.realm || 0) >= 1, cast: sour ? { lv: lover } : {}, label: sour ? { lv: lover.name } : {}, go: {
    all: function* () { RP.note(P, f, 'drink'); },
    tell: function* () { RP.note(P, f, 'confide', { me: true }); },
    ask: function* (c) { know(f); RP.note(P, f, 'confide', { me: false }); if (c.a.need) f.rpNeed = P.year; },
    side: function* () { bump(lover, 3); },
  } });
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
  const repayment=(n.mem||[]).filter(e=>e.k==='helpMe').at(-1);
  const text = `${n.name}. ${how ? `${how.replace(/「[^」]+」 일로 /, '').replace(/\.?$/, '.')} ` : ''}${repayment ? '그때 받은 도움을 아직 제대로 갚지 못했다.' : (n.iowe || 0) > 0 ? '그 사람에게 진 빚이 아직 남아 있다.' : '은혜를 입은 뒤로 제대로 찾아뵌 적이 없다.'}`;
  yield* scene(P, '은인에게 안부', text, n, [
    { t: '선물을 들고 직접 찾아간다', h: () => LIFE.ECON ? '' : i.money(c), w: 1, need: P => LIFE.ECON ? LIFE.ECON.canGift(P) : P.wealth >= c + 0.3, go: function* (P, n) { if (LIFE.ECON) { /* 짐에 든 것이나 가는 길에 산 것을 건넨다. 받았을 때만 빚을 던다 */ if ((yield* LIFE.ECON.gift(P, n, `${J(n.name, '이가')} 문밖까지 나와 맞았다. `)) && (n.iowe || 0) > 0) n.iowe--; yield* fx(P, ['bond+3'], n); return; } P.wealth -= c; const item = pk(P, ['좋은 술 한 병', '이름난 차 한 봉', '약재 한 꾸러미', '비단 한 필']); say(P, `${J(item, '을를')} 들고 찾아갔다. ${J(n.name, '이가')} 문밖까지 나와 맞았다. ${quote(P, n, ['이런 걸 왜 들고 왔소. …앉으시오.', '이런 걸 왜 들고 와. …앉아라.', '이런 걸 다… 앉으십시오.'])}`, 'ok'); if ((n.iowe || 0) > 0) n.iowe--; RP.note(P, n, 'gift', { item: item.replace(/ 한 .+$/, '') }); yield* fx(P, ['bond+8'], n); } },
    { t: '안부 서신을 보낸다', w: 0.8, go: function* (P, n) { { const up = (n.age || 30) >= P.age + 8, dn = (n.age || 30) <= P.age - 8, k = n.letN = (n.letN || 0) + 1; /* 아랫사람에게서도 「몸 아껴라」가 여섯 번 같은 글로 왔다(2026-12-16 정독) */
      const L = up ? ['"잘 지내니 됐다. 몸 아껴라."', '"네 글씨가 많이 늘었구나. 걱정은 접어 두마."', '"나는 그럭저럭 지낸다. 너나 끼니 거르지 마라."'] : dn ? ['"보내 주신 글, 몇 번이고 읽었습니다."', '"덕분에 잘 지냅니다. 한번 찾아뵙겠습니다."', '"요즘 배운 것을 적어 올립니다. 틀린 데가 있으면 짚어 주십시오."'] : ['"그쪽도 무탈하다니 다행이다. 언제 술이나 하자."', '"바쁘다더니 서신은 보내네. 반갑다."', '"여긴 별일 없다. 너도 별일 없기를."'];
      say(P, `${k === 1 ? '서신 한 장을 보냈다. 한 달 뒤 짧은 답이 왔다.' : pk(P, ['또 서신을 띄웠다. 답이 왔다.', '인편에 안부를 실어 보냈다. 돌아온 글은 짧았다.', '서신을 주고받은 지도 여러 해다. 이번 답은 이랬다.'])} ${L[(k - 1) % L.length]}`, 'bond'); } yield* fx(P, ['bond+2'], n); } },
  ]);
});
// 단골 객잔(고르는 자리는 몇 해에 한 번)
reg('inn', 0.4, P => { const n = innOf(P, false); return n && (n.bond || 0) >= 18 && cool(P, n, 'inn', 3) ? [n] : []; }, function* (P, n) {
  const i = I();
  const rm = Math.floor(P.R() * 3);
  const text = `${J(n.name, '이가')} 술을 따르다 말고 목소리를 낮췄다. ${quote(P, n, ['손님, 단골이니 하는 말인데…', '자네, 단골이니 하는 말인데…', '손님, 단골이시니 드리는 말씀인데요…'])} ${rm === 0 ? '요즘 밤마다 왈패들이 가게 앞에서 행패를 부린다고 한다.' : rm === 1 ? '이 고을에 낯선 무인들이 모여든다고 한다.' : '건넛집 노인이 귀한 물건을 내놓았다고 한다.'}`; /* 왈패 이야기가 아닌데 왈패와 싸우는 길이 열렸다(4차 검수 p11) */
  yield* scene(P, '단골 객잔', text, n, [
    { t: '주인의 근심을 덜어 준다', h: '싸움', w: 1, need: P => P.realm >= 1 && rm === 0, go: function* (P, n) { const f = i.makeNpc(P, '객잔 앞 왈패 우두머리', [-1, 0], { martial: true }); const r = yield* i.fightAsk(P, f, '객잔 앞의 왈패', { parley: true }); if (!P.alive) return; if (r && r.talked) { say(P, `왈패들이 돌아간 뒤 ${J(n.name, '이가')} 참았던 숨을 내쉬었다. "칼 한 번 안 뽑고 돌려보내다니."`, 'ok'); yield* fx(P, ['bond+6'], n); } else if (r && r.win) { say(P, `왈패들이 다시는 가게 앞에 오지 않았다. ${J(n.name, '이가')} 그 뒤로 술값을 받지 않으려 했다.`, 'ok'); n.owe = (n.owe || 0) + 1; RP.note(P, n, 'helped', { t: '객잔 앞의 왈패' }); yield* fx(P, ['bond+10'], n); } else { say(P, `왈패들에게 밀렸다. ${J(n.name, '이가')} 젖은 수건을 건넸다. "괜히 나 때문에…"`, 'ng'); yield* fx(P, ['bond+4'], n); } } },
    { t: '귀띔해 줘서 고맙다며 술값을 더 얹는다', w: 1, need: P => P.wealth >= 0.3, go: function* (P, n) { P.wealth -= 0.2; say(P, `엽전 몇 닢을 더 얹었다. ${J(n.name, '이가')} 웃으며 안주 한 접시를 더 내왔다.`, 'bond'); yield* fx(P, ['bond+3', 'grow:수읽기'], n); } },
    { t: '듣기만 하고 잔을 비운다', w: 0.6, go: function* (P, n) { say(P, '고개만 끄덕이고 잔을 비웠다.', 'muted'); } },
  ]);
});
// 인연끼리: 사부와 사숙의 해묵은 앙금
const link = (a, b, k) => { (a.links = a.links || {})[b.id] = k; (b.links = b.links || {})[a.id] = k; };
reg('elders', 0.35, P => { const T = master(P); if (!T || !sectLife(P) || P.age < 13 || !sameSect(P, T)) return []; const E = elders(P).find(e => !['friend', 'learn'].includes((e.links || {})[T.id]) && cool(P, e, 'elders', 5)); return E ? [E] : []; }, function* (P, E) {
  const T = master(P), why = pk(P, ['젊은 날 같은 여인을 마음에 두었다', '장문인 자리를 두고 갈라섰다', '한 사람이 비무에서 다른 사람의 팔을 다치게 했다', '돌아가신 사조의 비급 한 권이 사라졌다']);
  if (!(E.links || {})[T.id]) link(T, E, 'feud');
  const text = `사부 ${J(T.name, '과와')} ${E.role || '사숙'} ${J(E.name, '은는')} 같은 스승 밑에서 자랐다. 그런데 수십 년째 한 상에 앉지 않는다. 동문들 말로는 ${why}고 한다. 오늘 연무장에서 ${J(E.name, '이가')} 내 초식을 보다 혀를 찼다. "${T.name} ${(E.age || 0) > (T.age || 0) ? (T.sex === 'f' ? '사매' : '사제') : (T.sex === 'f' ? '사저' : '사형')} 버릇이 그대로구나."`;
  yield* scene(P, '어른들의 앙금', text, E, [
    { t: '사부의 칼을 두고 하는 말이냐고 맞선다', w: 0.8, go: function* (P, E) { link(T, E, 'feud'); say(P, `${J(E.name, '이가')} 눈썹을 치켜올렸다. 그날 저녁 사부가 나를 불렀다. 꾸중인 줄 알았는데 찻잔 하나를 더 놓았다.`, 'muted'); yield* fx(P, ['bond-6'], E); bump(T, 6); } },
    { t: '두 분 사이를 잇는 다리가 되어 본다', h: '언변. 여러 해가 걸린다', w: 0.9, go: function* (P, E) { const n0 = (T.rpBridge = (T.rpBridge || 0) + 1); if (ok(P, '언변', 62 - n0 * 6)) { link(T, E, n0 >= 2 ? 'learn' : 'cold'); say(P, n0 >= 2 ? `사부의 생일날, ${J(E.name, '이가')} 처음으로 산문 위 처소에 올라왔다. 두 분은 말없이 바둑만 두었다. 판이 끝나자 사부가 말했다. "…네 수는 여전히 느리구나." ${J(E.name, '이가')} 웃었다.` : `${E.role || '사숙'}의 말을 사부께, 사부의 말을 ${E.role || '사숙'}께 조금씩 덜어 전했다. 아직 한자리에 앉지는 않지만, 서로의 안부는 묻기 시작했다.`, 'ok'); if (n0 >= 2) I().addAch(P, '앙금을 잇다'); yield* fx(P, ['bond+5'], E); bump(T, 3); } else { say(P, `"어린 것이 끼어들 일이 아니다." 두 분 다 같은 말을 했다. 그것만은 닮았다.`, 'ng'); yield* fx(P, ['bond-2'], E); } } },
    { t: '못 들은 척 칼을 고쳐 잡는다', w: 0.6, go: function* (P, E) { say(P, `못 들은 척 같은 초식을 다시 했다. ${J(E.role && E.role.length <= 3 ? E.role : '어른', '이가')} 한 번 더 보고 갔다.`, 'muted'); } },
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
const pairOf = P => { const l = P.bonds.find(b => alive(b) && has(b, ['정인', '배우자'])); return [P.bonds.find(b => b !== l && alive(b) && has(b, ['벗', '의형제']) && !has(b, ['정인', '배우자'])), l]; }; // 벗이었다가 배우자가 된 사람을 저 자신과 만나게 하지 않는다
reg('pair', 0.3, P => { const [f, l] = pairOf(P); return f && l && cool(P, f, 'pair', 6) && !(f.links || {})[l.id] ? [f] : []; }, function* (P, f) {
  const l = P.bonds.find(b => alive(b) && has(b, ['정인', '배우자']));
  // 어릴 적을 모르는 벗이 어릴 적 얘기를 꺼내지 않는다(원장 L-A043)
  const text = `${J(f.name, '과와')} ${J(l.name, '이가')} 처음으로 한자리에 앉았다. ${J(f.name, '이가')} ${f.since != null && f.since - (P.year - P.age) < 15 ? '내 어릴 적' : '나와 처음 만났을 적'} 실수담을 꺼내자 ${J(l.name, '이가')} ${P.R() < 0.5 ? '웃음을 참지 못했다' : '나를 흘깃 보았다'}.`;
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
  // 사문 안: 식당·연무장 잡담
  if (sectLife(P) && P.R() < 0.45) {
    /* 방장·장문인 같은 어른은 식당 잡담(장로님 기분, 국숫집)을 건네지 않는다. 어른은 함께 겪은 일을 말할 때만, 잡담은 사형제만(2026-12-15 정독: 방장 지혜 대사가 열한 살 삼대제자에게 「집법당 장로님 기분 안 좋으시더라」) */
    const sb = sibs(P), l = sb.concat(elders(P).filter(x => !/방장|장문|태상|원로|가주/.test(x.role || ''))); if (l.length) {
      let n = pk(P, l), e = pickMem(P, n, true);
      if (!e && !sb.includes(n)) { if (!sb.length) return; n = pk(P, sb); e = pickMem(P, n, true); }
      const useMem = !!(e && (P.R() < 0.7 || !sb.includes(n))); let gi = -1; if (!useMem) { if (s.gosY && P.year - s.gosY < 3) return; const gk = s.gosK || (s.gosK = {}), free = [0, 1, 2, 3].filter(k => gk[k] == null || P.year - gk[k] >= 20); if (!free.length) return; gi = pk(P, free); gk[gi] = P.year; s.gosY = P.year; } /* 같은 화제(장로님 기분)는 스무 해 안에 다시 꺼내지 않는다(2026-12-21: 한 생에 네 번 같은 말) */ /* 기억 없는 잡담(장로님 기분·국숫집)은 세 해에 한 번(2026-12-20 정독: 한 생에 일곱 번) */
      const mine = !useMem && LIFE.NV ? LIFE.NV.line(P, n, '마주침') : ''; if (mine) { say(P, mine, 'bond'); bump(n, 1); RP.saw(P, n); s.nFlavor++; return; } // 성격에 맞는 말이 있으면 뻔한 잡담 대신 그것을
      const where = pk(P, ['저녁 공양 자리에서', '물 길러 가는 길에', '연무장 가 그늘에서', '장경각 계단에서']);
      const line = useMem ? (e.r = (e.r || 0) + 1, e.ry = P.year, s.nMem++, ln(P, n, KIND[e.k].q(e))) : ln(P, n, [['오늘 집법당 장로님 기분이 안 좋으시오. 조심하시오.', '오늘 집법당 장로님 기분 안 좋으시더라. 조심해.', '오늘 집법당 장로님 기분이 안 좋으십니다.'], ['아랫마을에 새 국숫집이 생겼다더군.', '아랫마을에 국숫집 새로 생겼대.', '아랫마을에 국숫집이 새로 생겼답니다.'], ['요즘 잠이 안 오오. 벽 하나가 안 넘어가서.', '요즘 잠이 안 온다. 벽 하나가 안 넘어가.', '요즘 잠이 안 옵니다. 벽 하나가 안 넘어가서요.'], ['다음 달에 대비무가 있다던데, 들었소?', '다음 달에 대비무 있다던데, 들었냐?', '다음 달에 대비무가 있다던데요.']][gi]);
      say(P, `${where} ${relWord(n) || '동문'} ${J(n.name, '이가')} 말을 걸었다. <i class="say-by" data-by="${n.name}"></i>"${line}"`, 'bond'); /* 「옥학 진인이」처럼 이름에 띄어쓰기가 있으면 대화창이 「진인」만 화자로 잡았다(2026-12-14 사용자 스크린샷). 화자를 숨은 표시로 넘긴다 */ bump(n, 1); RP.saw(P, n); s.nFlavor++;
      return;
    }
  }
  // 단골 객잔
  if (!i.orgBound(P) && P.age >= 16 && P.R() < 0.35) {
    const n = innOf(P, true); if (n) {
      n.rpInnN = (n.rpInnN || 0) + 1; bump(n, 2); s.nFlavor++;
      const first = n.rpInnN === 1, mine = !first && LIFE.NV ? LIFE.NV.line(P, n, '마주침') : '';
      say(P, mine || (first ? `${i.placeName(P.place)}에 머무는 동안 자주 가는 객잔이 생겼다. 주인 ${J(n.name, '은는')} 두 번째부터 내 자리를 비워 두었다.` : `${i.placeName(P.place)}의 단골 객잔. ${J(n.name, '이가')} 묻지도 않고 ${P.age < 20 ? '국수' : pk(P, ['데운 술', '따뜻한 국밥', '늘 먹던 안주'])}부터 내왔다. "${ln(P, n, pk(P, [['이번엔 오래 안 보이더니.', '이번엔 오래 안 보이더니.', '이번엔 오래 안 보이셨습니다.'], ['요즘 이 고을에 칼 찬 사람이 부쩍 늘었소.', '요즘 이 고을에 칼 찬 사람이 부쩍 늘었다.', '요즘 이 고을에 칼 찬 손님이 부쩍 늘었습니다.'], ['손님 자리는 늘 비워 두오.', '자네 자리는 늘 비워 두네.', '손님 자리는 늘 비워 둡니다.'], ['지난번에 두고 간 우산, 말려 두었소.', '지난번에 두고 간 우산, 말려 두었다.', '지난번에 두고 가신 우산, 말려 두었습니다.'], ['딸아이가 시집을 갔소. 그날 술이 한 동이 남았소.', '딸아이가 시집을 갔다. 그날 술이 한 동이 남았어.', '딸아이가 시집을 갔습니다. 그날 술이 한 동이 남았습니다.'], ['국 맛이 달라졌거든 말해 주시오. 숙수가 바뀌었소.', '국 맛이 달라졌거든 말해라. 숙수가 바뀌었다.', '국 맛이 달라졌거든 말씀해 주십시오. 숙수가 바뀌었습니다.'], ['그 앞에 앉던 노인은 겨울을 못 넘겼소.', '그 앞에 앉던 노인은 겨울을 못 넘겼다.', '그 앞에 앉던 노인은 겨울을 못 넘겼습니다.']].filter((x, k, l) => k === (n.rpInnN + n.id) % l.length)))}"`), 'bond');
      RP.saw(P, n); if (n.rpInnN >= 4) i.addAch(P, '단골');
      return;
    }
  }
  // 원수의 그림자
  const foe = P.bonds.find(b => alive(b) && has(b, ['원수']) && P.year - (b.met ?? b.since ?? P.year) >= 2);
  if (foe && P.R() < 0.18) { s.nFlavor++; say(P, `${pk(P, ['장터 인파 사이로', '나루터 건너편에', '객잔 이층 창가에'])} ${J(foe.name, '을를')} 닮은 얼굴이 스쳤다. 다시 보았을 때는 없었다. ${pk(P, ['그날 일을 아직 잊지 않았을 것이다.', '그 뒤로 며칠 동안 잠자리에서도 칼을 곁에 두었다.', '누군가 내 뒤를 묻고 다닌다는 말이 들렸다.'])}`.replace(`${foe.name}을`, J(foe.name, '을를')), 'ng'); }
}

// ---------- 3. 먼저 다가오는 사람 ----------
const APP = [];
const app = (k, w, find, run) => APP.push({ k, w, find, run });
const warm = (P, min) => P.bonds.filter(n => alive(n) && (n.bond || 0) >= min && (n.rels || []).length && !has(n, ['원수', '습격자']) && (n.age || 20) >= 14 && !(n.cut && n.cut.m === 'hostile'));
// 처음 보는 갈래가 남은 사람에게서만 온다. 장면과 고른 뒤의 글은 data/act_deep.js
const left = (P, id, arg) => G.ACT_LEFT(P, id, arg);
app('favor', 1, P => P.age >= 15 ? warm(P, 20).filter(n => cool(P, n, 'favor', 3) && left(P, 'px_favor', { cast: { n }, can: P.wealth >= 0.8 })) : [], function* (P, n) {
  if (LIFE.CONT && LIFE.CONT.contact(P, n) !== 'visit') return;
  const i = I(), c = Math.max(0.5, Math.round(P.wealth * 0.06 * 100) / 100); S(P).nApproach++;
  yield* LIFE.ACT.run(P, { id: 'px_favor', n: '찾아온 부탁', arg: { cast: { n }, can: P.wealth >= c + 0.3, costT: i.money(c), done: (k, t) => {
    if (k === 'helped') { if (t === '약값') P.wealth -= c; n.owe = (n.owe || 0) + 1; RP.note(P, n, 'helped', { t }); } else if (k === 'tried') RP.note(P, n, 'event', { t: '들어주려 했던 부탁' }); else RP.note(P, n, 'refused', { t });
  } } }, P.month);
  RP.saw(P, n);
});
const ELDER = (P, n) => has(n, ['아버지', '어머니', '스승', '사부', '사문 어른', '조부모', '장인어른']) || (n.age || 30) >= P.age + 18;
app('counsel', 0.8, P => P.age >= 15 ? warm(P, 40).filter(n => cool(P, n, 'counsel', 3) && !has(n, ['배우자'])) : [], function* (P, n) { /* 한집 사는 배우자는 밤늦게 찾아오지 않는다(2026-12-08 QA: 아내가 '혼처가 정해졌다'며 찾아왔다) */
  const w = ELDER(P, n) ? pk(P, ['몸이 예전 같지 않다', '젊은 날 저지른 일이 요즘 자꾸 꿈에 나온다', '옛 벗 하나와 의가 상했는데 먼저 손을 내밀 수가 없다', '가진 것을 누구에게 물려줘야 할지 모르겠다'])
    : pk(P, [...((n.age || 20) < 30 && !has(n, ['배우자', '옛 배우자']) && !n.spouse ? ['혼처가 정해졌는데 마음이 내키지 않는다'] : []), '지금 있는 곳을 떠날까 한다', ...((n.age || 20) < 40 ? ['아버지와 크게 다퉜다'] : []), '스스로 재주가 없는 것 같다', '빚진 사람을 배신해야 할 처지다']);
  /* 털어놓는 말의 끝도 말씨에 맞춘다(2026-12-08 UI QA: '내키지 않는다. 여쭐 데가 없어서 왔습니다.') */
  const END = [[/않는다$/, '않소', '않습니다'], [/나온다$/, '나오오', '나옵니다'], [/없다$/, '없소', '없습니다'], [/한다$/, '하오', '합니다'], [/다퉜다$/, '다퉜소', '다퉜습니다'], [/처지다$/, '처지요', '처지입니다'], [/모르겠다$/, '모르겠소', '모르겠습니다'], [/같다$/, '같소', '같습니다']];
  const wEnd = k => { for (const [re, hao, hap] of END) if (re.test(w)) return w.replace(re, k ? hap : hao); return w; };
  const kinW = ['어머니', '아버지', '할머니', '할아버지'].find(r => has(n, [r])) /* 한집에 사는 어머니가 「밤늦게 찾아왔다」(2026-12-16 정독) */;
  const text = `${kinW ? `밤늦게 ${J(kinW, '이가')} 내 방에 들어와 앉았다.` : `밤늦게 ${J(named(n), '이가')} 찾아왔다.`} 한참 머뭇거리다 입을 열었다. ${quote(P, n, [`…${wEnd(0)}. 누구한테 말할 데가 없어 왔소.`, `…${w}. 너 말고 말할 데가 없다.`, `…${wEnd(1)}. 여쭐 데가 없어서 왔습니다.`])}`;
  yield* scene(P, '털어놓는 밤', text, n, [
    { t: '끝까지 들어 준다', w: 1.3, go: function* (P, n) { know(n); RP.note(P, n, 'confide', { me: false }); say(P, `말을 끊지 않고 들었다. 등잔 기름이 다 닳았다. 돌아가는 ${n.name}의 걸음이 올 때보다 가벼웠다.`, 'bond'); yield* fx(P, ['bond+6'], n); } },
    { t: '내 생각을 솔직하게 말한다', h: '언변', w: 0.9, go: function* (P, n) { if (ok(P, '언변', 50, (n.bond || 0) / 10)) { RP.note(P, n, 'confide', { me: false }); say(P, `"내가 보기엔…" 한참을 이야기했다. ${J(n.name, '이가')} 고개를 끄덕였다. ${quote(P, n, ['…그 말이 듣고 싶었나 보오.', '…그 말이 듣고 싶었나 보다.', '…그 말씀이 듣고 싶었나 봅니다.'])}`, 'ok'); yield* fx(P, ['bond+8'], n); } else { RP.note(P, n, 'quarrel', { t: '건넨 충고' }); say(P, `말이 지나쳤다. ${J(n.name, '이가')} 얼굴을 굳히고 일어섰다. ${quote(P, n, ['위로를 바란 거였소.', '위로해 달라는 거였다.', '위로를 바란 거였습니다.'])}`, 'ng'); yield* fx(P, ['bond-3'], n); } } },
    { t: '피곤하다며 돌려보낸다', w: 0.3, go: function* (P, n) { RP.note(P, n, 'refused', { t: '털어놓으러 온 밤' }); say(P, `${J(n.name, '이가')} 미안하다며 돌아갔다. 그 뒤로 한동안 찾아오지 않았다.`, 'muted'); yield* fx(P, ['bond-4'], n); } },
  ], 'approach');
});
app('borrow', 0.6, P => P.wealth >= 3 && P.age >= 16 ? warm(P, 15).filter(n => cool(P, n, 'borrow', 5) && !n.debt && !has(n, ['스승', '사부', '아버지', '어머니', '배우자', '자식'])) : [], function* (P, n) { /* 한 살림인 짝·자식은 돈을 꾸러 오지 않는다(2026-12-16 1배 QA: 아내가 「석 달이면 갚겠어요」) */
  const i = I(), v = Math.max(1, Math.round(P.wealth * 0.12));
  const text = `${J(named(n), '이가')} 머뭇거리다 말을 꺼냈다. ${quote(P, n, [`${i.money(v)}만 빌려줄 수 있겠소? 석 달이면 갚겠소.`, `${i.money(v)}만 빌려줄 수 있냐? 석 달이면 갚는다.`, `${i.money(v)}만 빌려주실 수 있겠습니까? 석 달이면 갚겠습니다.`])}`;
  yield* scene(P, '돈을 빌리러 온 사람', text, n, [
    { t: '빌려준다', h: i.money(v), w: 1, go: function* (P, n) { P.wealth -= v; n.debt = v; n.debtY = P.year; RP.note(P, n, 'lend', { v }); say(P, `돈을 건넸다. ${J(n.name, '이가')} 두 손으로 받았다.`, 'bond'); yield* fx(P, ['bond+5'], n); } },
    { t: '절반만 빌려준다', h: i.money(v / 2), w: 0.6, go: function* (P, n) { P.wealth -= v / 2; n.debt = v / 2; n.debtY = P.year; RP.note(P, n, 'lend', { v: v / 2 }); say(P, `절반만 건넸다. ${J(n.name, '이가')} 잠깐 굳었다가 고맙다고 했다.`, 'bond'); yield* fx(P, ['bond+1'], n); } },
    { t: '돈 거래는 하지 않는다', w: 0.6, go: function* (P, n) { RP.note(P, n, 'refused', { t: '돈 부탁' }); say(P, `"돈이 끼면 사람을 잃는다." ${J(n.name, '이가')} 쓴웃음을 지었다.`, 'muted'); yield* fx(P, ['bond-6'], n); } },
  ], 'approach');
});
app('challenge', 0.7, P => P.realm >= 1 && P.age >= 15 && !(P.hurt > 0) ? P.bonds.filter(n => alive(n) && !(n.hurt > 0) && (n.realm || 0) >= 1 && Math.abs((n.realm || 0) - P.realm) <= 1 && has(n, ['맞수', '사형', '사저', '사제', '사매', '벗', '동문']) && cool(P, n, 'challenge', 2) && !has(n, ['원수'])) : [], function* (P, n) {
  const op = opener(P, n);
  const text = `${J(named(n), '이가')} 연무장으로 나를 찾아왔다. ${op || ''} ${askSpar(P, n, ['한 수 청하오. 요즘 손이 근질거려서.', '한판 붙자. 요즘 손이 근질근질하다.', '한 수 가르침을 청합니다.'])}`.replace(/  +/g, ' ');
  yield* scene(P, '비무 신청', text, n, [
    { t: '받는다', h: '비무', w: 1.5, go: function* (P, n) { yield* spar(P, n, '비무 신청'); yield* fx(P, ['bond+2'], n); } },
    { t: '다음으로 미룬다', w: 0.4, go: function* (P, n) { RP.note(P, n, 'refused', { t: '비무 신청' }); say(P, `${J(n.name, '이가')} 칼을 어깨에 걸쳤다. "다음엔 빼지 마라."`, 'muted'); yield* fx(P, ['bond-1'], n); } },
    // 2026-12-09 선택지 세분화: 이름이 났으면 판을 키울 수 있고, 다쳤으면 목검으로 낮출 수 있다
    { t: '구경꾼을 모아 판을 키운다', h: '이기든 지든 이름이 오르내릴 것이다', w: 0.3, need: P => I().stageOf(P.fame || 0) >= 1, go: function* (P, n) { yield* spar(P, n, '비무 신청'); I().addFame(P, 12); say(P, '장터 사람들까지 몰려와 둘러섰다. 그날 일은 며칠 동안 이 고을 술자리의 안줏거리였다.', 'muted'); yield* fx(P, ['bond+1'], n); } },
    { t: '다친 데가 나을 때까지 목검으로만 하자고 한다', w: 0.3, need: P => (P.hurt || 0) > 0, go: function* (P, n) { say(P, `${J(n.name, '이가')} 내 붕대를 보고 웃었다. "그럼 나도 왼손만 쓰지." 목검 끝이 몇 번 오가고 둘 다 웃으며 내려놓았다.`, 'bond'); yield* fx(P, ['bond+3'], n); } },
  ], 'approach');
});
app('apology', 1.2, P => !LIFE.BE.left(P, 'sorry_come') || S(P).sorryY > P.year - 3 ? [] /* 해마다 누가 사과하러 오지 않게 세 해는 띄운다 */ : P.bonds.filter(n => alive(n) && (n.age || 20) >= 10 && (n.rels || []).length && !has(n, ['원수', '습격자']) && !(n.cut && n.cut.m === 'hostile') && cool(P, n, 'apology', 4) && ((n.bond || 0) < 0 || (n.mem || []).some(e => e.k === 'quarrel' && !/떠넘긴/.test(e.t || '') && P.year - e.y <= 3))), function* (P, n) {
  // 사파·마교 안에서는 사과에도 까닭이 붙는다(2026-12-14 사용자: 사파 마교가 다들 너무 착하다). 사파는 셈, 마교는 강자존
  const same = sameSect(P, n), dk = (f => f && same && (f.t === '사' || f.t === '마') ? f.t : null)(myFac(P));
  if (LIFE.CONT && LIFE.CONT.contact(P, n) !== 'visit') return;
  S(P).nApproach++;
  S(P).sorryY = P.year;
  const heal = (lo, d) => { n.bond = Math.max(n.bond || 0, lo) + d; RP.note(P, n, 'reconcile'); };
  // 장면은 data/act_circle.js의 sorry_come
  yield* LIFE.BE.act(P, 'sorry_come', '사과하러 온 사람', n, { dk, same, kin: has(n, ['가족', '형제자매', '사촌']), foe: has(n, ['악연']), elder: has(n, ['스승', '사백', '사숙', '아버지', '어머니', '장인', '장모', '시아버지', '시어머니']) || (n.age || 0) >= P.age + 15,
    grown: P.age >= 15 && (n.age || 20) >= 16, table: P.age >= 16 && (n.age || 20) >= 16 && (P.wealth || 0) >= 1, label: { who: named(n) }, go: {
      yes: function* () { heal(5, 6); }, table: function* () { P.wealth = Math.max(0, P.wealth - 0.3); heal(5, 10); }, why: function* () { heal(0, 8); },
    } });
});
app('confess', 0.25, P => P.age < 15 ? [] : warm(P, 25).filter(n => has(n, ['사형', '사저', '사제', '사매', '벗', '동문']) && !n.rpConfess && P.year - (n.met ?? n.since ?? P.year) >= 3 && left(P, 'px_confess', { cast: { n } })), function* (P, n) {
  if (LIFE.CONT && LIFE.CONT.contact(P, n) !== 'visit') return;
  n.rpConfess = P.year; S(P).nApproach++;
  yield* LIFE.ACT.run(P, { id: 'px_confess', n: '뒤늦은 고백', arg: { cast: { n }, done: k => { if (k === 'forgive') { n.owe = (n.owe || 0) + 1; RP.note(P, n, 'reconcile'); } else if (k === 'cut') RP.note(P, n, 'wronged', { t: '털어놓은 옛 배신' }); } } }, P.month);
  RP.saw(P, n);
});
app('match', 0.5, P => { if (P.age < 18 || P.age > 34 || (LIFE.CN && !LIFE.CN.open(P)) || (P.spouse && P.spouse.alive !== false) || P.bonds.some(b => alive(b) && has(b, ['정인', '정혼자', '마음에 둔 사람'])) || (S(P).matchY > P.year - 4) || (LIFE.SOC && LIFE.SOC.mourning && LIFE.SOC.mourning(P))) return []; return warm(P, 30).filter(n => (n.age || 30) >= P.age + 8 || has(n, ['어머니', '아버지', '스승', '벗'])); }, function* (P, n) {
  S(P).matchY = P.year; const i = I();
  const who = P.sex === 'f' ? pk(P, ['이웃 고을 의원 댁 둘째 아들', '표국 표두의 아들', '서당 훈장의 맏아들']) : pk(P, ['이웃 고을 의원 댁 셋째 딸', '포목점 주인의 딸', '표국 국주의 조카딸']);
  const text = `${J(named(n), '이가')} 은근히 말을 꺼냈다. ${quote(P, n, [`${who}이 참하다더군. 한번 만나 보지 않겠소?`, `${who}이 참하다더라. 한번 만나 볼래?`, `${who}이 참하답니다. 한번 만나 보시겠습니까?`])}`;
  yield* scene(P, '혼담', text, n, [
    { t: '만나 본다', h: '풍모', w: 0.9, go: function* (P, n) { const m = i.makeNpc(P, who, [-3, 0], { band: [0, 1] }); m.sex = P.sex === 'f' ? 'm' : 'f'; m.age = Math.max(16, P.age - 3 + Math.floor(P.R() * 6)); if (ok(P, '풍모', 50)) { i.meet(P, m, '마음에 둔 사람'); m.bond = 22; m.heart = Math.max(m.heart || 0, 0.4); say(P, `찻집에서 처음 마주 앉았다. ${J(m.name, '이가')} 찻잔을 든 채 몇 번이고 나를 훔쳐보았다. 헤어질 때 다음 장날을 먼저 말한 것은 그쪽이었다.`, 'ok'); } else { i.meet(P, m, '아는 사람'); m.bond = 6; say(P, `${J(m.name, '과와')} 마주 앉았지만 이야기가 이어지지 않았다. 찻잔만 두 번 비웠다.`, 'muted'); } RP.note(P, n, 'helpMe', { t: '혼담' }); yield* fx(P, ['bond+3'], n); } },
    { t: '아직은 생각이 없다며 사양한다', w: 0.8, go: function* (P, n) { say(P, `${J(n.name, '이가')} 혀를 찼다. ${quote(P, n, ['나이는 기다려 주지 않소.', '나이는 기다려 주지 않는다.', '나이는 기다려 주지 않습니다.'])}`, 'muted'); } },
  ], 'approach');
});
// 인연끼리의 앙금이 나를 찾아온다(링크가 있는 두 사람)
app('complain', 0.6, P => P.age < 14 ? [] : P.bonds.filter(a => alive(a) && (a.bond || 0) >= 15 && Object.entries(a.links || {}).some(([id, k]) => ['feud', 'jealous', 'cold'].includes(k) && P.bonds.some(b => b.id === +id && alive(b)))).filter(a => cool(P, a, 'complain', 3)), function* (P, A) {
  const [id, k] = Object.entries(A.links).find(([id, k]) => ['feud', 'jealous', 'cold'].includes(k) && P.bonds.some(b => b.id === +id && alive(b)));
  const B = P.bonds.find(b => b.id === +id);
  const text = `${J(named(A), '이가')} 찾아와 ${named(B)} 이야기를 꺼냈다. ${quote(P, A, [`${k === 'jealous' ? '요즘 그 사람 곁에만 있다면서요.' : `${J(B.name, '이가')} 또 내 일을 막았소.`} 대체 누구 편이오?`, `${k === 'jealous' ? '요즘 그 사람 곁에만 있다며.' : `${J(B.name, '이가')} 또 내 일을 막았다.`} 너 누구 편이냐?`, `${k === 'jealous' ? '요즘 그분 곁에만 계신다면서요.' : `${B.name} 님이 또 제 일을 막았습니다.`} 누구 편이십니까?`]).replace(`${J(B.name, '이가')} 또`, `${J(B.name, '이가')} 또`)}`;
  yield* scene(P, '두 사람 사이에서', text, A, [
    { t: `${A.name}의 편을 든다`, w: 0.8, go: function* (P, A) { bump(A, 5); bump(B, -5); RP.note(P, B, 'quarrel', { t: `${A.name}의 편을 든 일` }); say(P, `${J(A.name, '이가')} 그제야 얼굴을 폈다. 그 말은 ${B.name}의 귀에도 들어갔을 것이다.`, 'muted'); } },
    { t: `${J(B.name, '을를')} 감싼다`.replace(`${B.name}을`, J(B.name, '을를')), w: 0.7, go: function* (P, A) { bump(A, -4); bump(B, 3); RP.note(P, A, 'quarrel', { t: `${J(B.name, '을를')} 감싼 일` }); say(P, `${J(A.name, '이가')} 말없이 나를 보다 돌아섰다.`, 'muted'); } },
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
  const ms = (n.mem || []).filter(x => x.k === 'helped' || x.k === 'taught'), e = ms.filter(x => !x.rep).pop() || ms.pop(); if (!e) return false; e.rep = 1; /* 갚을 일이 기억에 없으면 「그때 진 빚」을 꺼내지 않는다(2026-12-20 출신별 정독: 원수·초면이 빚을 갚으러 왔다) */
  const again = (n.rpRepN = (n.rpRepN || 0) + 1) >= 2; // 두 번째로 갚으러 올 때는 같은 말을 되풀이하지 않는다
  const lead = again ? `${J(named(n), '이가')} 또 찾아왔다. ${quote(P, n, pk(P, [['그 일은 한 번으로 갚을 일이 아니오.', '그 일은 한 번으로 갚을 게 아니지.', '그 일은 한 번으로 갚을 일이 아닙니다.'], ['지난번 것으로는 내 마음이 편치 않소.', '지난번 걸로는 내 마음이 안 편하다.', '지난번 것으로는 제 마음이 편치 않습니다.']]))}` : `${J(named(n), '이가')} 찾아왔다. ${quote(P, n, [`그때 진 빚은 잊지 않았소.`, `그때 진 빚, 잊지 않았다.`, `그때 입은 은혜는 잊지 않았습니다.`])}`; /* 말 속에 사건 제목(「다친 동료」)을 넣지 않는다(2026-12-08 UI QA) */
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
  { k: 'guide', t: '함께 수련하며 내가 아는 것을 가르친다', need: (P,n) => P.arts.length>0 && P.realm>=(n.realm||0) && P.age>=12 && P.hurt<2 },
  { k: 'teach', t: '가르침을 청한다', need: (P, n) => (n.realm || 0) >= 1 && P.arts.length > 0 },
  { k: 'spar', t: '비무를 청한다', need: (P, n) => (n.realm || 0) >= 1 && P.realm >= 1 && P.age >= 12 && (P.hurt || 0) < 2 && !has(n, ['아버지', '어머니', '배우자']) },
  { k: 'gift', t: '가진 것을 내준다', need: (P, n) => !!LIFE.ECON && (LIFE.ECON.canGift(P) || !!(LIFE.GV && LIFE.GV.can(P, n))) }, // 가벼운 선물부터 병장기·땅·돈·영약·무공까지(v2/engine/systems/giving.js)
  { k: 'ask', t: '부탁을 한다', need: (P, n) => (n.bond || 0) >= 30 },
  { k: 'confide', t: '속을 털어놓는다', need: (P, n) => (n.bond || 0) >= 25 && P.age >= 14 },
  // 관계마다 다른 동사(v3 설계 5.1). 그 관계가 있을 때만 보인다.
  { k: 'errand', t: '심부름을 자청한다', need: (P, n) => has(n, ['스승', '사부']) && P.age >= 10 && P.age < 40 },
  { k: 'past', t: '스승의 지난 일을 여쭙는다', need: (P, n) => has(n, ['스승', '사부']) && (n.bond || 0) >= 40 && P.age >= 15 && !n.rpPast },
  { k: 'drink', t: '술자리를 연다', need: (P, n) => has(n, ['벗', '의형제', '맞수', '사형', '사제', '사저', '사매', '동문']) && P.age >= 16 && P.wealth >= 0.3 },
  { k: 'job', t: '함께 일거리를 찾아 나선다', need: (P, n) => has(n, ['벗', '의형제']) && P.age >= 16 && P.realm >= 1 && (n.realm || 0) >= 1 && (P.hurt || 0) < 2 },
  { k: 'repay', t: '진 빚을 갚으러 간다', need: (P, n) => (n.iowe || 0) > 0 && P.wealth >= 0.6 },
  { k: 'forgive', t: '내게 진 빚은 잊으라 한다', need: (P, n) => (n.owe || 0) > 0 },
  { k: 'reward', t: '수고에 상을 내린다', need: (P, n) => !LIFE.GV && has(n, ['수하', '제자']) && P.wealth >= 0.6 },
  { k: 'probe', t: '넌지시 속을 떠본다', need: (P, n) => has(n, ['수하', '제자']) && P.age >= 16 },
  { k: 'greet', t: '문안을 드린다', need: (P, n) => has(n, ['아버지', '어머니', '할아버지', '할머니', '의부', '의모']) },
  { k: 'support', t: '집에 돈을 보탠다', need: (P, n) => has(n, ['아버지', '어머니']) && P.age >= 15 && P.wealth >= 1 },
  // 제자·배우자·정인에게만 있는 동사(v3 설계 5.1, 2026-12-16 행동판과 함께)
  { k: 'lesson', t: '제자를 붙잡고 가르친다', need: (P, n) => has(n, ['제자']) && P.realm > (n.realm || 0) && P.arts.length > 0 },
  { k: 'test', t: '제자의 실력을 시험한다', need: (P, n) => has(n, ['제자']) && (n.realm || 0) >= 1 && (P.hurt || 0) < 2 },
  { k: 'home', t: '집안일을 의논한다', need: (P, n) => has(n, ['배우자']) },
  { k: 'woo', t: '마음을 전한다', need: (P, n) => !!LIFE.CN && LIFE.CN.canWoo(P, n) },
  { k: 'cutoff', t: '이제 서로 발길을 끊자고 말한다', need: (P, n) => !!LIFE.CN && LIFE.CN.canCut(P, n) },
  { k: 'date', t: '만나러 간다', need: (P, n) => has(n, ['정인', '마음에 둔 사람', '혼약']) && P.age >= 15 && !!I().loveStep && n.dateY !== P.year },
];
// 원수에게만 있는 동사. 원수는 「찾아가 이야기」를 하지 않는다(canVisit이 막는다). 대신 이 셋만 있다
const FOE_ACTS = [
  { k: 'duel', t: '결투장을 보낸다', need: P => P.age >= 16 && P.realm >= 1 && (P.hurt || 0) < 2 },
  { k: 'mend', t: '화해를 청한다', need: P => P.age >= 16 },
  { k: 'dig', t: '뒤를 캔다', need: P => P.age >= 16 },
];
RP.canFace = (P, n) => !!(P && n && alive(n) && P.alive && P.age >= 16 && has(n, ['원수']) && !n.beast && !P.jail && !P.captivity && (!LIFE.V3 || LIFE.V3.canGo(P)) && (!LIFE.V3 || !LIFE.V3.castWhy(P, n)));
const FOE_DO = {
  duel: function* (P, n) {
    say(P, `${n.name}에게 결투장을 보냈다. ${pk(P, ['자리는 고을 밖 둑길, 때는 보름.', '자리는 버려진 사당 앞마당, 때는 새벽.', '자리는 나루 건너 모래톱, 때는 해 질 녘.'])}`, 'act');
    const nat = LIFE.BOARD ? LIFE.BOARD.nature(n) : '중용';
    if (nat === '중용' && (n.realm || 0) < P.realm && P.R() < 0.5) { say(P, `${J(n.name, '은는')} 나오지 않았다. 대신 사람을 보내 다른 고을로 떠났다는 말을 전했다. 비겁하다는 소문이 돌았다.`, 'muted'); n.fled = P.year; return; }
    yield* I().fightAsk(P, n, '결투', { lethal: true, why: '묵은 원한' });
  },
  mend: function* (P, n) {
    const nat = LIFE.BOARD ? LIFE.BOARD.nature(n) : '중용';
    const W = { 강직: ['먼저 내 잘못을 인정했다', '풍모', 55], 인선: ['진심으로 사과했다', '풍모', 35], 중용: ['그간의 손해를 물어 주겠다고 했다', '지략', 45], 반골: ['술 한 상을 차려 놓고 불렀다', '풍모', 50], 유아: ['값을 치르겠다고 했다', '지략', 60] }[nat];
    if (nat === '유아' || nat === '중용') P.wealth = Math.max(0, P.wealth - Math.max(0.5, Math.round(P.wealth * 0.08 * 100) / 100));
    if (ok(P, W[1], W[2])) { n.rels = n.rels.filter(x => !['원수', '숙적'].includes(x)); if (!n.rels.includes('아는 사람')) n.rels.push('아는 사람'); n.bond = Math.max(n.bond || 0, 0); if (n.cut && n.cut.m === 'hostile') n.cut = null;
      say(P, `${n.name}에게 ${W[0]}. ${J(n.name, '이가')} 한참 말이 없다가 ${nat === '강직' ? '고개를 끄덕였다. "말로 한 것은 지키시오."' : nat === '유아' ? '받을 것을 받고 나서야 손을 내밀었다.' : '손을 내밀었다.'} 묵은 원한이 풀렸다.`, 'ok'); RP.note(P, n, 'reconcile'); }
    else { n.bond = Math.max(-100, (n.bond || 0) - 5); say(P, `${n.name}에게 ${W[0]}. ${J(n.name, '은는')} ${nat === '강직' ? quote(P, n, ['말로 끝날 일이 아니오.', '말로 끝날 일이 아니다.', '말로 끝날 일이 아닙니다.']) : nat === '유아' ? quote(P, n, ['그걸로 되겠소?', '그걸로 되겠냐?', '그걸로 되겠습니까?']) : '등을 돌렸다.'} 화해는 이뤄지지 않았다.`, 'ng'); }
  },
  dig: function* (P, n) {
    if (ok(P, '지략', 50)) { n.weakKnown = { y: P.year }; know(n); say(P, `사람을 풀어 ${n.name}의 뒤를 캤다. ${pk(P, ['몰래 빚을 진 곳이 있었다.', '밤마다 드나드는 집이 있었다.', '수하 하나가 그를 몹시 미워한다는 것을 알았다.'])} 언젠가 쓸 데가 있을 것이다.`, 'ok'); }
    else { n.bond = Math.max(-100, (n.bond || 0) - 5); say(P, `${n.name}의 뒤를 캐던 사람이 들켰다. ${J(n.name, '이가')} 내가 시킨 일인 것을 알았다. 원한이 더 깊어졌다.`, 'ng'); }
  },
};
// 행동판(engine/organizations/board.js)이 고른 사람과 그 관계의 장면을 바로 연다. 그 장면이 이 사람을 배역으로 받을 수 있을 때만
RP.runScene = function* (P, k, n) { const e = REG.find(x => x.k === k); if (!e) return false; let c = []; try { c = e.find(P) || []; } catch (er) { c = []; } if (!c.includes(n)) return false; used(P, n, k); yield* e.run(P, n); return true; };
RP.sparWith = function* (P, n, title) { return yield* spar(P, n, title); };
RP.canVisit = (P, n) => !!(P && n && alive(n) && !(n.shun != null && P.year - n.shun < 3) && /* 찾아오지 말라고 한 그해에 다시 웃으며 찾아갔다 */ P.alive && P.age >= 10 && (n.rels || []).length && !has(n, ['원수', '습격자', '추적자']) && !(n.cut && n.cut.m === 'hostile') && !n.beast && !(n.parted && !n.parted.met && ['road', 'seek', 'shut'].includes(n.parted.k) && P.year - n.parted.y < 4) && (n.age == null || n.age >= 6) && !P.jail && !P.captivity && (!LIFE.V3 || LIFE.V3.canGo(P) || (['진산', '관생'].includes(LIFE.V3.stayWhy(P)) && P.member && n.fid === P.member.fid && !n.far)) && (!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit'));
RP.visitsLeft = P => { const s = S(P); return s.vY === P.year ? Math.max(0, VISIT_CAP - s.vN) : VISIT_CAP; };
RP.want = function (P, id) { const n = P.bonds.find(b => b.id === +id); if (!n || !(RP.canVisit(P, n) || RP.canFace(P, n)) || !RP.visitsLeft(P)) return false; P.rpWant = n.id; return true; };
function useVisit(P) { const s = S(P); if (s.vY !== P.year) { s.vY = P.year; s.vN = 0; } s.vN++; }
function natural(P, n) {
  if (has(n, ['아버지', '어머니', '할아버지', '할머니'])) return P.age >= 15 && P.wealth >= 3 && P.R() < 0.4 ? 'support' : 'greet';
  if ((n.iowe || 0) > 0 && P.wealth >= 0.6) return 'repay';
  if (has(n, ['벗', '의형제']) && P.age >= 16 && P.wealth >= 0.3 && P.R() < 0.3) return 'drink';
  if (has(n, ['스승', '사부'])) { const r = P.R(); return (n.bond || 0) >= 40 && !n.rpPast && P.age >= 15 && r < 0.3 ? 'past' : r < 0.5 && P.age < 40 ? 'errand' : 'teach'; }
  if (has(n, ['맞수'])) return P.realm >= 1 ? 'spar' : 'talk';
  if (has(n, ['은인'])) return P.wealth >= 0.8 ? 'gift' : 'talk';
  if (has(n, ['사형', '사저', '동문']) && P.realm >= 1) return 'spar';
  if (has(n, ['벗', '의형제'])) return P.R() < 0.5 && (n.bond || 0) >= 25 ? 'confide' : 'talk';
  return 'talk';
}
const ACT_T = { errand: '찾아가 심부름을 자청한다', past: '찾아가 지난 일을 여쭙는다', drink: '찾아가 술자리를 연다', job: '함께 일거리를 찾아 나선다', repay: '진 빚을 갚으러 간다', forgive: '찾아가 빚은 잊으라 한다', reward: '불러서 상을 내린다', probe: '불러서 속을 떠본다', greet: '찾아가 문안을 드린다', support: '집에 돈을 보태러 간다', talk: '찾아가 이야기를 나눈다', teach: '찾아가 가르침을 청한다', spar: '찾아가 비무를 청한다', gift: '선물을 들고 찾아간다', ask: '찾아가 부탁을 한다', confide: '찾아가 속을 털어놓는다' };
// 관계마다 다른 동사의 장면. 글에 숫자를 쓰지 않는다.
const PAST = [
  ['젊은 날 한 사람과 같은 날 같은 문을 나섰다고 했다. 그 사람은 돌아오지 못했다.', '그래서 내가 너를 그렇게 다그쳤던 거다.', '그래서 내가 그렇게 다그친 것이오.'],
  ['한때 사문을 떠나려 했던 적이 있다고 했다. 붙잡은 것은 사부의 꾸중이 아니라 밥 한 그릇이었다.', '너도 언젠가 떠나고 싶어질 거다. 그때 이 얘기를 떠올려라.', '언젠가 떠나고 싶어질 것이오. 그때 이 얘기를 떠올리시오.'],
  ['어느 싸움에서 손을 한 번 거두었는데, 그 일로 벗 하나를 잃었다고 했다.', '칼을 거둘 때는 그 값까지 지겠다는 각오로 거둬라.', '칼을 거둘 때는 그 값까지 지겠다는 각오로 거두시오.'],
  ['스승도 처음에는 초식 하나를 세 해 동안 붙잡고 있었다고 했다. 다들 재주가 없다고 했다고.', '너보다 내가 더 느렸다. 그러니 조급해할 것 없다.', '나보다 느린 사람은 못 봤소. 그러니 조급해할 것 없소.'],
];
const FAMW = ['아버지', '어머니', '할아버지', '할머니', '의부', '의모'], callN = n => (n.rels || []).find(r => FAMW.includes(r)) || n.name; // 부모는 이름 대신 부르는 말로
const REL_ACT = {
  errand: function* (P, n, open) {
    const good = ok(P, '체력', 45);
    say(P, `${open}${pk(P, ['약재를 받아 오는 길', '산 아래 마을에 서찰을 전하는 길', '헐린 담을 고치는 일'])}을 자청했다. ${good ? `해 지기 전에 끝냈다. ${J(n.name, '이가')} 아무 말 없이 고개를 끄덕였다.` : `길이 생각보다 멀어 밤이 늦어서야 돌아왔다. ${J(n.name, '이가')} 등불을 켜 두고 기다리고 있었다.`}`, 'bond');
    RP.note(P, n, 'helped', { t: '스승의 심부름' }); yield* fx(P, [good ? 'bond+4' : 'bond+3', 'grow:체력'], n);
  },
  past: function* (P, n, open) {
    const p = PAST[Math.floor(P.R() * PAST.length)]; n.rpPast = 1; know(n); know(n);
    say(P, `${open}차를 따르다가 조심스럽게 지난 일을 여쭈었다. ${J(n.name, '이가')} 한참 말이 없다가 입을 열었다. ${p[0]} ${quote(P, n, [p[2], p[1], p[2]])}`, 'bond');
    RP.note(P, n, 'confide', { me: false }); yield* fx(P, ['bond+5', 'grow:정신력'], n);
  },
  drink: function* (P, n, open) {
    const c = Math.max(0.2, Math.round(P.wealth * 0.02 * 100) / 100); P.wealth -= c;
    const deep = (n.bond || 0) >= 50;
    say(P, `${open}객잔 이층에 자리를 잡고 술을 시켰다. ${deep ? pk(P, ['세 순배가 돌자 묵은 이야기가 나왔다. 둘 다 웃다가 조금 울었다.', '말없이 잔만 비워도 어색하지 않았다.']) : pk(P, ['처음에는 서먹했지만 잔이 돌수록 말이 풀렸다.', '서로의 사문 흉을 보다가 크게 웃었다.'])} 술값은 내가 냈다.`, 'bond');
    RP.note(P, n, 'drink'); yield* fx(P, [deep ? 'bond+5' : 'bond+4'], n);
  },
  job: function* (P, n, open) {
    const good = ok(P, '체력', 50, (n.realm || 0) >= P.realm ? 8 : 0);
    if (good) { const v = Math.max(0.5, Math.round((0.5 + P.wealth * 0.04) * 100) / 100); P.wealth += v;
      say(P, `${open}둘이서 상단의 짐을 지켜 주는 일을 맡았다. 산길에서 도적 몇이 나왔지만 둘이 등을 맞대자 금방 흩어졌다. 품삯을 반씩 나눴다.`, 'bond');
      RP.note(P, n, 'together', { t: '함께 맡은 일' }); yield* fx(P, ['bond+5'], n); }
    else { say(P, `${open}둘이서 일을 맡았는데 일이 꼬였다. 물러나다 내가 칼을 한 번 받았다. ${J(n.name, '이가')} 나를 업고 내려왔다.`, 'bond');
      RP.note(P, n, 'together', { t: '함께 맡은 일' }); yield* fx(P, ['bond+6', 'hurt:경상'], n); }
  },
  repay: function* (P, n, open) {
    const c = Math.max(0.5, Math.round(P.wealth * 0.06 * 100) / 100); P.wealth -= c; n.iowe = Math.max(0, (n.iowe || 0) - 1); S(P).nRepay++;
    say(P, `${open}예전에 진 빚을 갚으러 왔다고 했다. ${J(n.name, '이가')} 손사래를 쳤다. ${quote(P, n, ['그걸 아직 마음에 두고 있었소?', '그걸 아직도 마음에 두고 있었냐?', '그걸 아직 마음에 두고 계셨습니까?'])} 그래도 끝내 받게 했다.`, 'bond');
    RP.note(P, n, 'repaid', { t: '찾아가 갚은 빚' }); yield* fx(P, ['bond+6', 'align+1'], n);
  },
  forgive: function* (P, n, open) {
    n.owe = 0;
    say(P, `${open}예전 일은 잊으라고 했다. 갚을 것 없다고. ${J(n.name, '이가')} 한동안 나를 보다가 고개를 숙였다. 빚은 사라졌지만, 그 사람은 그날을 더 오래 기억할 것이다.`, 'bond');
    RP.note(P, n, 'reconcile'); yield* fx(P, ['bond+8', 'align+2', 'fame+1'], n);
  },
  reward: function* (P, n, open) {
    const c = Math.max(0.5, Math.round(P.wealth * 0.04 * 100) / 100); P.wealth -= c;
    if (LIFE.REL) { const s = LIFE.REL.state(P, n); s.loyalty = Math.min(100, (s.loyalty || 0) + 8); }
    say(P, `${J(named(n), '을를')} 불러 그동안의 수고에 상을 내렸다. ${J(n.name, '이가')} 두 손으로 받았다. ${quote(P, n, ['이 은혜는 몸으로 갚겠습니다.', '이 은혜는 몸으로 갚겠습니다.', '이 은혜는 몸으로 갚겠습니다.'])}`, 'bond');
    RP.note(P, n, 'gift', { item: '상' }); yield* fx(P, ['bond+5'], n);
  },
  probe: function* (P, n, open) {
    const s = LIFE.REL ? LIFE.REL.state(P, n) : { loyalty: 30 }, read = ok(P, '수읽기', 50); know(n);
    const low = (n.bond || 0) < 30 || (s.loyalty || 0) < 15;
    say(P, `${J(named(n), '을를')} 불러 지나가는 말처럼 요즘 일을 물었다. ${!read ? `${J(n.name, '이가')} 무난한 대답만 했다. 속은 읽지 못했다.` : low ? `대답은 공손했지만 눈이 자꾸 문 쪽을 향했다. 마음이 이곳에 있지 않다.` : `${J(n.name, '이가')} 묻지도 않은 일까지 털어놓았다. 숨기는 것이 없는 사람이다.`}`, 'bond');
    if (read && low) n.rpRestless = P.year;
    if (!read && (n.bond || 0) < 20) yield* fx(P, ['bond-1'], n);
  },
  greet: function* (P, n, open) {
    const old = (n.age || 50) >= 60, sick = n.hurt || n.ill;
    say(P, `${open}${old ? '머리가 많이 세었다. ' : ''}${sick ? '자리에서 일어나지 못한 채로 나를 맞았다. ' : ''}${pk(P, ['밥상을 함께 받았다.', '마당을 쓸고 장작을 패 드렸다.', '밤늦도록 집안 이야기를 들었다.'])} ${quote(P, n, ['밥은 거르지 말거라.', '밥은 거르지 마라.', '밥은 거르지 말거라.'])}`, 'bond');
    RP.note(P, n, 'talk', { t: '문안을 드렸다' }); yield* fx(P, ['bond+4', 'grow:정신력'], n);
  },
  lesson: function* (P, n, open) {
    const good = ok(P, '이해', 40); n.trainPts = (n.trainPts || 0) + (good ? 2 : 1);
    if ((n.realm || 0) < P.realm && LIFE.GROW && LIFE.GROW.teach(P, n, good ? 0.5 : 0.25)) { n.trainPts = 0; say(P, `${open}같은 초식을 해가 질 때까지 시켰다. 그날 ${J(n.name, '이가')} 벽 하나를 넘었다. 땀에 젖은 채 절을 올렸다.`, 'ok'); RP.note(P, n, 'taught'); yield* fx(P, ['bond+6'], n); return; }
    say(P, `${open}${good ? `${n.name}의 발끝을 고쳐 주고 같은 초식을 백 번 시켰다. 해 질 무렵에야 모양이 잡혔다.` : `초식을 보여 주었지만 내 설명이 서툴렀다. 둘 다 지쳐서 끝냈다.`}`, good ? 'bond' : 'muted'); RP.note(P, n, 'taught'); yield* fx(P, [good ? 'bond+4' : 'bond+2'], n);
  },
  test: function* (P, n, open) {
    say(P, `${open}그동안 익힌 것을 보이라 했다.`, 'bond'); yield* spar(P, n, '제자 시험'); if (P.alive) yield* fx(P, ['bond+2'], n);
  },
  home: function* (P, n, open) {
    const kid = P.bonds.find(b => alive(b) && has(b, ['자식']) && (b.age || 0) < 16);
    say(P, `${kid ? `${J(n.name, '과와')} ${kid.name}의 앞날을 두고 밤늦도록 이야기했다. ${pk(P, ['서당에 보낼지, 칼을 쥐여 줄지 둘의 생각이 달랐다.', '어디서 누구에게 배우게 할지 하나씩 따져 보았다.'])}` : `${J(n.name, '과와')} 살림을 두고 의논했다. ${pk(P, ['지붕부터 고치자는 말에 고개를 끄덕였다.', '모아 둔 돈을 어디에 쓸지 정했다.', '이웃과의 다툼을 두고 내가 한 발 물러섰다.'])}`}`, 'bond');
    RP.note(P, n, 'talk', { t: '집안일을 의논했다' }); yield* fx(P, ['bond+4'], n);
  },
  woo: function* (P, n) { yield* LIFE.CN.woo(P, n); },
  cutoff: function* (P, n) { yield* LIFE.CN.cutVisit(P, n); },
  date: function* (P, n, open) {
    const w = P._forceDate; P._forceDate = n; try { yield* I().loveStep(P, { cnt: { 연애: 9 } }); } finally { P._forceDate = w; } n.dateY = P.year;
  },
  support: function* (P, n, open) {
    const c = Math.max(1, Math.round(P.wealth * 0.08 * 100) / 100); P.wealth -= c;
    say(P, `${open}모아 둔 돈을 내밀었다. ${J(callN(n), '이가')} 받지 않으려 했다. 부엌 단지 밑에 몰래 넣어 두고 나왔다. 다음에 갔을 때 지붕이 새로 이어져 있었다.`, 'bond');
    RP.note(P, n, 'gift', { item: '살림 밑천' }); yield* fx(P, ['bond+6', 'align+1'], n);
  },
};
// 찾아간 자리의 셈: 비용과 기억. 정과 능력치는 장면이 준다
const spend = (P, lo, r) => { P.wealth = Math.max(0, P.wealth - Math.max(lo, Math.round(P.wealth * r * 100) / 100)); };
const VISIT = {
  errand: (P, n) => RP.note(P, n, 'helped', { t: '스승의 심부름' }), past: (P, n) => { n.rpPast = 1; know(n); know(n); RP.note(P, n, 'confide', { me: false }); },
  drink: (P, n) => { spend(P, 0.2, 0.02); RP.note(P, n, 'drink'); }, job: (P, n, d) => { if (d === 'paid') P.wealth += Math.max(0.5, Math.round((0.5 + P.wealth * 0.04) * 100) / 100); RP.note(P, n, 'together', { t: '함께 맡은 일' }); },
  greet: (P, n) => RP.note(P, n, 'talk', { t: '문안을 드렸다' }), home: (P, n) => RP.note(P, n, 'talk', { t: '집안일을 의논했다' }),
  support: (P, n) => { spend(P, 1, 0.08); RP.note(P, n, 'gift', { item: '살림 밑천' }); }, repay: (P, n) => { spend(P, 0.5, 0.06); n.iowe = Math.max(0, (n.iowe || 0) - 1); S(P).nRepay++; RP.note(P, n, 'repaid', { t: '찾아가 갚은 빚' }); },
};
// 주연의 자리에서도 남는 셈: 기억과 비용. 정과 능력치는 대본이 준다
const leadBase = (P, n, k) => { if (VISIT[k]) VISIT[k](P, n, null); else if (k === 'ask') { n.iowe = (n.iowe || 0) + 1; RP.note(P, n, 'helpMe', { t: '찾아가 한 부탁' }); } else if (k === 'confide') { RP.note(P, n, 'confide', { me: true }); know(n); }
  else if (k === 'teach') { const m = I().mainArt(P); RP.note(P, n, 'teach', { art: m ? m.def.n : '' }); if (LIFE.GROW) LIFE.GROW.taughtMe(P, n); } else if (k === 'guide') { if (LIFE.GROW) LIFE.GROW.taughtBy(P, n); if (LIFE.REL) LIFE.REL.influence(P, n, 'practice', 2); RP.note(P, n, 'taught'); } else if (k === 'talk') { know(n); RP.note(P, n, 'talk', { t: '찾아가 이야기를 나눴다' }); } };
function* doAct(P, n, k, lead0) {
  const i = I(); useVisit(P);
  if (LIFE.LEV && LIFE.LEV.act && (yield* LIFE.LEV.act(P, n, k, () => leadBase(P, n, k)))) { RP.saw(P, n); return; } // 주연이면 고른 일마다 그 사람의 자리가 열린다(v2/engine/activities/leadbit.js)
  const gap = P.year - (n.met ?? n.since ?? P.year), lead = lead0 !== undefined ? lead0 : RP.lead(P, n, '', null, true);
  const hi = !lead && !FOE_DO[k] && LIFE.NV ? LIFE.NV.greet(P, n) : ''; if (hi) say(P, `${J(named(n), '을를')} 찾아갔다. ${hi}`, 'bond'); // 그 사람의 성격대로 맞는 첫마디(engine/relationships/npcsay.js). 맞는 말이 없으면 아래의 짧은 첫인사
  const g = !lead && !hi && LIFE.BOARD && !(window.LEAD_SAY || {})[n.v2id] ? LIFE.BOARD.greet(P, n, has(n, FAMW) ? callN(n) : n.name) + ' ' : ''; // 첫인사: 관계 단계 × 성품(v3 설계 5.2)
  const open = hi || P._face9 ? '' : `${J(named(n), '을를')} 찾아갔다. ${lead ? lead.pre : g}`; // 길에서 이미 마주 선 자리(RP.actNow)에서는 찾아갔다고 말하지 않는다
  if (FOE_DO[k]) { yield* FOE_DO[k](P, n); RP.saw(P, n); return; }
  if (LIFE.MT && (yield* LIFE.MT.act(P, n, k))) return; // 아랫사람을 가르치는 일은 지도 비무가 된다(v2/engine/systems/mentor.js)
  if (k === 'talk' && LIFE.CHAT && (yield* LIFE.CHAT.visit(P, n))) { RP.saw(P, n); return; } // 주고받는 일상 대화(engine/relationships/npcchat.js). 맞는 것이 없으면 아래로
  { const V = VISIT[k], arg = { cast: { n }, k, label: { n: has(n, FAMW) ? callN(n) : n.name } }; // 처음 몇 번은 장면으로, 다 본 뒤에는 아래 한 줄로(data/act_deep.js px_visit)
    if (V && !LIFE.AUTO.delegated(P) && G.ACT_LEFT(P, 'px_visit', arg)) { arg.done = d => V(P, n, d); if (lead && open.trim()) say(P, open.trim(), 'bond'); yield* LIFE.ACT.run(P, { id: 'px_visit', n: '찾아간 자리', arg }, P.month); RP.saw(P, n); return; } }
  if (REL_ACT[k]) { yield* REL_ACT[k](P, n, open); RP.saw(P, n); return; }
  if (LIFE.REL && k === 'guide') { const text=LIFE.REL.influence(P,n,'practice',2); say(P,`${J(n.name,'과와')} 비무 대신 초식을 천천히 맞춰 보았다. ${text}`,'art'); RP.note(P,n,'taught'); RP.saw(P,n); return; }
  if (LIFE.REL && k === 'talk') { yield* LIFE.REL.conversation(P,n); RP.saw(P,n); return; }
  if (LIFE.REL && k === 'confide') { yield* LIFE.REL.confide(P,n); RP.saw(P,n); return; }
  if (LIFE.REL && k === 'teach' && LIFE.REL.lesson(P,n)) { RP.saw(P,n); return; }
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
  } else if (k === 'gift' && LIFE.ECON) {
    if (LIFE.GV && !LIFE.AUTO.delegated(P) && LIFE.GV.can(P, n)) yield* LIFE.GV.act(P, n, open); else yield* LIFE.ECON.gift(P, n, open);
  } else if (k === 'ask') {
    const rich = /상인|행수|주인|객주|대행수/.test(n.role || '') || (n.wealth || 0) > P.wealth;
    if (rich && P.R() < 0.6) { const v = Math.max(1, Math.round(1 + P.wealth * 0.1)); P.wealth += v; n.iowe = (n.iowe || 0) + 1; RP.note(P, n, 'helpMe', { t: '찾아가 한 부탁' }); say(P, `${open}어렵게 돈 이야기를 꺼냈다. ${J(n.name, '이가')} 말없이 ${i.money(v)}을 내주었다. "갚을 생각은 천천히 해라."`, 'ok'); }
    else if ((n.realm || 0) > P.realm && P.arts.length) { const m = i.mainArt(P); if (m) m.sung = Math.min(Math.max(i.sungCap(P, m) / 12 * i.artMax(m.def), m.sung), m.sung + i.artMax(m.def) / 30); n.iowe = (n.iowe || 0) + 1; RP.note(P, n, 'helpMe', { t: '수련을 봐 달라는 부탁' }); say(P, `${open}한 철만 수련을 봐 달라고 청했다. ${J(n.name, '이가')} 한숨을 쉬고 연무장으로 나왔다. ${m ? `석 달 뒤 「${m.def.n}」이 한결 매끄러워졌다.` : ''}`, 'ok'); }
    else { n.iowe = (n.iowe || 0) + 1; RP.note(P, n, 'helpMe', { t: '사람을 이어 달라는 부탁' }); P.flags.rpIntro = (P.flags.rpIntro || 0) + 1; i.addFame(P, 5); say(P, `${open}아는 사람을 이어 달라고 부탁했다. ${J(n.name, '이가')} 서신 두 통을 써 주었다. 그 서신 덕에 몇 집 문이 쉽게 열렸다.`, 'ok'); }
    yield* fx(P, ['bond+1'], n);
  } else if (k === 'confide') {
    const w = RP.confession(P);
    say(P, `${open}"${w.t}." 그 말을 입 밖에 냈다. ${J(n.name, '이가')} 끝까지 듣고 나서 말했다. ${quote(P, n, w.r)}`, 'bond');
    RP.note(P, n, 'confide', { me: true }); know(n); yield* fx(P, ['bond+6', 'grow:정신력'], n);
  }
  RP.saw(P, n);
}
// 인연 탭에서 고른 사람: 그달에 찾아간다
RP.visitNow = function* (P) {
  LIFE._curP = P;
  const id = P.rpWant; P.rpWant = null;
  const n = P.bonds.find(b => b.id === id), foe = n && RP.canFace(P, n); if (!n || !(foe || RP.canVisit(P, n)) || !RP.visitsLeft(P)) return;
  if (LIFE.PART && (yield* LIFE.PART.visit(P, n))) { S(P).nVisit++; return; } // 산을 내려간 사람을 찾아간 날(v2/engine/activities/partings.js)
  const give = !foe && !P.auto && P.rpGive && P.rpGive.n === n.id ? P.rpGive.it : null; P.rpGive = null; // 소지품에서 줄 것을 골라 나선 걸음. 무엇을 하러 왔는지 다시 묻지 않는다
  if (!give && !foe && LIFE.WILL && (yield* LIFE.WILL.visit(P, n))) { S(P).nVisit++; return; } // 낌새를 보고 먼저 물으러 갔다(v2/engine/systems/mind.js)
  if (!give && LIFE.LEV && (yield* LIFE.LEV.visit(P, n))) { S(P).nVisit++; return; } // 주연이면 그 사람의 장면이 먼저 열린다(v2/engine/activities/leadev.js)
  const l = (foe ? FOE_ACTS : ACTS).filter(a => a.need(P, n)), lead0 = foe ? null : RP.lead(P, n, '', null, true), hi = !foe && !lead0 && LIFE.NV ? LIFE.NV.greet(P, n) : '', lead = lead0 || (hi ? { pre: '' } : null);
  const grew = LIFE.GROW ? LIFE.GROW.seen(P, n) : ''; // 오랜만에 본 사람이 어떻게 달라졌는가(v2/engine/systems/growth.js)
  const text = foe ? `${n.name}. 풀리지 않은 원한이 있다. 어떻게 할까.` : `${J(named(n), '을를')} 찾아갔다. ${grew ? grew + ' ' : ''}${lead0 ? lead0.pre : hi ? hi + ' ' : ''}무엇을 할까. (올해 ${adn(RP.visitsLeft(P))} 번 남았다)`;
  if (hi) { say(P, hi, 'bond'); const l = (P.log[P.log.length - 1] || {}).lines; if (l && l.length) l[l.length - 1]._tt = 1; } // 물음에서 이미 읽은 첫마디는 결과 창에 다시 띄우지 않는다
  let ch = 0;
  if (P.auto) { const k = foe ? (P.realm > (n.realm || 0) ? 'duel' : 'dig') : natural(P, n); ch = Math.max(0, l.findIndex(a => a.k === k)); }
  else if (give && l.some(a => a.k === 'gift')) { ch = l.findIndex(a => a.k === 'gift'); P._givePick = give; }
  else ch = yield { ask: '찾아가기', _menu: 1, text, month: P.month, who: n, npc: n, options: l.map(a => [a.t, a.k === 'spar' ? '비무' : a.k === 'gift' ? '무엇을 줄지는 가서 고른다' : a.k === 'ask' ? '들어주면 빚이 생긴다' : '']) };
  if (!l[ch]) ch = 0;
  S(P).nVisit++; say(P, `▸ ${l[ch].t}`, 'pick');
  (n.log = n.log || []).push(`${P.age}세 · 찾아가다 — ${l[ch].t.slice(0, 12)}`);
  if (LIFE.LEV && !(LIFE.LEV.hasAct && LIFE.LEV.hasAct(P, n, l[ch].k))) yield* LIFE.LEV.hello(P, n); // 주연은 제 말로 맞는다. 고른 일의 자리가 따로 있으면 그 자리가 첫머리다
  yield* doAct(P, n, l[ch].k, lead || null);
};
// 걸어 다니는 화면(v4/bond.js)이 말을 걸던 자리에서 바로 여는 일. 할 수 있는 것은 찾아갔을 때와 같고, 한 해 두 번의 찾아가기는 쓰지 않는다
RP.acts = (P, n) => RP.canFace(P, n) ? FOE_ACTS.filter(a => a.need(P, n)) : RP.canVisit(P, n) ? ACTS.filter(a => a.need(P, n)) : [];
RP.actNow = function* (P, n, k) {
  if (!RP.acts(P, n).some(a => a.k === k)) return; LIFE._curP = P; const s = S(P), v = [s.vY, s.vN]; P._face9 = 1;
  try { yield* doAct(P, n, k, { pre: '' }); } finally { P._face9 = 0; [s.vY, s.vN] = v; }
};
// 가끔 먼저 떠오른 사람을 찾아간다
function* visitAsk(P) {
  if (!RP.visitsLeft(P)) return false;
  const loose = n => (n.rels || []).every(r => ['아는 사람', '제안자', '습격자', '가족', '친척', '단골'].includes(r));
  // 찾아갈 사람은 겪은 일이 있는 사람: 식구·스승·벗 같은 사이가 아니면 정이 조금이라도 쌓인 사람만. 처음 본 장로가 식구보다 앞서던 것을 막는다(원장 L-A458)
  const KIN = ['아버지', '어머니', '형제자매', '조부모', '스승', '사부', '맞수', '은인', '의형제', '벗', '정인', '배우자'];
  const pool = P.bonds.filter(n => RP.canVisit(P, n) && !DAILY(P, n) && !has(n, ['자식', '수하']) && (!loose(n) || (n.bond || 0) >= 40) && (has(n, KIN) || (n.bond || 0) >= 10));
  if (!pool.length) return false;
  const w = n => Math.abs(n.bond || 0) + (has(n, ['스승', '사부', '맞수', '은인', '의형제', '아버지', '어머니', '형제자매', '조부모']) ? 30 : 0) + (n.far ? 20 : 0) + ((n.owe || 0) + (n.iowe || 0)) * 8;
  const top = pool.sort((a, b) => w(b) - w(a)).slice(0, 4);
  // 누구를 찾아갈지 차림표로 묻지 않는다(2026-12-25 대개편 1-3). 마음에 걸리는 사람에게 발이 간다. 다른 사람은 인연 탭에서 골라 찾아간다
  const n = LIFE._in.wpick(P, top, w); if (!n) return false;
  let k = natural(P, n); if (['talk', 'confide'].includes(k) && !LIFE.DIR.fresh(P, `${n.name} · 나눈 이야기`)) k = 'greet';
  say(P, `${(mo => mo >= 3 && mo <= 5 ? '봄이 오자' : mo >= 11 || mo <= 2 ? pk(P, ['농한기가 되자', '한 해의 일이 대강 끝나자']) : '바쁜 일이 잠깐 끊기자')(P.month || 1)} ${n.far ? '오래 연락이 뜸했던 얼굴이 떠올랐다.' : pk(P, ['오래 미뤄 둔 걸음이 떠올랐다.', '한동안 못 본 얼굴이 생각났다.', '안부를 물어야 할 사람이 있었다.'])}`, 'bond');
  S(P).nVisit++; (n.log = n.log || []).push(`${P.age}세 · 찾아가다 — ${ACT_T[k].slice(0, 12)}`);
  if (LIFE.LEV && !(LIFE.LEV.hasAct && LIFE.LEV.hasAct(P, n, k))) yield* LIFE.LEV.hello(P, n);
  yield* doAct(P, n, k);
  return true;
}

// ---------- 한 해 ----------
function pickFrom(P, list) {
  const pool = [];
  for (const x of list) { let c; try { c = x.find(P) || []; } catch (e) { c = []; } c = c.filter(n => n && alive(n)&&!n.shun&&(list!==REG||!LIFE.CONT||LIFE.CONT.contact(P,n)==='visit')); if (c.length) pool.push({ x, n: pk(P, c), w: x.w }); }
  return pool.length ? I().wpick(P, pool, q => q.w) : null;
}
// ---------- 7. 기억이 사건을 가른다(2026-12-08, N18) ----------
// 사건 틀에 아는 사람이 나오면 그 사람이 나와 겪은 일이 판정과 선택지를 바꾼다.
// 내가 도왔던 사람·함께 싸운 사람·선물 받은 사람은 내 말에 귀를 연다. 내가 속였거나 부탁을 내친 사람은 쉽게 들어주지 않는다.
// 열두 해 넘은 일은 흐려진다. 싸움은 이것을 쓰지 않는다(비무 전적은 tally가 맡는다).
const MEM_V = { helped: 6, repaid: 3, together: 3, gift: 2, teach: 2, taught: 2, confide: 2, drink: 1, reconcile: 2, helpMe: 1, wronged: 4, event: 1, spar: 1, betray: -12, quarrel: -5, refused: -4 };
const SOCIAL = new Set(['풍모', '언변', '성품', '수읽기', '위압', '지략', '자질:풍모']);
RP.memMod = function (P, n, c) {
  if (!n || typeof n !== 'object' || !P.bonds || !P.bonds.includes(n) || !alive(n) || !c || !c.c || c.c === '싸움' || c.c === '없음') return null;
  if (has(n, ['아버지', '어머니', '자식', '배우자'])) return null;
  const k = SOCIAL.has(c.c) ? 1 : 0.5; // 말과 낯으로 하는 판정에 크게, 손재주·머리로 하는 판정에는 절반만
  const l = (n.mem || []).filter(e => P.year - e.y <= 12 && MEM_V[e.k]);
  if (!l.length) return null;
  let v = 0, top = null;
  for (const e of l) { const w = MEM_V[e.k] * (P.year - e.y <= 4 ? 1 : 0.6); v += w; if (!top || Math.abs(w) > Math.abs(top.w)) top = { e, w }; }
  v = Math.max(-20, Math.min(14, Math.round(v * k)));
  if (!v) return null;
  return { v, e: top.e };
};
// 판정이 기억 때문에 갈렸을 때만 한 줄을 남긴다
RP.memSay = function (P, n, mm, r, month) {
  if (!mm || !r || !n) return;
  const decided = mm.v > 0 ? (r.ok && r.margin < mm.v) : (!r.ok && -r.margin <= -mm.v);
  const strong = Math.abs(mm.v) >= 6 && (mm.v > 0) === !!r.ok && P.R() < 0.5; // 기억이 무거우면 판정을 가르지 않았어도 얼굴에 드러난다
  if ((!decided && !strong) || mm.v > 0) return; // 「삼 년 전 그 일, 안 잊었다」가 지금 일과 상관없이 불쑥 끼던 것을 뺐다. 거절당한 까닭만 남긴다
  const e = mm.e, when = P.year - e.y <= 1 ? '지난번' : `${sino(P.year - e.y)} 년 전`, what = '그 일'; // 사건 제목을 읊지 않는다
  S(P).nMemDecide = (S(P).nMemDecide || 0) + 1;
  say(P, `${J(n.name, '이가')} 끝내 고개를 돌렸다. ${e.k === 'betray' ? `${when} ${what}을 아직 잊지 못한 얼굴이었다.` : e.k === 'refused' ? `${when} 내가 그의 청을 내친 일을 기억하는 듯했다.` : `${when} 다툰 일이 아직 남아 있었다.`}`, 'ng');
};
// 내게 빚진 사람이면 그 빚을 꺼내는 길이 열린다. 말로 청하는 갈래를 빌려, 판정 없이 들어준다. 빚은 한 번 쓰면 줄어든다
const ASK_RE = /부탁|청한|청을|설득|사정|달랜|타이른|말한다|묻는다|캐묻|말로|이야기한다|권한다/;
RP.choices = function (P, t, chs, n) {
  if (!n || typeof n !== 'object' || !P.bonds.includes(n) || !alive(n) || !((n.owe || 0) > 0) || chs.some(c => c._rpOwe)) return [];
  if (has(n, ['아버지', '어머니', '자식', '배우자', '원수'])) return [];
  const e = (n.mem || []).filter(x => ['helped', 'reconcile', 'wronged'].includes(x.k) && P.year - x.y <= 15).sort((a, b) => b.y - a.y)[0];
  if (!e) return [];
  const base = chs.find(c => c.c && SOCIAL.has(c.c) && ASK_RE.test(c.t || '') && (c.ok || []).length && !c.ab) || chs.find(c => c.c && SOCIAL.has(c.c) && (c.ok || []).length && !c.ab && !/싸움|친다|벤다|때린/.test(c.t || ''));
  if (!base) return [];
  const when = P.year - e.y <= 1 ? '지난번' : `${sino(P.year - e.y)} 년 전`;
  const line = `${J(n.name, '이가')} ${pk(P, ['한참 말이 없다가 고개를 끄덕였다.', '쓴웃음을 지었다.', '내 얼굴을 오래 보았다.'])} "${ln(P, n, ['그 일을 꺼내면 내가 할 말이 없지. 알겠소.', '그 얘길 꺼내면 할 말이 없지. 알았다.', '그 일을 꺼내시면 드릴 말씀이 없지요. 알겠습니다.'])}"`;
  return [Object.assign({}, base, { t: `${when} ${e.t ? `「${e.t}」` : '그'} 일을 꺼내며 청한다`, c: '없음', dc: 0, _rpOwe: n.id, _rpLine: line, bad: [], fum: [] })];
};
RP.oweUsed = function (P, n, c) {
  if (!c || !c._rpOwe || !n || n.id !== c._rpOwe) return;
  n.owe = Math.max(0, (n.owe || 0) - 1); S(P).nOweAsk = (S(P).nOweAsk || 0) + 1;
  RP.note(P, n, 'repaid', { t: '빚을 갚음', m: P.month });
};

// ---------- 8. 같은 패(사파·산채·살수·속가·표국) ----------
// 사문 밖 소속에도 날마다 보는 얼굴이 하나쯤 있다. 같은 패 동료는 일이 있을 때 함께 나서고, 오래 함께하면 동료로 남는다
const crewLife = P => { const f = myFac(P); return f && P.member && (!sectLife(P)) && (['bandit', 'assassin', 'info', 'escort', 'guard'].includes(f.lad) || P.member.disc === '속가제자'); };
const crew = P => P.bonds.filter(n => alive(n) && has(n, ['같은 패']) && P.member && n.fid === P.member.fid);
const CREW_W = { bandit: ['산채', '고갯길 매복 때마다 내 옆에 서는 사내다.', '칼보다 입이 먼저 나가는 녀석이다.', '산채에 든 지 오래라 길목마다 훤하다.'], assassin: ['조', '말이 없고 손이 빠르다.', '같은 조에서 일을 받는 사람이다.', '얼굴을 가리는 천을 늘 두 겹으로 감는다.'], info: ['패', '소문을 모아 오는 일을 같이 한다.', '장터 사람들 이름을 다 외운다.', '듣는 귀가 밝다.'], escort: ['표국', '표행마다 같은 수레를 맡는다.', '쟁자수 노릇부터 같이 한 사이다.', '말 다루는 솜씨가 좋다.'], guard: ['호위대', '같은 조로 밤 순찰을 돈다.', '창을 잡는 손이 단단하다.', '고참 노릇을 한다.'] };
function ensureCrew(P) {
  if (!crewLife(P) || P.age < 15 || P.captivity || P.flags.roamUntil > P.year || crew(P).length || P.R() >= 0.6) return;
  const f = myFac(P), i = I(), w = CREW_W[f.lad] || ['문하', '함께 수련하는 속가 동기다.', '집이 같은 고을이라 자주 마주친다.', '배운 날이 나와 같다.'];
  const fem = P.R() < (f.lad === 'bandit' ? 0.12 : 0.3);
  const n = i.makeNpc(P, '같은 패', [-2, 4], { fac: f, age: Math.max(15, P.age - 3 + Math.floor(P.R() * 9)), martial: true, sex: fem ? 'f' : 'm' });
  n.org = f.n; n.fid = f.id; n.age = Math.max(15, P.age - 3 + Math.floor(P.R() * 9));
  i.meet(P, n, '같은 패'); n.bond = Math.max(n.bond || 0, 10); n.rpCast = P.year; n.rpCrew = 1;
  say(P, `${f.n}에서 자주 같이 일을 맡는 얼굴이 생겼다. ${J(n.name, '이다')}. ${pk(P, w.slice(1))}`, 'bond');
}
const crewLad = P => { const f = myFac(P); return P.member && P.member.disc === '속가제자' ? 'lay' : f ? f.lad : ''; };
reg('crew_job', 0.9, P => crewLife(P) && P.age >= 15 ? crew(P).filter(n => cool(P, n, 'crew_job', 2) && G.ACT_LEFT(P, 'px_crew', { cast: { n }, lad: crewLad(P) })) : [], function* (P, n) {
  S(P).nScene++;
  yield* LIFE.ACT.run(P, { id: 'px_crew', n: '같은 패의 일', arg: { cast: { n }, lad: crewLad(P), done: k => RP.note(P, n, k === 'go' ? 'together' : 'refused', { t: '같은 패의 일' }) } }, P.month); // 장면은 data/act_deep.js
  used(P, n, 'crew_job'); RP.saw(P, n);
});
// 동행을 고를 때 인연끼리의 사이를 본다(circle.sendOff가 부른다): 내 정인·배우자·벗과 앙숙인 사람은 빼고, 벗과 친한 사람은 앞세운다
RP.compScore = function (P, c) {
  let s = c.bond || 0;
  const mine = P.bonds.filter(b => alive(b) && has(b, ['배우자', '정인', '벗', '의형제', '스승', '사부']));
  for (const b of mine) { const k = (c.links || {})[b.id]; if (k === 'friend' || k === 'learn') s += 12; else if (k === 'feud' || k === 'jealous') s -= 40; else if (k === 'cold' || k === 'rival') s -= 15; }
  return s;
};

RP.year = function* (P) {
  LIFE._curP = P;
  if (P.age < 10 || P.captivity || P.jail || (P.hurt || 0) >= 3 || P.plan === '폐관') return;
  const mo0 = P.month; P.month = 2 + Math.floor(P.R() * 9);
  try {
    drift(P); ensureCast(P); ensureCrew(P); if (P.R() < 0.55) flavor(P);
    if (!LIFE.DIR.room(P, 3)) return;
    // 속 깊은 이야기는 몇 해에 한 번, 내게 속을 터놓을 사이(또래·가까운 사람)와만(2026-12-14 사용자: 고민 상담이 너무 자주 뜬다)
    if (LIFE.REL && P.R()<.18 && P.year-(P._deepTalkY||-99)>=2 && LIFE.DIR.fresh(P, '벗 · 나눈 이야기')) {
      const candidates=P.bonds.filter(n=>alive(n) && (n.know||1)>=2 && !has(n,['원수','습격자']) && LIFE.REL.confides(P,n) && (n.home===P.place || sameSect(P,n) || n.contact==='near') && P.year-(n.deepTalkY||-99)>=5 && Object.values(LIFE.REL.state(P,n).topics).filter(t=>t.status!=='open').length<5);
      if(candidates.length){const n=pk(P,candidates);n.deepTalkY=P.year;P._deepTalkY=P.year;yield* LIFE.REL.conversation(P,n);return;}
    }
    if (yield* repay(P)) return;
    const r = P.R();
    // 한 해에 고르는 장면은 하나까지(먼저 찾아옴 20% · 되풀이 30% · 찾아가기 10%). 한 해 사건이 늘어지지 않게 나머지 해는 짧은 마주침만
    if (r < 0.20) { const x = pickFrom(P, APP); if (x) { used(P, x.n, x.x.k); yield* x.x.run(P, x.n); return; } }
    if (r < 0.50 && P._chatY !== P.year /* 올해는 이미 대화가 한 번 있었다(engine/relationships/npcchat.js) */) { const x = pickFrom(P, REG); if (x) { used(P, x.n, x.x.k); yield* x.x.run(P, x.n); return; } }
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
  const t = n.rpSpar; if (t && t[0] + t[1] >= 2) out.push(`비무 ${adn(t[0] + t[1])} 번, ${t[0] > t[1] ? '내가 더 많이 이겼다' : t[0] < t[1] ? '내가 더 많이 졌다' : '이기고 진 것이 엇비슷하다'}`);
  if ((n.owe || 0) > 0) out.push('내게 진 빚을 마음에 두고 있다');
  if ((n.iowe || 0) > 0) out.push('내가 이 사람에게 빚이 있다');
  if (n.debt) out.push(`빌려준 돈 ${I().money(n.debt)}이 남았다`);
  if (n.rpSecret) out.push(`숨은 수 ${ord(n.rpSecret)} 마디까지 받았다`.replace('첫 마디까지', '첫 마디를'));
  const LW = { friend: '벗', rival: '맞수', cold: '서먹한 사이', jealous: '서로 꺼리는 사이', learn: '서로 배우는 사이', feud: '앙숙' };
  for (const [id, k] of Object.entries(n.links || {}).slice(0, 2)) { const b = P.bonds.find(x => x.id === +id); if (b) out.push(`${J(b.name, '과와')}는 ${LW[k] || '아는 사이'}`); }
  return out.join(' · ');
};
RP.chronicle = function (P, n) {
  return (n.mem || []).slice().sort((a, b) => a.y - b.y).map(e => `${e.a < 1 ? '갓난아기 때' : LIFE.ageWord(e.a)} · ${LIFE.recText(P, KIND[e.k].chron(e))}`);
};
RP.cardHtml = function (P, n, esc) {
  LIFE._curP = P;
  const ch = RP.chronicle(P, n), la = RP.lately(P, n);
  let h = LIFE.REL ? LIFE.REL.cardHtml(P,n,esc) : '';
  if (la) h += `<p class="rplate"><b>요즘 사이</b> ${esc(la)}</p>`;
  { const mt = LIFE.MT ? LIFE.MT.note(P, n) : ''; if (mt) h += `<p class="rplate"><b>주고받은 것</b> ${esc(mt)}</p>`; }
  if (ch.length) h += `<div class="rpchron"><b>함께 겪은 일</b><ol>${ch.slice(-10).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>`;
  if (!LIFE.GO && RP.canVisit(P, n)) { const left = RP.visitsLeft(P); h += P.rpWant === n.id ? '<p class="rpvis mut">곧 찾아갈 생각이다.</p>' : left ? `<button class="rpvis" data-visit="${n.id}">찾아간다 <small>올해 ${adn(left)} 번 남음</small></button>` : '<p class="rpvis mut">올해는 더 찾아갈 틈이 없다.</p>'; }
  return h;
};
})();
