// 주연이 아닌 사람들의 평소 말(docs/npc-voice.md). 글은 data/say/*.js(G.NPC_SAY), 성격은 engine/persona.js.
// 하는 일 셋: 그 사람의 성격·사이·나이·하는 일·지금 형편에 맞는 토막을 고른다 / 한 생에 한 번 나온 토막은 다시 내지 않는다 / 맞는 것이 없으면 null을 준다(말하지 않는다).
// 주사위는 생의 난수(P.R)를 쓰지 않는다. 말이 늘어도 그 생에서 벌어지는 일은 달라지지 않는다.
(function (G) {
'use strict';
const L = G.LIFE, PS = L.PS, NV = L.NV = {}, I = () => L._in, SP = () => L.SP;
const has = (n, ...l) => (n.rels || []).some(r => l.includes(r));

// ---------- 글 읽기 ----------
// @ 결:다정 사이:벗/동료 버릇:값 눈:시샘 일:의원 자리:마주침 말:요     다음 @까지의 토막에 두루 걸리는 갈래. /는 또는
// [조건 조건 !조건] 몸짓 :: 대사                                    한 줄이 한 토막. 조건과 몸짓은 없어도 된다. 몸짓은 「누가 …」에 이어지는 말
// @ 줄거리:당나귀 결:수다 사이:벗/동료                               한 사람에게 여러 해에 걸쳐 차례로 일어나는 일. 적힌 차례대로 한 해 넘어 하나씩
// 말: 없음 해체로 적어 그 사이의 말씨로 바꾼다 · 요 높이는 사이에만 그대로 · 라 해라체로 적었다(하게체로만 바꾼다)
let UNITS = null, SAGA = null;
NV.parse = () => {
  if (UNITS) return UNITS; UNITS = []; SAGA = {};
  for (const src of G.NPC_SAY || []) {
    let h = {};
    for (const raw of src.split('\n')) {
      const l = raw.trim(); if (!l || l.startsWith('//')) continue;
      if (l[0] === '@') { h = {}; for (const w of l.slice(1).trim().split(/\s+/)) { const i = w.indexOf(':'); if (i < 0) throw Error('말의 머리: ' + l); const k = w.slice(0, i); h[k] = k === '말' || k === '줄거리' ? w.slice(i + 1) : w.slice(i + 1).split('/'); } if (h.줄거리) SAGA[h.줄거리] = { id: h.줄거리, h, l: [] }; continue; }
      let t = l, c = []; const m = t.match(/^\[([^\]]+)\]\s*/); if (m) { c = m[1].split(/\s+/); t = t.slice(m[0].length); }
      const i = t.indexOf('::'), u = { h, c, dir: i >= 0 ? t.slice(0, i).trim() : '', t: (i >= 0 ? t.slice(i + 2) : t).trim() }; u.id = PS.hash(u.t + u.dir).toString(36);
      if (h.줄거리) SAGA[h.줄거리].l.push(u); else UNITS.push(u);
    }
  }
  return UNITS;
};
NV.saga = () => (NV.parse(), SAGA);

// ---------- 처지 ----------
const SAI = [['원수', '원수', '숙적'], ['짝', '배우자'], ['연인', '정인', '혼약', '마음에 둔 사람'], ['사부', '스승', '사부'], ['제자', '제자'], ['수하', '수하'], ['부모', '아버지', '어머니', '의부', '의모'], ['조부모', '조부모'], ['자식', '자식', '손주'], ['형제', '형제자매'],
  ['윗동문', '사형', '사저'], ['아랫동문', '사제', '사매'], ['벗', '의형제', '벗'], ['맞수', '맞수'], ['단골', '단골'], ['어른', '사문 어른', '장인어른', '윗사람'], ['동료', '동료', '같은 패', '동업자', '고참', '동문', '사촌'], ['은인', '은인'], ['지인', '은혜 입은 이', '아는 사람', '친척']];
NV.sai = n => { if (/^(?:외)?할(?:아버지|머니)$/.test(n.role || '')) return '조부모'; const h = SAI.find(([, ...r]) => has(n, ...r)); return h ? h[0] : null; };
const BLOOD = ['짝', '부모', '형제', '자식', '조부모'];
NV.st = P => P.nv || (P.nv = { v: 1, said: {}, old: {}, cast: [], n: {} });
const rnd = P => { const s = NV.st(P); s.k = (s.k || 0) + 1; return PS.hash(`${P.seed || P.name}:${P.year}:${s.k}`, 97) / 4294967296; };
const newsOf = P => (P.log || []).slice(-1).flatMap(c => c.lines || []).map(l => String(l.t || '')).join(' ');
function ctx(P, n, o = {}) {
  const sai = NV.sai(n), na = n.age == null ? 30 : n.age, d = na - P.age, sp = n.rpSpar || [0, 0], mo = o.month || P.month || 5, mem = n.mem || [];
  const home = !n.apart && !n.far && (sai === '짝' || BLOOD.includes(sai) && n.home === P.place) && !P.captivity;
  const sameSect = !!(P.member && n.fid != null && n.fid === P.member.fid);
  return { P, n, o, sai, na, d, mo, sp, mem, home, sameSect, bond: n.bond || 0, gap: (P.realm || 0) - (n.realm || 0), 결: PS.base(n), 버릇: PS.habit(n), 눈: PS.eye(P, n), 일: PS.work(n), monk: PS.monk(n), rel: SP().rel(P, n) };
}
NV.ctx = ctx;
const wed = P => P.spouse && P.spouse.alive !== false;
const COND = NV.COND = {
  데면: c => c.bond >= 0 && c.bond < 25, 가까움: c => c.bond >= 25, 깊음: c => c.bond >= 60, 틀어짐: c => c.bond < 0,
  강함: c => c.gap >= 1, 약함: c => c.gap <= -1, 비등: c => c.gap === 0, 무인: c => (c.n.realm || 0) >= 1, 나무인: c => (c.P.realm || 0) >= 1,
  윗분: c => ['사부', '부모', '조부모', '어른'].includes(c.sai),
  손위: c => c.d >= 4, 손아래: c => c.d <= -4, 또래: c => Math.abs(c.d) <= 8, 늙음: c => c.na >= 55, 젊음: c => c.na < 35, 그남: c => c.n.sex !== 'f', 그여: c => c.n.sex === 'f', 남: c => c.P.sex !== 'f', 여: c => c.P.sex === 'f',
  다침: c => (c.P.hurt || 0) >= 1, 크게다침: c => (c.P.hurt || 0) >= 2, 그다침: c => (c.n.hurt || 0) >= 1, 전쟁: c => !!(c.P.chain && c.P.chain.id === 'war'), 유부: c => !!wed(c.P), 홀몸: c => !wed(c.P), 그유부: c => c.n === c.P.spouse || !!c.n.spouse || has(c.n, '아버지', '어머니'),
  자식: c => (c.P.bonds || []).some(b => b.alive !== false && has(b, '자식')), 부자: c => (c.P.wealth || 0) >= 300, 가난: c => (c.P.wealth || 0) < 10, 이름남: c => I().stageOf(c.P.fame || 0) >= 2, 악명: c => (c.P.infamy || 0) > (c.P.fame || 0) && I().stageOf(c.P.infamy || 0) >= 1, 문파: c => !!c.P.member, 떠돎: c => !c.P.member && !c.P.force, 문주: c => !!c.P.force,
  같은문파: c => c.sameSect, 한집: c => c.home, 출가: c => c.monk, 속인: c => !c.monk, 오래: c => c.n.since != null && c.P.year - c.n.since >= 12, 새사이: c => c.n.since == null || c.P.year - c.n.since <= 4,
  내가이김: c => c.sp[0] > c.sp[1], 내가짐: c => c.sp[1] > c.sp[0], 겨뤘음: c => c.sp[0] + c.sp[1] > 0, 봄: c => c.mo >= 3 && c.mo <= 5, 여름: c => c.mo >= 6 && c.mo <= 8, 가을: c => c.mo >= 9 && c.mo <= 11, 겨울: c => c.mo === 12 || c.mo <= 2,
  도와줌: c => c.mem.some(e => e.k === 'helped'), 선물함: c => c.mem.some(e => e.k === 'gift'), 다툼: c => c.mem.some(e => e.k === 'quarrel' && c.P.year - e.y <= 4), 거절함: c => c.mem.some(e => e.k === 'refused' && c.P.year - e.y <= 3), 함께함: c => c.mem.some(e => e.k === 'together'), 속말: c => c.mem.some(e => e.k === 'confide'), 술친구: c => c.mem.some(e => e.k === 'drink'), 빚줌: c => (c.n.debt || 0) > 0,
};
for (const k of ['다정', '느긋', '여림', '수다', '짓궂', '당차', '고집', '의리', '뚝뚝', '냉', '셈', '허영']) COND[k] = c => c.결 === k; // [다정]처럼 결 이름도 조건으로 쓴다
const KIND = u => u.c.some(x => /^(?:다정|느긋|여림|수다|짓궂|당차|고집|의리|뚝뚝|냉|셈|허영)$/.test(x));
function test(c, t) {
  let neg = false; if (t[0] === '!') { neg = true; t = t.slice(1); }
  const m = t.match(/^(나이|그나이|경지|해):(\d+)(?:-(\d+))?$/); let r;
  if (m) { const v = m[1] === '나이' ? c.P.age : m[1] === '그나이' ? c.na : m[1] === '경지' ? c.P.realm || 0 : c.P.year; r = v >= +m[2] && v <= (m[3] ? +m[3] : 999); }
  else { if (!COND[t]) throw Error('말의 조건: ' + t); r = COND[t](c); }
  return neg ? !r : !!r;
}
// 조건을 적지 않아도 늘 지키는 것: 술과 고기는 어른의 속인만, 무공 이야기는 둘 다 무공을 아는 사이에서만, 철은 철대로
const DRINK = /술(?![사수래법])|안주|해장|고기|마누라|장가|시집|혼례|처가/, MARTIAL = /비무|초식|내공|검기|경지|대련|목검/, COLD = /함박눈|눈발|눈이 (?:내리|쌓|녹)|고드름|얼음|동짓|화롯불/, HOT = /매미|모내기|장맛비|땡볕|더위|수박|모기/;
NV.guard = (c, t) => !(DRINK.test(t) && (c.P.age < 16 || c.na < 16 || c.monk || c.sameSect && PS.monk(Object.assign({ role: '제자' }, { fid: c.P.member.fid, rels: [] })) && /술|안주|고기/.test(t))) && !(MARTIAL.test(t) && !((c.P.realm || 0) >= 1 && (c.n.realm || 0) >= 1)) && !(COLD.test(t) && c.mo > 2 && c.mo < 11) && !(HOT.test(t) && (c.mo < 5 || c.mo > 9));
const POL = r => r === 'haeyo' || r === 'hapsyo';
function fits(c, u, slot) {
  const h = u.h; if (slot && !(h.자리 || ['마주침']).includes(slot)) return false;
  if (h.결 && !h.결.includes(c.결) || h.버릇 && !h.버릇.includes(c.버릇) || h.눈 && !h.눈.includes(c.눈) || h.일 && !h.일.includes(c.일)) return false;
  if (h.사이 ? !h.사이.includes(c.sai) : c.sai === '원수' && !/^옛_/.test(slot || '')) return false;
  if (!h.사이 && (slot === '상' && BLOOD.includes(c.sai) || slot === '혼인' && (c.sai === '짝' || c.sai === '연인'))) return false; // 같이 상을 당한 식구, 혼인한 당사자는 남의 인사를 하지 않는다
  if (h.말 === '요' ? !POL(c.rel.reg) : h.말 === '라' ? !['haera', 'hage', 'hae'].includes(c.rel.reg) : false) return false;
  const kid = c.na < 13; if (kid !== !!(h.나이대 && h.나이대.includes('아이'))) return false; // 아이는 아이의 말만 한다
  return u.c.every(t => test(c, t)) && NV.guard(c, u.dir + ' ' + u.t);
}
const weigh = u => (KIND(u) ? 6 : 1) * (u.h.결 ? 2.5 : 1) * (u.h.사이 ? 2.4 : 1) * (u.h.버릇 ? 1.6 : 1) * (u.h.눈 ? 2 : 1) * (u.h.일 ? 1.5 : 1) * (1 + 0.7 * u.c.filter(x => x[0] !== '!').length);

// ---------- 말씨 ----------
const bat = w => { const k = String(w).charCodeAt(String(w).length - 1) - 0xac00; return k >= 0 && k < 11172 && k % 28 > 0; }, josa = (w, p) => (p === '이랑' ? w + (bat(w) ? '이랑' : '랑') : I().J(w, p)), NEO = { 는: '너는', 가: '네가', 를: '너를', 의: '네', 한테: '너한테', 도: '너도', 랑: '너랑', 만: '너만', 보다: '너보다', 처럼: '너처럼' };
const JP = { 는: '은는', 가: '이가', 를: '을를', 랑: '이랑' };
function call(c) { const cm = L.BE && L.BE.callMe ? L.BE.callMe(c.P, c.n) : null; if (cm && !/^(?:야|어이|이봐)$/.test(cm) && !(c.sai === '사부' && /얘야|녀석/.test(cm) && c.P.age >= 25)) return cm; if (POL(c.rel.reg) || c.rel.kind === 'sibY') return SP().addr(c.P, c.n); const nm = String(c.P.dharma || c.P.name || ''), g = !c.P.dharma && nm.length >= 3 ? nm.slice(-2) : nm; return josa(g, '아야'); }
function you(c) { const r = c.rel; if (r.kind === 'spouseF' || r.kind === 'loverF' || r.kind === 'spouseM') return '당신'; if (r.reg === 'hage') return '자네'; if (r.reg === 'hao') return r.you && r.you !== '너' ? r.you : '그쪽'; if (POL(r.reg)) return SP().addr(c.P, c.n); return null; }
NV.fill = (c, t) => t.replace(/\{너\} (?!없|닮|보|오|올|있|만나|때문|말고|찾|죽|기다|울|놀|준|좋|괴|나은|들어온|넘어|모시|이기|안 |주|는)/g, '{너:의} ').replace(/\{너(?::(.+?))?\}/g, (m, p) => { const y = you(c); if (!y) return p ? NEO[p] || '너' + (p === '이야' ? '야' : p === '이라고' ? '라고' : p === '이다' ? '다' : p) : '너'; if (!p) return y; if (p === '의') return POL(c.rel.reg) && !/당신/.test(y) ? y + ' ' : y; return JP[p] ? josa(y, JP[p]) : y + p; })
  .replace(/\{부름(?::(.+?))?\}/g, (m, p) => { const w = call(c); return p ? (JP[p] ? josa(w, JP[p]) : w + p) : w; }).replace(/\{나\}/g, () => c.P.dharma || c.P.name).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (c.P.sex === 'f' ? b : a)).replace(/  +/g, ' ');
