// 마교에서 태어난 생 측정(2026-12-09, src/engine/cultivation/cult.js). 실행: node scripts/simulations/sim_demon.js [판 수]
// 정마 형세별 습격·출정, 교도의 비무 청하기, 마공의 격별 부작용, 교단 수련 사건을 센다.
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1])) /* 화면 스크립트(src/ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const i = LIFE._in, CU = LIFE.CULT, N = +(process.argv[2] || 40);
const YEARS = [1450, 1460, 1470, 1480, 1490, 1500, 1510, 1520];
const bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
// 교도로 산 해(16세 이상)에 나온 사건의 갈래: 잔혹·소모·강자존 사건이 얼마나 차지하는지 잰다(2026-12-09 사용자: 잔인하고 사람을 갈아넣는 이야기, 강자존이 드러나는 사건 위주)
const DM_T = new Set(['src/data/events/orgbook.js', 'src/data/events/orgbook2.js'].flatMap(f => [...fs.readFileSync(path.join(root, f), 'utf8').matchAll(/DM\('\w+', '([^']+)'/g)].map(m => m[1])));
const CRUEL = t => DM_T.has(t) || /^(강자존|사석대|마도관|입교 시험|마을 정벌|교가 준 칼|장로의 눈|사부의 적|교 안의 줄|허락 없는 칼|후계|소교주)/.test(t) || /의 모집$/.test(t);
const MIX = { cruel: 0, other: 0, top: {} };
const MADS = {}; let MADBAD = 0;
const S = { lives: 0, err: 0, ages: [], stanceY: {}, raid: {}, dojo: { cult: 0, other: 0 }, dojoFight: 0, sym: {}, tierLives: {}, ev: {}, deaths: {} };
// 마공의 격별 부작용을 보려고 넷 중 둘은 열여섯 살에 심법을 일류·상승 마공으로 바꿔 끼운다(교에서 상승 마공을 받는 생이 드물어서)
const UP = { 2: ARTS.find(a => a.k === '심법' && a.g === '일류' && i.isDemonArt(a) && a.f === 'demon') || ARTS.find(a => a.k === '심법' && a.g === '일류' && i.isDemonArt(a)), 3: ARTS.find(a => a.k === '심법' && a.g === '상승' && i.isDemonArt(a) && a.f === 'demon') };
const TRAITS = ['조급증', '울화', '살심', '광증', '이지 상실', '입마', '탈마', '마기 침식'];
const tierOf = P => { const h = i.heartArt(P), m = i.mainArt(P); const a = [h, m].find(x => x && !x.lock && i.isDemonArt(x.def)); if (!a) return 'none'; const g = i.gIdx(a.def.g); return g >= 3 ? '상승' : g >= 2 ? '일류' : '하승'; };
for (let s = 0; s < N; s++) {
  const y = YEARS[s % YEARS.length];
  const P = LIFE.create({ seed: 9100 + s * 7, custom: { year: y, origin: s % 3 === 2 ? 'demon_189' : 'demon_188' } });
  P.auto = true;
  const gen = LIFE.run(P); let r;
  const yr = {}, held = new Map(), tierY = {}; let tier = 'none';
  try {
    r = gen.next(); let guard = 0;
    while (!r.done && guard++ < 20000) {
      if (P.year && !yr[P.year] && P.member) { const st = CU ? CU.stance(P).k : '?'; yr[P.year] = { st, cult: !!(CU && CU.cultOf(P)), age: P.age }; }
      const tt0 = tierOf(P); tierY[P.year] = tt0;
      for (const t of P.traits || []) if (TRAITS.includes(t.n) && !held.has(t.n)) held.set(t.n, tt0);
      if (UP[s % 4] && P.age >= 16 && !P._swapped) { const h = i.heartArt(P); if (h && i.isDemonArt(h.def)) { h.def = UP[s % 4]; P.flags.maHeart = h.def.n; P._swapped = 1; } }
      const tt = tierOf(P); if (tt !== 'none') tier = tt;
      // 열다섯 살의 갈림길에서 교에 남는 생만 잰다(교도의 삶을 보려는 것이다). 나머지 선택은 무작위
      if (r.value && r.value.ask && P.age >= 16 && CU.cultOf(P) && !/^(이번 달 할 일|앞으로 몇 해)/.test(r.value.ask)) { const t = String(r.value.ask); MIX[CRUEL(t) ? 'cruel' : 'other']++; bump(MIX.top, (CRUEL(t) ? '*' : '') + t.split(' · ')[0].slice(0, 14)); }
      if (r.value && r.value.ask) { (P._asks = P._asks || []).push(String(r.value.ask).slice(0, 16)); if (P._asks.length > 3) P._asks.shift(); }
      const q = r.value && r.value.ask ? r.value : null, stay = q ? q.options.findIndex(o => /에 남아 수련한다$/.test(String(Array.isArray(o) ? o[0] : o))) : -1;
      // 마도관 시험의 기권은 열에 하나만 고른다(무작위로 셋에 하나씩 그만두면 과정이 재지지 않는다)
      const gw = q && /^마도관 \d단 시험/.test(q.ask) ? (P.R() < 0.1 ? q.options.length - 1 : Math.floor(P.R() * (q.options.length - 1))) : -1;
      r = gen.next(q ? (stay >= 0 ? stay : gw >= 0 ? gw : Math.floor(P.R() * q.options.length)) : undefined);
    }
  } catch (e) { S.err++; console.log('ERR', s, e.stack.split('\n').slice(0, 4).join(' | ')); continue; }
  { const ys = Object.values(yr).filter(v => v.cult).map(v => v.age); (S.leftAt = S.leftAt || []).push((ys.length ? Math.max(...ys) : -1) + '/' + P.age); }
  S.lives++; S.ages.push(P.age); if (P.age >= 12 && P.age < 30) { const g = P.cult && P.cult.gwan; (S.young = S.young || []).push(`${P.age} ${g && g.in && !g.out ? '관생' : g && g.out ? '관후' : '-'} ${(i.REALMS || [])[P.realm] || P.realm} ${String(P.cause || '').slice(0, 10)} [${(P._asks || []).join('/')}]`); } if (/상처/.test(P.cause || '')) { const g = P.cult && P.cult.gwan; (S.wd = S.wd || []).push(`${P.age}세 ${g && g.in && !g.out ? '관생' : g && g.out ? '관후' : '-'} ${((P.wounds || []).slice().sort((x, y) => y.lv - x.lv)[0] || {}).why || '?'}`.slice(0, 40)); } bump(S.deaths, (P.causeKind || '') + ':' + String(P.cause || '').slice(0, 6)); S.leave = (S.leave || 0) + (P.member && LIFE.CULT.isCult(i.facDef(P.member.fid)) ? 0 : 1);
  for (const [Y, v] of Object.entries(yr)) if (v.cult && v.age >= 16) bump(S.stanceY, v.st);
  for (const c of P.log) {
    const v = yr[c.year] || { st: '-', cult: false };
    for (const l of c.lines || []) {
      const t = String(l.t);
      if (l.cls === 'pick') {
        if (/분타를 친다/.test(t)) bump(S.raid, 'strike:' + v.st);
        if (/접경에서 정파 순찰대/.test(t)) bump(S.raid, 'border:' + v.st);
        if (/마을을 친다/.test(t)) bump(S.raid, 'purge:' + v.st);
        if (/이름난 문파에 비무를 청한다|도장 깨기/.test(t)) S.dojo[v.cult ? 'cult' : 'other']++;
      }
      if (/정파의 검은 마두와 비무하지 않소/.test(t)) S.dojoFight++;
      if (/석실 벽이 온통 손자국|말리러 왔다가 내 손에 맞았다/.test(t)) bump(S.sym, (tierY[c.year] || tier) + ':폭주');
      if (/찻잔을|잔이 금 갔다|버럭/.test(t) && /마기|성미|울화|화가/.test(t)) bump(S.sym, (tierY[c.year] || tier) + ':성미 장면');
    }
  }
  { const k = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'][P.realm] + '/' + tier, o = MADS[k] || (MADS[k] = { n: 0, max: {}, gwangma: 0, talma: 0 }); o.n++; bump(o.max, String(Math.max(P.mad ? P.mad.lv || 0 : 0, P.mad && P.mad.rage > 0 ? 3 : 0, held.has('이지 상실') ? 3 : held.has('광증') ? 2 : held.has('살심') ? 1 : 0))); if (P.flags.madForever) o.gwangma++; if (P.flags.talma) o.talma++; if (P.flags.madForever && (P.realm >= 6 || P.flags.talma)) MADBAD++; }
  bump(S.tierLives, tier);
  // 일류 마공은 광증까지, 상승 마공은 살심까지. 입마하면 격이 없다
  for (const [n, t] of held) if ((t === '상승' && ['광증', '이지 상실'].includes(n)) || (t === '일류' && n === '이지 상실')) { const ip = held.get('입마'); S.over = (S.over || 0) + (ip ? 0 : 1); if (!ip) console.log('격을 넘은 부작용', s, t, n); }
  for (const [n, t] of held) bump(S.sym, t + ':' + n);
  if (P.mad && P.mad.rages) bump(S.sym, tier + ':날뜀(회)', P.mad.rages);
  for (const k of Object.keys(P.used || {})) if (/^ob_demon_|^ob2?_demon/.test(k)) bump(S.ev, k.replace(/^ob_demon_/, ''), P.used[k]);
}
const avg = a => (a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)).toFixed(1);
console.log(`생 ${S.lives}/${N} · 오류 ${S.err} · 평균 수명 ${avg(S.ages)}`);
console.log('교도로 산 해(16세 이상)의 정마 형세:', S.stanceY);
console.log('습격·출정(고른 것, 그해 형세별):', S.raid);
console.log('비무 청하기·도장 깨기(고른 것):', S.dojo, '· "마두와 비무하지 않소" 생사결:', S.dojoFight);
console.log('마공의 격별 생 수:', S.tierLives, '· 입마 없이 격을 넘은 부작용:', S.over || 0);
console.log('마공 부작용(격:종류 → 생 수/횟수):', Object.fromEntries(Object.entries(S.sym).sort()));
console.log('교단 사건(orgbook 마교):', S.ev);
if (CU && CU.stats) console.log('cult.js 통계:', JSON.stringify(CU.stats));
console.log('교를 떠난 채 끝난 생:', S.leave, '· 교도로 산 마지막 나이/죽은 나이:', (S.leftAt || []).join(' '));
console.log(`교도로 산 해의 사건 ${MIX.cruel + MIX.other}건 가운데 잔혹·소모·강자존 ${MIX.cruel}건 (${(100 * MIX.cruel / Math.max(1, MIX.cruel + MIX.other)).toFixed(0)}%)`);
console.log('대주 시험을 치른 횟수:', Object.entries(MIX.top).filter(x => /대주 시험/.test(x[0])).map(x => x.join(' ')).join(', ') || 0);
console.log('사건 제목 상위(*=잔혹·강자존):', Object.entries(MIX.top).sort((a, b) => b[1] - a[1]).slice(0, 30).map(x => x.join(' ')).join(' | '));
// 마도관(열다섯 입관·다섯 단) 측정과 마음의 상태: 끝난 경지·마공 격별 광기 단계, 극마·화경인데 광마로 남은 생
if (CU.stats.gwanT) { const T = CU.stats.gwanT; console.log('마도관 입관 나이:', T.entry, '· 단별 결과:', JSON.stringify(T.st), '· 넘은 단(생 수):', T.reach, '· 나선 모양:', T.grad); console.log('마도관 시험 때 경지별 결과:', JSON.stringify(T.byLv)); }
console.log('끝난 경지·마공 격별 마음(최고 광기 단계 0~3, 광마):', JSON.stringify(MADS)); console.log('화경 이상·극마·탈마인데 광마로 남은 생:', MADBAD);
console.log('끝:', Object.entries(S.deaths).sort((a, b) => b[1] - a[1]).slice(0, 12));
console.log("서른 전 죽음:", (S.young || []).join(" | ")); console.log("상처로 죽음:", (S.wd || []).join(" | ")); console.log("죽은 나이(5년 단위):", JSON.stringify(S.ages.reduce((o, a) => (o[Math.floor(a / 5) * 5] = (o[Math.floor(a / 5) * 5] || 0) + 1, o), {})));
