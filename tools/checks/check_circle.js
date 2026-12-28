// 주변 인물의 흐름(engine/relationships/circle.js)을 검사한다. node tools/checks/check_circle.js
// 1부: 갈래마다 직접 돌려 끝까지 가는지, 상태가 맞게 남는지, 글에 날것 조사·undefined가 없는지 본다.
// 2부: 자동 생애를 여럿 돌려 연락 상태·귀향·대제자·별호가 얼마나 나오는지 잰다.
global.window = global; const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const C = LIFE.CIRCLE, T = C._t, I = LIFE._in; let fail = 0, runs = 0; const texts = [];
const BAD = /undefined|NaN|\[object|을를|(?<![아나렁])이가|과와|은는|\(으\)/;
function grow(seed, age, until) {
  const P = V2.create({ seed, start: V2.START_IDS[(seed) % V2.START_IDS.length] }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  while (!r.done && g++ < 80000 && P.age < age && !(until && until(P))) { const v = r.value; r = gen.next(v && v.ask ? 0 : undefined); }
  P.auto = false; return P.alive ? P : null;
}
function drive(P, it, pick) {
  let r = it.next(), g = 0; const asked = [];
  while (!r.done && g++ < 80) { const v = r.value; if (v && v.ask) { asked.push(v); r = it.next(Math.min(pick, v.options.length - 1)); } else r = it.next(); }
  return asked;
}
const bareOf = (P, t) => P.bonds.concat(P.spouse ? [P.spouse] : []).map(b => b.name).filter(Boolean).sort((x, y) => y.length - x.length).reduce((s, nm) => s.split(nm).join('＠'), t);
const split = require('../lib/split.cjs'); if (split.child) autoLives();
function run(name, P0, prep, fn, check) {
  for (let pick = 0; pick <= 2; pick++) {
    runs++;
    try {
      const P = P0(); if (!P) { console.log('SKIP', name); return; }
      prep(P); gate(true);
      const L0 = P.log.reduce((a, c) => a + c.lines.length, 0);
      const asked = drive(P, fn(P), pick);
      const after = P.log.flatMap(c => c.lines).slice(L0).map(l => String(l.t)).join(' ');
      const bare = bareOf(P, after + ' ' + asked.map(a => a.text + ' ' + a.options.map(o => o[0]).join(' ')).join(' '));
      if (BAD.test(bare)) { fail++; console.log('BAD', name, pick, (bare.match(/.{0,60}(undefined|NaN|\[object|을를|(?<![아나렁])이가|과와|은는|\(으\)).{0,30}/) || [''])[0]); }
      if (pick === 0) texts.push(`[${name}] ${asked[0] ? asked[0].text.slice(0, 200) + ' || ' + asked[0].options.map(o => o[0]).join(' / ') : '(물음 없음)'}\n   -> ${after.replace(/<[^>]+>/g, '').slice(0, 220)}`);
      if (check) { const e = check(P, pick, asked); if (e) { fail++; console.log('CHECK', name, pick, e); } }
    } catch (e) { fail++; console.log('ERR', name, pick, e.stack.split('\n').slice(0, 3).join(' ')); } finally { gate(false); }
  }
}
// 1부는 갈래 안을 본다. 한 해에 몇 편을 여는지(이야기 감독), 지금 올 수 있는 일인지(문·때)는 다른 검사가 보므로 여기서는 늘 열어 둔다
const GATE = [LIFE.DIR.enter, LIFE.DIR.fresh, LIFE.door, LIFE.WHEN.own], gate = open => { [LIFE.DIR.enter, LIFE.DIR.fresh, LIFE.door, LIFE.WHEN.own] = open ? [() => ({ ok: true, free: true, tier: 4 }), () => true, () => true, () => 1] : GATE; };
// 산문에 사는 본산제자 생애를 찾는다
let sectSeed = null, sectAge = 0;
// 말미·별호·대제자를 다 볼 수 있는 사람이라야 한다: 출가하지 않는 정파 산문의 제자이고 부모가 살아 있다
const plainSect = P => { const f = I.facDef(P.member.fid); return f.t === '정' && f.rel !== '불' && ['great', 'mid'].includes(LIFE.ORG.formKey(f)) && P.bonds.some(b => b.alive !== false && b.home !== P.place && (b.rels || []).includes('가족') && b.rels.some(r => ['아버지', '어머니'].includes(r))); };
for (let s = 1; s < 400 && sectSeed == null; s++) { const P = grow(s, 22, P => P.age >= 18 && I.settledIn(P) && P.realm >= 2); if (P && I.settledIn(P) && P.realm >= 2 && plainSect(P)) { sectSeed = s; sectAge = P.age; } }
console.log('본산제자 씨앗', sectSeed, '나이', sectAge);
const { once } = require('../lib/life_copy.cjs'), sectP = once(() => sectSeed == null ? null : grow(sectSeed, sectAge + 1, P => P.age >= sectAge && I.settledIn(P)));
const anyP = once(() => { for (let s = 7; s < 90; s++) { const P = grow(s, 24); if (P && P.age >= 20 && fam(P).length && !P.hurt && !P.chain && LIFE.WHEN.doing(P) === '평소') return P; } return null; });
const fam = P => P.bonds.filter(b => b.alive !== false && (b.rels || []).some(r => ['아버지', '어머니', '형제자매'].includes(r)) && b.rels.includes('가족'));
const lowR = P => { const R = P.R; let n = 0; P.R = () => (n++ < 3 ? 0.001 : R()); };

// 연락 상태: 산문에 매이면 집은 서신이나 끊김, 같은 산의 동문은 곁
run('연락 상태(본산제자)', sectP, () => {}, function* (P) { yield* C.year(P); }, P => {
  const f = fam(P).filter(n => n.home !== P.place);
  const bad = f.find(n => n.contact === 'near' || (n.contact === 'visit' && n.seenY !== P.year)); /* 말미에 다녀온 해는 visit */
  if (bad) return `산문에 사는데 ${bad.name}의 연락이 ${bad.contact}`;
  const key = LIFE.ORG.formKey(I.facDef(P.member.fid)), monk = I.facDef(P.member.fid).rel === '불';
  if ((monk || ['demon', 'evil'].includes(key)) && f.some(n => n.contact !== 'lost')) return '출가·사파인데 집 소식이 닿는다';
});
// 귀향: 오래 못 본 집에 돌아오면 밀린 소식을 한꺼번에 듣는다
run('귀향', anyP, P => { P.home = P.place; for (const n of fam(P)) { n.home = P.place; n.seenY = P.year - 5; n.contact = 'lost'; n.away = [`20세 무렵 ${n.name}의 집에 일이 있었다`]; } P.flags.homeY = null; }, function* (P) { yield* T.homecoming(P); }, (P, pick, asked) => {
  if (P.flags.homeY !== P.year) return '귀향이 안 열림'; if (!asked.length) return fam(P).some(n => (n.away || []).length) ? '묻지 않고 지나갔는데 소식이 남아 있다' : undefined; /* 성격이 뚜렷하면 묻지 않고 지나간다 */
  const o = asked[0] && asked[0].options[Math.min(pick, asked[0].options.length - 1)], turned = o && /돌아선다/.test(o[0]); // 문 앞에서 돌아서면 소식을 못 듣는 것이 맞다
  if (!turned && fam(P).some(n => (n.away || []).length)) return '들은 소식이 남아 있다';
  if (turned && !fam(P).some(n => (n.away || []).length)) return '돌아섰는데 소식을 다 들었다';
});
// 명절 말미
run('명절 말미', sectP, P => { for (const n of fam(P)) { n.contact = 'letter'; n.away = [`19세 무렵 ${n.name}의 소식이 바뀌었다`]; } P.flags.leaveY = P.year - 5; lowR(P); }, function* (P) { yield* T.festival(P); }, (P, pick, asked) => {
  const key = LIFE.ORG.formKey(I.facDef(P.member.fid)), f = I.facDef(P.member.fid);
  if (['great', 'mid'].includes(key) && f.rel !== '불' && P.flags.leaveY !== P.year) return '말미가 돌아오지 않음'; /* 성격이 뚜렷하면 묻지 않고 지나간다(engine/events/selfact.js) */
});
// 옛 동무
run('옛 동무', anyP, P => {
  const n = I.makeNpc(P, '어릴 적 동무', [0, 0], { sex: 'm', martial: false }); n.age = P.age; I.meet(P, n, '벗'); n.since = P.year - P.age + 8; n.home = P.place; n.contact = 'lost'; n.seenY = P.year - 9; n.away = ['20세 무렵 그가 장가를 들었다'];
}, function* (P) { yield* T.oldFriend(P); }, P => { if (!P.bonds.some(n => n.role === '어릴 적 동무' && n.reunited === P.year)) return '옛 동무를 못 만남'; });
// 동행: 사문이 산을 내려보낼 때 동문이 따라나서고, 강호행이 끝나면 돌아온다
run('동행', sectP, P => { P.comp = null; }, function* (P) {
  P.flags.roamUntil = P.year + 2; const c = C.sendOff(P, 'roam');
  P.flags.cc = c ? c.id : null; P.year += 2; T.compBack(P); P.year -= 2;
}, P => { if (P.flags.cc == null) return '함께 갈 동문이 없다'; if (P.comp === P.flags.cc) return '강호행이 끝났는데 동행이 남아 있다'; });
// 대제자
run('대제자', sectP, P => { P.member.rank = Math.max(2, P.member.rank || 0); P.flags.daeje = null; if (P.member.disc === '대제자') P.member.disc = '진산제자'; P.age = Math.max(18, Math.min(35, P.age)); P.realm = Math.max(3, P.realm); lowR(P); }, function* (P) { yield* T.daeje(P); }, (P, pick, asked) => {
  if (!asked.length) return '대제자 물음이 안 나옴';
  const d = P.flags.daeje; if (!d) return '결과가 남지 않음';
  if (d.me && P.member.disc !== '대제자') return '이겼는데 대제자가 아니다';
  if (!d.me && !P.bonds.some(b => b.id === d.id && /대제자/.test(b.title || ''))) return '맞수가 대제자 칭호를 받지 않음';
  const o = asked[0].options[Math.min(pick, asked[0].options.length - 1)]; if (d.me && /사양|양보|물러/.test(o[0])) return '사양했거나 뽑히지 않았는데 내가 대제자';
});
run('대제자 뒤', sectP, P => { P.flags.daeje = { me: true, y: P.year - 3 }; P.member.disc = '대제자'; lowR(P); }, function* (P) { yield* T.daejeAfter(P); }, (P, pick, asked) => { if (!asked.length) return '대사형 사건이 안 나옴'; });
// 별호 묶음
run('별호', sectP, P => { P.flags.group = null; P.age = Math.max(16, Math.min(30, P.age)); P.realm = Math.max(3, P.realm); lowR(P); }, function* (P) { yield* T.groupYear(P); }, P => {
  const g = P.flags.group; if (!g || !g.n) return '별호가 안 생김';
  if (!/^.{1,4}(쌍|삼|사|오|육|칠)(검|걸|협|봉|귀|마)$/.test(g.n)) return `이름 꼴이 이상하다: ${g.n}`;
  if (g.ids.length !== g.N - 1) return `인원이 안 맞음 ${g.ids.length}+1 != ${g.N}`;
});
run('별호 줄어듦', sectP, P => { P.flags.group = null; P.age = Math.max(16, Math.min(30, P.age)); P.realm = Math.max(3, P.realm); lowR(P); }, function* (P) {
  yield* T.groupYear(P); const g = P.flags.group; const d = P.bonds.find(b => b.id === g.ids[0]); d.alive = false; P.flags.oldN = g.N; yield* T.groupAfter(P);
}, P => { const g = P.flags.group; if (g.n && g.N !== P.flags.oldN - 1) return '죽었는데 이름이 안 줄었다'; });

for (const t of texts) console.log(t);

// 2부: 자동 생애. 생을 나눠 돌리고 합친다. 나눠 도는 몫은 1부를 건너뛴다
function autoLives() {
const st = { lives: 0, err: 0, bad: 0, fam: {}, home: 0, fest: 0, friend: 0, daeje: 0, daejeMe: 0, group: 0, groups: [], comp: 0, sect: 0 };
for (let s = 1000; s < 1024; s++) {
  if (!split.turn()) continue;
  st.lives++;
  try {
    const P = V2.create({ seed: s, start: V2.START_IDS[(s) % V2.START_IDS.length] }); P.auto = true; const gen = LIFE.run(P); let r = gen.next(), g = 0;
    while (!r.done && g++ < 200000) r = gen.next(r.value && r.value.ask ? 0 : undefined);
    const lines = P.log.flatMap(c => c.lines).map(l => String(l.t));
    const all = bareOf(P, lines.join(' '));
    if (/undefined|NaN|\[object/.test(all)) { st.bad++; if (st.bad <= 3) console.log('BAD LIFE', s, (all.match(/.{0,60}(undefined|NaN|\[object).{0,30}/) || [''])[0]); }
    const sl = lines.join('\n');
    if (P.member && P.bonds.some(b => b.contact)) st.sect += /산문|출가|교에 든|산채에 들/.test(sl) ? 1 : 0;
    for (const n of P.bonds) if (n.contact && (n.rels || []).includes('가족')) st.fam[n.contact] = (st.fam[n.contact] || 0) + 1;
    st.home += (sl.match(/돌아온 것은 [가-힣 ]{1,12} 만이었다/g) || []).length;
    st.fest += (sl.match(/제자들에게 말미를 주었다/g) || []).length;
    st.friend += (sl.match(/누가 내 이름을 불렀다/g) || []).length;
    if (P.flags.daeje) { st.daeje++; if (P.flags.daeje.me) st.daejeMe++; }
    if (P.flags.group) { st.group++; if (st.groups.length < 8) st.groups.push(P.flags.group.n || P.flags.group.gone); }
    st.comp += (sl.match(/함께 내려보냈다|짐을 메고 따라나섰다/g) || []).length;
  } catch (e) { st.err++; if (st.err <= 3) console.log('LIFE ERR', s, e.stack.split('\n').slice(0, 3).join(' ')); }
}
split.join({ st }); st.groups.length = Math.min(st.groups.length, 8); return st;
}
const st = autoLives();
console.log('자동 생애', JSON.stringify(st));
fail += st.err + st.bad;
console.log(`check_circle: ${runs} runs, ${fail} failures`);
process.exit(fail ? 1 : 0);
