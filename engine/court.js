// 36단계 연모의 길(docs/p36-romance.md). LIFE.ROM
// 사용자: 「결혼했는데 그냥 평범하게 눈맞고 그런 거 같은데… 기존 사람과의 갈등… 상대의 정보가 너무 없음… 상호작용도」
//        「차라리 사제랑 눈맞는 거면 모르겠는데 NPC 간 인연이 너무 짧고 안 이어져서 그런 건가」
// 진단(300생): 혼인 상대의 48%가 처음 본 지 한 해 안, 56%가 함께 겪은 기억 0개, 오래된 사이에서 시작한 혼인 6%.
//  1. 씨앗: 오래 알아 온 사람(사형제·동문·소꿉친구·동료·맞수·은인·벗)에게서 마음이 싹튼다(spark). 우연한 만남도 남기되
//     장터·객잔·찻집·나루·등불 축제·표행 길에서 여러 번 마주쳐야 마음이 된다(daily). 구해 주거나 구함을 받은 사람(boon).
//     사문에 든 사람에게는 이성 사형제가 하나쯤 있다(sectSeed). 어린 날의 소꿉친구(childSeed).
//  2. 구애의 길: 마음에 둔 사람·정인과 해마다 함께 겪는 일(court) — 무엇으로 시작했는지에 따라 장면이 다르다. 그 사람을 하나씩 알아 간다.
//     장애(가문 반대·사문 규율·연적·신분·정사·원수 집안) 하나를 넘어야 하고, 두 해 넘게 함께 겪은 일이 셋 넘게 쌓여야 청혼한다.
//     청혼과 혼례는 둘이 지나온 일과 그 사람의 집안·성품을 말한다.
//  3. 그 사람(n.pf): 집안·사문, 성품 둘셋, 좋아함·싫어함, 꿈, 지난날, 비밀, 솜씨. 함께 겪을 때마다 하나씩 드러나고 비밀은 사건으로 드러난다.
//  4. 이미 있는 사람과의 갈등(tri): 새 정인·측실·외도를 정실(또는 정인)이 알게 된다. 털어놓기·숨기기·설득·포기. 허락하되 앙금,
//     떠남(이혼·출가), 친정·사문이 들고 일어남, 복수, 새 사람과 옛 사람의 신경전과 화해. 앙금은 뒤 장면에 남는다.
//  5. 혼인 뒤의 날들(married): 함께 수련, 다툼과 화해, 아이, 그 사람의 꿈과 고민, 그 집안의 일, 그 사람이 나를 구함, 비밀. 찾아가기로도 부른다.
(function () {
const ROM = LIFE.ROM = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'love', P.month);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + d)); };
const has = (n, r) => (n.rels || []).some(x => (Array.isArray(r) ? r : [r]).includes(x));
const alive = n => n && n.alive !== false && !n.missing && !n.captive;
const LOVE_R = ['마음에 둔 사람', '정인', '혼약'];
const MATE_R = ['배우자', '측실'];
const BLOCK = ['가족', '아버지', '어머니', '형제자매', '자식', '손주', '친척', '스승', '사부', '제자', '원수', '습격자', '추적자', '배우자', '측실', '정인', '혼약', '마음에 둔 사람', '헤어진 사람', '옛 배우자', '정혼자', '장인어른', '처가 사람'];
const spouseOf = P => (P.spouse && alive(P.spouse) && has(P.spouse, '배우자')) ? P.spouse : null;
const st = P => P.romSt || (P.romSt = { c: {} });
const cnt = (P, k, d = 1) => { const c = st(P).c; c[k] = (c[k] || 0) + d; };
const note = (P, n, t) => { if (LIFE.RP && LIFE.RP.note) LIFE.RP.note(P, n, 'event', { t, m: P.month }); };
const tone = n => LIFE.talkTone ? LIFE.talkTone(n) : 'plain';
// 그 사람의 말투(존대·반말)는 성별·사이로 대강 가른다
const q = (P, n, soft, plain) => (has(n, ['배우자', '측실', '정인']) || (n.bond || 0) >= 55) ? plain : soft;
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n)); if (!l.length) return;
  const crisis = !/^(고백|청혼|오래 본 얼굴)$/.test(title); // 장면 글이 그 사람의 말과 몸짓을 이미 담고 있다: 고백·청혼·싹틈 말고는 자동 맞이 인사를 붙이지 않는다(위기·구조 자리의 "무슨 일로 나를 찾았어?")
  const ch = P.auto ? Math.floor(P.R() * l.length) : yield { ask: title, text, month: P.month, who: n, keepTalk: crisis || undefined, npc: crisis ? n : undefined, options: l.map(o => [o.t, typeof o.h === 'function' ? o.h(P) : (o.h || '')]) };
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  yield* l[ch].go(P, n);
  return true;
}

// ---------- 3. 그 사람 ----------
const TRAITS = [
  { t: '다정하다', j: 0.3 }, { t: '고집이 세다', j: 0.5 }, { t: '질투가 많다', j: 0.95 }, { t: '자존심이 세다', j: 0.7 }, { t: '잘 웃는다', j: 0.25 },
  { t: '속을 잘 드러내지 않는다', j: 0.55 }, { t: '의협심이 강하다', j: 0.4 }, { t: '셈이 빠르다', j: 0.4 }, { t: '겁이 많지만 한번 정하면 물러서지 않는다', j: 0.45 },
  { t: '털털하다', j: 0.2 }, { t: '말보다 손이 먼저 나간다', j: 0.65 }, { t: '눈물이 많다', j: 0.5 }, { t: '생각이 깊다', j: 0.3 }, { t: '장난기가 많다', j: 0.3 },
  { t: '원칙을 따진다', j: 0.55 }, { t: '한번 품은 원한은 잊지 않는다', j: 0.9 }, { t: '부지런하다', j: 0.35 }, { t: '수줍음을 탄다', j: 0.4 },
];
const LIKE2 = ['비 오는 밤의 빗소리', '갓 지은 밥 냄새', '검무 구경', '오래된 시집', '등불 축제', '말 타기', '약초 캐기', '바느질', '별 보기', '매운 음식', '장기', '연날리기', '달밤 산책', '강가의 버드나무', '피리 소리', '대나무 숲', '꿀떡'];
const HATE2 = ['거짓말', '비린 것', '빚', '허세', '술주정', '약속을 어기는 사람', '뱀', '돈 이야기', '아첨', '시끄러운 곳', '관리', '배신자'];
const DREAMS = [
  { k: 'shop', t: '제 이름으로 된 약방을 여는 것', done: '고을에 그 사람 이름이 걸린 작은 약방이 문을 열었다', cost: 6 },
  { k: 'sea', t: '죽기 전에 바다를 보는 것', done: '둘이서 처음으로 바다를 보았다. 그 사람은 신을 벗고 한참 물가를 걸었다', cost: 3 },
  { k: 'house', t: '기울어 가는 집안을 다시 일으키는 것', done: '그 사람 집안의 빚을 갚고 무너진 사당을 다시 세웠다', cost: 10 },
  { k: 'rank', t: '사문에서 이름 있는 자리에 오르는 것', done: '그 사람이 사문에서 한 자리를 맡았다. 그날 밤 술을 세 병 비웠다', cost: 0 },
  { k: 'hut', t: '강호를 떠나 산속에 작은 집을 짓고 사는 것', done: '산 중턱에 초가 세 칸을 지었다. 해마다 한 철은 거기서 났다', cost: 4 },
  { k: 'cook', t: '천하에 하나뿐인 요리를 만드는 것', done: '그 사람이 만든 국수가 고을 잔칫상에 오르기 시작했다', cost: 2 },
  { k: 'avenge', t: '아버지를 해친 자를 찾아내는 것', done: '그 사람 아버지를 해친 자의 이름을 마침내 알아냈다. 칼은 그 사람이 거두었다', cost: 3 },
  { k: 'book', t: '글을 익혀 책 한 권을 남기는 것', done: '그 사람이 쓴 얇은 책 한 권이 장정을 마쳤다. 첫 장에 내 이름이 있었다', cost: 2 },
  { k: 'art', t: '자기만의 초식 하나를 완성하는 것', done: '그 사람이 새벽 마당에서 마침내 자기 초식을 끝까지 펼쳤다', cost: 0 },
  { k: 'kids', t: '아이 여럿을 두고 시끌벅적하게 사는 것', done: '마당에 아이 웃음소리가 그치지 않았다', cost: 0 },
  { k: 'school', t: '고향 마을에 서당을 세우는 것', done: '그 사람 고향에 서당 한 칸이 섰다. 훈장은 그 사람의 옛 은사였다', cost: 5 },
  { k: 'escort', t: '이름난 표국을 차리는 것', done: '그 사람 이름을 건 작은 표국 깃발이 올랐다', cost: 8 },
];
const PASTS = ['어려서 어머니를 잃고 아버지 손에 컸다', '한 번 파혼을 당한 적이 있다', '열두 살에 집을 나와 혼자 컸다', '옛 정인을 강호의 싸움에서 잃었다', '전란에 고향 마을을 잃었다',
  '어려서 큰 병을 앓아 한동안 걷지 못했다', '형제들 틈에서 늘 뒷전이었다', '기루에서 자라 글과 노래를 배웠다', '첫 스승에게 내쳐진 적이 있다', '큰 집안의 서출로 자랐다', '도적에게 집을 잃고 친척 집을 떠돌았다'];
const SECRETS = [
  { k: 'feud', t: P => `${P.member ? '내 사문과' : '우리 집안과'} 피를 본 집안의 핏줄이다. 성을 바꾸고 살아왔다` },
  { k: 'cult', t: () => '마교의 외곽 조직에서 도망친 몸이다. 아직 그쪽에서 찾고 있다' },
  { k: 'betrothed', t: () => '어려서 집안끼리 정한 정혼자가 따로 있다. 파혼은 아직 매듭짓지 못했다' },
  { k: 'ill', t: () => '가슴에 오래된 병이 있다. 겨울마다 피를 토한다' },
  { k: 'hidden', t: () => '무공을 숨기고 있다. 보이는 것보다 훨씬 깊다' },
  { k: 'debt', t: () => '집안 빚을 혼자 갚고 있다. 빚쟁이가 흑도 사람이다' },
  { k: 'sibling', t: () => '어려서 잃어버린 동생을 아직 찾고 있다' },
];
const facOf = n => { const i = I(); try { return n.fid != null ? i.facDef(n.fid) : null; } catch (e) { return null; } };
ROM.ensure = function (P, n) {
  if (!n || n.pf) return n && n.pf;
  const i = I(), f = facOf(n), from = n.from || '평범한 집', role = n.role || '';
  let kind = 'plain', ht;
  if (f && f.lad === 'sect') { kind = 'sect'; ht = `${f.n}${/문하$/.test(f.n) ? '' : ' 문하'}. ${pk(P, ['어려서 사문에 맡겨져 자랐다', '열 살 무렵 제 발로 산문을 두드렸다', '집안 어른의 뜻으로 사문에 들었다'])}`; }
  else if (f && (f.lad === 'clan' || f.cat === '세가')) { kind = 'clan'; ht = `${f.n} 사람. ${pk(P, ['방계의 딸', '본가 어른의 막내', '가주의 조카'].map(x => n.sex === 'm' ? x.replace('딸', '아들') : x))}이다`; }
  else if (f) { kind = f.t === '사' || f.t === '마' ? 'outcast' : 'sect'; ht = `${f.n}에 몸담았다`; }
  else if (/천민|노비|거지|기루|떠돌|하인|가솔|머슴|종의/.test(from + role)) { kind = 'poor'; ht = `${from}. ${pk(P, ['부모 얼굴을 모른다', '어머니가 삯바느질로 키웠다', '어려서부터 남의 집 일을 했다'])}`; }
  else if (/부잣|세가|대행수|거상|양반|관|지주|규수|공자|아가씨/.test(from + role)) { kind = 'rich'; ht = `${from}. ${pk(P, ['아버지는 고을에서 손꼽히는 지주다', '집안이 비단 장사로 일어섰다', '할아버지가 벼슬을 지냈다'])}`; }
  else if (/천민|노비|거지|기루|떠돌/.test(from + role)) { kind = 'poor'; ht = `${from}. ${pk(P, ['부모 얼굴을 모른다', '어머니가 삯바느질로 키웠다', '어려서부터 남의 집 일을 했다'])}`; }
  else ht = `${from}. ${pk(P, ['아버지는 장터에서 국밥집을 한다', '어머니와 남동생 둘이 고향에 있다', '아버지가 나루터 뱃사공이다', '집안이 대대로 약초를 캤다', '아버지가 고을 대장장이다'])}`;
  const tr = []; while (tr.length < (P.R() < 0.5 ? 2 : 3)) { const t = pk(P, TRAITS); if (!tr.includes(t)) tr.push(t); }
  if (!n.likes) { n.likes = pk(P, LIKE2); n.hates = pk(P, HATE2.filter(x => x !== n.likes)); }
  const dream = pk(P, DREAMS.filter(d => !(d.k === 'rank' && kind !== 'sect') && !(d.k === 'art' && !n.martial)));
  const craft = (n.martial || (n.realm || 0) > 0) ? `${LIFE.W && LIFE.W.npc ? (LIFE.W.npc(n).name || '검') : '검'}을 쓴다`.replace(/(.)을 쓴다$/, (a, c) => `${J(c, '을를')} 쓴다`) : (n.job && n.job !== '집안일' ? `${n.job} 일을 한다` : pk(P, ['바느질 솜씨가 고을에서 손꼽힌다', '셈과 장부에 밝다', '약초를 잘 안다', '음식 솜씨가 좋다', '글씨가 곱다']));
  const sec = P.R() < 0.7 ? pk(P, SECRETS.filter(s => !(s.k === 'hidden' && !n.martial))) : null;
  n.pf = { kind, house: ht, tr: tr.map(t => t.t), j: Math.max(...tr.map(t => t.j)), like2: pk(P, LIKE2.filter(x => x !== n.likes)), dream: dream.k, past: pk(P, PASTS), sec: sec ? { k: sec.k, t: sec.t(P), shown: false } : null, craft, seen: { house: kind === 'sect' || kind === 'clan' } };
  return n.pf;
};
const dreamOf = n => DREAMS.find(d => d.k === (n.pf || {}).dream) || DREAMS[0];
const REVEAL = ['craft', 'house', 'tr0', 'likes', 'tr1', 'dream', 'hates', 'past', 'tr2'];
// 하나를 더 알게 된다. 알게 된 말을 돌려준다(장면 끝에 붙인다)
function reveal(P, n) {
  const pf = ROM.ensure(P, n), k = REVEAL.find(x => !pf.seen[x] && !(x === 'tr2' && !pf.tr[2])); if (!k) return '';
  pf.seen[k] = P.year; I().know(P, n, 1);
  const nm = n.name;
  return {
    craft: `그날 처음 알았다. ${J(nm, '은는')} ${pf.craft}.`, house: `${nm}의 집안 이야기를 처음 들었다. ${pf.house}.`,
    tr0: `${J(nm, '은는')} ${pf.tr[0].replace(/다$/, '')}다. 오늘 그걸 알았다.`.replace('다다.', '다.'), tr1: `알고 보니 ${J(nm, '은는')} ${pf.tr[1]}.`, tr2: `${J(nm, '이가')} ${pf.tr[2]}는 것도 알게 되었다.`,
    likes: `${J(nm, '은는')} ${J(n.likes, '과와')} ${J(pf.like2, '을를')} 좋아한다고 했다.`, hates: `${J(nm, '은는')} ${J(n.hates, '을를')} 무엇보다 싫어한다.`,
    dream: `${nm}의 꿈을 들었다. ${J(dreamOf(n).t, '이라')}고 했다.`.replace('것이라고', '것이라고'), past: `${J(nm, '이가')} 지난날을 털어놓았다. ${pf.past}.`,
  }[k] || '';
}
ROM.reveal = reveal;