NV.speak = (c, u) => { // 그 사이의 말씨로 바꾸지 못하는 토막은 null
  const r = c.rel, t = NV.fill(c, u.t); if (u.h.말 === '요' || u.h.말 === '라') return t;
  return L.NR.fit(t, r.reg, { you: r.you, humble: r.humble, hon: r.hon, addr: SP().addr(c.P, c.n), proud: !r.humble, keepPolite: r.reg === 'hao' });
};

// ---------- 고르기 ----------
const alive = (P, n) => n && n.alive !== false && !n.gone && !n.missing && !n.captive && !n.beast && !n.storyOnly && !n.parted && n.name && (n.age == null || n.age >= 5) && (!L.V3 || !L.V3.castWhy(P, n));
// 이름난 주연은 제 대사 파일(LEAD_SAY)이 말한다. 여기 있는 말은 쓰지 않는다
NV.lead = n => !!(n && n.v2id && ((G.LEAD_SAY || {})[n.v2id] || ((G.V2_LEADS || {})[n.v2id] || (G.V2_LEADS || {})[n.name] || {}).tier === '주연' || (G.LEAD_EV || {})[n.v2id]));
const pickW = (P, l, w) => { const ws = l.map(w), t = ws.reduce((a, b) => a + b, 0); let x = rnd(P) * t; for (let i = 0; i < l.length; i++) { x -= ws[i]; if (x <= 0) return l[i]; } return l[l.length - 1]; };
NV.pick = function (P, n, slot, o = {}) {
  if (!P || !n || typeof n !== 'object' || !alive(P, n) || NV.lead(n) || P.age < 5 || !NV.sai(n) && !/^옛_/.test(slot)) return null;
  const s = NV.st(P), c = ctx(P, n, o); let u = null;
  if (slot === '마주침' && !o.noSaga) u = saga(P, n, c);
  let t = u && NV.speak(c, u);
  if (!u) { const l = NV.parse().filter(u => !s.said[u.id] && fits(c, u, slot)); while (l.length && t == null) { u = pickW(P, l, weigh); t = NV.speak(c, u); if (t == null) l.splice(l.indexOf(u), 1); } }
  if (!u || t == null) return null;
  s.said[u.id] = 1; n.nvN = (n.nvN || 0) + 1; n.nvY = P.year;
  return { c, u, dir: NV.fill(c, u.dir).trim(), t };
};
// 여러 해에 걸친 제 일. 한 사람에 하나, 한 생에서 두 사람이 같은 일을 겪지 않는다
function saga(P, n, c) {
  if (c.na < 13 || BLOOD.includes(c.sai) || c.bond < 5) return null;
  const s = NV.st(P), T = NV.saga(), ok = (S, u) => fits(c, Object.assign({}, u, { h: Object.assign({ 자리: ['마주침'] }, S.h) }), '마주침');
  if (n.saga2 === undefined) { const used = s.saga || (s.saga = {}), l = Object.values(T).filter(S => !used[S.id] && S.l.length && ok(S, S.l[0])); if (!l.length) return null; const S = l[Math.floor(rnd(P) * l.length)]; n.saga2 = { id: S.id, k: 0, y: -99 }; used[S.id] = 1; }
  const g = n.saga2, S = g && T[g.id]; if (!S || g.k >= S.l.length || P.year - g.y < 1 || rnd(P) > 0.45) return null;
  const u = S.l[g.k]; if (!ok(S, u) || NV.speak(c, u) == null) return null;
  g.k++; g.y = P.year; return u;
}
const GEST = {
  다정: ['내 소매에 붙은 실밥을 떼어 주며 말했다', '걱정스러운 얼굴로 나를 살폈다', '김이 나는 그릇을 내 앞에 밀어 놓았다', '제 겉옷을 벗어 내 어깨에 걸쳤다', '내 얼굴을 들여다보다 말했다', '손을 잡고 놓지 않았다'],
  느긋: ['그늘에 앉은 채 손만 들었다', '하품을 길게 하고 나서 말했다', '하늘을 한참 올려다보았다', '신발을 벗어 돌을 털며 말했다', '볕 드는 쪽으로 자리를 옮겨 앉았다', '턱을 긁으며 웃었다'],
  여림: ['소매 끝을 만지작거렸다', '눈을 마주치지 못하고 말했다', '말을 꺼냈다가 삼키고 다시 꺼냈다', '귀 끝까지 붉어졌다', '문 뒤에서 고개만 내밀었다', '목소리가 자꾸 기어들어 갔다'],
  수다: ['멀리서부터 손을 흔들며 뛰어왔다', '숨도 고르지 않고 말을 쏟아 냈다', '손짓 발짓을 섞어 떠들었다', '제 말에 제가 먼저 웃었다', '내 옆에 바짝 붙어 앉았다', '묻지도 않았는데 말을 꺼냈다'],
  짓궂: ['입꼬리를 올리고 다가왔다', '뒤에서 내 눈을 가렸다가 놓았다', '웃음을 참느라 볼이 부풀었다', '심각한 얼굴을 꾸며 냈다', '내 걸음을 흉내 내며 따라왔다', '한쪽 눈을 찡긋했다'],
  당차: ['성큼성큼 걸어와 앞을 막았다', '상을 손바닥으로 쳤다', '소매를 걷어붙이며 말했다', '내 등을 철썩 때렸다', '허리에 손을 얹고 섰다', '말보다 먼저 웃음을 터뜨렸다'],
  고집: ['팔짱을 끼고 고개를 저었다', '벌써 세 번째 같은 자리를 고치고 있었다', '들은 척도 않고 하던 일을 마저 했다', '바닥에 금을 그어 가며 따졌다', '턱을 내밀고 말했다', '누가 뭐라지도 않았는데 언성을 높였다'],
  의리: ['주먹으로 제 가슴을 쳤다', '자리에서 벌떡 일어났다', '내 어깨를 움켜쥐었다', '목에 핏대를 세웠다', '남의 일로 벌써 얼굴이 벌겠다', '내 짐을 말도 없이 받아 들었다'],
  뚝뚝: ['턱으로 자리를 가리켰다', '하던 일에서 눈을 떼지 않았다', '한참 만에 입을 열었다', '무언가를 툭 던져 주었다', '고개만 끄덕이다가 말했다', '돌아서다 말고 멈췄다'],
  냉: ['나를 위에서 아래로 한 번 훑었다', '젖은 데 없는 소매를 다시 털었다', '눈썹 하나 까딱하지 않았다', '줄이 안 맞는 찻잔을 바로 놓았다', '내 말이 끝나기를 기다렸다가 말했다', '창밖을 보며 말했다'],
  셈: ['손가락을 꼽아 보고 말했다', '장부를 덮으며 말했다', '내 짐을 눈으로 달아 보았다', '주머니를 여민 뒤에 말했다', '주위를 살피고 목소리를 낮췄다', '그릇에 남은 것까지 닦아 먹고 말했다'],
  허영: ['새 옷자락이 보이게 돌아섰다', '헛기침을 두 번 하고 말했다', '머리를 매만지며 말했다', '들으라는 듯 목소리를 높였다', '빌린 부채를 활짝 폈다', '누가 보는지 둘러보고 말했다'],
};
const FAR = ['인편에 말을 전해 왔다', '짧은 서신을 보내왔다', '지나는 장사꾼 편에 말을 실어 보냈다', '삐뚤빼뚤한 글씨로 몇 줄을 적어 보냈다', '심부름꾼을 보내 말을 전했다'];
const label = NV.label = (P, n) => { const f = (n.rels || []).find(r => ['아버지', '어머니', '의부', '의모'].includes(r)); if (f) return f; if (NV.sai(n) === '조부모') return n.role; if (has(n, '형제자매')) { const o = (n.age || 0) > P.age; return `${n.sex === 'f' ? (o ? (P.sex === 'f' ? '언니' : '누나') : '누이동생') : o ? (P.sex === 'f' ? '오라비' : '형') : '아우'} ${n.name}`; } if (has(n, '배우자')) return n.name; const r = L.ORG && L.ORG.relWord ? L.ORG.relWord(P, n) : ''; return r && !/사람|이$|제안|단골/.test(r) && r !== n.name && !n.name.includes(r) ? `${r} ${n.name}` : n.name; };
const ROUGH = /^(?:내 등을 철썩|뒤에서 내 눈을|상을 손바닥으로|내 어깨를 움켜|나를 위에서 아래로)/;
const gest = (P, c, far) => { const s = NV.st(P), l = far ? FAR : c.na < 13 ? ['쪼르르 달려왔다', '내 옷자락을 잡아당겼다', '콧물을 훔치며 말했다', '돌멩이를 차며 말했다'] : GEST[c.결].filter(x => !(POL(c.rel.reg) && c.sai !== '짝' && c.sai !== '연인' && ROUGH.test(x))), k = far ? 'far' : c.na < 13 ? 'kid' : c.결, i = s.n[k] = ((s.n[k] == null ? Math.floor(rnd(P) * l.length) : s.n[k]) + 1) % l.length; return l[i]; };
const quote = (c, t) => `<i class="say-by" data-by="${c.n.name}"></i>"${SP().MARK || ''}${t}"`;
NV.frame = (P, r, far, bare) => { const d = r.dir || gest(P, r.c, far); return `${josa(bare ? r.c.n.name : label(P, r.c.n), '이가')} ${d}${/[.?!…]$/.test(d) ? '' : '.'} ${quote(r.c, r.t)}`; };
NV.line = (P, n, slot, o) => { const r = NV.pick(P, n, slot, o); return r ? NV.frame(P, r, slot === '전갈', o && o.bare) : ''; };
NV.word = (P, n, slot, o) => { const r = NV.pick(P, n, slot, o); return r ? `"${SP().MARK || ''}${r.t}"` : ''; };
// 짝 대사가 있던 자리(engine/rapport.js): 성격에 맞는 말이 있으면 그것을, 없으면 원래 짝을
NV.or = (P, n, slot, old) => NV.word(P, n, slot) || old();
NV.greet = (P, n) => NV.line(P, n, '찾아감');

