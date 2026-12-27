// 바깥에서 마교에 지원하는 생 측정(2026-12-09, engine/cultivation/cult.js 5장). 실행: node tools/simulations/sim_cultvol.js [처지별 판 수]
// 처지: hunt(열여덟에 무림공적), grudge(열여덟에 정파 문파에 원수), hunger(감숙에서 굶주림), natural(손대지 않음)
// 마교 모집책이 오면 따라가고, 그 밖의 선택은 무작위. 모집이 닿는지, 입교 시험에서 얼마나 죽고 망가지는지, 사석대 동료가 몇이나 죽는지, 결투로 오르는지 센다
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const i = LIFE._in, CU = LIFE.CULT, N = +(process.argv[2] || 20);
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const OR = { hunt: ['farmer_하남', 'farmer_산동', 'farmer_섬서'], grudge: ['farmer_하남', 'farmer_사천', 'farmer_강남'], hunger: ['farmer_감숙', 'tenant_감숙'], natural: ['farmer_감숙', 'farmer_하남', 'peddler_감숙'] };
const out = {};
let err = 0;
for (const k of Object.keys(OR)) {
  const S = out[k] = { lives: 0, offered: 0, joined: 0, rankEnd: {}, cultYears: 0, deathInCult: {}, mateDead: 0, lines: [] };
  const before = JSON.stringify(CU.stats.vol);
  for (let s = 0; s < N; s++) {
    const P = LIFE.create({ seed: 7700 + s * 13 + k.length * 101, custom: { year: 1450 + (s % 5) * 10, origin: OR[k][s % OR[k].length] } });
    P.auto = true;
    const gen = LIFE.run(P); let r, guard = 0, offered = false, joinY = 0;
    try {
      r = gen.next();
      while (!r.done && guard++ < 25000) {
        if (P.age >= 18 && !P._forced && !P.member) {
          P._forced = 1;
          if (k === 'hunt') P.flags.gongjeok = P.year;
          if (k === 'grudge') { const f = global.FACTIONS.find(x => x.t === '정' && x.lad === 'sect' && i.factionAlive(P, x.id)); const n = i.makeNpc(P, `${f.n}의 제자`, [0, 1], { fac: f }); n.fid = f.id; n.org = f.n; i.meet(P, n, '원수'); n.bond = -80; }
          if (k === 'hunger') { P.wealth = 0; P.cnt = P.cnt || {}; P.cnt.굶주림 = 2; }
        }
        if (P.cult && P.cult.vol && !joinY) joinY = P.year;
        const q = r.value && r.value.ask ? r.value : null;
        let pick;
        if (q) {
          const opt = q.options.map(o => String(Array.isArray(o) ? o[0] : o));
          const rec = opt.findIndex(o => /의 모집책$/.test(o));
          if (rec >= 0) { offered = true; pick = rec; }
          else if (/의 모집$/.test(q.ask)) pick = 0;
          else pick = Math.floor(P.R() * q.options.length);
        }
        r = gen.next(pick);
      }
    } catch (e) { err++; console.log('ERR', k, s, e.stack.split('\n').slice(0, 4).join(' | ')); continue; }
    S.lives++; if (offered) S.offered++;
    if (joinY) {
      S.joined++; S.cultYears += (P.member && CU.isCult(i.facDef(P.member.fid)) ? P.year : (P.year)) - joinY;
      bump(S.rankEnd, P.member && CU.isCult(i.facDef(P.member.fid)) ? LIFE.rankName(P) : '교 밖');
      if (!(P.member && CU.isCult(i.facDef(P.member.fid)))) (S.leftWhy = S.leftWhy || []).push(P.events.filter(e => /떠났|등졌|파문|내쳐|들었다|도망|교를/.test(e)).slice(-3).join(' / ') + ' | 끝 ' + (P.member ? i.facDef(P.member.fid).n : '없음') + ' ' + P.age);
      if (P.member && CU.isCult(i.facDef(P.member.fid))) bump(S.deathInCult, (P.causeKind || '') + ':' + String(P.cause || '').slice(0, 14) + '@' + P.age);
      if (S.lines.length < 2) S.lines.push(P.log.flatMap(c => c.lines.map(l => `${c.age}세 ${l.t}`)).filter(t => /사석대|입교|모집|강자존|띠|형당|미끼|교관|맹세/.test(t)).slice(0, 24));
    }
  }
  S.vol = JSON.parse(JSON.stringify(CU.stats.vol)); S.volBefore = JSON.parse(before);
}
for (const [k, S] of Object.entries(out)) {
  const d = {}; for (const key of ['take', 'pass', 'dead', 'crip', 'out', 'mateDead', 'up']) d[key] = S.vol[key] - (S.volBefore[key] || 0);
  const duty = {}; for (const [a, v] of Object.entries(S.vol.duty)) duty[a] = v - ((S.volBefore.duty || {})[a] || 0);
  console.log(`\n== ${k}: 생 ${S.lives}, 모집 닿음 ${S.offered}, 입교 ${S.joined}, 교 안 햇수 ${S.cultYears}`);
  console.log(' 시험:', JSON.stringify(d), ' 일:', JSON.stringify(duty));
  console.log(' 끝 직위:', JSON.stringify(S.rankEnd));
  console.log(' 교 안의 죽음:', JSON.stringify(S.deathInCult));
  for (const w of S.leftWhy || []) console.log('  떠남:', w);
  for (const l of S.lines) console.log('  -', l.join('\n    '));
}
console.log('\n결투', JSON.stringify(CU.stats.vol.duel), '원수', JSON.stringify(CU.stats.vol.foe), '오류', err);