// ---------- 둘이 어떻게 시작했나 ----------
const ORIGIN_W = { sect: '같은 사문', child: '소꿉친구', comrade: '오래 함께 일한 동료', rival: '여러 번 칼을 맞댄 맞수', savedMe: '나를 구해 준 사람', savedThem: '내가 구해 준 사람', friend: '오랜 벗', daily: '자주 마주치던 얼굴', chance: '우연한 만남', match: '혼담', looks: '내게 반해 찾아온 사람', acq: '알고 지내던 사람' };
ROM.ORIGIN_W = ORIGIN_W;
function classify(P, n) {
  if (n.rom && n.rom.o) return n.rom.o;
  const r = n.rels || [], hm = n.howMet || {};
  if (has(n, ['사형', '사제', '사저', '사매', '동문', '옛 동문'])) return 'sect';
  if (has(n, '은인')) return 'savedMe';
  if (has(n, '은혜 입은 이')) return 'savedThem';
  if (has(n, '맞수') || n.lkSmit) return n.lkSmit && !has(n, '맞수') ? 'looks' : 'rival';
  if (has(n, ['동료', '수하', '길동무', '동행'])) return 'comrade';
  if ((hm.age != null && hm.age <= 13) || /소꿉|또래|동무|이웃 아이/.test(n.role || '')) return 'child';
  if (has(n, ['벗', '의형제'])) return 'friend';
  if (has(n, '정혼자') || hm.rel === '정혼자' || n.how || /규수|공자|중매|혼담/.test((n.role || '') + (hm.ev || ''))) return 'match';
  if (hm.rel === '마음에 둔 사람' || r.includes('마음에 둔 사람')) return P.year - (n.since ?? P.year) >= 3 ? 'acq' : 'chance';
  return 'acq';
}
function romOf(P, n) {
  if (!n.rom) n.rom = { o: classify(P, n), y0: n.since ?? P.year, n: 0, log: [] };
  return n.rom;
}
ROM.romOf = romOf;
const yrsOf = (P, n) => P.year - (n.since ?? P.year);
const KW = ['일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십'];
const yw = y => y <= 0 ? '올해' : y <= 10 ? `${['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][y]} 해` : `${y}년`;
function addLog(P, n, t) { const r = romOf(P, n); r.n++; r.log.push(`${P.age}세 · ${t}`); if (r.log.length > 12) r.log.shift(); note(P, n, t); }
// 둘이 지나온 일 하나를 되짚는 말(구애·고백·청혼에서 쓴다)
function memo(P, n, skip) {
  const r = romOf(P, n), l = r.log.filter(x => !skip || !x.endsWith(skip));
  if (l.length) { const x = pk(P, l), m = x.match(/^(\d+)세 · (.+)$/); if (m) return `${m[1]}살 적, ${J(m[2], '이가')} 떠올랐다.`; }
  const mm = (n.mem || []).filter(e => e.t || e.k === 'together' || e.k === 'spar');
  if (mm.length) { const e = pk(P, mm); return `${e.a}살 적 ${e.t ? `「${e.t}」` : e.k === 'spar' ? '비무' : '함께 칼을 든 날'} 일이 떠올랐다.`; }
  const h = LIFE.SOC && LIFE.SOC.howText ? LIFE.SOC.howText(P, n) : '';
  return h ? `${h.replace(/이다$/, '')}. 그날이 떠올랐다.`.replace('만났다. 그날', '만났다. 그날') : '';
}
ROM.recall = function (P, n) { const m = memo(P, n); const y = yrsOf(P, n); return m ? `${y >= 2 ? `알고 지낸 지 ${yw(y)}째다. ` : ''}${m}` : ''; };

// ---------- 1. 씨앗: 오래 알아 온 사람에게서 ----------
const peerOk = (P, n) => alive(n) && n.sex && n.sex !== P.sex && !n.beast && (n.age || 0) >= 16 && (n.age || 0) <= 48 && Math.abs((n.age || P.age) - P.age) <= 11 && !has(n, BLOCK) && !(n.married && !has(n, LOVE_R)) && !n.spouseOf && !(n.romCool > P.year - 4);
function sparkCands(P) {
  return P.bonds.filter(n => peerOk(P, n) && (n.bond || 0) >= (n.rom && n.rom.o === 'daily' && n.rom.k >= 3 ? 10 : 18) && (yrsOf(P, n) >= 2 || (n.rom && n.rom.k >= 3)) && ((n.mem || []).length + (n.rom ? n.rom.k || 0 : 0) >= 2 || ['sect', 'child', 'comrade', 'rival', 'savedMe', 'savedThem', 'friend'].includes(classify(P, n))));
}
const SPARK = {
  sect: (P, n, y) => `${yw(y)}째 같은 연무장에서 칼을 맞댄 ${n.name}. ${memo(P, n)} 오늘 수련이 끝나고 ${J(n.name, '이가')} 말없이 내 소매 터진 데를 꿰매 주었다. 실을 끊느라 고개를 숙인 그 얼굴에서 눈을 뗄 수 없었다.`,
  child: (P, n, y) => `코흘리개 적 같은 골목에서 뛰놀던 ${n.name}. 몇 해 만에 장터에서 다시 보니 낯선 얼굴이 되어 있었다. "아직도 감 서리하다 담 넘어 떨어진 거 기억해?" ${J(n.name, '이가')} 웃는데 가슴이 이상하게 뛰었다.`,
  comrade: (P, n, y) => `${yw(y)}째 함께 일을 해 온 ${n.name}. ${memo(P, n)} 밤 경계를 서다 ${J(n.name, '이가')} 내 어깨에 기대 잠들었다. 날이 샐 때까지 움직이지 못했다.`,
  rival: (P, n, y) => `칼을 맞댄 것만 몇 번인지 모르는 ${n.name}. ${memo(P, n)} 이번 비무 끝에 ${J(n.name, '이가')} 내 팔의 상처를 제 옷자락을 찢어 싸맸다. "다음엔 제대로 이겨 줄 테니 그때까지 다치지 마." 목소리가 떨렸다.`,
  savedMe: (P, n, y) => `${yw(y)} 전 내 목숨을 건져 준 ${n.name}. ${memo(P, n)} 은혜를 갚으러 갔다가 오히려 밥을 얻어먹고 돌아왔다. 돌아오는 길에 자꾸 웃음이 났다.`,
  savedThem: (P, n, y) => `${yw(y)} 전 내가 구해 준 ${n.name}. ${memo(P, n)} 그 뒤로 해마다 철마다 무언가를 들고 찾아온다. 올해는 손수 지은 옷이었다. 소매 길이가 꼭 맞았다.`,
  friend: (P, n, y) => `${yw(y)}째 술잔을 나눠 온 벗 ${n.name}. ${memo(P, n)} 오늘따라 ${J(n.name, '이가')} 술잔을 내려놓고 나를 오래 보았다. "넌 정말 모르는구나." 무엇을 모른다는 건지 그날 밤 내내 생각했다.`,
  daily: (P, n, y) => `벌써 몇 번째인지 모를 마주침이다. ${memo(P, n)} 오늘은 ${J(n.name, '이가')} 먼저 내 자리 맞은편에 앉았다. "오늘은 안 오시나 했어요."`,
  acq: (P, n, y) => `${yw(y)}째 알고 지낸 ${n.name}. ${memo(P, n)} 별일 없는 하루였는데, 헤어지는 길에 ${J(n.name, '이가')} 돌아보며 손을 흔드는 것을 보고 알았다. 이 사람이 좋다.`,
};
function* spark(P, n) {
  const r = romOf(P, n), y = yrsOf(P, n), o = r.o in SPARK ? r.o : 'acq';
  const text = SPARK[o](P, n, y).replace(/  +/g, ' ');
  cnt(P, 'spark'); cnt(P, 'spark_' + o);
  return yield* ask(P, '오래 본 얼굴', text, n, [
    { t: '그 마음을 키운다', h: '마음에 둔 사람이 된다', go: function* (P, n) { I().meet(P, n, '마음에 둔 사람'); bump(n, 8); n.heart = Math.max(n.heart || 0, 0.45 + Math.min(0.3, y * 0.05)); r.st = 1; addLog(P, n, '마음이 싹튼 날'); ROM.ensure(P, n); say(P, `그날부터 ${J(n.name, '이가')} 다르게 보였다. ${reveal(P, n)}`, 'ok'); I().addAch(P, '오래된 인연'); } },
    { t: '오랜 사이로 둔다', go: function* (P, n) { n.romCool = P.year; bump(n, 2); say(P, `괜한 마음으로 오래 쌓은 사이를 흔들고 싶지 않았다. ${J(n.name, '은는')} 여전히 ${ORIGIN_W[o] === '알고 지내던 사람' ? '좋은 사람' : ORIGIN_W[o]}이다.`, 'muted'); } },
  ]);
}