// ---------- 한 해 ----------
const W = { 사부: 9, 짝: 9, 윗동문: 8, 아랫동문: 8, 벗: 9, 연인: 8, 부모: 7, 조부모: 4, 형제: 7, 맞수: 7, 자식: 7, 제자: 7, 수하: 5, 동료: 5, 단골: 5, 어른: 3, 은인: 3 };
const score = n => (W[NV.sai(n)] || 1) + Math.max(-3, Math.min(6, (n.bond || 0) / 20)) + (n.nvN || 0) * 0.5;
const near = (P, n) => !L.CONT || L.CONT.contact(P, n) === 'visit';
const letter = (P, n) => L.CONT && L.CONT.contact(P, n) === 'letter';
const ok = (P, n) => alive(P, n) && !NV.lead(n) && NV.sai(n) && NV.sai(n) !== '원수' && (NV.sai(n) !== '지인' || (n.bond || 0) >= 25) && !(n.cut && n.cut.m === 'hostile') && (n.bond || 0) > -25;
NV.cast = function (P) { // 자주 보는 사람들. 한번 들면 떠나거나 죽을 때까지 남아 말이 몇 사람에게 모인다
  const s = NV.st(P), by = new Map((P.bonds || []).map(b => [b.id, b])); let l = s.cast.map(id => by.get(id)).filter(n => n && ok(P, n) && (near(P, n) || letter(P, n) && P.year - (n.nvY || 0) < 6));
  const more = (P.bonds || []).filter(n => !l.includes(n) && ok(P, n) && near(P, n)).sort((a, b) => score(b) - score(a));
  while (l.length < 6 && more.length && score(more[0]) >= 3) l.push(more.shift());
  if (more.length && l.length === 6) { const low = l.reduce((a, b) => score(a) < score(b) ? a : b); if (score(more[0]) > score(low) + 3) l[l.indexOf(low)] = more[0]; } // 새로 생긴 짝·사부가 밀려나지 않게
  s.cast = l.map(n => n.id); return l;
};
const snap = P => ({ r: P.realm || 0, ep: P.epithet || '', wed: P.married || 0, dead: (P.bonds || []).filter(b => b.alive === false && BLOOD.concat('사부', '벗').includes(NV.sai(b))).length });
NV.year = function (P) {
  if (!P.alive || P.age < 6 || P.captivity || P.jail || P.plan === '폐관' || P.closed) return;
  const s = NV.st(P); if (s.y === P.year) return; s.y = P.year;
  for (const b of P.bonds || []) PS.fill(b); // 예전 저장에서 비어 있던 사람
  const was = s.snap, now = s.snap = snap(P), l = NV.cast(P); if (!l.length) return;
  // 올해 말할 거리: 지난해와 달라진 일이 먼저
  const occ = []; if (was) { if (now.dead > was.dead) occ.push('상'); if (now.r > was.r) occ.push('승급'); if (now.ep && now.ep !== was.ep) occ.push('별호'); if (now.wed && now.wed !== was.wed) occ.push('혼인'); }
  if (P.hurt) occ.unshift('다침'); const nw = newsOf(P); if (/흉년|가뭄|굶어 죽/.test(nw) && rnd(P) < 0.5) occ.push('흉년');
  if (P.chain && P.chain.id === 'war' && rnd(P) < 0.6) occ.push('전쟁'); if (rnd(P) < 0.16) occ.push('명절');
  const max = P.age < 10 ? 1 : P.age < 15 ? 2 : 3, turn = l.slice().sort((a, b) => (a.nvY || 0) - (b.nvY || 0) || rnd(P) - 0.5), mos = []; let k = 0;
  for (const n of turn) {
    if (k >= max) break;
    const far = !near(P, n); if (far && rnd(P) > 0.35) continue;
    let mo = Math.min(12, Math.max(P.month || 1, 1) + 1 + Math.floor(rnd(P) * Math.max(1, 12 - (P.month || 1)))); if (mos.includes(mo)) mo = mos.includes(mo - 1) ? mo : Math.max(P.month || 1, mo - 1);
    let t = '', slot = far ? '전갈' : occ[0]; const gap = P.year - Math.max(n.lastPhysical || 0, n.nvY || 0, n.since || 0);
    if (slot === '명절') mo = Math.max(P.month || 1, [1, 5, 8][Math.floor(rnd(P) * 3)]);
    if (slot) { t = NV.line(P, n, slot, { month: mo }); if (t && !far) occ.shift(); }
    if (!t && !far && gap >= 3 && !['짝', '부모', '형제', '사부', '윗동문', '아랫동문'].includes(NV.sai(n))) t = NV.line(P, n, '오랜만', { month: mo });
    if (!t && !far) t = NV.line(P, n, '마주침', { month: mo });
    if (!t) continue;
    mos.push(mo); k++; I().say(P, t, 'bond', mo);
  }
};
// 사귐이 끊기는 자리·다시 만난 자리의 첫마디(engine/rapport.js lead)
NV.again = (P, n) => NV.line(P, n, '오랜만');

