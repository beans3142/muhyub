// 삶의 정합성 검사: 소속과 맞지 않는 초빙, 나이와 맞지 않는 스승 찾기, 까닭 없는 이동,
// 같은 세력만 반복 등장, 역할보다 높은 경지, 직업 특색, 활동 무대 확장을 N생으로 센다.
// 실행: node tools/checks/check_coherence.js [생 수] [--samples]
global.window = global;
const path = require('path');
// 화면과 같은 데이터를 쓴다: index.html의 스크립트 목록을 그대로 읽는다
const html = require('fs').readFileSync(path.join(__dirname, '..', '..', 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', '..', m[1]));
const LIFE = global.LIFE; LIFE.init();
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 30), SAMPLES = args.includes('--samples');
const G = global; const F = G.FACTIONS, byName = F.slice().sort((a, b) => b.n.length - a.n.length);
const facIn = s => byName.find(f => s.includes(f.n));
const facT = id => (F.find(f => f.id === id) || {}).t;
const PERSONA = ['무학 정진', '무공과 생업', '생업 전념', '강호 유람', '협행'];
// 성향끼리 손잡을 수 있는가: 정파는 사·마·암을, 사파·마교는 정파를 부르지 않는다
const OK_SIDE = { 정: ['정', '중', '관'], 사: ['사', '중', '암'], 마: ['마', '사', '암'], 암: ['암', '사', '마', '중'], 관: ['관', '정', '중'], 중: ['정', '중', '사', '관'] };
// 옛 엔진(14단계 전)에는 sideOf가 없어 같은 규칙으로 대신 센다
const side = P => LIFE.sideOf ? LIFE.sideOf(P) : (() => { const m = P.member, t = m && facT(m.fid); if (t && m.kind !== '객경' && m.kind !== '속가') return t; return P.align <= -30 || P.career === 'thief' ? '사' : P.align >= 30 ? '정' : '중'; })();
const RECRUIT_RE = /영입|초빙|객경|식객|사람이 왔다|입문 시험|속가 입문|용병/, SKIP_RE = /동맹/;

const M = { hookMade: {}, hookPaid: {}, abShown: 0, abUsed: {}, fightAsks: 0, deadKin: 0, deadKinLives: 0, lotJoin: 0, sagaLives: 0, teach: {}, orgSeen: 0, orgFar: 0, careerYears2: 0, careerEv: 0, tier: {}, discEv: 0, lives: 0, years: 0, offers: 0, badSide: 0, badRank: 0, seekOld: 0, seekAll: 0, visits: 0, visitEmpty: 0, fac: {}, facLife: [], topShare: [], npcOver: 0, npcSeen: 0, careerLines: 0, careerYears: 0, scope: {}, disciple: 0, sub: 0, lvYears: [0, 0, 0, 0], lvScope: [0, 0, 0, 0], p16: { localsMade: 0, met: 0, reuse: 0, closed: 0, opened: 0, feuds: 0, pasts: 0, secrets: 0, witness: 0, shadeLives: 0, exposedLives: 0, daehyup: 0, gongjeok: 0, maskEnd: 0, unmaskEnd: 0, react: 0, leadClash: 0, deadWho: 0, deadLine: 0, introDup: 0, lives30: 0 } };
const S = { leadClash: [], deadWho: [], deadLine: [], introDup: [], deadKin: [], lotJoin: [], orgFar: [], badSide: [], badRank: [], seekOld: [], visitEmpty: [], npcOver: [] };
const samp = (k, s) => { if (S[k].length < (k === 'deadLine' ? 20 : 6)) S[k].push(s); };
// 역할 이름이 말하는 위상의 끝(이보다 높으면 어색하다)
const ROLE_CAP = [[/무관 관주/, 3], [/무관|동네|마을|골목|서당|장터/, 2], [/표사|쟁자수|졸개|왈패|포쾌/, 2], [/표두|두목|관주|조장/, 3]];
const split = require('../lib/split.cjs'); // 생을 나눠 돌리고 합쳐서 판정한다
for (let i = 0; i < N; i++) {
  if (!split.turn()) continue;
  const P = V2.create({ seed: 5000 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true;
  const R = P.R, persona = PERSONA[Math.floor(R() * PERSONA.length)];
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  const facCount = {}; let cy = null;
  while (!r.done && g++ < 100000) {
    let ans;
    const v = r.value;
    if (v && v.ask) {
      const o = v.options;
      const w = o.map(x => /사양|남는다|그만|홀로|숨|피한다|지나/.test(x[0]) ? 0.5 : 1);
      let t = R() * w.reduce((a, b) => a + b, 0); ans = 0; for (let k = 0; k < w.length; k++) if ((t -= w[k]) <= 0) { ans = k; break; }
      // 초빙·영입: 제안 문구에 든 세력의 성향이 내 쪽과 맞는가, 객경 자리를 받을 만한 경지인가
      const texts = [[v.ask, v.text || ''], ...o.map(x => [x[0], x[1] || ''])];
      for (const [a, b] of texts) {
        const s = a + ' ' + b;
        if (!RECRUIT_RE.test(s) || SKIP_RE.test(s)) continue;
        const f = facIn(s); if (!f) continue;
        if (P.member && P.member.fid === f.id) continue;
        M.offers++;
        const my = side(P);
        if (!(OK_SIDE[my] || []).includes(f.t)) { M.badSide++; samp('badSide', `${P.age}세 ${LIFE.REALMS[P.realm]} 내쪽=${my}(${P.member ? P.member.fid : '무소속'}, align ${P.align}) ← ${f.n}(${f.t}) : ${a}`); }
        if (/객경|식객|선배님/.test(s) && P.realm < Math.max(2, f.prestige + 1)) { M.badRank++; samp('badRank', `${P.age}세 ${LIFE.REALMS[P.realm]} ← ${f.n}(위상 ${f.prestige}) : ${a}`); }
      }
      if (o.some(x => /스승을 찾는다|제자로 삼고 싶다|제자로 받아/.test(x[0] + (x[1] || ''))) || /스승을 찾는다/.test(v.ask)) { M.seekAll++; if (P.age >= 35) { M.seekOld++; samp('seekOld', `${P.age}세 ${LIFE.REALMS[P.realm]}: ${v.ask} / ${o.map(x => x[0]).join(', ')}`); } }
      // 먼 땅 세력의 딱지: 숙명 인물·이미 아는 사람이 아닌데 근거지가 300보다 먼 세력 사람으로 나온다
      if (v.who && v.who.org && !v.who.saga && P.place && G.PLACES2[P.place]) {
        const f = F.find(x => x.n === v.who.org), q = f && G.PLACES2[f.at], me = G.PLACES2[P.place];
        if (q) { M.orgSeen++; if (Math.hypot(q.x - me.x, q.y - me.y) > 300 && !(P.member && P.member.fid === f.id)) { M.orgFar++; samp('orgFar', `${v.who.org}의 ${v.who.role} @${P.place} : ${v.ask}`); } }
      }
      // 16단계: 죽은 사람이 사건에 다시 나오는가
      if (v.who && v.who.alive === false && !v.who.saga) { M.p16.deadWho++; samp('deadWho', `${P.age}세 ${v.who.name}(${v.who.role}, ${v.who.died}년 사망) : ${v.ask}`); }
      if (o.some(x => /기세만으로 누른다|이름을 대고 물러가게|혈을 짚어 제압|독을 쓴다|미혼약|몸을 뺀다/.test(x[0]))) M.abShown++;
      if (v.who && v.who.role && v.who.realm != null) {
        M.npcSeen++;
        const cap = (ROLE_CAP.find(([re]) => re.test(v.who.role)) || [])[1];
        if (cap != null && v.who.realm > cap) { M.npcOver++; samp('npcOver', `${v.who.role} ${LIFE.REALMS[v.who.realm]} (나 ${LIFE.REALMS[P.realm]})`); }
      }
    }
    if (P.age === 16 && !P.flags.persona) { P.flags.persona = 1; if (P.arts.length || persona.startsWith('생업')) P.plan = persona; }
    if (P.career && P.age >= 14 && cy !== P.year) { cy = P.year; M.careerYears2++; }
    r = gen.next(ans);
  }
  M.lives++; M.years += P.age;
  // 16단계 3장: 군소 세력·사연·두 얼굴
  { const q = M.p16, x = P.p16 || {}, ls = Object.values(P.locals || {}).flat();
    if (P.age >= 30) q.lives30++;
    q.localsMade += ls.length; for (const k of ['met', 'reuse', 'closed', 'opened', 'feuds', 'pasts', 'secrets', 'witness', 'react']) q[k] += x[k] || 0;
    if (P.shadeTotal) q.shadeLives++; if (P.flags.unmasked) q.exposedLives++; if (P.flags.daehyup) q.daehyup++; if (P.flags.gongjeok) q.gongjeok++;
    if (P.end && P.end.name === '가면을 쓴 대협') q.maskEnd++; if (P.end && P.end.name === '가면이 벗겨진 자') q.unmaskEnd++;
    // 같은 세력인데 우두머리 이름이 바뀌는 줄: 앞 우두머리가 죽지 않았는데 다른 이름으로 나오면 어긋남
    const leads = {}; const intro = {};
    for (const c of P.log) for (const l of c.lines) { const t = l.t.replace(/<[^>]+>/g, '');
      for (const L of ls) { const m = t.match(new RegExp(`${L.n}의 (관주|국주|채주|방주|행수|전주|의원|문주) (\\S{2,3}?)(?:[이가은는을를과와의]|\\(|$| )`)); if (m) { const prev = leads[L.id]; if (prev && prev !== m[2] && !/이끈다|뒤는/.test(t)) { q.leadClash++; samp('leadClash', `${c.age}세 ${L.n}: ${prev} → ${m[2]} | ${t.slice(0, 80)}`); } leads[L.id] = m[2]; } }
      // 죽은 사람이 뒤에 산 사람처럼 나오는 줄(추모·기억·원수 갚기 같은 말은 뺀다). 「지난해 아무개가 떠나던 무렵의 일이다」로 여는 장면은 그 사람이 살아 있던 때의 이야기다
      { const m = t.match(/지난해 (\S+?)[이가] 떠나던 무렵의 일이다/); if (m) (c.late9 = c.late9 || []).push(m[1]); }
      if (c.year != null) for (const b of P.bonds) if (b.died != null && b.name !== P.name && !LIFE.REALMS.includes(b.name) && !new RegExp(b.name + ' 달라').test(t) && c.year > b.died && !(c.late9 || []).includes(b.name) && !(b.name === '마도' && /마도 (교단|문파)/.test(t)) && b.name && b.name.length >= 2 && new RegExp(`(^|[^가-힣])${b.name}([이가은는을를과와의에도]|[^가-힣]|$)`).test(t) && !/무덤|제사|떠난|잃|생전|그리|기억|돌아가|세상을|묘|위패|유품|원수|복수|죽인|죽은|해친|닮|이었|였다고|에게서 들은|부고|뒤를 이어|뒤는|숨통|베었|쓰러|자리는 비어 있었|입적|꾸어 간 돈은 끝내|도로 넣었다|맨 밑에 있었다|볕에 한 번 널었다|물건을 정리하|벤 지 이레|벤 일을 아는 자|의 핏줄이다|간 뒤로|먼저 떠났|죽였|스님이 가셨다고|앉은 채로 갔다고|얘기를 하고 싶어|살아 있었다면|떠나고 처음 맞는|살아 있을 때|집안의 남은 사람들/.test(t) && !(P.bonds.some(o => o !== b && o.name === b.name && o.alive))) { q.deadLine++; samp('deadLine', `${c.age}세 (${b.name} ${b.died}년 사망, ${b.rels.join(',')}) ${t.slice(0, 90)}`); }
      if (l.cls === 'intro') { const k = t.split('(')[0]; if (ls.some(L => L.n === k)) { if (intro[k]) { q.introDup++; samp('introDup', `${c.age}세 ${t.slice(0, 60)}`); } intro[k] = 1; } } }
  }
  if (P.saga) M.sagaLives++;
  for (const h of P.hookLog || []) M.hookMade[h.k] = (M.hookMade[h.k] || 0) + 1;
  for (const k of P.hookPaid || []) M.hookPaid[k] = (M.hookPaid[k] || 0) + 1;
  for (const a of P.abLog || []) M.abUsed[a] = (M.abUsed[a] || 0) + 1;
  // 죽은 부모가 나오는 문장: 부모가 죽은 해 다음 해부터 '아버지·어머니'가 산 사람처럼 나오는 줄
  { const kin = P.bonds.filter(b => b.rels.includes('아버지') || b.rels.includes('어머니'));
    let bad = 0;
    for (const b of kin) { if (b.alive || b.died == null) continue; const word = b.rels.includes('아버지') ? '아버지' : '어머니';
      for (const c of P.log) if (c.year > b.died) for (const l of c.lines) { const t = l.t.replace(/<[^>]+>/g, ''); if (t.includes(word) && LIFE.myKinIn(t) && !/무덤|제사|떠난|잃|생전|그리|기억|돌아가|세상을|묘|위패|유품|원수|복수|죽인|죽은|닮아|닮은|이었|였다고|에게서 들은/.test(t)) { bad++; samp('deadKin', `${c.age}세 (${word} ${b.died}년 사망) ${t.slice(0, 90)}`); } } }
    M.deadKin += bad; if (bad) M.deadKinLives++; }
  // 스승을 얻은 길
  for (const c of P.log) for (const l of c.lines) { const t = l.t;
    const k = /나를 꺾은 사람이 스승/.test(t) ? '진 상대' : /의 소개로 .*스승/.test(t) ? '은인의 소개' : /사부 .*정해졌다/.test(t) ? '입문' : /스승을 모시게 되었다/.test(t) ? '찾아감(행동·수소문)' : /스승으로 모셨다/.test(t) ? '고수가 찾아옴·숙명' : null;
    if (k) M.teach[k] = (M.teach[k] || 0) + 1; }
  // 사건 책으로 센다: 생업 사건(src 생업)과 무대 사건(sc_v 마을·sc_t 고을·sc_c 성·sc_w 천하)
  for (const [id, c] of Object.entries(P.used || {})) {
    const t = LIFE.TPL.find(x => x.id === id); if (!t) continue;
    if (t.src === '생업') M.careerEv += c;
    if (t.src === '무대') { const k = { v: '마을', t: '고을', c: '성', w: '천하' }[id[3]]; M.tier[k] = (M.tier[k] || 0) + c; }
    if (t.src === '무대' && t.ch.some(h => (h.ok || []).includes('rel:제자'))) M.discEv += c;
  }
  // 기록을 훑는다
  let prevVisit = null;
  for (const c of P.log) {
    const lv = c.lv != null ? c.lv : null;
    const lines = c.lines.map(l => l.t.replace(/<[^>]+>/g, ''));
    for (let k = 0; k < lines.length; k++) {
      const t = lines[k];
      for (const f of F) if (t.includes(f.n)) facCount[f.id] = (facCount[f.id] || 0) + 1;
      // 인연을 찾아간 걸음: 옛 형식(살 곳까지 옮김)과 새 형식(다녀오는 길·집에 돌아옴)을 함께 센다
      if (/[을를] 찾아갔다\.(?! 삼류|이류|일류)|찾아갔다\(다녀오는 길\)|집에 돌아왔다/.test(t) && !/수소문 끝에/.test(t)) {
        M.visits++;
        const nxt = lines.slice(k + 1, k + 2).join(' ');
        if (!/집에 돌아왔다/.test(t) && (!nxt || /알게 되었다|^강호 소문|^\s*$/.test(nxt) || !/[가-힣]/.test(nxt) || /^▸/.test(nxt) || /에 이르렀다|이 나았다|판정에|겨뤄|무림대회/.test(nxt))) { M.visitEmpty++; samp('visitEmpty', `${c.age}세 ${t} | ${nxt.slice(0, 60)}`); }
      }
      if (/생업|가게|장사|손님|농사|밭|대장간|약방|의원|글공부|과거|표행|공방|품삯|수확|물건|주문/.test(t)) M.careerLines++;
      for (const [k2, re] of [['마을', /마을 사람|이장|촌장/], ['고을', /지현|현령|고을 유지|고을의/], ['성', /지부|성주|부윤|성의 무림|성 안의/], ['천하', /무림맹|천하의 고수|무림 회합|천하 영웅/]]) if (re.test(t)) M.scope[k2] = (M.scope[k2] || 0) + 1;
      if (/제자로 받|제자가 되겠|문하에 들|제자를 들였|제자를 받/.test(t)) M.disciple++;
      if (/산하|분타|귀순|휘하에 들|밑으로 들어/.test(t)) M.sub++;
    }
    if (P.career) M.careerYears++;
  }
  const ent = Object.entries(facCount).sort((a, b) => b[1] - a[1]), tot = ent.reduce((a, b) => a + b[1], 0);
  M.facLife.push(ent.length); if (tot) M.topShare.push(ent.slice(0, 3).reduce((a, b) => a + b[1], 0) / tot);
  for (const [id, c] of ent) M.fac[id] = (M.fac[id] || 0) + c;
}
split.join({ M, S });
const avg = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + '%';
console.log(`${M.lives}생, 산 햇수 합 ${M.years}`);
console.log(`초빙·영입 제안 ${M.offers}건: 성향이 안 맞는 제안 ${M.badSide} (${pc(M.badSide, M.offers)}), 경지 모자란 객경 ${M.badRank} (${pc(M.badRank, M.offers)})`);
console.log(`스승 찾기·제자 제안 ${M.seekAll}건: 35세 이상 ${M.seekOld} (${pc(M.seekOld, M.seekAll)})`);
console.log(`찾아가는 이동 ${M.visits}건 (10년당 ${(M.visits / M.years * 10).toFixed(2)}), 빈 걸음 ${M.visitEmpty} (${pc(M.visitEmpty, M.visits)})`);
console.log(`한 생에 이름이 나오는 세력 평균 ${avg(M.facLife).toFixed(1)}곳, 상위 3곳이 차지하는 비중 ${(100 * avg(M.topShare)).toFixed(1)}%`);
const facTop = Object.entries(M.fac).sort((a, b) => b[1] - a[1]), facTot = facTop.reduce((a, b) => a + b[1], 0);
console.log('가장 자주 나오는 세력:', facTop.slice(0, 10).map(([id, c]) => `${F.find(f => f.id === id).n} ${pc(c, facTot)}`).join(', '));
console.log(`세력 딱지 단 상대 ${M.orgSeen}, 근거지가 먼 세력 ${M.orgFar} (${pc(M.orgFar, M.orgSeen)})`);
console.log(`역할보다 경지가 높은 상대 ${M.npcOver} / ${M.npcSeen} (${pc(M.npcOver, M.npcSeen)})`);
console.log(`생업 사건 ${M.careerEv}회 / 실제 생업에 종사한 해 ${M.careerYears2} (해당 ${(M.careerEv / Math.max(1, M.careerYears2)).toFixed(2)}회), 무대 사건 ${JSON.stringify(M.tier)}, 제자 들이는 무대 사건 ${M.discEv}`);
console.log(`생업 줄 ${M.careerLines} / 생업 가진 해 ${M.careerYears} (해당 ${(M.careerLines / Math.max(1, M.careerYears)).toFixed(2)}줄)`);
console.log('무대 규모별 줄:', JSON.stringify(M.scope), `제자 받기 ${M.disciple}, 산하 세력 ${M.sub}`);
console.log(`숙명 있는 생 ${M.sagaLives}/${M.lives}, 떡밥 생성 ${JSON.stringify(M.hookMade)}, 회수 ${JSON.stringify(M.hookPaid)}, 능력 선택지가 뜬 장면 ${M.abShown}, 고른 능력 ${JSON.stringify(M.abUsed)}`);
console.log(`죽은 부모가 산 사람처럼 나오는 줄 ${M.deadKin} (${M.deadKinLives}생), 스승을 얻은 길 ${JSON.stringify(M.teach)}`);
{ const q = M.p16;
  console.log(`[p16] 만든 군소 세력 ${q.localsMade} (생당 ${(q.localsMade / M.lives).toFixed(1)}), 만나 소개된 세력 생당 ${(q.met / M.lives).toFixed(2)}, 같은 우두머리 재회 ${q.reuse}, 문 닫음 ${q.closed}, 새로 엶 ${q.opened}, 앙숙 칼부림 ${q.feuds}`);
  console.log(`[p16] 사연이 붙은 인물 ${q.pasts} (생당 ${(q.pasts / M.lives).toFixed(2)}), 드러난 숨은 사정(인물·우두머리) ${q.secrets}, 목격자 ${q.witness}, 경지 체감 ${q.react}`);
  console.log(`[p16] 남몰래 한 일이 있는 생 ${q.shadeLives} (${pc(q.shadeLives, M.lives)}, 30세 넘긴 생 ${q.lives30}), 드러난 생 ${q.exposedLives}, 대협 ${q.daehyup}, 무림공적 ${q.gongjeok}, 엔딩 가면을 쓴 대협 ${q.maskEnd}·가면이 벗겨진 자 ${q.unmaskEnd}`);
  console.log(`[p16] 어긋남: 같은 세력 다른 우두머리 ${q.leadClash}, 죽은 사람이 사건에 나옴 ${q.deadWho}, 죽은 사람이 산 사람처럼 나오는 줄 ${q.deadLine}, 같은 세력 소개 두 번 ${q.introDup}`); }
if (!SAMPLES) for (const s of S.deadLine) console.log('걸림 죽은 사람: ' + s); // 어느 줄인지 검사 결과에 바로 보인다
if (SAMPLES) for (const k of Object.keys(S)) { console.log(`\n[${k}]`); for (const s of S[k]) console.log('  ' + s); }