// 일상의 얼굴: 장터·객잔·찻집·나루·등불 축제·이웃·표행 길에서 되풀이되는 마주침
const DAILY = [
  { at: '장터', role: ['포목점 딸', '포목점 아들'], s: ['장터 포목점 앞에서 셈이 틀렸다며 ${n}과 실랑이가 붙었다. 틀린 건 내 쪽이었다.', '포목점에 또 들렀다. ${n}이 먼저 알아보고 "이번엔 셈 제대로 하세요" 하고 웃었다.', '${n}이 따로 떼어 둔 천 한 자락을 내밀었다. "이 빛깔이 어울릴 것 같아서요."'] },
  { at: '객잔', role: ['객잔 주인의 딸', '객잔 주인의 아들'], s: ['객잔에서 국수를 엎었다. 치우러 온 ${n}이 한숨을 쉬었다.', '그 객잔에 또 갔다. ${n}이 말없이 국수 곱빼기를 내왔다.', '비 오는 밤, 손님이 다 간 객잔에서 ${n}과 늦도록 이야기를 나눴다.'] },
  { at: '찻집', role: ['찻집 아가씨', '찻집 젊은 주인'], s: ['찻집 창가 자리를 두고 ${n}과 눈치를 보았다. 결국 한 탁자에 마주 앉았다.', '찻집 창가에 또 ${n}이 있었다. 이번엔 손짓으로 앞자리를 가리켰다.', '${n}이 찻잔 두 개를 미리 데워 두고 기다리고 있었다.'] },
  { at: '나루', role: ['뱃사공의 딸', '뱃사공의 아들'], s: ['나룻배가 흔들려 ${n}의 어깨를 붙잡았다. 둘 다 얼굴이 빨개졌다.', '나루에서 또 ${n}을 만났다. 뱃삯을 대신 내 주었다.', '${n}이 강 건너까지 배를 몰아 주며 노래를 불렀다. 처음 듣는 노래였다.'] },
  { at: '등불 축제', role: ['등불 파는 처녀', '등불 파는 총각'], s: ['등불 축제에서 ${n}의 등에 불이 옮겨붙어 손으로 껐다. 손바닥에 물집이 잡혔다.', '이듬해 축제에도 ${n}이 같은 자리에서 등을 팔고 있었다. 내 손바닥부터 보았다.', '${n}이 등 하나를 공짜로 건넸다. 등에는 서툰 글씨로 내 이름이 적혀 있었다.'] },
  { at: '이웃', role: ['이웃집 딸', '이웃집 아들'], s: ['이사 온 이웃집 ${n}이 떡을 돌렸다. 담 너머로 인사를 나눴다.', '담 너머로 ${n}과 또 눈이 마주쳤다. 빨래를 널다 말고 웃었다.', '장마에 무너진 담을 ${n}과 둘이 다시 쌓았다. 흙투성이가 되어 같이 웃었다.'] },
  { at: '표행 길', role: ['표국 쟁자수', '표국 표사'], s: ['표행 길 객잔에서 ${n}과 방을 두고 다퉜다. 결국 내가 마구간에서 잤다.', '다른 표행 길에서 ${n}을 또 만났다. 이번엔 ${n}이 먼저 방을 양보했다.', '산길에서 표물이 습격당했을 때 ${n}과 등을 맞대고 버텼다. 그 뒤로 서로 이름을 부르기 시작했다.'] },
];
const fillN = (s, n) => s.replace(/\$\{n\}([이가과와을를은는])?/g, (a, p) => p ? J(n.name, { 이: '이가', 가: '이가', 과: '과와', 와: '과와', 을: '을를', 를: '을를', 은: '은는', 는: '은는' }[p]) : n.name);
function* daily(P) {
  const old = P.bonds.find(b => b.rom && b.rom.o === 'daily' && !b.rom.st && peerOk(P, b) && (b.rom.k || 0) < 3 && b.rom.ky !== P.year);
  const i = I();
  if (old) {
    const d = DAILY[old.rom.di] || DAILY[0], k = old.rom.k = (old.rom.k || 1) + 1; old.rom.ky = P.year;
    const text = `${i.atText(P, d.at)} — ${fillN(d.s[Math.min(2, k - 1)], old)}`;
    cnt(P, 'daily2');
    return yield* ask(P, k >= 3 ? '자꾸 마주치는 사람' : '또 마주친 사람', text, old, [
      { t: '오늘은 먼저 말을 건다', h: '풍모', go: function* (P, n) { const g = ok(P, '풍모', 38); bump(n, g ? 10 : 5); addLog(P, n, `${d.at}에서 ${k}번째로 마주친 날`); say(P, g ? `말이 잘 이어졌다. ${reveal(P, n)}` : '말이 꼬였지만 둘 다 웃었다.', g ? 'ok' : ''); } },
      { t: '눈인사만 한다', go: function* (P, n) { bump(n, 4); addLog(P, n, `${d.at}에서 눈인사를 나눈 날`); say(P, `고개만 까딱했다. ${J(n.name, '이가')} 같은 동작으로 답했다.`, 'muted'); } },
    ]);
  }
  const d = pk(P, DAILY), sexW = P.sex === 'm' ? 'f' : 'm';
  const n = i.makeNpc(P, d.role[sexW === 'f' ? 0 : 1], [-4, -1], { sex: sexW, martial: d.at === '표행 길' }); n.sex = sexW; n.age = Math.max(16, Math.min(P.age + 4, P.age - 3 + Math.floor(P.R() * 7))); i.fleshOut(P, n);
  i.meet(P, n, '아는 사람'); n.bond = 8; n.rom = { o: 'daily', y0: P.year, n: 0, log: [], k: 1, ky: P.year, di: DAILY.indexOf(d) };
  addLog(P, n, `${d.at}에서 처음 마주친 날`); n.rom.n = 0;
  say(P, `${i.atText(P, d.at)} — ${fillN(d.s[0], n)}`, 'love'); cnt(P, 'daily1');
  return true;
}
// 은인: 내가 구하거나 구함을 받는다
function* boon(P) {
  const i = I(), sexW = P.sex === 'm' ? 'f' : 'm', me = P.R() < 0.55;
  const S1 = [['산길', '산적 떼가 수레 한 대를 에워싼 것을 보았다', '산적 떼에 둘러싸여'], ['나루', '물살에 휩쓸린 나룻배를 보았다', '탄 배가 물살에 뒤집혀'], ['골목', '왈패들이 골목 안에서 누군가를 둘러싼 것을 보았다', '골목에서 왈패들에게 몰려'], ['객잔', '객잔에 불이 난 것을 보았다', '묵던 객잔에 불이 나'], ['산길', '굶주린 늑대 떼가 길손 하나를 몰아붙이는 것을 보았다', '늑대 떼에 몰려']];
  const [at, sc, sc2] = pk(P, S1);
  const n = i.makeNpc(P, me ? (sexW === 'f' ? '구해 준 아가씨' : '구해 준 젊은이') : (sexW === 'f' ? '길에서 만난 여협' : '길에서 만난 협객'), [me ? -3 : -1, me ? -1 : 1], { sex: sexW, martial: !me }); n.sex = sexW; n.age = Math.max(16, P.age - 4 + Math.floor(P.R() * 9)); i.fleshOut(P, n);
  cnt(P, me ? 'boonMe' : 'boonThem');
  if (me) {
    const text = `${i.atText(P, at)}에서 ${sc}. 거기에 ${J(n.name, '이가')} 있다. 누가 나서지 않으면 큰일이 날 판이다.`;
    return yield* ask(P, '위태로운 사람', text, n, [
      { t: '뛰어든다', h: '의지', go: function* (P, n) { const g = ok(P, '의지', 40, P.realm * 6); i.meet(P, n, '은혜 입은 이'); n.bond = g ? 30 : 18; n.owe = (n.owe || 0) + 1; n.rom = { o: 'savedThem', y0: P.year, n: 0, log: [] }; addLog(P, n, `${at}에서 구해 준 날`); if (!g) { P.hurt = Math.min(3, (P.hurt || 0) + 1); } say(P, g ? `${J(n.name, '을를')} 끌어냈다. ${J(n.name, '이가')} 떨리는 손으로 내 소매를 붙들고 이름을 물었다.` : `${J(n.name, '을를')} 끌어냈지만 나도 다쳤다. ${J(n.name, '이가')} 제 치마를 찢어 내 상처를 동였다.`, 'ok'); i.addFame(P, 6); } },
      { t: '사람을 불러 온다', go: function* (P, n) { i.meet(P, n, '아는 사람'); n.bond = 6; say(P, '사람들을 불러 모았다. 일은 수습됐다. 그 사람은 고맙다는 말을 남기고 사라졌다.', 'muted'); } },
    ]);
  }
  const text = `${i.atText(P, at)}에서 ${sc2} 꼼짝없이 당할 뻔했다. 그때 ${J(n.name, '이가')} 끼어들어 나를 끌어냈다. 정신을 차려 보니 ${J(n.name, '이가')} 내 상처를 보고 혀를 차고 있었다.`;
  return yield* ask(P, '나를 구한 사람', text, n, [
    { t: '이름을 묻고 은혜를 갚겠다 한다', go: function* (P, n) { i.meet(P, n, '은인'); n.bond = 22; P.iowe = (P.iowe || 0); n.iowe = (n.iowe || 0) + 1; n.rom = { o: 'savedMe', y0: P.year, n: 0, log: [] }; addLog(P, n, `${at}에서 나를 구한 날`); say(P, `"갚을 생각 말고 몸이나 챙겨요." ${J(n.name, '은는')} 그렇게 말하고 갔다. 이름만은 알려 주었다.`, 'ok'); } },
    { t: '쑥스러워 고개만 숙인다', go: function* (P, n) { i.meet(P, n, '은인'); n.bond = 12; n.rom = { o: 'savedMe', y0: P.year, n: 0, log: [] }; addLog(P, n, `${at}에서 나를 구한 날`); say(P, `${J(n.name, '은는')} 대답도 듣지 않고 떠났다. 등에 멘 칼집만 오래 눈에 남았다.`, 'muted'); } },
  ]);
}
// 은혜로 맺은 사람을 다시 만난다(갚으러 가거나 갚으러 온다)
function* boonAgain(P, n) {
  n.rom.k = (n.rom.k || 1) + 1; n.rom.ky = P.year; cnt(P, 'boon2');
  const mine = n.rom.o === 'savedMe';
  const text = mine ? `${yw(yrsOf(P, n))} 전 나를 구해 준 ${J(n.name, '을를')} ${I().atText(P, '거리')}에서 다시 보았다. ${pk(P, ['짐이 무거워 보였다.', '병든 아버지 약값을 구하러 다닌다고 했다.', '이번엔 그쪽이 쫓기는 눈치였다.'])}` : `${yw(yrsOf(P, n))} 전 내가 구해 준 ${J(n.name, '이가')} 찾아왔다. ${pk(P, ['손수 담근 술 한 단지를 들고 왔다.', '내 이름을 수소문해 사흘을 걸어왔다고 했다.', '그때 찢어진 내 옷을 기워 왔다.'])}`;
  return yield* ask(P, mine ? '은혜를 갚을 때' : '은혜를 갚으러 온 사람', text, n, [
    { t: mine ? '그때의 은혜를 갚는다' : '반갑게 맞아 술잔을 나눈다', go: function* (P, n) { bump(n, 12); addLog(P, n, mine ? '은혜를 갚은 날' : '술을 들고 찾아온 날'); if (mine && P.wealth >= 2) P.wealth -= 1; say(P, `${mine ? '이번엔 내가 도왔다. ' : ''}해가 질 때까지 이야기가 이어졌다. ${reveal(P, n)}`, 'ok'); } },
    { t: '짧게 인사만 나눈다', go: function* (P, n) { bump(n, 3); addLog(P, n, '짧은 재회'); say(P, '짧게 안부만 묻고 헤어졌다.', 'muted'); } },
  ]);
}
// 사문 안의 이성 사형제(사문에 든 지 한 해 넘은 사람에게 한 번)
function sectSeed(P) {
  const i = I(), f = P.member && i.facDef(P.member.fid); if (!f || !['sect', 'clan'].includes(f.lad) || (f.rel === '불')) return false;
  const sexW = P.sex === 'm' ? 'f' : 'm', older = P.R() < 0.5;
  const rel = sexW === 'f' ? (older ? '사저' : '사매') : (older ? '사형' : '사제');
  const n = i.makeNpc(P, rel, [-1, 0], { sex: sexW, martial: true }); n.sex = sexW; n.org = f.n; n.fid = f.id; n.age = Math.max(14, P.age + (older ? 1 + Math.floor(P.R() * 3) : -1 - Math.floor(P.R() * 3))); i.fleshOut(P, n);
  i.meet(P, n, rel); n.bond = 12; n.rom = { o: 'sect', y0: P.year, n: 0, log: [] }; addLog(P, n, '같은 연무장에서 처음 칼을 맞댄 날'); n.rom.n = 0;
  say(P, `${f.n} 연무장에서 ${rel} ${J(n.name, '과와')} 짝을 지어 초식을 맞췄다. ${pk(P, [`${J(n.name, '이가')} 내 발이 늦다고 세 번이나 지적했다.`, `${J(n.name, '은는')} 말이 없었지만 칼끝이 정확했다.`, `둘 다 사부에게 혼이 났다. 벌로 물을 길으며 처음 말을 텄다.`])}`, 'bond');
  cnt(P, 'sectSeed'); st(P).sectSeed = P.year; return true;
}
// 사형제와 함께 지내는 해(아직 마음은 아니다): 기억이 쌓인다
const SECT_DAYS = ['새벽 수련에 둘만 일찍 나와 말없이 검을 닦았다', '사문 심부름으로 둘이 산 아래 마을에 다녀왔다', '대련에서 내가 이겼다. 그날 저녁 밥상에 내 몫의 고기가 없었다', '사부의 생신상을 둘이 차렸다. 국이 짰다', '벌로 장경각 청소를 함께 했다'];
// 어린 날의 소꿉친구(일곱~열두 살, 한 번)
function childSeed(P) {
  const i = I(), sexW = P.sex === 'm' ? 'f' : 'm';
  const n = i.makeNpc(P, '소꿉친구', [0, 0], { sex: sexW, martial: false }); n.sex = sexW; n.age = Math.max(5, P.age + Math.floor(P.R() * 3) - 1); i.fleshOut(P, n); n.home = P.place;
  i.meet(P, n, '벗'); n.bond = 20; n.rom = { o: 'child', y0: P.year, n: 0, log: [] }; addLog(P, n, pk(P, ['감 서리를 하다 담에서 떨어진 날', '개울에서 가재를 잡던 여름', '소꿉놀이에서 신랑 각시를 하던 날'])); n.rom.n = 0;
  say(P, `옆집 ${J(n.name, '과와')} 날마다 붙어 다녔다. ${pk(P, ['둘이 감 서리를 하다 담에서 떨어져 같이 혼이 났다.', '개울에서 가재를 잡다 해가 지는 줄 몰랐다.', '소꿉놀이에서 늘 신랑 각시를 했다. 동네 어른들이 놀렸다.'])}`, 'bond');
  cnt(P, 'childSeed'); st(P).child = P.year; return true;
}

