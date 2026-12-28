// 26단계 진단: 인연 인물이 나오는 갈림길에서 이름표가 나와의 관계를 말하는가, 처음 보는 인물인가, 같은 사건이 되풀이되는가, 배우자가 둘인가, 제자·배우자·자식 사건 수.
// 실행: node tools/checks/check_bonds_view.js [생 수]
global.window = global;
const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const N = +process.argv[2] || 24;
const REL_WORD = /아버지|어머니|형제|자식|배우자|정인|정혼|사형|사제|사저|사매|사부|스승|제자|벗|의형|맞수|원수|은인|수하|고참|윗사람/;
const s = { bondAsk: 0, firstSeen: 0, roleNotRel: 0, repeat: 0, twoSpouse: 0, lives: 0, disc: 0, discAsks: 0, discLives: 0, forceLives: 0, forceNamed: 0, marriedLives: 0, spouseAsks: 0, kidAsks: 0, clanLives: 0, clanNamedKin: 0, sectLives: 0, sectNamed: 0 };
const ex = { roleNotRel: [], repeat: [], twoSpouse: [] };
const split = require('../lib/split.cjs'); // 생을 나눠 돌리고 합쳐서 판정한다
for (let i = 0; i < N; i++) {
  if (!split.turn()) continue;
  const P = V2.create({ seed: 31 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true; s.lives++;
  const gen = LIFE.run(P); let r = gen.next(), g = 0; const seenAsk = {};
  const shownBefore = new Set();
  while (!r.done && g++ < 100000) {
    const v = r.value; let ans;
    if (v && v.ask) {
      const w = v.who || v.npc;
      if (w && w.name && (w.rels || []).length) {
        s.bondAsk++;
        if (!shownBefore.has(w)) s.firstSeen++;
        if (!REL_WORD.test(w.role || '')) { s.roleNotRel++; if (ex.roleNotRel.length < 12) ex.roleNotRel.push(`${v.ask}: ${w.name}·${w.role} (실제 ${w.rels.join('/')})`); }
        const k = v.ask + '|' + w.name;
        if (seenAsk[k] != null && P.year - seenAsk[k] <= 3) { s.repeat++; if (ex.repeat.length < 8) ex.repeat.push(`${k} ${P.year - seenAsk[k]}년 만`); }
        seenAsk[k] = P.year;
        if (w.rels.includes('제자')) s.discAsks++;
        if (w.rels.includes('배우자')) s.spouseAsks++;
        if (w.rels.includes('자식')) s.kidAsks++;
      }
      if (w) shownBefore.add(w);
      ans = Math.floor(P.R() * v.options.length);
    }
    r = gen.next(ans);
    if (P.bonds) { const sp = P.bonds.filter(b => b.alive && b.rels.includes('배우자')); if (sp.length > 1 && !P._2sp) { P._2sp = 1; s.twoSpouse++; if (ex.twoSpouse.length < 5) ex.twoSpouse.push(sp.map(b => b.name + '(' + b.rels.join('/') + ')').join(' + ') + ` ${P.age}세`); } }
    // 내가 본 사람(로그에 이름이 찍힌 사람)
    const card = (P.log || []).at(-1); if (card) for (const l of card.lines.slice(-3)) for (const b of P.bonds) if (b.name && String(l.t).includes(b.name)) shownBefore.add(b);
  }
  const d = P.bonds.filter(b => b.rels.includes('제자')); if (d.length) { s.discLives++; s.disc += d.length; }
  if (P.force) { s.forceLives++; s.forceNamed += P.bonds.filter(b => b.rels.includes('수하')).length; }
  if (P.married) s.marriedLives++;
  const f = P.member && LIFE.facDef(P.member.fid);
  if (f && f.lad === 'clan') { s.clanLives++; s.clanNamedKin += P.bonds.filter(b => b.org === f.n || b.fid === f.id).length; }
  if (f && f.lad === 'sect') { s.sectLives++; s.sectNamed += P.bonds.filter(b => b.org === f.n || b.fid === f.id).length; }
}
split.join({ s, ex }); for (const l of Object.values(ex)) l.length = Math.min(l.length, 12); // 보기는 몫마다 모이므로 다시 줄인다
console.log(JSON.stringify(s, null, 1)); console.log(JSON.stringify(ex, null, 1));