// ---------- 이미 있던 자리에 끼운다 ----------
{ const y0 = L.RP.year; L.RP.year = function* (P) { try { NV.year(P); } catch (e) { if (NV.strict) throw e; } yield* y0(P); }; } // 말이 잘못돼도 생은 멈추지 않는다
const plain = t => String(t).replace(/<[^>]+>/g, '').replace(/\u2060/g, '');
// 공용 대사: 한 생에 이미 나온 말이면 하지 않는다
function once(P, out) { if (!out || typeof out !== 'string') return out; const s = NV.st(P), q = [...plain(out).matchAll(/"([^"]{5,})"/g)].map(m => PS.hash(m[1]).toString(36)); if (!q.length) return out; if (q.some(k => s.old[k])) return ''; q.forEach(k => { s.old[k] = 1; }); return out; }
NV.once = once;
const wrap = (key, mine) => { const f = L[key]; if (typeof f !== 'function') return; const g = function (P, n, ...a) { const t = P && P.R && n && typeof n === 'object' && !NV.lead(n) && mine ? mine(P, n, ...a) : null; return t || (P && P.R ? once(P, f.call(this, P, n, ...a)) : f.call(this, P, n, ...a)); }; g._sp = 1; L[key] = g; };
wrap('talk', (P, n, k) => k === 'spar' ? NV.word(P, n, '비무앞') : k === 'foe' && has(n, '원수') ? NV.word(P, n, '원수앞') : null);
wrap('talkAfter', (P, n, win, o) => o && o.spar ? NV.word(P, n, win ? '비무짐' : '비무이김') : has(n, '원수') ? NV.word(P, n, win ? '원수짐' : '원수이김') : null);
wrap('lesson', (P, n) => NV.sai(n) === '사부' && rnd(P) < 0.6 ? NV.line(P, n, '가르침') : null);
wrap('friendTalk', (P, n) => NV.line(P, n, '마주침', { bare: 1 })); // 앞 문장에 이미 이름과 사이가 나온다
wrap('bondTalk', (P, n) => (n.bond || 0) > 0 ? NV.line(P, n, '마주침', { bare: 1 }) : null); wrap('anyTalk');

// ---------- 여러 파일에 한 줄로 박혀 있던 말 ----------
// 누가 말해도 같은 문장이던 자리에, 그 사람의 성격에 맞는 말(data/say/old.js)을 끼운다. 새 말이 다 나왔으면 원래 말을 한 번 쓴다
const OLD = [
  ['사과', /^지난번 일은 (?:내가|제가) 잘못했/], ['은혜', /^그때 (?:진 빚|입은 은혜)|^그 일은 한 번으로 갚을|^지난번 (?:것으로는|걸로는) (?:내|제) 마음/], ['연', /^(?:이제 )?빚은 갚(?:은|았).*연은 남/],
  ['말아낌', /^아직은 여기까지만 말하|^조금 더 생각할 시간을 [주달]|^그 일은 아직 마음에 남아|^먼저 지난 일부터 짚/], ['털어놓음', /^털어놓고 나니 속이|^다음에 또 이야기|^…들어 줘서 고맙|^…들어 주셔서|^기억해 두겠/],
  ['부탁', /^…식구들을, 부탁/], ['노름빚', /^…죄송합니다\. 말씀드릴 데가|^…미안하다\. 너한테밖에/], ['빚갚음', /^늦어서 미안/], ['꼭갚음', /^이 은혜(?:는)? 꼭 갚/], ['함께', /^그날 (?:같이 애썼던|같이 고생한|함께 애쓴|등을? 맞댔던)/],
  ['작별', /^몸 성히 있어라\. 다시 만나면/], ['갈림길', /^…(?:앞으로도 모시고 다녀도|그래서, 계속 같이)/], ['합격', /^둘이 같이 싸우는데 매번/], ['귀띔', /^(?:손님, |자네, )?단골이(?:니|시니) (?:하는 말|드리는 말씀)/], ['소금값', /^큰손 상인 둘이/],
  ['길', /^답을 재촉하지 마|^무엇을 지키고 싶으신지부터/], ['혼자감', /^괜찮아… 혼자 갈 수 있|혼자 갈 수 있을 것 같아|^걱정할 거 없어\. 이 정도 길은|^다들 바쁜데 나까지/], ['역시', /^역시 너뿐이다/], ['몫', /^몫이 너무 적소|^석 달째 쉬지를|^지난 싸움에서 죽은 애들/],
  ['딴비급', /^사부님 무공은 너무 느립/], ['첫승', /^사부님! 이겼습니다! 가르쳐|^사부님, 제가… 제가 이겼|^보셨습니까, 사부님! 셋째/], ['왜칼', /^사부는 왜 칼을 잡으셨/], ['그초식', /^사부, 방금 그 초식 다시/], ['배움', /^아직 배울 것이 많습니다/],
  ['가르침', /^한 번만 천천히 해 보아라|^숨이 끊기는 곳에서 멈춰|^발을 먼저 놓고 손을 내라|^빠르게 하려 하지 말고 끝까지/], ['점검', /^지난번에 일러 준 「[^」]+」의 그 수, 몸에|^지난번에 짚어 준 (?:것은|건) 고쳤/], ['살아남', /^이 녀석아, 이 녀석아/],
  ['선물', /^이런 걸 (?:왜 들고 (?:왔|와)|다… 앉)/], ['동행', /^이번에도 같이 (?:가겠|가자|가시겠)/], ['벤뒤', /^없던 일로 여기라 하지는|^잊으라고는 못 하겠|^잊으시라는 말씀은 못/], ['조급', /^성한 척할 필요 없|^괜찮은 척하지 마\. 오늘은 쉬고|^성한 척하지 않으셔도/],
  ['답장윗', /^잘 지내니 됐다\. 몸 아껴|^네 글씨가 많이 늘었구나|^나는 그럭저럭 지낸다\. 너나/], ['답장아랫', /^보내 주신 글, 몇 번이고|^덕분에 잘 지냅니다\. 한번 찾아|^요즘 배운 것을 적어 올립니다/], ['답장또래', /^그쪽도 무탈하다니|^바쁘다더니 서신은|^여긴 별일 없다\. 너도/],
];
// 내 말이지만 같은 일이 거듭되면 되풀이되던 것
const MINE = [[/^네가 진 빚이다\.$/, ['네가 진 빚이다.', '지난번에도 이 얘기였다. 이번엔 네 손으로 갚아라.', '돈은 없다. 있어도 노름판에는 안 준다.', '또냐. 문은 열어 두마. 지갑은 닫았다.']], [/^네가 가져라\. 네 칼에 더 맞다\.$/, ['네가 가져라. 네 칼에 더 맞다.', '이건 너한테 가야 제값을 한다. 받아라.']],
  [/^내가 가는 길이 맞는지 모르겠다\.?$/, ['내가 가는 길이 맞는지 모르겠다.', '열심히 가고는 있는데 어디로 가는지는 모르겠다.', '다른 길로 갔으면 지금쯤 뭘 하고 있었을까.', '요즘은 앞이 잘 안 보인다.']], [/^사람을 벤 뒤로 잠이 얕다\.?$/, ['사람을 벤 뒤로 잠이 얕다.', '눈을 감으면 그날 얼굴이 보인다.', '손을 씻어도 씻은 것 같지가 않다.']], [/^몸이 예전처럼 움직이지 않아 조급하다\.?$/, ['몸이 예전처럼 움직이지 않아 조급하다.', '남들은 앞으로 가는데 나만 누워 있는 것 같다.']]];
const near2 = (P, who, pre, post) => { // 말한 사람: 바로 앞 문장들의 이름, 없으면 바로 뒤 문장의 이름
  const l = (P.bonds || []).filter(b => b.name && b.alive !== false), by = (s, f) => { let best = null, at = -1; for (const b of l) { const k = s[f](b.name); if (k >= 0 && (at < 0 || (f === 'lastIndexOf' ? k > at : k < at))) { at = k; best = b; } } return best; };
  const p = pre.slice(-220), a = by(p, 'lastIndexOf') || by(post.slice(0, 40), 'indexOf'); if (a) return a;
  const kin = p.match(/(어머니|아버지)[가께는]/); if (kin) return l.find(b => has(b, kin[1])) || null; if (/사부|스승/.test(p)) return l.find(b => NV.sai(b) === '사부') || null;
  return who && typeof who === 'object' && who.name ? who : null;
};
NV.swap = function (P, t, who) {
  if (!P || !P.R || typeof t !== 'string' || !t.includes('"')) return t; const s = NV.st(P), mk = SP().MARK || '', sw = s.sw || (s.sw = {});
  return t.replace(/(=?)"([^"]{4,})"/g, (m, eq, q, at) => {
    if (eq) return m; const q0 = q.replace(/\u2060/g, ''), me = MINE.find(x => x[0].test(q0)); if (me) { const k = 'me' + MINE.indexOf(me), key = k + P.year; if (sw[key] == null) { sw[k] = (sw[k] == null ? -1 : sw[k]) + 1; sw[key] = sw[k]; } return `"${me[1][sw[key] % me[1].length]}"`; }
    const o = OLD.find(x => x[1].test(q0)); if (!o) return m; const n = near2(P, who, plain(t.slice(0, at)), plain(t.slice(at + m.length))); if (!n || NV.lead(n)) return m;
    const key = o[0] + ':' + (n.id || n.name) + ':' + P.year; if (sw[key] === undefined) sw[key] = (NV.pick(P, n, '옛_' + o[0]) || {}).t || ''; // 묻는 글과 기록에 같은 말이 남는다
    return sw[key] ? `"${mk}${sw[key]}"` : m;
  });
};
// 오랜만에 본 자리: 「몇 년 만이구려」 대신 그 사람의 첫마디
{ const f = L.RP.lead; L.RP.lead = function (P, n, ...a) { const r = f.call(this, P, n, ...a); if (r && r.q && P.R && !NV.lead(n)) { const t = NV.again(P, n); if (t) r.pre = t + ' '; } return r; }; }
})(typeof window !== 'undefined' ? window : globalThis);