// ---------- 2. 구애의 길 ----------
const COURT = {
  sect: [['사부 몰래 뒷산에서', '사부 몰래 뒷산 폭포 아래서 둘이 검을 맞췄다. 칼끝이 스칠 때마다 웃음이 났다', '폭포 아래서 몰래 검을 맞춘 날'], ['사문 심부름 길', '사문 심부름으로 둘이 먼 고을까지 다녀왔다. 돌아오는 길을 일부러 돌았다', '심부름 길을 일부러 돌아온 날'], ['야간 수련', '밤 수련 끝에 지붕 위에 나란히 앉아 별을 보았다', '지붕 위에서 별을 본 밤']],
  child: [['옛 골목', '어린 날 뛰놀던 골목을 함께 걸었다. 담벼락에 새긴 둘의 이름이 아직 있었다', '담벼락의 두 이름을 다시 찾은 날'], ['고향 잔치', '고향 마을 잔치에서 어른들이 "그 둘 아직이냐"고 놀렸다', '고향 잔치에서 놀림을 받은 날']],
  comrade: [['표행 길 야영', '표행 길 모닥불 앞에서 둘만 깨어 있었다. 마른 떡을 나눠 먹었다', '모닥불 앞에서 마른 떡을 나눠 먹은 밤'], ['함께 맡은 일', '맡은 일을 둘이서 끝냈다. 끝내고 나니 아쉬웠다', '둘이서 일을 끝낸 날']],
  rival: [['비무 약속', '약속한 비무 날이었다. 칼보다 말이 길어졌다', '칼보다 말이 길었던 비무 날'], ['다친 날', '그 사람이 다쳤다는 말을 듣고 밤길을 달려갔다', '밤길을 달려간 날']],
  savedMe: [['은혜 갚기', '은혜를 갚겠다고 그 사람 집 지붕을 고쳐 주었다. 사흘이면 될 일을 열흘 걸렸다', '열흘 걸려 지붕을 고친 일']],
  savedThem: [['찾아온 날', '그 사람이 또 찾아왔다. 이번엔 핑계도 대지 않았다', '핑계 없이 찾아온 날']],
  daily: [['단골 자리', '늘 앉던 자리에 늘 그 사람이 있었다. 오늘은 내가 먼저 찻값을 냈다', '처음으로 찻값을 낸 날'], ['등불 축제', '등불 축제 날, 둘이 강물에 등을 띄웠다. 소원은 서로 말하지 않았다', '강물에 등을 띄운 밤']],
  chance: [['다시 우연', '우연이라 하기엔 너무 자주 마주쳤다. 이번에도 우연이라고 우겼다', '우연이라고 우긴 날'], ['비 오는 처마', '소나기를 피하다 한 처마 밑에 섰다. 비가 그쳐도 둘 다 움직이지 않았다', '한 처마 밑에서 비를 피한 날']],
  match: [['선 본 뒤', '선을 본 뒤 두 번째 만남이었다. 처음보다 말이 늘었다', '두 번째로 마주 앉은 날'], ['집안 어른들 몰래', '어른들 몰래 둘이서만 저잣거리를 걸었다', '어른들 몰래 저잣거리를 걸은 날']],
  any: [['그 사람이 아플 때', '그 사람이 앓아누웠다. 사흘을 곁에서 죽을 쑤었다', '사흘을 곁에서 죽을 쑨 일'], ['그 사람의 일', '그 사람 일을 거들었다. 서툴러서 오히려 일을 늘렸다', '서툴게 일을 거들던 날'], ['좋아하는 것', '그 사람이 좋아하는 것을 들고 찾아갔다', '좋아하는 것을 들고 찾아간 날'], ['작은 다툼', '사소한 말끝에 다퉜다. 사흘 만에 그 사람이 먼저 떡을 들고 왔다', '사흘 다투고 떡으로 푼 일']],
};
function* court(P, n) {
  const r = romOf(P, n), pool = (COURT[r.o] || []).concat(COURT.any).filter(c => !r.log.some(x => x.endsWith(c[2])) || P.R() < 0.25);
  const [t, s, mem] = pk(P, pool.length ? pool : COURT.any); cnt(P, 'court');
  const like = t === '좋아하는 것' ? ` ${J(n.likes || '꽃', '을를')} 내밀자 ${J(n.name, '이가')} 눈을 크게 떴다.` : '';
  const fight = t === '작은 다툼' && n.hates ? ` 따져 보니 내가 ${J(n.hates, '을를')} 건드린 탓이었다.` : '';
  const text = `${s}.${like}${fight} ${memo(P, n, mem)}`.replace(/  +/g, ' ');
  return yield* ask(P, t, text, n, [
    { t: '속마음을 조금 더 보인다', h: '성품', go: function* (P, n) { const g = ok(P, '성품', 40, (n.bond || 0) / 8); bump(n, g ? 9 : 4); addLog(P, n, mem); say(P, g ? `${reveal(P, n) || `${J(n.name, '이가')} 가만히 웃었다.`}` : '할 말을 다 하지 못했다. 그래도 곁에 있었다.', g ? 'ok' : 'muted'); } },
    { t: '농담으로 넘긴다', go: function* (P, n) { bump(n, 4); addLog(P, n, mem); say(P, `${J(n.name, '이가')} 웃었다. ${pk(P, ['그걸로 됐다.', '오늘은 그 정도면 충분했다.'])}`, 'muted'); } },
  ]);
}
// 고백: 둘이 지나온 일을 꺼내며
function* confess(P, n) {
  const r = romOf(P, n), y = P.year - r.y0; cnt(P, 'confess');
  const at = pk(P, ['복숭아꽃이 지는 언덕에서', '등불이 떠내려가는 강가에서', '달 밝은 돌다리 위에서', '첫눈 오는 처마 밑에서', '모닥불이 사위어 가는 밤에']);
  const text = `${at} ${J(n.name, '과와')} 둘만 남았다. ${y >= 2 ? `알고 지낸 지 ${yw(y)}째.` : ''} ${memo(P, n)} 오래 품은 말이 목까지 차올랐다.`.replace(/  +/g, ' ');
  return yield* ask(P, '고백', text, n, [
    { t: '그날 일을 꺼내며 마음을 털어놓는다', h: '함께 겪은 일이 많을수록', go: function* (P, n) { yield* confAns(P, n, Math.min(20, r.n * 4)); } },
    { t: '서툴게, 좋아한다고만 한다', h: '풍모', go: function* (P, n) { yield* confAns(P, n, ok(P, '풍모', 45) ? 12 : 0); } },
    { t: '아직 말하지 않는다', go: function* (P, n) { bump(n, 1); say(P, '말은 다시 삼켰다. 다음 기회가 있을 것이다.', 'muted'); } },
  ]);
}
function* confAns(P, n, b) {
  const pf = ROM.ensure(P, n), roll = (n.bond || 0) + b + (n.heart || 0.5) * 25 + (P.R() - 0.5) * 30;
  n.confY = P.year; if (roll >= 55 || roll < 35) { n.confDone = P.year; romOf(P, n).confDone = P.year; }
  if (roll >= 55) { n.rels = n.rels.filter(x => x !== '마음에 둔 사람').concat('정인'); bump(n, 10); romOf(P, n).st = 2; addLog(P, n, '마음을 확인한 날'); I().addAch(P, '정인'); cnt(P, 'confessYes');
    say(P, `${/수줍/.test(pf.tr.join()) ? `${J(n.name, '은는')} 고개를 숙인 채 내 소매 끝을 쥐었다.` : /장난/.test(pf.tr.join()) ? `${J(n.name, '이가')} 웃음을 터뜨렸다. "그걸 이제 알았어요?"` : `${J(n.name, '이가')} 한참 말이 없다가 내 손을 잡았다.`} "${pk(P, ['나도요. 오래전부터.', '그날부터였어요.', '먼저 말해 줘서 고마워요.'])}"`, 'big'); }
  else if (roll >= 35) { bump(n, 2); n.waitY = P.year; say(P, `${J(n.name, '은는')} 얼굴을 붉히고 "조금만 생각할 시간을 줘요"라고 했다. 싫다는 말은 아니었다.`, 'muted'); cnt(P, 'confessWait'); }
  else { bump(n, -12); cnt(P, 'confessNo'); say(P, `${J(n.name, '은는')} 미안한 얼굴로 고개를 저었다. "당신은 좋은 사람이에요. 그런데…" 돌아오는 길에 오래 강을 보았다.`, 'ng'); if ((n.bond || 0) < 10 || P.R() < 0.3) { n.rels = n.rels.filter(x => x !== '마음에 둔 사람'); romOf(P, n).over = P.year; } }
}
// 장애: 가문 반대·사문 규율·연적·신분·정사·원수 집안
function obstacle(P, n) {
  const i = I(), pf = ROM.ensure(P, n), l = [];
  const mf = P.member && i.facDef(P.member.fid), nf = facOf(n);
  const nAl = n.t === '사' ? -30 : n.t === '마' ? -60 : 10;
  if (pf.kind === 'rich' || pf.kind === 'clan') l.push(['family', 3]);
  if (mf && nf && mf.id !== nf.id && (P.rep[nf.id] || 0) < -10) l.push(['feud', 3]);
  if (mf && nf && mf.id === nf.id) l.push(['sectrule', 2]);
  if (Math.abs(P.align - nAl) > 55) l.push(['side', 3]);
  if ((P.origin.status === '천민') !== (pf.kind === 'poor') && (pf.kind === 'rich' || P.origin.status === '천민')) l.push(['status', 2]);
  if (pf.sec && pf.sec.k === 'betrothed') l.push(['betrothed', 3]);
  l.push(['rival', 1.5], ['family', 1]);
  return i.wpick(P, l, x => x[1])[0];
}
function* obstacleAsk(P, n) {
  const i = I(), r = romOf(P, n), k = r.obs, nm = n.name, nf = facOf(n), mf = P.member && i.facDef(P.member.fid);
  cnt(P, 'obs'); cnt(P, 'obs_' + k);
  const done = (msg, kk) => { r.obsDone = P.year; addLog(P, n, kk || '고비를 넘긴 날'); if (msg) say(P, msg, 'ok'); };
  const fail = (msg) => { bump(n, -10); r.obsTry = P.year; if (msg) say(P, msg, 'ng'); };
  const quit = function* (P, n) { n.rels = n.rels.filter(x => !LOVE_R.includes(x)).concat('헤어진 사람'); bump(n, -25); r.over = P.year; say(P, `${J(nm, '은는')} 마지막으로 내 얼굴을 오래 보았다. "알아요. 당신 탓이 아니에요." 그게 끝이었다.`, 'ng'); P.events.push(`${P.age}세에 ${J(nm, '과와')} 헤어졌다`); };
  const T = {
    family: [`${nm}의 ${pk(P, ['아버지', '큰오라비', '어머니'])}가 우리 사이를 알았다. "${P.realm >= 1 ? '칼 쓰는 떠돌이' : '가진 것 없는 사람'}에게 우리 아이를 줄 수는 없다." ${J(nm, '은는')} 집에 갇혔다.`, '집안의 반대'],
    feud: [`${J(nf ? nf.n : '그 사람의 사문', '과와')} ${J(mf ? mf.n : '내 쪽', '은는')} 피를 본 사이다. 둘의 일이 알려지자 양쪽 어른들이 들고 일어났다. "원수의 사람과 무슨 연이냐."`, '원수 집안'],
    sectrule: [`사부가 우리 일을 알았다. "수련하는 몸이 사사로운 정에 빠지면 칼이 무뎌진다." 사문 규율로 둘은 한 해 동안 서로 말을 섞지 말라는 명이 떨어졌다.`, '사문의 규율'],
    side: [`${J(nm, '은는')} ${n.t === '사' || n.t === '마' ? '사파' : '정파'} 쪽 사람이고 나는 ${P.align < -20 ? '사파' : '정파'} 쪽에 서 있다. 둘이 함께 다니는 것을 본 사람들이 수군댄다. 양쪽 모두에서 "저쪽 사람과 어울리면 너도 저쪽"이라는 말이 들려왔다.`, '정사의 벽'],
    status: [`신분이 다르다. ${P.origin.status === '천민' ? `${nm}의 집안은 내 출신을 듣고 문을 닫았다` : `내 집안 어른들이 ${nm}의 출신을 듣고 얼굴을 굳혔다`}. "근본 없는 혼인은 안 된다."`, '신분의 차'],
    betrothed: [`${nm}에게 어려서 정한 정혼자가 있다는 것을 알게 되었다. 그쪽 집안에서 혼례 날을 잡자고 사람을 보냈다.`, '옛 정혼'],
    rival: [`${nm} 곁에 ${J(pk(P, ['부잣집 도령', '이름난 젊은 검객', '세가의 공자', '관아 나리의 아들']), '이가')} 맴돈다. 그쪽 집안이 혼담을 넣었다는 말까지 들린다.`, '연적'],
  }[k] || ['둘 사이에 큰 벽이 섰다.', '벽'];
  if (k === 'betrothed' && n.pf.sec) n.pf.sec.shown = true;
  const opts = [];
  if (['family', 'status', 'betrothed'].includes(k)) opts.push({ t: '찾아가 엎드려 청한다', h: '의지', go: function* (P, n) { if (ok(P, '의지', 52, (n.bond || 0) / 8 + i.stageOf(P.fame || 0) * 5)) done(`대문 앞에 사흘을 서 있었다. 나흘째 문이 열렸다. "밥은 먹고 서 있어야지." 허락이 떨어졌다.`, '허락을 받아 낸 날'); else fail('문은 끝내 열리지 않았다. 몇 해가 걸릴지 모른다.'); } });
  if (['family', 'status', 'feud'].includes(k)) opts.push({ t: '이름을 얻어 다시 오겠다고 한다', go: function* (P, n) { r.promise = { y: P.year, fame: P.fame || 0 }; bump(n, 6); say(P, `${J(nm, '은는')} "기다릴게요"라고만 했다.`, 'muted'); } });
  if (['feud', 'side', 'sectrule'].includes(k)) opts.push({ t: '어른들 앞에서 둘의 뜻을 밝힌다', h: '언변', go: function* (P, n) { if (ok(P, '언변', 55, (n.bond || 0) / 8)) { done('말이 끝나자 한참 아무도 입을 열지 않았다. 그러다 가장 나이 든 어른이 웃었다. "젊은 것들 고집을 누가 꺾나." 벽 하나가 내려앉았다.', '어른들 앞에 선 날'); if (k === 'feud' && nf) i.repAdd(P, nf.id, 8); } else { fail('말은 벽에 부딪쳤다. 그날 뒤로 우리를 보는 눈이 더 차가워졌다.'); if (mf) i.repAdd(P, mf.id, -5); } } });
  if (k === 'sectrule') opts.push({ t: '한 해를 참고 수련에만 매진한다', h: '의지', go: function* (P, n) { if (ok(P, '의지', 45)) { done('한 해 동안 눈길도 주지 않았다. 해가 바뀌던 날 사부가 둘을 불렀다. "됐다. 칼이 무뎌지지 않았구나."', '한 해를 참은 날'); P.qi = (P.qi || 0) * 1.02; } else fail('반년을 못 넘기고 몰래 만나다 들켰다. 둘 다 벌을 받았다.'); } });
  if (k === 'side') opts.push({ t: '둘이 강호의 편 가르기에서 물러난다', go: function* (P, n) { P.align = Math.round((P.align || 0) * 0.6); n.t = '중'; done('둘이서 편을 버리기로 했다. 양쪽 다 서운해했지만 그 대신 둘이 남았다.', '편을 버린 날'); } });
  if (k === 'rival' || k === 'betrothed') opts.push({ t: '상대를 찾아가 담판한다', h: '언변 또는 칼', go: function* (P, n) {
    const rv = i.makeNpc(P, k === 'rival' ? '연적' : '그 사람의 정혼자', [-1, 1], { sex: P.sex, martial: P.R() < 0.6 }); rv.sex = P.sex; i.meet(P, rv, '맞수');
    if (ok(P, '언변', 50)) { done(`${J(rv.name, '이가')} 한참 나를 보더니 술잔을 비웠다. "…그 사람 눈이 누굴 보는지 나도 알아." 그쪽이 물러났다.`, '연적이 물러난 날'); return; }
    if (rv.martial && P.realm >= 1) { const fr = yield* i.fightAsk(P, rv, '연적과의 비무', { spar: true }); if (!P.alive) return; if (fr && fr.win) done(`칼이 끝나자 ${J(rv.name, '이가')} 고개를 숙였다. "졌다. 잘해 줘라."`, '비무로 결판낸 날'); else fail(`졌다. ${J(nm, '이가')} 내 상처를 싸매며 울었다. "누가 칼로 정하래요."`); }
    else fail('말이 엇나갔다. 그쪽 집안이 혼담을 더 서둘렀다.'); } });
  opts.push({ t: '함께 떠나자고 한다', h: '그쪽 집안·사문과 척진다', go: function* (P, n) {
    if ((n.bond || 0) >= 55 || P.R() < 0.35) { done(`달 없는 밤에 둘이서 고을을 빠져나왔다. 뒤에서 누군가 이름을 불렀지만 돌아보지 않았다.`, '함께 달아난 밤'); r.eloped = P.year; if (nf) i.repAdd(P, nf.id, -20); const to = i.nearPlace(P, 160); if (to) i.moveTo(P, to); cnt(P, 'elope'); }
    else fail(`${J(nm, '은는')} 고개를 저었다. "집을 버릴 수는 없어요. 조금만 기다려 줘요."`); } });
  opts.push({ t: '마음을 접는다', go: quit });
  return yield* ask(P, T[1], T[0], n, opts);
}
// 이름을 얻어 다시 오겠다던 약속: 명성이 한 단 오르면 문이 열린다
function promiseKept(P, n) { const r = n.rom; if (!r || !r.promise || r.obsDone) return false; const i = I(); return i.stageOf(P.fame || 0) > i.stageOf(r.promise.fame) || P.year - r.promise.y >= 5; }

// 청혼: 둘이 지나온 일과 그 사람다운 정표
ROM.ready = function (P, n) { const r = romOf(P, n), y = P.year - r.y0, s = r.n + Math.min(3, (n.mem || []).length); return r.o === 'match' ? y >= 1 && s >= 2 : y >= 2 && s >= 3; };
function giftFor(P, n) {
  const lk = n.likes || '';
  if (/매화|꽃|버드나무|대나무/.test(lk + (n.pf || {}).like2)) return /매화/.test(lk) ? '매화를 새긴 은비녀' : '꽃을 새긴 은비녀';
  if (/칼|검|사냥|말/.test(lk) || (n.martial && P.R() < 0.5)) return '손수 고른 단검 한 자루';
  if (/시|책|바둑|장기|글/.test(lk + (n.pf || {}).like2)) return '옛 시집 한 권과 붓 한 자루';
  if (/차|술|과자|음식|떡|밥/.test(lk + (n.pf || {}).like2)) return '이름난 차 한 봉과 옥가락지';
  return pk(P, ['옥가락지 한 쌍', '어머니가 남긴 비녀', '손수 깎은 나무 빗']);
}
const WED_AT = {
  sect: (P, n) => `혼례는 사문 연무장에서 올렸다. 사형제들이 칼을 들어 꽃길을 만들었다.`,
  clan: (P, n) => `${facOf(n) ? facOf(n).n : '그 집안'}의 대청에서 혼례를 올렸다. 하객이 마당 밖까지 늘어섰다.`,
  rich: (P, n) => `그 집안이 잔치를 크게 벌였다. 고을 사람 절반이 국수를 얻어먹었다.`,
  poor: (P, n) => `혼례는 조촐했다. 정화수 한 그릇을 떠 놓고 하늘에 절했다.`,
  outcast: (P, n) => `혼례 자리에 강호의 험한 얼굴들이 섞여 앉았다. 칼은 모두 문밖에 풀어 두었다.`,
  plain: (P, n) => `마을 잔치처럼 혼례를 올렸다. 이웃들이 떡과 술을 들고 왔다.`,
};
function* propose(P, n) {
  const i = I(), r = romOf(P, n), pf = ROM.ensure(P, n), y = P.year - r.y0, g = giftFor(P, n);
  cnt(P, 'propose');
  const first = { sect: '같은 연무장에서 처음 칼을 맞댄', child: '골목에서 함께 뛰놀던', comrade: '처음 함께 일을 맡았던', rival: '처음 칼을 맞댄', savedMe: '네가 나를 구해 준', savedThem: '내가 너를 처음 만난', friend: '처음 술잔을 나눈', daily: `${(DAILY[r.di] || {}).at || '장터'}에서 처음 마주친`, chance: '처음 눈이 마주친', match: '처음 선을 본', looks: '네가 처음 찾아온', acq: '처음 만난' }[r.o] || '처음 만난';
  const text = `${J(g, '을를')} 품에 넣고 ${J(n.name, '을를')} 찾아갔다. ${y >= 2 ? `${first} 날부터 ${yw(y)}가 지났다.` : ''} ${memo(P, n)} 무슨 말부터 꺼낼까.`.replace(/  +/g, ' ');
  return yield* ask(P, '청혼', text, n, [
    { t: '지나온 날들을 하나하나 꺼내며 청한다', h: '함께한 일이 많을수록', go: function* (P, n) { yield* answer(P, n, g, 10 + Math.min(15, r.n * 3)); } },
    { t: '짧게, 평생을 함께해 달라고만 한다', go: function* (P, n) { yield* answer(P, n, g, 5); } },
    { t: '아직이다', go: function* (P, n) { r.wait = P.year; say(P, '정표는 다시 품에 넣었다. 다음 봄에는 꼭.', 'muted'); } },
  ]);
}
function* answer(P, n, g, b) {
  const i = I(), r = romOf(P, n), pf = n.pf;
  const yes = (n.bond || 0) + b + (n.heart || 0.5) * 20 >= 70 || P.R() < 0.2;
  if (!yes) { bump(n, -6); r.wait = P.year; say(P, `${J(n.name, '은는')} 정표를 한참 보다가 내 손에 다시 쥐여 주었다. "${pf.sec && !pf.sec.shown ? '당신에게 아직 말 못 한 게 있어요. 그걸 말할 수 있을 때까지만.' : '조금만 더 시간을 줘요.'}"`, 'muted'); cnt(P, 'proposeWait'); return; }
  const tr = pf.tr[0] || '';
  const line = /수줍/.test(tr) ? `${J(n.name, '은는')} 얼굴을 가리고 고개만 끄덕였다.` : /장난/.test(tr) ? `${J(n.name, '이가')} 웃음을 터뜨렸다. "왜 이렇게 늦었어요." 그러고는 울었다.` : /자존심|원칙/.test(tr) ? `"한 번 한 말은 물리지 않는 거예요." ${J(n.name, '이가')} 정표를 받아 들었다.` : /눈물/.test(tr) ? `${J(n.name, '은는')} 대답 대신 울었다. 한참 뒤에야 "네"가 나왔다.` : `${J(n.name, '은는')} ${J(g, '을를')} 받아 들고 오래 들여다보았다. "이거, 평생 하고 다닐 거예요."`;
  say(P, line, 'big'); addLog(P, n, '청혼을 받아 준 날');
  if (!has(n, '혼약')) { n.rels = n.rels.filter(x => !['마음에 둔 사람', '정인'].includes(x)).concat('혼약'); }
  const sp = spouseOf(P); if (sp) return; // 산 배우자가 있으면 혼약에 머문다(삼각은 tri가 맡는다)
  const mo = LIFE.SOC && LIFE.SOC.mourning && LIFE.SOC.mourning(P); if (mo) return;
  say(P, (WED_AT[pf.kind] || WED_AT.plain)(P, n) + (r.eloped ? ' 그쪽 집안 자리는 비어 있었다.' : '') + (pf.sec && pf.sec.shown ? '' : ''), 'love');
  yield* i.wed(P, n);
  if (P.spouse === n) { cnt(P, 'wedRom'); cnt(P, 'wed_' + r.o); n.rom.wedY = P.year; }
}

