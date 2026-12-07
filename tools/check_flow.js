// 삶의 흐름 검사(17단계, docs/p17-flow.md): 내 처지와 동떨어진 분기, 한 생의 갈림 수.
// 기록이 쌓이는 순간의 처지(편·소속·명성·악명·공적·처지)와 그 줄·갈림길을 맞대어 어긋남을 센다.
// 실행: node tools/check_flow.js [생 수] [--samples]
global.window = global;
const path = require('path');
const html = require('fs').readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', m[1]));
const LIFE = global.LIFE; LIFE.init();
const G = global;
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 300), SAMPLES = args.includes('--samples');
const PERSONA = ['무학 정진', '무공과 생업', '생업 전념', '강호 유람', '협행'];
const facOf = P => P.member && LIFE.facDef(P.member.fid);
// 처지: 정파 소속, 마도 소속, 사파 소속, 무림공적, 악명이 명성보다 큼, 관부 소속
function who(P) {
  const f = facOf(P), real = P.member && !['객경', '속가'].includes(P.member.kind);
  return {
    side: LIFE.sideOf(P), demon: !!(f && f.t === '마' && real), evil: !!(f && (f.t === '사' || f.t === '마' || f.t === '암') && real), good: !!(f && f.t === '정' && real),
    outlaw: !!P.flags.gongjeok || LIFE.stageOf(P.infamy) >= 2 && P.infamy > P.fame * 2, lot: P.lot && P.lot.k, member: !!P.member, teacher: P.bonds.some(b => b.alive && b.rels.includes('스승')),
    force: !!P.force, bandit: !!(f && f.lad === 'bandit' && real), career: P.career, age: P.age, realm: P.realm,
  };
}
// 어긋남 규칙: [이름, 갈림길/줄 정규식, 어긋나는 처지]
const RULES = [
  ['마도에게 천하제일 비무대회 초청', /천하제일 비무대회에 초청/, w => w.demon],
  ['마도·사파인데 정파 행사 초청', /용봉지회 초청|무림맹이 .*(회의|소집|부른)|무림맹의 군사|정파 연합|후기지수.{0,20}(모임|초청장|초청했|초청을|회합|부름|불러 모)/, w => w.demon || w.evil || w.outlaw],
  ['정파 소속인데 마도·사파 영입', /(마교|천마신교|광명성교|혈교|사도련|녹림|흑점|하오문|살막|수로채|사파).{0,12}(영입|초빙|입문|들어오라|손을 잡자)|(마교|천마신교|광명성교|혈교|사도련|녹림|흑점|살막|수로채|사파).{0,12}사람이 왔다/, w => w.good],
  ['무림공적인데 정파의 부탁·초빙', /(무림맹|정파|구파|소림|무당|화산|아미|곤륜|점창|청성|종남|개방).{0,16}(청한다|부탁|초빙|모시겠|도움을)/, w => w.outlaw],
  ['소속이 없는데 사문 사건', /^(?!.*(옛 사문|사문을 떠|파문|버리고 간 사문|사문의 명이오|우리 장로)).*(사문의 (명|장로|어른)|사문이 (다른|너|네게|그대)|장로가 (너|네게|불러)|사형이 사부 앞에서|내문에 오를)/, w => !w.member],
  ['무림공적·현상범에게 비무대회 초청', /용봉지회 초청|천하제일 비무대회에 초청|무림대회.{0,20}(초청|초대|불러)/, w => w.outlaw],
  ['마교 사람에게 마교 습격', /의 무리가 나타나 사람들을 끌고 간다/, w => w.demon],
  ['산채 사람에게 산적 습격', /의 무리가 들이닥쳤다/, w => w.bandit],
  ['관부 소속도 아닌 무림공적에게 황명', /황명이 내려|황명을 (받|전하|내리|들고|어기)|황명에 따라|황명으로|동창의 태감|금의위가 .*(부른|청)/, w => w.outlaw],
];
const M = { cross: 0, crossLives: 0, picks: {}, blocked: {}, joins: 0, lives: 0, years: 0, asks: 0, branchAsks: 0, odd: {}, kinds: {}, chosen: {}, srcSeen: {}, paths: {}, pathSet: {} };
const S = {}; const samp = (k, s) => { (S[k] = S[k] || []); if (S[k].length < 6) S[k].push(s); };
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 7000 + i * 7919, noWorld: true }); P.auto = true;
  const R = P.R, persona = PERSONA[Math.floor(R() * PERSONA.length)];
  const gen = LIFE.run(P); let r = gen.next(), g = 0, seenLines = 0, lastCard = null, prevW = null;
  const asked = new Set();
  const scan = () => {
    const c = P.card; if (!c) return; if (c !== lastCard) { lastCard = c; seenLines = 0; }
    const w = who(P), w0 = prevW || w; prevW = w; // 줄이 쓰일 때의 처지는 지난번과 이번 사이: 둘 다 어긋날 때만 센다(한 해 안에 공적이 되는 등 처지가 바뀐 뒤 읽으면 오탐)
    for (; seenLines < c.lines.length; seenLines++) {
      if (['world', 'intro', 'rumor', 'muted'].includes(c.lines[seenLines].cls)) continue;
      const t = String(c.lines[seenLines].t).replace(/<[^>]+>/g, '');
      if (/^(고를 수 있던 길|▸)/.test(t)) continue; // 고르기 전의 길을 고른 뒤 처지로 읽으면 어긋남이 아니다(갈림길에서 고르기 전 처지로 따로 본다)
      for (const [k, re, bad] of RULES) if (re.test(t) && bad(w) && bad(w0)) { M.odd[k] = (M.odd[k] || 0) + 1; samp(k, `${P.age}세 ${w.side}${w.demon ? '·마도' : w.evil ? '·사파' : w.good ? '·정파' : ''}${w.outlaw ? '·공적' : ''}${w.member ? '' : '·무소속'} | ${t.slice(0, 90)}`); }
    }
  };
  while (!r.done && g++ < 100000) {
    let ans; const v = r.value;
    if (v && v.ask) {
      M.asks++; if ((v.options || []).length > 1) M.branchAsks++;
      const o = v.options; asked.add(v.ask);
      const w = o.map(x => /사양|남는다|그만|홀로|숨|피한다|지나/.test(x[0]) ? 0.5 : 1);
      let t = R() * w.reduce((a, b) => a + b, 0); ans = 0; for (let k = 0; k < w.length; k++) if ((t -= w[k]) <= 0) { ans = k; break; }
      const wh = who(P), s = `${v.ask} ${v.text || ''} ${(o || []).map(x => Array.isArray(x) ? x[0] : x && x.n || x).join(' · ')}`;
      // 적대 편 사람이 싸움 없이 손을 내미는 갈림길(정파 소속에게 마도 사람이, 마도 소속에게 정파 사람이)
      { const of = v.who && v.who.org && G.FACTIONS.find(x => x.n === v.who.org); const fight = (o || []).some(x => /싸|맞선|막아선|벤다|칼|겨룬|한 수|손을 섞/.test(x[0]));
        const own = of && ((P.member && (of.id === P.member.fid || of.n === ((LIFE.facDef(P.member.fid) || {}).n))) || (P.est && P.est.spy && P.est.spy.fid === of.id)); // 내 사문(첩자로 몸을 건 곳 포함) 사람은 적대 편이 아니다
        const personal = /^(고백|혼담|청혼|연모)|도전|결투|추격|앙금|다툼|원한|서열/.test(v.ask || '') || /도전자|마두|원수|살수|자객/.test((v.who && v.who.role) || '') || v.who && (/동무|벗|정인|의형제|살수|자객|원수|추격/.test(v.who.role || '') || (v.who.rels || []).some(r => /벗|정인|의형제|원수|은인|스승|맞수/.test(r))); // 사사로운 연이나 칼을 든 적은 「호의적 제안」이 아니다
        if (of && !own && !personal && !fight && ((wh.good && of.t === '마') || (wh.demon && of.t === '정'))) { M.odd['적대 편의 호의적 제안'] = (M.odd['적대 편의 호의적 제안'] || 0) + 1; samp('적대 편의 호의적 제안', `${P.age}세 ${wh.side} ← ${of.n}(${of.t}) ${v.who.role} : ${s.slice(0, 80)}`); } }
      for (const [k, re, bad] of RULES) if (re.test(s) && bad(wh)) { M.odd[k] = (M.odd[k] || 0) + 1; samp(k, `${P.age}세 ${wh.side}${wh.demon ? '·마도' : wh.evil ? '·사파' : wh.good ? '·정파' : ''}${wh.outlaw ? '·공적' : ''}${wh.member ? '' : '·무소속'} [물음] ${s.slice(0, 90)}`); }
    }
    if (P.age === 16 && !P.flags.persona) { P.flags.persona = 1; if (P.arts.length || persona.startsWith('생업')) P.plan = persona; }
    r = gen.next(ans); scan();
  }
  M.lives++; M.years += P.age;
  { const q = P.p18; if (q) { M.cross += q.shown; if (q.shown) M.crossLives++; M.joins += q.joins; for (const [k, v] of Object.entries(q.picks)) M.picks[k] = (M.picks[k] || 0) + v; for (const [k, v] of Object.entries(q.blocked)) M.blocked[k] = (M.blocked[k] || 0) + v; } }
  // 한 생의 갈래: 어떤 길(소속 종류·생업·세력·처지 변화)을 거쳤는가
  const steps = (P.events || []).map(e => e.replace(/^\d+세에 /, '')).map(e => /파문/.test(e) ? '파문' : /에 들었다/.test(e) ? '입문' : /세웠|세력/.test(e) ? '세력' : /올랐다/.test(e) ? null : /우승/.test(e) ? '우승' : /공적|드러났|대협/.test(e) ? '평판' : null).filter(Boolean);
  const key = [P.member ? LIFE.facDef(P.member.fid).lad : P.flags.expelled ? '파문' : '무소속', P.career || '-', P.force ? P.force.kind : '-', P.end && P.end.name].join('/');
  M.pathSet[key] = (M.pathSet[key] || 0) + 1;
  M.paths[steps.length] = (M.paths[steps.length] || 0) + 1;
}
const pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + '%';
console.log(`${M.lives}생, 산 햇수 ${M.years}, 갈림길 ${M.branchAsks} (해당 ${(M.branchAsks / M.years).toFixed(2)}개/년)`);
console.log(`어긋난 분기: ${JSON.stringify(M.odd)} (합 ${Object.values(M.odd).reduce((a, b) => a + b, 0)})`);
const ps = Object.entries(M.pathSet).sort((a, b) => b[1] - a[1]);
console.log(`한 생의 결(소속/생업/세력/엔딩) 종류 ${ps.length}개, 가장 흔한 결 ${ps.slice(0, 3).map(([k, c]) => `${k} ${pc(c, M.lives)}`).join(', ')}`);
console.log(`처지 변화(입문·파문·세력·우승·평판) 횟수 분포: ${JSON.stringify(M.paths)}`);
console.log(`[p18] 갈림목 ${M.cross}번 (갈림목을 만난 생 ${M.crossLives}, ${pc(M.crossLives, M.lives)}), 갈림목으로 새 문을 두드려 든 횟수 ${M.joins}, 막은 행사 ${JSON.stringify(M.blocked)}`);
const pk2 = {}; for (const [k, v] of Object.entries(M.picks)) { const id = k.split(':')[0]; pk2[id] = (pk2[id] || 0) + v; }
console.log(`[p18] 갈림목별 ${JSON.stringify(pk2)}`);
if (SAMPLES) for (const k of Object.keys(S)) { console.log(`\n[${k}]`); for (const s of S[k]) console.log('  ' + s); }