// ---------- 4. 이미 있는 사람과의 갈등 ----------
const FOUND = [
  n => `${n.name}에게서 온 쪽지를 내 옷소매에서 찾았다`, () => '이웃 사람이 본 것을 말해 주었다', n => `${J(n.name, '이가')} 집 앞까지 찾아왔다`, () => '내 옷에서 낯선 향이 났다', () => '내가 잠꼬대로 다른 이름을 불렀다',
];
const anger = (P, a) => { const pf = ROM.ensure(P, a); return /질투/.test(pf.tr.join()) ? `${J(a.name, '이가')} 찻잔을 벽에 던졌다. 사기 조각이 발밑까지 튀었다.` : /자존심|원칙/.test(pf.tr.join()) ? `${J(a.name, '은는')} 소리치지 않았다. 얼음장 같은 목소리로 "설명해 봐요"라고만 했다.` : /눈물|다정/.test(pf.tr.join()) ? `${J(a.name, '은는')} 울지도 않고 나를 한참 보았다. 그게 더 아팠다.` : /원한/.test(pf.tr.join()) ? `${J(a.name, '은는')} 웃었다. 그 웃음이 무서웠다.` : `${J(a.name, '이가')} 문을 닫고 들어가 나오지 않았다.`; };
function* tri(P, a, b, how) {
  const i = I(), ra = romOf(P, a), rb = romOf(P, b), pa = ROM.ensure(P, a); ROM.ensure(P, b);
  rb.triOf = a.id; cnt(P, 'tri'); cnt(P, 'tri_' + how);
  const mateW = has(a, '배우자') ? (P.sex === 'm' ? '아내' : '남편') : '정인';
  const disc = how === 'concubine' ? `${J(b.name, '을를')} 들인 뒤로 ${mateW} ${J(a.name, '과와')} 한 지붕 아래가 냉랭하다.` : `${mateW} ${J(a.name, '이가')} ${J(b.name, '과와')}의 일을 알았다. ${pk(P, FOUND)(b)}.`;
  const text = `${disc} ${anger(P, a)}`;
  const jl = Math.min(1, pa.j + (pa.cond === 'noConc' || pa.cond === 'truth' ? 0.25 : 0)), deep = (a.bond || 0); // 첫 대면의 약속(첩은 들이지 말라·거짓말은 말라)을 어겼다
  const stay = () => deep / 100 + (1 - jl) * 0.5 + (P.bonds.some(k => alive(k) && has(k, '자식')) ? 0.15 : 0) - (ra.scar || 0) * 0.12;
  const goLeave = function* (msg) { yield* leave(P, a, msg); };
  const opts = [
    { t: '솔직히 다 털어놓는다', h: '언변. 마음이 깊을수록 받아 준다', go: function* (P) {
      const g = ok(P, '언변', 45, deep / 6 - jl * 15);
      if (g && stay() > 0.45) { yield* accept(P, a, b, '털어놓은 말을 끝까지 들었다'); }
      else if (stay() > 0.3) { ra.scar = (ra.scar || 0) + 2; bump(a, -18); say(P, `${J(a.name, '이가')} 말했다. "둘 중 하나를 골라요. 오늘."`, 'ng'); yield* choose(P, a, b); }
      else yield* goLeave(`${J(a.name, '은는')} 끝까지 듣고 나서 일어섰다. "고마워요. 거짓말은 안 해서."`);
    } },
    { t: '잡아뗀다', h: '들키면 더 나빠진다', go: function* (P) {
      if (ok(P, '언변', 58 + jl * 10)) { ra.doubt = P.year; ra.scar = (ra.scar || 0) + 1; bump(a, -6); rb.hidden = P.year; rb.triOf = null; say(P, `말을 이어 붙였다. ${J(a.name, '은는')} 더 묻지 않았다. 믿는 눈은 아니었다.`, 'muted'); cnt(P, 'triHide'); }
      else { ra.scar = (ra.scar || 0) + 3; bump(a, -30); say(P, `거짓말은 한 마디 만에 무너졌다. ${J(a.name, '은는')} 그 거짓말을 바람보다 더 오래 기억할 것이다.`, 'ng'); if (P.R() < 0.5 + jl * 0.3) yield* backlash(P, a, b); else yield* goLeave(`${J(a.name, '은는')} 그날 밤 짐을 쌌다.`); }
    } },
    { t: '둘 다 품겠다고 설득한다', h: '언변·명성. 실패하면 집안이 들고 일어난다', need: P => P.sex === 'm' || !has(a, '배우자'), go: function* (P) {
      if (ok(P, '언변', 55, i.stageOf(P.fame || 0) * 5 + deep / 8 - jl * 20)) yield* accept(P, a, b, '긴 밤 끝에 고개를 끄덕였다');
      else { ra.scar = (ra.scar || 0) + 2; bump(a, -22); say(P, `"나를 뭘로 보고." ${J(a.name, '은는')} 그 말만 남기고 친정으로 갔다.`, 'ng'); yield* backlash(P, a, b); }
    } },
    { t: `${J(b.name, '을를')} 보낸다`, go: function* (P) {
      b.rels = b.rels.filter(x => !LOVE_R.concat('측실', '가족').includes(x)).concat('헤어진 사람'); b.family = false; bump(b, -30); rb.triOf = null; rb.over = P.year; ra.scar = (ra.scar || 0) + 1; bump(a, 4);
      if (P.flags.affair && P.flags.affair.n === b.id) P.flags.affair = null;
      say(P, `${J(b.name, '을를')} 찾아가 끝내자고 했다. ${J(b.name, '은는')} ${(ROM.ensure(P, b).j > 0.7) ? '울지 않았다. "기억해 둘게요." 그 말이 오래 걸렸다.' : '고개를 숙이고 떠났다.'} 집에 돌아오니 ${J(a.name, '이가')} 말없이 상을 차렸다. 상처는 아물겠지만 흉은 남을 것이다.`, 'muted');
      cnt(P, 'triGiveUp'); if (ROM.ensure(P, b).j > 0.7 && P.R() < 0.4) rb.grudge = P.year;
    } },
  ];
  return yield* ask(P, how === 'concubine' ? '한 지붕 두 사람' : '들킨 마음', text, a, opts);
}
function* accept(P, a, b, line) {
  const ra = romOf(P, a), rb = romOf(P, b); ra.scar = (ra.scar || 0) + 1; bump(a, -10); cnt(P, 'triAccept');
  if (has(a, '배우자') && P.sex === 'm') { b.rels = b.rels.filter(x => !LOVE_R.includes(x)).concat(has(b, '측실') ? [] : ['측실', '가족']); b.family = true; b.home = P.place; if (LIFE.LK && LIFE.LK.harem) LIFE.LK.harem(P); }
  if (P.flags.affair && P.flags.affair.n === b.id) P.flags.affair = null;
  ra.rivalry = { b: b.id, y: P.year, peace: 0 };
  say(P, `${J(a.name, '은는')} ${line}. "${has(a, '배우자') ? '이 집 안주인은 나예요. 그건 잊지 마요.' : '내가 먼저였다는 것만 잊지 마요.'}" 허락이었지만, 그날 뒤로 웃는 얼굴이 조금 달라졌다.`, 'muted');
}
function* choose(P, a, b) {
  return yield* ask(P, '고르라는 말', `${J(a.name, '과와')} ${b.name}. 오늘 하나를 골라야 한다.`, a, [
    { t: `${J(a.name, '을를')} 붙잡는다`, go: function* (P) { b.rels = b.rels.filter(x => !LOVE_R.concat('측실').includes(x)).concat('헤어진 사람'); bump(b, -30); romOf(P, b).triOf = null; bump(a, 6); if (P.flags.affair && P.flags.affair.n === b.id) P.flags.affair = null; say(P, `${J(b.name, '을를')} 보냈다. ${J(a.name, '은는')} 그 밤 내 손을 놓지 않았다. 그래도 그 일은 둘 사이에 오래 남았다.`, 'muted'); cnt(P, 'triKeep'); } },
    { t: `${J(b.name, '을를')} 택한다`, go: function* (P) { yield* leave(P, a, `${J(a.name, '은는')} 고개를 끄덕이고 나갔다. 문소리가 작았다.`); b.rels = b.rels.filter(x => x !== '마음에 둔 사람' && x !== '측실').concat(has(b, '정인') ? [] : ['정인']); bump(b, 10); if (P.flags.affair && P.flags.affair.n === b.id) P.flags.affair = null; cnt(P, 'triSwap'); } },
  ]);
}
// 떠남: 이혼, 출가, 친정으로
function* leave(P, a, msg) {
  const ra = romOf(P, a), pf = ROM.ensure(P, a), kids = P.bonds.filter(k => alive(k) && has(k, '자식'));
  const nun = pf.kind === 'sect' || /원칙|생각이 깊/.test(pf.tr.join()) ? P.R() < 0.45 : P.R() < 0.15;
  a.rels = a.rels.filter(x => !['배우자', '정인', '혼약', '가족'].includes(x)).concat(has(a, '배우자') ? '옛 배우자' : '헤어진 사람'); a.family = false; if (P.spouse === a) P.spouse = null;
  bump(a, -25); ra.left = { y: P.year, nun }; for (const k of kids) bump(k, -12);
  say(P, `${msg} ${nun ? `몇 달 뒤 ${J(a.name, '이가')} 머리를 깎고 ${a.sex === 'f' ? '암자' : '절'}에 들었다는 소식이 왔다.` : `${J(a.name, '은는')} ${pf.kind === 'sect' ? '사문으로' : '친정으로'} 돌아갔다.`}${kids.length ? ' 아이들은 그날을 오래 기억할 것이다.' : ''}`, 'ng');
  P.events.push(`${P.age}세에 ${J(a.name, '과와')} ${nun ? '갈라섰다(그 사람은 출가했다)' : '갈라섰다'}`); cnt(P, nun ? 'triNun' : 'triLeave');
  if (/원한/.test(pf.tr.join()) || (pf.j > 0.85 && P.R() < 0.5)) ra.revenge = P.year + 1 + Math.floor(P.R() * 2);
  else if ((pf.kind === 'clan' || pf.kind === 'sect' || pf.kind === 'rich') && P.R() < 0.6) ra.house = P.year + 1;
}
// 친정·사문이 들고 일어나거나, 그 사람이 직접 앙갚음한다
function* backlash(P, a, b) { const ra = romOf(P, a), pf = ROM.ensure(P, a); if (pf.kind === 'clan' || pf.kind === 'sect' || pf.kind === 'rich' || P.R() < 0.4) ra.house = P.year; else ra.revenge = P.year + 1; if (ra.house === P.year) yield* houseRise(P, a); }
function* houseRise(P, a) {
  const i = I(), ra = romOf(P, a), pf = ROM.ensure(P, a), f = facOf(a); ra.house = null; cnt(P, 'house');
  const who = i.makeNpc(P, pf.kind === 'sect' ? `${a.name}의 사형` : `${a.name}의 오라비`, [0, 1], { sex: 'm', martial: pf.kind === 'sect' || pf.kind === 'clan' || P.R() < 0.5 }); who.sex = 'm'; if (f) { who.org = f.n; who.fid = f.id; }
  const text = `${pf.kind === 'sect' ? `${f ? f.n : '그 사문'}에서` : `${a.name}의 친정에서`} 사람들이 왔다. 앞장선 ${J(who.name, '이가')} 마당에 칼집을 내리꽂았다. "우리 ${a.sex === 'f' ? '누이' : '형제'}를 이렇게 대하고도 무사할 줄 알았나."`;
  if (f) i.repAdd(P, f.id, -15);
  return yield* ask(P, '들고 일어난 집안', text, who, [
    { t: '무릎 꿇고 사죄한다', h: '돈과 체면이 든다', go: function* (P, n) { const c = Math.min(P.wealth, 3 + Math.floor(P.wealth * 0.1)); P.wealth -= c; i.addFame(P, -10); bump(a, 6); i.meet(P, n, '아는 사람'); n.bond = -10; say(P, `머리를 숙였다. 사죄의 값으로 ${i.money(c)}을 내놓았다. ${J(n.name, '은는')} 침을 뱉고 돌아갔다. 고을에 말이 돌았다.`, 'muted'); } },
    { t: '칼로 답한다', h: '싸움', need: P => P.realm >= 1, go: function* (P, n) { const r = yield* i.fightAsk(P, n, '들고 일어난 집안', {}); if (!P.alive) return; i.meet(P, n, '원수'); n.bond = -50; bump(a, -15); if (f) i.repAdd(P, f.id, -15); say(P, r && r.win ? `${J(n.name, '은는')} 피를 흘리며 물러갔다. 이긴 싸움이었지만 ${a.name}의 집안과는 이제 원수다.` : `흙바닥에 쓰러졌다. ${J(n.name, '은는')} "다음엔 목이다"라고 했다.`, 'ng'); } },
    { t: `${J(a.name, '을를')} 내세워 말린다`, need: P => alive(a) && (a.bond || 0) > -10, h: '그 사람의 마음에 달렸다', go: function* (P, n) { if ((a.bond || 0) + 20 > 30 * ROM.ensure(P, a).j) { bump(a, 8); i.meet(P, n, '아는 사람'); say(P, `${J(a.name, '이가')} 나와 오라비 앞을 막아섰다. "내 일이에요. 내가 정해요." 사람들은 물러갔다. 그날 밤 ${J(a.name, '은는')} 내게 한 마디도 하지 않았다.`, 'muted'); } else { say(P, `${J(a.name, '은는')} 나오지 않았다. 문 너머에서 "알아서 해요"라는 말만 들렸다. 사람들이 세간을 부수고 갔다.`, 'ng'); P.wealth = Math.max(0, P.wealth - 2); } } },
  ]);
}
function* revenge(P, a) {
  const i = I(), ra = romOf(P, a); ra.revenge = null; cnt(P, 'revenge');
  const b = P.bonds.find(x => x.id === (ra.rivalry || {}).b) || P.bonds.find(x => alive(x) && x !== a && has(x, ['배우자', '측실', '정인']));
  const k = pk(P, b ? ['poison', 'rumor', 'hire'] : ['rumor', 'hire']);
  if (!(a.rels || []).includes('원수') && (a.bond || 0) < -20) a.rels.push('원수');
  if (k === 'rumor') { i.addFame(P, -25); P.infamy = (P.infamy || 0) + 15; say(P, `고을에 내 험담이 돌기 시작했다. ${pk(P, ['처자식을 버린 사람이라고', '은혜를 원수로 갚는 사람이라고', '여자 문제로 칼을 뽑는 사람이라고'])}. 말의 처음을 따라가 보니 ${I().ESS ? I().ESS(a.name) : a.name + '였다'}.`, 'ng'); return true; }
  if (k === 'poison' && b) {
    return yield* ask(P, '앙갚음', `${J(b.name, '이가')} 저녁을 먹고 쓰러졌다. 입술이 파랗다. 그날 부엌에 낯선 사람이 들었었다는 말이 있다. 누가 보냈는지는 짐작이 간다. ${J(a.name, '은는')} 아직 나를 놓지 않았다.`, b, [
      { t: '내공으로 독을 밀어낸다', need: P => P.realm >= 2, go: function* (P) { P.qi = (P.qi || 0) * 0.95; bump(b, 12); say(P, `밤새 등에 손을 대고 기를 밀어 넣었다. 새벽에 ${J(b.name, '이가')} 검은 피를 토하고 눈을 떴다.`, 'ok'); } },
      { t: '의원을 불러 온다', h: P => I().money(3), go: function* (P) { P.wealth = Math.max(0, P.wealth - 3); if (P.R() < 0.8) { bump(b, 8); say(P, `의원이 해독제를 썼다. ${J(b.name, '은는')} 사흘 만에 일어났다.`, 'ok'); } else { b.hurtY = P.year; say(P, `목숨은 건졌지만 ${J(b.name, '은는')} 그 뒤로 목소리가 쉬었다.`, 'ng'); } } },
      { t: `${J(a.name, '을를')} 찾아가 따진다`, go: function* (P) { a.bond = -60; say(P, `${J(a.name, '은는')} 웃었다. "증거가 있어요?" 증거는 없었다. 그 집 문을 나서며 다시는 이 문을 넘지 않겠다고 다짐했다.`, 'ng'); } },
    ]);
  }
  const h = i.makeNpc(P, '돈을 받고 온 칼잡이', [0, 1], { martial: true }); h.sex = 'm';
  say(P, `밤길에 복면이 앞을 막았다. "누가 보냈는지는 알 거요." ${a.name}의 이름이 떠올랐다.`, 'ng');
  const r = yield* i.fightAsk(P, h, '앙갚음의 칼', {}); if (!P.alive) return true;
  say(P, r && r.win ? '칼잡이는 달아났다. 품에서 떨어진 돈주머니에 낯익은 수가 놓여 있었다.' : '겨우 목숨만 건졌다.', r && r.win ? 'ok' : 'ng');
  return true;
}
// 신경전: 새 사람과 옛 사람
const RIVAL_EV = [
  ['생일상', '${a}의 생일상을 ${b}이 차렸다. ${a}은 수저를 들지 않았다.'],
  ['내 곁자리', '연회에서 누가 내 곁에 앉을지를 두고 ${a}과 ${b}의 눈길이 부딪쳤다.'],
  ['아이의 서열', '아이들 사이에 누가 먼저냐는 말이 나왔다. ${a}과 ${b}이 처음으로 언성을 높였다.'],
  ['선물', '내가 ${b}에게 준 비녀를 ${a}이 보았다. 그날 저녁 밥상이 차가웠다.'],
  ['앓아누운 날', '${a}이 앓아누웠다. 약을 달여 온 것은 뜻밖에 ${b}이었다.'],
];
function* rivalry(P, a, b) {
  const ra = romOf(P, a), rv = ra.rivalry; rv.y2 = P.year; cnt(P, 'rivalry');
  const [t, s] = pk(P, RIVAL_EV), text = fillAB(s, a, b);
  const peace = function (d, msg) { rv.peace += d; say(P, msg, d > 0 ? 'ok' : 'ng'); if (rv.peace >= 2 && !rv.done) { rv.done = P.year; ra.scar = Math.max(0, (ra.scar || 0) - 2); cnt(P, 'peace'); say(P, `그해 겨울, ${J(a.name, '과와')} ${J(b.name, '이가')} 한 상에 마주 앉아 바느질을 하고 있었다. 무슨 이야기를 하는지 둘이 같이 웃었다. 끝내 남이 된 줄 알았는데.`, 'big'); I().addAch(P, '한 지붕 아래의 화해'); } };
  return yield* ask(P, `한 지붕 두 사람 — ${t}`, text, a, [
    { t: `${J(a.name, '의')} 편을 든다`.replace(/의의 편/, '의 편'), go: function* (P) { bump(a, 6); bump(b, -8); peace(0, `${J(b.name, '은는')} 고개를 숙였다. 집은 조용해졌지만 조용한 게 다는 아니었다.`); } },
    { t: `${J(b.name, '의')} 편을 든다`.replace(/의의 편/, '의 편'), go: function* (P) { bump(b, 6); bump(a, -10); ra.scar = (ra.scar || 0) + 1; peace(-1, `${J(a.name, '은는')} 그날 처음으로 내 앞에서 울었다.`); if ((ra.scar || 0) >= 5 && P.R() < 0.4) yield* leave(P, a, `${J(a.name, '은는')} 더는 못 하겠다고 했다.`); } },
    { t: '둘을 한자리에 앉히고 말을 듣는다', h: '성품', go: function* (P) { if (ok(P, '성품', 48, rv.peace * 6)) { bump(a, 4); bump(b, 4); peace(1, `밤늦게까지 셋이 앉아 있었다. 다 풀리지는 않았지만, 서로의 말을 처음으로 끝까지 들었다.`); } else peace(-1, `말이 말을 낳았다. 결국 둘 다 방문을 닫았다.`); } },
    { t: '못 본 척한다', go: function* (P) { peace(0, '못 본 척했다. 집 안의 공기는 그대로였다.'); } },
  ]);
}
const fillAB = (s, a, b) => s.replace(/\$\{([ab])\}([이가과와을를은는])?/g, (m, w, p) => { const n = w === 'a' ? a : b; return p ? J(n.name, { 이: '이가', 가: '이가', 과: '과와', 와: '과와', 을: '을를', 를: '을를', 은: '은는', 는: '은는' }[p]) : n.name; });

// ---------- 5. 혼인 뒤의 날들 ----------
const MARRIED = [
  { k: 'train', need: (P, sp) => (sp.martial || (sp.realm || 0) > 0) && P.realm >= 1, t: '함께하는 수련', s: (P, sp) => `새벽 마당에서 ${J(sp.name, '과와')} 검을 맞췄다. ${J(sp.name, '은는')} ${pk(P, ['내 빈틈을 정확히 찔렀다', '내가 놓친 호흡을 짚어 주었다', '둘의 초식이 처음으로 맞물렸다'])}.`, o: [
    { t: '둘이 맞추는 합격진을 만든다', h: '정교', go: function* (P, sp) { const g = ok(P, '정교', 45); bump(sp, g ? 8 : 4); if (g) { P.flags.coupleArt = (P.flags.coupleArt || 0) + 1; const m = I().mainArt(P); if (m) m.sung = Math.min(I().artMax(m.def), m.sung + I().artMax(m.def) / 40); } return g ? '몇 달 만에 둘만 아는 합이 하나 생겼다. 등을 맡길 사람이 있다는 건 칼끝을 가볍게 한다.' : '합은 자꾸 어긋났다. 그래도 웃으며 어긋났다.'; } },
    { t: '이기려 든다', go: function* (P, sp) { bump(sp, -2); return `이겼다. ${J(sp.name, '은는')} 칼을 거두며 "재미없다"고 했다.`; } }] },
  { k: 'quarrel', t: '다툼', s: (P, sp) => `${pk(P, [`내가 또 ${J(sp.hates || '약속을 어기는 일', '을를')} 건드렸다`, '돈 씀씀이 이야기로 시작했다', '내가 집을 너무 오래 비운다는 말로 시작했다', '아이 일로 시작했다'])}. 언성이 높아졌다. ${ /고집|자존심/.test(sp.pf.tr.join()) ? `${J(sp.name, '은는')} 절대 먼저 굽히지 않는 사람이다.` : /눈물|수줍/.test(sp.pf.tr.join()) ? `${J(sp.name, '은는')} 말 대신 눈물이 먼저 나오는 사람이다.` : ''}`, o: [
    { t: '먼저 사과한다', go: function* (P, sp) { bump(sp, 6); return '먼저 고개를 숙였다. 이튿날 아침상에 내가 좋아하는 반찬이 올라왔다.'; } },
    { t: '그 사람이 좋아하는 것으로 마음을 푼다', go: function* (P, sp) { bump(sp, 9); return `${J(sp.likes || '좋아하는 것', '을를')} 구해 와 말없이 내밀었다. ${J(sp.name, '이가')} 피식 웃었다. "이런 건 또 기억하네."`; } },
    { t: '끝까지 버틴다', go: function* (P, sp) { bump(sp, -7); romOf(P, sp).scar = (romOf(P, sp).scar || 0) + (P.R() < 0.3 ? 1 : 0); return '사흘 동안 한 집에서 남처럼 지냈다.'; } }] },
  { k: 'kid', need: (P, sp) => P.year - (P.married || P.year) >= 3 && !P.bonds.some(k => alive(k) && has(k, '자식')) && (sp.age || 30) < 42, t: '아이 문제', s: (P, sp) => `혼인한 지 ${yw(P.year - (P.married || P.year))}가 지났는데 아이가 없다. ${J(sp.name, '이가')} ${pk(P, ['절에 가서 백일기도를 드리겠다고 했다', '밤마다 몰래 우는 것을 보았다', '친척들의 수군거림을 들었다'])}.`, o: [
    { t: '이름난 의원을 찾아간다', h: P => I().money(4), need: P => P.wealth >= 4, go: function* (P, sp) { P.wealth -= 4; bump(sp, 6); if (P.R() < 0.45) { P.flags.kidHope = P.year; return '의원이 약을 지어 주었다. 이듬해 봄, 기다리던 소식이 왔다.'; } return '의원은 고개를 저었다. 둘이 손을 잡고 돌아왔다.'; } },
    { t: '아이를 거둔다', go: function* (P, sp) { const i = I(), k = i.makeNpc(P, '거둔 아이', [0, 0], { band: [0, 0], martial: false }); k.age = 4 + Math.floor(P.R() * 4); k.sex = P.R() < 0.5 ? 'f' : 'm'; i.meet(P, k, '자식'); k.rels.push('가족'); k.family = true; k.home = P.place; k.bond = 40; bump(sp, 10); cnt(P, 'adopt'); return `전란에 부모를 잃은 ${J(k.name, '을를')} 거두었다. ${J(sp.name, '이가')} 아이를 안고 놓지 않았다.`; } },
    { t: '둘이면 된다고 말한다', go: function* (P, sp) { bump(sp, 8); return `"둘이면 돼." ${J(sp.name, '이가')} 한참 내 어깨에 얼굴을 묻고 있었다.`; } }] },
  { k: 'dream', need: (P, sp) => !sp.pf.dreamDone && (sp.pf.seen.dream || P.R() < 0.5), t: '그 사람의 꿈', s: (P, sp) => `${J(sp.name, '이가')} 밤늦게 말을 꺼냈다. "나, 아직 ${J(dreamOf(sp).t.replace(/것$/, '거'), '을를')} 못 잊었어요." ${sp.pf.seen.dream ? '' : '처음 듣는 이야기였다.'}`, o: [
    { t: '내 일을 미루고 돕는다', h: P => '재산·한 해', go: function* (P, sp) { const d = dreamOf(sp); sp.pf.seen.dream = sp.pf.seen.dream || P.year; if (P.wealth >= d.cost) { P.wealth -= d.cost; sp.pf.dreamDone = P.year; bump(sp, 16); cnt(P, 'dreamDone'); P.events.push(`${P.age}세에 ${sp.name}의 꿈을 함께 이뤘다`); return `${d.done}. ${J(sp.name, '은는')} 그날 오래 울었다.`; } bump(sp, 8); return '가진 것이 모자랐다. 그래도 둘이 첫 걸음을 뗐다. 몇 해 뒤에 다시 해 보기로 했다.'; } },
    { t: '지금은 때가 아니라고 한다', go: function* (P, sp) { sp.pf.seen.dream = sp.pf.seen.dream || P.year; bump(sp, -5); return `${J(sp.name, '은는')} "알아요"라고 했다. 그 뒤로 다시는 그 이야기를 꺼내지 않았다.`; } }] },
  { k: 'house', need: (P, sp) => ['sect', 'clan', 'rich', 'poor'].includes(sp.pf.kind), t: '그 사람 집안의 일', s: (P, sp) => ({ sect: `${facOf(sp) ? facOf(sp).n : '그 사람의 사문'}에 일이 났다. ${pk(P, ['사파 무리가 산문 아래까지 왔다고 한다', '장문인 자리를 두고 다툼이 붙었다고 한다', '비급 한 권이 사라졌다고 한다'])}. ${J(sp.name, '이가')} 짐을 싸고 있었다.`, clan: `${facOf(sp) ? facOf(sp).n : '처가'}에서 급한 서신이 왔다. ${pk(P, ['가주가 쓰러졌다', '다른 세가와 땅을 두고 칼이 오갔다', '집안 어른이 우리 혼인을 이제야 문제 삼는다'])}.`, rich: `처가의 ${pk(P, ['비단 배가 침몰했다', '창고에 불이 났다', '관아와 송사가 붙었다'])}. 장인어른이 나를 찾는다.`, poor: `${sp.name}의 ${pk(P, ['어머니가 앓아누웠다', '남동생이 노름빚에 몰렸다', '고향 집이 장마에 무너졌다'])}.` }[sp.pf.kind]), o: [
    { t: '함께 가서 내 일처럼 나선다', go: function* (P, sp) { const i = I(), f = facOf(sp); bump(sp, 12); if (f) i.repAdd(P, f.id, 10); if (sp.pf.kind === 'sect' && P.realm >= 1 && P.R() < 0.5) { const e = i.makeNpc(P, '산문을 노린 사파 무인', [0, 1], { martial: true }); const r = yield* i.fightAsk(P, e, '처가 사문의 일', {}); if (!P.alive) return ''; return r && r.win ? `칼을 거두자 ${sp.name}의 사형제들이 나를 다시 보았다. "그 사람 보는 눈은 있었구나."` : '이기지는 못했지만 버텼다. 그것으로 충분했다.'; } if (sp.pf.kind !== 'sect' && P.wealth >= 3) { P.wealth -= 3; } return `한 철을 그 사람 집안 일에 매달렸다. 일이 수습되자 ${J(sp.name, '이가')} 내 손을 꼭 쥐었다.`; } },
    { t: '그 사람만 보낸다', go: function* (P, sp) { bump(sp, -3); return `${J(sp.name, '은는')} 혼자 떠났다가 두 달 만에 돌아왔다. 별말은 없었다.`; } },
    { t: '그 집 일에 엮이기 싫다고 한다', go: function* (P, sp) { bump(sp, -14); romOf(P, sp).scar = (romOf(P, sp).scar || 0) + 1; return `"당신 집안 일이었으면 내가 그랬겠어요?" ${J(sp.name, '은는')} 그 말을 두고두고 했다.`; } }] },
  { k: 'save', need: (P, sp) => (P.hurt || 0) >= 1 || (P.wounds || []).length > 0, t: '그 사람이 나를 구했다', s: (P, sp) => (sp.martial || (sp.realm || 0) > 0) ? `다친 몸으로 돌아오던 밤, 뒤를 밟은 자들이 있었다. 대문 앞에서 ${J(sp.name, '이가')} 칼을 들고 막아섰다. 내가 아는 ${sp.name}의 얼굴이 아니었다.` : `상처가 덧나 사흘을 앓았다. ${J(sp.name, '이가')} 한숨도 자지 않고 곁을 지켰다. ${sp.pf.craft.includes('약초') ? '그 사람이 캐 온 약초가 열을 내렸다.' : '새벽마다 찬물에 수건을 적셨다.'}`, o: [
    { t: '고맙다고, 처음으로 소리 내어 말한다', go: function* (P, sp) { P.hurt = Math.max(0, (P.hurt || 0) - 1); bump(sp, 10); cnt(P, 'saved'); return `${J(sp.name, '은는')} "이제야?" 하고 웃었다. 그날 이 사람이 없었다면.`; } },
    { t: '말없이 그 손을 잡는다', go: function* (P, sp) { P.hurt = Math.max(0, (P.hurt || 0) - 1); bump(sp, 8); cnt(P, 'saved'); return '그 손이 떨리고 있었다. 나보다 더 무서웠던 것이다.'; } }] },
  { k: 'memory', need: (P, sp) => P.year - (P.married || P.year) >= 2, t: '처음 만난 날', s: (P, sp) => `${J(sp.name, '이가')} 문득 물었다. "우리 처음 본 날 기억해요?" ${ROM.recall(P, sp) || '그날이 떠올랐다.'}`, o: [
    { t: '그날을 하나하나 꺼낸다', go: function* (P, sp) { bump(sp, 7); return `${J(sp.name, '이가')} 웃다가 내 어깨를 쳤다. "그걸 다 기억해요?" 그날 밤은 옛이야기로 샜다.`; } },
    { t: '"그랬던가" 하고 웃는다', go: function* (P, sp) { bump(sp, -2); return `${J(sp.name, '은는')} 눈을 흘겼다. "나만 기억하지, 늘."`; } }] },
  { k: 'scar', need: (P, sp) => (romOf(P, sp).scar || 0) >= 2, t: '남은 앙금', s: (P, sp) => `별일 아닌 말끝에 ${J(sp.name, '이가')} 그 일을 다시 꺼냈다. ${pk(P, ['"그때 당신이 어떻게 했는지 난 다 기억해요."', '"당신 말은 이제 반만 믿어요."', '말 대신 오래 나를 보았다.'])}`, o: [
    { t: '몇 번이고 다시 사과한다', go: function* (P, sp) { const r = romOf(P, sp); if (P.R() < 0.4) r.scar = Math.max(0, r.scar - 1); bump(sp, 4); return '사과는 쉬웠고 용서는 더뎠다. 그래도 한 뼘쯤은 가까워졌다.'; } },
    { t: '언제까지 그 이야기냐고 한다', go: function* (P, sp) { bump(sp, -10); return '그날 밤 두 사람은 등을 돌리고 누웠다.'; } }] },
];
// 비밀이 드러난다
function* secretAsk(P, n) {
  const i = I(), s = n.pf.sec; ROM.revealSecret(P, n); cnt(P, 'secret'); cnt(P, 'secret_' + s.k); i.know(P, n, 1);
  const nm = n.name;
  const T = {
    feud: `${J(nm, '이가')} 무릎을 꿇었다. "말해야 할 게 있어요. 나는 ${s.t.replace(/다$/, '어요')}." 손이 떨리고 있었다.`,
    cult: `낯선 자들이 ${nm}의 이름을 묻고 다닌다. 그날 밤 ${J(nm, '이가')} 털어놓았다. "나는 ${s.t.replace(/다$/, '어요')}."`.replace('있어요어요', '있어요'),
    betrothed: `${nm}의 옛 정혼자 집안에서 사람이 찾아왔다. ${J(nm, '은는')} 얼굴이 하얗게 질렸다.`,
    ill: `${J(nm, '이가')} 기침 끝에 피를 토했다. 소매로 감추려는 것을 붙잡았다. "말 안 하려고 했어요. 오래된 병이에요."`,
    hidden: `밤에 집에 든 도둑을 ${J(nm, '이가')} 맨손으로 제압했다. 그 손놀림은 내가 아는 ${nm}의 것이 아니었다. ${J(nm, '은는')} 한숨을 쉬었다. "…숨기려던 건 아니에요."`,
    debt: `흑도 빚쟁이들이 문을 두드렸다. ${J(nm, '은는')} 집안 빚을 혼자 갚아 왔다고 했다. 남은 빚이 적지 않다.`,
    sibling: `${J(nm, '이가')} 꿈결에 누군가의 이름을 불렀다. 아침에 물으니 어려서 잃은 동생 이름이라고 했다. 아직 찾고 있다고.`,
    spy: `${J(nm, '이가')} 울며 털어놓았다. "처음엔 누가 시켜서 당신 곁에 왔어요. 지금은… 아니에요. 그건 믿어 줘요."`,
  }[s.k] || `${J(nm, '이가')} 오래 숨겨 온 이야기를 꺼냈다. ${s.t}`;
  const O = [
    { t: '상관없다고 안아 준다', go: function* (P) { bump(n, 15); if (s.k === 'ill') n.ill = P.year; say(P, `"상관없어." 그 말에 ${J(nm, '이가')} 무너지듯 울었다. 숨길 것이 없어진 얼굴이 처음으로 편해 보였다.`, 'ok'); } },
    { t: '왜 이제야 말하느냐고 따진다', go: function* (P) { bump(n, -12); romOf(P, n).scar = (romOf(P, n).scar || 0) + 1; say(P, `${J(nm, '은는')} 대꾸하지 못했다. 그 밤 둘 사이에 처음으로 금이 갔다.`, 'ng'); } },
  ];
  if (s.k === 'cult' && P.realm >= 1) O.push({ t: '쫓아온 자들을 막는다', h: '싸움', go: function* (P) { const e = i.makeNpc(P, '마교의 추격자', [0, 1], { martial: true }); e.t = '마'; const r = yield* i.fightAsk(P, e, '쫓아온 자들', {}); if (!P.alive) return; bump(n, r && r.win ? 20 : 10); say(P, r && r.win ? `추격자는 돌아가지 못했다. ${J(nm, '은는')} 그날 밤 처음으로 깊이 잠들었다.` : '겨우 쫓아 보냈다. 그들은 또 올 것이다.', r && r.win ? 'ok' : 'ng'); } });
  if (s.k === 'debt' || s.k === 'betrothed') O.push({ t: '그 빚(파혼값)을 내가 갚는다', h: P => I().money(5), need: P => P.wealth >= 5, go: function* (P) { P.wealth -= 5; bump(n, 16); say(P, `값을 치렀다. ${s.k === 'betrothed' ? '파혼 문서에 붉은 인이 찍혔다.' : '빚 문서를 아궁이에 넣었다.'} ${J(nm, '이가')} 그 불을 오래 보았다.`, 'ok'); } });
  if (s.k === 'sibling') O.push({ t: '함께 찾아 나선다', go: function* (P) { bump(n, 12); if (P.R() < 0.4) { const sb = i.makeNpc(P, `${nm}의 동생`, [-2, 0], {}); i.meet(P, sb, '처가 사람'); sb.bond = 30; say(P, `석 달을 헤맨 끝에 먼 고을 객잔에서 ${J(sb.name, '을를')} 찾았다. 둘이 부둥켜안고 울었다.`, 'big'); } else say(P, '석 달을 헤맸지만 찾지 못했다. 그래도 둘이 함께 헤맸다.', 'muted'); } });
  if (s.k === 'hidden') O.push({ t: '그 무공을 배워 달라고 한다', go: function* (P) { n.realm = Math.max(n.realm || 0, P.realm, 2); n.martial = true; bump(n, 10); const m = i.mainArt(P); if (m) m.sung = Math.min(i.artMax(m.def), m.sung + i.artMax(m.def) / 25); say(P, `${J(nm, '이가')} 웃었다. "이제야 같이 수련할 맛이 나겠네요."`, 'ok'); } });
  return yield* ask(P, '숨겨 온 이야기', T, n, O);
}
function* married(P, sp) {
  ROM.ensure(P, sp);
  if (sp.pf.sec && !sp.pf.sec.shown && !sp.pf.sec.ext && P.year - (P.married || P.year) >= 1 && P.R() < 0.25) return yield* secretAsk(P, sp);
  const used = st(P).mUsed || (st(P).mUsed = {});
  const pool = MARRIED.filter(e => (!e.need || e.need(P, sp)) && !(used[e.k] > P.year - 4));
  if (!pool.length) return false;
  const e = pk(P, pool); used[e.k] = P.year; cnt(P, 'married'); cnt(P, 'm_' + e.k);
  const text = e.s(P, sp) + ((P.R() < 0.4) ? ` ${reveal(P, sp)}` : '');
  return yield* ask(P, e.t, text.trim(), sp, e.o.map(o => Object.assign({}, o, { go: function* (P2) { const r = yield* o.go(P2, sp); if (r) say(P2, r, 'bond'); } })));
}
ROM.married = married;
// 찾아가기에서 배우자·정인과 함께 보내는 시간
ROM.isMate = (P, n) => alive(n) && has(n, ['배우자', '측실', '정인', '혼약', '마음에 둔 사람']);
ROM.visit = function* (P, n) {
  cnt(P, 'visit'); ROM.ensure(P, n);
  if (has(n, ['배우자', '측실'])) { if (!(yield* married(P, n))) { bump(n, 5); say(P, `${J(n.name, '과와')} 하루를 온전히 함께 보냈다. ${reveal(P, n) || '별일 없는 하루가 좋았다.'}`, 'bond'); } return; }
  romOf(P, n); yield* court(P, n);
};

// ---------- 정혼·정략혼: 첫 대면과 정이 드는 길 ----------
// 혼례 전에 한 번 마주 앉는다(life.js wed 첫머리에서 부름). 함께 겪은 일이 없고 알게 된 지 한 해 안인 사람에게만
const CONDS = [
  { k: 'art', q: '혼인한 뒤에도 무공 수련은 그만두지 않게 해 줘요', r: '수련은 그만두지 않게 해 달라' }, { k: 'parents', q: '늙은 우리 부모님을 곁에서 모시게 해 줘요', r: '늙은 부모를 모시게 해 달라' },
  { k: 'noConc', q: '첩은 들이지 말아 줘요', r: '첩은 들이지 말아 달라' }, { k: 'house', q: '집안 살림과 돈은 제가 맡을게요', r: '살림과 돈은 자기가 맡겠다' }, { k: 'sect', q: '사문 일에는 서로 간섭하지 말아요', r: '사문 일에는 서로 간섭하지 말자' },
  { k: 'home', q: '한 해에 한 번은 고향에 다녀오게 해 줘요', r: '한 해에 한 번은 고향에 보내 달라' }, { k: 'truth', q: '무슨 일이 있어도 거짓말만은 하지 말아 줘요', r: '거짓말만은 하지 말아 달라' },
];
ROM.preWed = function* (P, n) {
  if (!n || (n.rom && (n.rom.n || 0) > 0) || P.year - (n.since ?? P.year) > 1 || has(n, ['배우자'])) return;
  const pf = ROM.ensure(P, n), r = n.rom = { o: 'match', y0: P.year, n: 0, log: [], warm: 0 }; cnt(P, 'preWed');
  const cond = pk(P, CONDS.filter(c => !(c.k === 'art' && !n.martial) && !(c.k === 'sect' && pf.kind !== 'sect')));
  pf.cond = cond.k; pf.seen.house = pf.seen.house || P.year;
  const look = /수줍/.test(pf.tr.join()) ? '눈을 내리깐 채 찻잔만 만지작거렸다' : /자존심|원칙/.test(pf.tr.join()) ? '나를 위아래로 훑어보았다. 값을 매기는 눈이었다' : /장난|털털/.test(pf.tr.join()) ? '먼저 피식 웃었다. "생각보다 멀쩡하게 생겼네요."' : '말없이 내 얼굴을 오래 보았다';
  const text = `혼례를 앞두고 ${J(n.name, '과와')} 단 한 번 마주 앉는 자리가 마련되었다. ${pf.house}. ${J(n.name, '은는')} ${look}. 어른들이 자리를 비키자 ${J(n.name, '이가')} 먼저 말했다. "하나만 청할게요. ${cond.q}."`;
  yield* ask(P, '첫 대면', text, n, [
    { t: '조건을 받아들이고 내 조건도 말한다', h: '언변', go: function* (P, n) { const g = ok(P, '언변', 40); r.stance = g ? 'curious' : 'plain'; bump(n, g ? 8 : 3); addLog(P, n, '첫 대면에서 조건을 나눈 날'); say(P, g ? `"그럼 나도 하나." 내 조건을 듣고 ${J(n.name, '이가')} 처음으로 웃었다. "그 정도면 해 볼 만하겠네요." ${reveal(P, n)}` : `서로 조건을 주고받았다. 장사꾼 흥정 같았지만 적어도 솔직했다.`, g ? 'ok' : 'muted'); } },
    { t: '말없이 그 사람을 살핀다', h: '수읽기', go: function* (P, n) { r.stance = 'plain'; addLog(P, n, '말없이 마주 앉았던 날'); say(P, ok(P, '수읽기', 45) ? `한 시진 동안 말이 몇 마디 없었다. 그래도 알았다. ${reveal(P, n)}` : '한 시진 동안 말이 몇 마디 없었다. 무슨 생각을 하는 사람인지 알 수 없었다.', 'muted'); } },
    { t: '내키지 않는 혼인임을 숨기지 않는다', go: function* (P, n) { r.stance = 'cold'; bump(n, -6); addLog(P, n, '서로 내키지 않던 첫 대면'); say(P, /자존심|원칙/.test(pf.tr.join()) ? `"피차일반이에요." ${J(n.name, '이가')} 찻잔을 탁 내려놓았다. 시작이 이랬다.` : `${J(n.name, '은는')} 잠깐 굳었다가 고개를 숙였다. "…알아요. 나도 고른 게 아니니까." 시작이 이랬다.`, 'ng'); } },
  ]);
};
const WARM = [
  { k: 'room', t: '건넌방의 불', s: (P, n) => `혼례를 올린 지 몇 달, 아직 각방을 쓴다. 밤마다 건넌방 불이 늦게 꺼진다.`, good: '먼저 찾아가 이야기를 청한다', bad: '그 사람이 올 때까지 기다린다', ok: (P, n) => `문을 두드리자 한참 만에 열렸다. 둘이 등잔 하나를 사이에 두고 새벽까지 앉아 있었다.`, no: '기다렸다. 그 사람도 기다리는 것 같았다.' },
  { k: 'dish', t: '아침상', s: (P, n) => `아침상에 내가 지나가며 한 번 말한 반찬이 올라왔다. ${J(n.name, '은는')} 아무 말도 하지 않았다.`, good: '고맙다고 소리 내어 말한다', bad: '모른 척 먹는다', ok: (P, n) => `${J(n.name, '이가')} 귀끝까지 붉어져서 "그냥 남아서요" 했다. 남을 리 없는 반찬이었다.`, no: '그릇을 비웠다. 다음 날 그 반찬은 없었다.' },
  { k: 'flood', t: '함께 넘긴 밤', s: (P, n) => `${pk(P, ['장마에 둑이 터져 물이 마당까지 찼다', '밤에 도둑이 담을 넘었다', '이웃집 불이 우리 지붕까지 옮겨붙었다'])}. 둘이서 밤새 세간을 옮기고 아이와 늙은이를 업어 날랐다.`, good: '그 사람 손을 잡아끈다', bad: '각자 맡은 일만 한다', ok: (P, n) => `새벽에 둘 다 흙투성이로 마루에 주저앉았다. ${J(n.name, '이가')} 내 얼굴을 보고 웃음을 터뜨렸다. 나도 웃었다.`, no: '일은 끝났다. 둘 다 지쳐 말없이 잤다.' },
  { k: 'tears', t: '그 사람의 눈물', s: (P, n) => `친정에서 온 편지를 읽던 ${J(n.name, '이가')} 울고 있었다. 나중에 들으니 ${(n.pf || {}).past ? `${(n.pf || {}).past}고 했다. 그 일이 아직 아프다고.` : '오래된 일 때문이라고 했다.'}`, good: '말없이 곁에 앉는다', bad: '자리를 비켜 준다', ok: (P, n) => `한참 뒤 ${J(n.name, '이가')} 내 어깨에 머리를 기댔다. 혼례 뒤 처음이었다.`, no: '방을 나왔다. 그게 배려인지 외면인지 나도 몰랐다.' },
  { k: 'laugh', t: '처음 웃음', s: (P, n) => `저녁상 앞에서 내가 서툰 농담을 했다. ${J(n.name, '이가')} 참다못해 소리 내어 웃었다. 이 집에서 처음 듣는 웃음이었다.`, good: '한 번 더 웃겨 본다', bad: '머쓱해서 밥만 먹는다', ok: (P, n) => `두 번째 농담은 더 썰렁했다. ${J(n.name, '은는')} 그래서 더 웃었다.`, no: '웃음은 금방 그쳤다. 그래도 한 번은 웃었다.' },
  { k: 'cond', t: '처음의 약속', s: (P, n) => `${J(n.name, '이가')} 첫 대면 때 한 청을 떠올렸다. "처음 만난 날 내가 ${(CONDS.find(c => c.k === (n.pf || {}).cond) || CONDS[6]).r}고 했던 거, 기억해요?"`, good: '지켜 왔다고, 앞으로도 지키겠다고 한다', bad: '그런 말을 했던가 한다', ok: (P, n) => `${J(n.name, '은는')} 고개를 끄덕였다. "당신은 말한 건 지키는 사람이네요." 그 말이 칭찬 중에 제일 좋았다.`, no: (P, n) => `${J(n.name, '은는')} 쓴웃음을 지었다.` },
];
function* warmArc(P, sp) {
  const r = romOf(P, sp), used = r.wUsed || (r.wUsed = {}), pool = WARM.filter(w => !used[w.k] && !(w.k === 'cond' && !(sp.pf || {}).cond));
  if (!pool.length) { r.warmDone = P.year; return false; }
  const w = pk(P, pool); used[w.k] = P.year; cnt(P, 'warm');
  return yield* ask(P, `정이 드는 길 — ${w.t}`, w.s(P, sp), sp, [
    { t: w.good, h: '성품', go: function* (P, n) { const g = ok(P, '성품', 38, (r.warm || 0) * 6) || P.R() < 0.3; bump(n, g ? 9 : 3); if (g) r.warm = (r.warm || 0) + 1; addLog(P, n, w.t); say(P, g ? w.ok(P, n) : '마음과 달리 어색하게 끝났다. 그래도 한 걸음은 뗐다.', g ? 'ok' : 'muted');
      if ((r.warm || 0) >= (r.stance === 'cold' ? 4 : 3) && !r.warmDone) { r.warmDone = P.year; bump(n, 12); cnt(P, 'warmDone'); I().addAch(P, '정이 든 혼인'); say(P, `어느 날 문득 알았다. 집에 돌아오는 길에 ${J(n.name, '을를')} 떠올리면 걸음이 빨라진다. ${J(n.name, '이가')} 그날 저녁 말했다. "처음엔 당신이 싫었어요. 지금은… 모르겠어요. 싫지 않아요." 정해 준 혼인이 그렇게 내 혼인이 되었다.`, 'big'); P.events.push(`${P.age}세에 정해 준 사람 ${J(n.name, '과와')} 정이 들었다`); }
    } },
    { t: w.bad, go: function* (P, n) { bump(n, -2); addLog(P, n, w.t); say(P, typeof w.no === 'function' ? w.no(P, n) : w.no, 'muted'); } },
  ]);
}

// ---------- 해마다 ----------
const loveNow = P => P.bonds.filter(b => alive(b) && has(b, LOVE_R));
ROM.year = function* (P) {
  if (!P.alive || P.captivity || P.jail) return false;
  const s = st(P), sp = spouseOf(P);
  // 그 사람을 만들어 둔다(카드에 보일 수 있게)
  for (const b of P.bonds) if (alive(b) && has(b, LOVE_R.concat(MATE_R))) { ROM.ensure(P, b); romOf(P, b); }
  // 어린 날의 소꿉친구
  if (P.age >= 7 && P.age <= 12 && !s.child && P.R() < 0.12) { childSeed(P); return false; }
  if (P.age < 15) return false;
  // 사문에 든 지 한 해가 지난 사람에게 이성 사형제 하나
  if (P.member && !s.sectSeed && P.age <= 30 && P.year - (P.member.since || P.year) >= 1 && !P.bonds.some(b => alive(b) && b.sex && b.sex !== P.sex && has(b, ['사형', '사제', '사저', '사매']) && Math.abs((b.age || 0) - P.age) <= 8) && P.R() < 0.35) { if (sectSeed(P)) return false; }
  // 앙갚음·집안이 들고 일어남(정해진 해)
  for (const b of P.bonds) { const r = b.rom; if (!r) continue; if (r.house && r.house <= P.year && P.R() < 0.7) { yield* houseRise(P, b); return true; } if (r.revenge && r.revenge <= P.year && P.R() < 0.6) { yield* revenge(P, b); return true; } }
  // 보낸 사람의 앙심(새 사람을 보낸 경우)
  { const g = P.bonds.find(b => b.rom && b.rom.grudge && P.year - b.rom.grudge >= 1 && alive(b)); if (g && P.R() < 0.4) { g.rom.grudge = null; g.rom.revenge = P.year; yield* revenge(P, g); return true; } }
  // 이미 있는 사람과의 갈등: 정실(없으면 정인) A와 새 사람 B
  const A = sp || loveNow(P).filter(b => has(b, ['정인', '혼약'])).sort((x, y) => (x.since || 0) - (y.since || 0))[0];
  if (A) {
    const B = P.bonds.find(b => alive(b) && b !== A && has(b, ['정인', '혼약', '측실', '마음에 둔 사람']) && !(b.rom && (b.rom.triOf === A.id || b.rom.hidden > P.year - 2)) && (has(b, ['정인', '혼약', '측실']) || (b.bond || 0) >= 35));
    if (B) {
      const how = has(B, '측실') ? 'concubine' : (P.flags.affair && P.flags.affair.n === B.id) ? 'affair' : 'new';
      if (how === 'concubine' && !romOf(P, A).rivalry) { romOf(P, A).rivalry = { b: B.id, y: P.year, peace: 0 }; romOf(P, A).scar = (romOf(P, A).scar || 0) + 1; romOf(P, B).triOf = A.id; cnt(P, 'tri'); cnt(P, 'tri_concubine'); }
      else if (P.R() < (how === 'affair' ? 0.4 : 0.55)) { yield* tri(P, A, B, how); return true; }
    }
    const rv = romOf(P, A).rivalry;
    if (rv && !rv.done && rv.y2 !== P.year && P.year - rv.y >= 1 && P.R() < 0.3) { const b = P.bonds.find(x => x.id === rv.b); if (b && alive(b) && has(b, ['측실', '정인', '혼약'])) { yield* rivalry(P, A, b); return true; } else romOf(P, A).rivalry = null; }
  }
  // 정혼·정략혼: 정이 드는 길(혼인 뒤 몇 해)
  if (sp && romOf(P, sp).o === 'match' && !romOf(P, sp).warmDone && P.year - (P.married || P.year) <= 12 && P.R() < (sp.forced ? 0.25 : 0.4)) { if (yield* warmArc(P, sp)) return true; }
  // 혼인 뒤의 날들
  if (sp && P.R() < 0.32) { if (yield* married(P, sp)) return true; }
  if (sp) {
    // 오래된 사이에서 흔들림(혼인한 몸에게 마음을 고백하는 옛 동문·벗): 드물게
    const c = P.R() < 0.03 && sparkCands(P).filter(n => (n.bond || 0) >= 40)[0];
    if (c) { cnt(P, 'tempt'); return !!(yield* ask(P, '오래된 마음', `${yw(yrsOf(P, c))}째 알아 온 ${J(c.name, '이가')} 술에 취해 말했다. "당신이 혼례 올리던 날, 나 그 자리에 못 갔어요. 왜인지 알아요?"`, c, [
      { t: '못 들은 걸로 하겠다고 한다', go: function* (P, n) { n.romCool = P.year; bump(n, -3); bump(sp, 2); say(P, `${J(n.name, '은는')} 웃었다. "그래요. 그게 맞죠." 그날 뒤로 조금 멀어졌다.`, 'muted'); } },
      { t: '그 마음을 받아 준다', go: function* (P, n) { I().meet(P, n, '정인'); bump(n, 15); romOf(P, n).st = 2; addLog(P, n, '오래 숨긴 마음을 들은 밤'); P.flags.affair = { n: n.id, y: P.year, mate: sp.id }; say(P, '그 밤 집에 들어가지 않았다. 오래 묻어 둔 것은 한번 꺼내면 다시 묻히지 않는다.', 'love'); } },
    ])); }
    return false;
  }
  // 구애 중인 사람
  const L = loveNow(P);
  for (const n of L) {
    const r = romOf(P, n);
    if (r.over) continue;
    if (r.promise && !r.obsDone && promiseKept(P, n)) { r.obsDone = P.year; addLog(P, n, '약속을 지키고 돌아간 날'); say(P, `이름을 얻어 다시 오겠다던 약속을 지켰다. ${n.name}의 집 대문이 이번엔 먼저 열렸다.`, 'big'); cnt(P, 'promise'); return true; }
    if (has(n, '마음에 둔 사람') && (n.bond || 0) >= 32 && r.n >= 2 && !r.confDone && !n.confDone && (r.confAsk || 0) < 3 && P.age <= 50 && !(r.confY > P.year - 2) && !(n.confY > P.year - 2) && P.R() < 0.5) { r.confY = P.year; r.confAsk = (r.confAsk || 0) + 1; yield* confess(P, n); return true; }
    if (has(n, ['정인', '혼약']) && (n.bond || 0) >= 45 && r.n >= 2 && !r.obs && P.R() < 0.6) r.obs = obstacle(P, n);
    if (r.obs && !r.obsDone && !r.promise && r.obsTry !== P.year && (r.obsAsk || 0) < 3 && P.R() < 0.5) { r.obsAsk = (r.obsAsk || 0) + 1; yield* obstacleAsk(P, n); return true; }
    if (has(n, ['정인', '혼약']) && (n.bond || 0) >= 55 && ROM.ready(P, n) && (!r.obs || r.obsDone) && !(r.wait > P.year - 2) && P.R() < 0.55) { yield* propose(P, n); return true; }
    if (n.pf && n.pf.sec && !n.pf.sec.shown && !n.pf.sec.ext && has(n, ['정인', '혼약']) && r.n >= 3 && P.R() < 0.12) { yield* secretAsk(P, n); return true; }
    if (r.courtY !== P.year && P.R() < 0.4) { r.courtY = P.year; yield* court(P, n); return true; }
  }
  if (L.length || P.age > 40) return false;
  // 마음이 싹틀 사람: 오래 알아 온 사이
  const C = sparkCands(P);
  if (C.length && P.R() < 0.3) { const n = I().wpick(P, C, n => (n.bond || 0) + 6 * Math.min(6, (n.mem || []).length) + 3 * Math.min(8, yrsOf(P, n))); yield* spark(P, n); return true; }
  // 사형제와의 나날(아직 마음 전)
  const sib = P.bonds.find(b => b.rom && b.rom.o === 'sect' && !b.rom.st && peerOk(P, b) && b.rom.dayY !== P.year);
  if (sib && P.R() < 0.3) { sib.rom.dayY = P.year; const t = pk(P, SECT_DAYS); addLog(P, sib, t.replace(/다$/, '던 날').replace(/었던 날$/, '었던 날')); bump(sib, 6); say(P, `${J(sib.name, '과와')} ${t}.`, 'bond'); cnt(P, 'sectDay'); }
  // 은혜로 맺은 사람이 다시
  const bn = P.bonds.find(b => b.rom && ['savedMe', 'savedThem'].includes(b.rom.o) && !b.rom.st && peerOk(P, b) && (b.rom.k || 1) < 3 && b.rom.ky !== P.year && P.year - b.rom.y0 >= 1);
  if (bn && P.R() < 0.4) { yield* boonAgain(P, bn); return true; }
  if (P.age <= 34 && P.R() < 0.16) { yield* daily(P); return true; }
  if (P.age <= 34 && P.R() < 0.06) { yield* boon(P); return true; }
  return false;
};

// ---------- 인연 탭 카드 ----------
ROM.cardHtml = function (P, n, esc) {
  if (!n.pf && !n.rom) return '';
  if (!n.pf && !(has(n, LOVE_R.concat(MATE_R, ['헤어진 사람', '옛 배우자'])))) {
    const r = n.rom; if (!r || !r.log.length) return '';
    return `<div class="rpchron"><b>오가며 쌓인 일</b><ol>${r.log.slice(-4).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>`;
  }
  const pf = ROM.ensure(P, n), U = '아직 모른다', rows = [], kn = LIFE.knowOf ? LIFE.knowOf(P, n) : (n.know || 1);
  const TH = { craft: 2, house: 2, tr0: 3, likes: 3, tr1: 4, hates: 4, dream: 4, past: 5, tr2: 5 }, sn = {}; for (const k in TH) sn[k] = pf.seen[k] || kn >= TH[k]; // 함께 겪은 장면에서 알게 된 것 + 아는 정도(know)만큼
  rows.push(['집안·사문', sn.house ? pf.house : U]);
  rows.push(['성품', pf.tr.filter((t, i) => sn['tr' + i]).join(' · ') || U]);
  rows.push(['좋아하는 것', sn.likes ? `${n.likes}, ${pf.like2}` : U]);
  rows.push(['싫어하는 것', sn.hates ? n.hates : U]);
  rows.push(['솜씨', sn.craft ? pf.craft : U]);
  rows.push(['꿈', sn.dream ? dreamOf(n).t + (pf.dreamDone ? ' (함께 이뤘다)' : '') : U]);
  rows.push(['지난날', sn.past ? pf.past : U]);
  rows.push(['비밀', pf.sec && pf.sec.shown ? pf.sec.t : (sn.past ? '무언가 말하지 않은 것이 있는 듯하다' : U)]);
  let h = `<div class="kv pinfo romkv"><span>그 사람</span><b></b>${rows.map(r => `<span>${esc(r[0])}</span><b>${esc(r[1])}</b>`).join('')}</div>`;
  const r = n.rom;
  if (r) {
    const y = (n.alive === false ? (n.diedY || r.wedY || P.year) : P.year) - (r.y0 ?? n.since ?? P.year), bits = [`${ORIGIN_W[r.o] || '알고 지내던 사람'}에서 시작했다`, n.alive === false ? '' : y >= 1 ? `${yw(y)}째` : '올해 알게 되었다'].filter(Boolean);
    if (r.obs) bits.push(r.obsDone ? '고비 하나를 함께 넘었다' : '아직 넘지 못한 벽이 있다');
    if (r.scar) bits.push(r.scar >= 3 ? '깊은 앙금이 남아 있다' : '앙금이 남아 있다');
    if (r.rivalry) { const b = P.bonds.find(x => x.id === r.rivalry.b); if (b) bits.push(r.rivalry.done ? `${J(b.name, '과와')}는 끝내 서로를 받아들였다` : `${J(b.name, '과와')} 신경전 중`); }
    if (r.left) bits.push(r.left.nun ? '갈라선 뒤 출가했다' : '갈라섰다');
    h += `<p class="rplate"><b>둘의 이야기</b> ${esc(bits.join(' · '))}</p>`;
    if (r.log.length) h += `<div class="rpchron"><b>둘이 지나온 일</b><ol>${r.log.slice(-6).map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>`;
  }
  return h;
};
ROM.stats = P => st(P).c;
// 다른 모듈(숨은 신분·간자 체계 등)이 쓰는 비밀 입구. 비밀은 n.pf.sec = { k, t, shown } 하나다.
// secretOf: 아직 드러나지 않은 비밀까지 돌려준다. setSecret: 다른 체계가 정한 진실을 그 사람의 비밀로 둔다(카드·고백 장면이 따른다).
// onReveal: 비밀이 드러날 때 부를 함수를 건다 f(P, n, sec) — court.js 장면에서 드러나든 남이 revealSecret을 부르든.
ROM.secretOf = (P, n) => (n && (n.pf || ROM.ensure(P, n)).sec) || null;
ROM.setSecret = function (P, n, sec) { const pf = ROM.ensure(P, n); pf.sec = Object.assign({ shown: false, ext: true }, sec); return pf.sec; };
const HOOKS = []; ROM.onReveal = f => HOOKS.push(f);
ROM.revealSecret = function (P, n) { const s = ROM.secretOf(P, n); if (!s || s.shown) return s; s.shown = P.year; for (const f of HOOKS) try { f(P, n, s); } catch (e) {} return s; };
})();
