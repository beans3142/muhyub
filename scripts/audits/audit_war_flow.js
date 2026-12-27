// 소집 전쟁(src/data/events/chainbook3.js war)의 흐름을 잰다(2026-12-09 사용자: 화산파 제자로 종남파와 싸운 전쟁 기록이 어색하다).
// 실행: node scripts/audits/audit_war_flow.js [생 수] [--show]
// 수동 흉내(P.auto=false, 선택은 무작위)로 직책 없는 문파 제자(20~26세)를 전쟁에 내보내고, 전쟁이 끝날 때까지 달마다 돌린다.
// 잰다: 1) 작은 무리로 소굴까지 쫓아간 횟수  2) 난전 첫머리에 양쪽 이끄는 이·머릿수·손속이 나오는가
//       3) 직책 없는 제자에게 본산 공격을 고르게 한 횟수  4) 전장에서 나를 꺾은 적이 까닭 없이 보내 준 횟수
//       5) 전쟁이 끝나자마자 전장의 적에게 '다시 도전한다'가 뜬 횟수  6) 논공에서 벤 자로 불린 이름이 살아 있는 횟수
//       7) 전쟁 뒤 따르게 된 사람 수(단원 수 대비)
global.window = global; const ROOT = process.env.MUHYUB_ROOT || require('path').join(__dirname, '..', '..'); // 고치기 전과 견줄 때는 다른 checkout을 가리킨다
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init(); const G = global, i = LIFE._in;
const N = +(process.argv[2] || 60), SHOW = process.argv.includes('--show');
const plain = t => String(t || '').replace(/<[^>]+>/g, '');
const WS = G.WORLDSIM;
const wBase = () => { const w = WS.create({ seed: (G.CANON || {}).seed || 20261124, canon: true, founders: LIFE.FOUNDERS, named: G.NAMED }); WS.runTo(w, 1449); return w; };
const st = { lives: 0, wars: 0, died: 0, melee: 0, meleeInfo: 0, lair: 0, lairSmall: 0, pursueAsk: 0, pursueTry: 0, followAsk: 0, warLoss: 0, letGo: 0, rematch: 0, lesson: 0, heroName: 0, heroAlive: 0, oathLives: 0, oathMen: 0, unit0: 0, maxOath: 0 };
const shows = [];
// 지고도 산 까닭: 몸을 뺐다·벗이나 단원이 막았다·죽은 줄 알았다·징이 울렸다·물러났다·후방으로 옮겨졌다
const CAUSE = /몸을 뺐|빠져나|따돌|거리를 벌|막아섰|끌어냈|죽은 줄|징이 울|틈으로 물러|물러났다|물러갔다|후방 막사|덮쳤다|숨이 붙/;
let seedR = 4242; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
for (let s = 1; s <= N; s++) {
  const P = LIFE.create({ seed: 9100 + s, custom: { year: 1450 } }); P.auto = false;
  const w = wBase(); w.opts = { seed: P.seed, canon: false, founders: LIFE.FOUNDERS, named: G.NAMED }; P.world = w; P.wev = w.ev.length;
  const f = G.FACTIONS.find(x => x.id === 'huashan');
  P.age = 20 + (s % 7); P.realm = 3 + (s % 3); P.stage = 1; P.real = 300 + (s % 5) * 80; P.alive = true; P.hurt = 0; P.wounds = [];
  P.member = { fid: f.id, rank: 0, kind: '정식', since: 1440, gen: 3 }; P.place = f.at && G.PLACES2[f.at] ? f.at : P.place; P.region = (G.PLACES2[P.place] || {}).r || P.region;
  P.month = 3; st.lives++;
  if (!LIFE.C.start(P, 'war', { txt: '화산파와 종남파 사이에 전쟁이 났다.', foe: '종남파' })) continue;
  st.wars++;
  const S = P.chain, men0 = P.men || 0; let unit0 = S.v.unit;
  const lines = () => P.log.flatMap(c => (c.lines || []).map(l => plain(l.t)));
  let li0 = 0, mo = 0, lastQ = null, heroName = null;
  while (P.chain && P.alive && mo++ < 140) {
    P.month++; if (P.month > 12) { P.month = 1; P.year++; P.age++; }
    if (P.chain.paused && P.hurt >= 2) { P.hurt = 0; P.wounds = []; }
    const g = LIFE.C.month(P, P.month); let r = g.next(), k = 0;
    while (!r.done && k++ < 400) {
      const q = r.value; let ans;
      if (q && q.ask) {
        lastQ = q; ans = Math.floor(rnd() * q.options.length);
        const tx = plain(q.text || '');
        if (q.ask === '난전' && /마주 섰다/.test(tx)) { st.melee++; if (/이끄/.test(tx) && /[0-9]+명/.test(tx)) st.meleeInfo++; }
        if (q.ask === '소굴 앞에서') { st.lair++; if (!/(우리 쪽은 (\d+)명)/.test(tx) || +(tx.match(/우리 쪽은 (\d+)명/) || [0, 0])[1] < 30) st.lairSmall++; }
        if (q.options.some(o => /본산을 친다/.test(o[0]))) st.pursueAsk++;
      }
      r = g.next(ans);
    }
    const L = lines().slice(li0); li0 += L.length;
    for (const t of L) {
      const m = t.match(/(\S+?)[을를] 벤 자로 내 이름이/); if (m) heroName = m[1];
    }
    L.forEach((t, j) => {
      if (!/[과와] 싸워 (크게 )?졌다\.$/.test(t)) return; st.warLoss++;
      const after = L.slice(j + 1, j + 9).join(' ');
      if (!CAUSE.test(after) && P.alive) { st.letGo++; if (SHOW && shows.length < 12) shows.push(`[${P.seed}] 산 까닭 없음: ${t} / ${after.slice(0, 200)}`); }
    });
  }
  if (!P.alive) { st.died++; continue; }
  if (heroName) {
    st.heroName++;
    const alive = [S.n.cmdr].concat(P.bonds || [], (P.hooks || []).map(h => h.n)).some(n => n && n.name === heroName && n.alive !== false);
    if (alive) { st.heroAlive++; if (SHOW && shows.length < 24) shows.push(`[${P.seed}] 벤 자로 불린 ${heroName}이(가) 살아 있다`); }
  }
  const offers = LIFE.hookOffers ? LIFE.hookOffers(P) : [];
  if (offers.some(o => /다시 도전한다/.test(o.n))) st.rematch++;
  if (offers.some(o => /가르침을 청한다/.test(o.n) && o.n.includes(S.v.foe) || (heroName && o.n.includes(heroName)))) st.lesson++;
  const gain = (P.men || 0) - men0; if (gain > 0) { st.oathLives++; st.oathMen += gain; st.maxOath = Math.max(st.maxOath, gain); } st.unit0 += unit0;
}
// 3) 크게 이긴 채 전쟁의 시계가 다 된 자리: 직책 없는 제자에게 본산 공격을 고르게 하는가
for (let s = 1; s <= Math.min(N, 40); s++) {
  const P = LIFE.create({ seed: 9600 + s, custom: { year: 1450 } }); P.auto = false;
  const w = wBase(); w.opts = { seed: P.seed, canon: false, founders: LIFE.FOUNDERS, named: G.NAMED }; P.world = w;
  P.age = 23; P.realm = 4 + (s % 2); P.stage = 1; P.real = 500; P.hurt = 0; P.wounds = []; P.member = { fid: 'huashan', rank: 0, kind: '정식', since: 1440, gen: 3 }; P.month = 3;
  LIFE.C.start(P, 'war', { txt: '', foe: '종남파' }); const S = P.chain; S.v.score = 8; S.v.len = 0; S.step = 'lull'; S.at = 0; st.pursueTry++;
  for (let mo = 0; mo < 3 && P.chain; mo++) { P.month++; const g = LIFE.C.month(P, P.month); let r = g.next(), k = 0; while (!r.done && k++ < 300) { const q = r.value; let ans; if (q && q.ask) { if (q.options.some(o => /본산을 친다/.test(o[0]))) st.pursueAsk++; if (q.options.some(o => /자원한다|글을 올린다/.test(o[0]))) st.followAsk++; ans = 0; } r = g.next(ans); } }
}
const pc = (a, b) => b ? `${a}/${b} (${(100 * a / b).toFixed(0)}%)` : `${a}/0`;
console.log(`생 ${st.lives}, 전쟁 ${st.wars}, 전장에서 죽음 ${st.died}`);
console.log(`1) 소굴까지 추격: ${st.lair}번 (서른 명 아래 무리로 ${st.lairSmall}번)`);
console.log(`2) 난전 첫머리에 이끄는 이·머릿수: ${pc(st.meleeInfo, st.melee)}`);
console.log(`3) 직책 없는 제자에게 본산 공격 선택: ${st.pursueAsk}번 (크게 이긴 채 끝난 전쟁 ${st.pursueTry}번 가운데; 명을 받거나 자원하는 갈림길 ${st.followAsk}번)`);
console.log(`4) 전장에서 지고 산 까닭이 없는 싸움: ${st.letGo}번 (전장에서 진 싸움 ${st.warLoss}번)`);
console.log(`5) 전쟁 직후 '다시 도전한다': ${st.rematch}생, 적에게 가르침: ${st.lesson}생`);
console.log(`6) 논공에서 벤 자로 불린 이름: ${st.heroName}번, 그 사람이 살아 있음: ${st.heroAlive}번`);
console.log(`7) 전쟁 뒤 따르게 된 사람: ${st.oathLives}생, 평균 ${st.oathLives ? (st.oathMen / st.oathLives).toFixed(1) : 0}명, 최대 ${st.maxOath}명 (처음 단원 평균 ${(st.unit0 / Math.max(1, st.wars - st.died)).toFixed(1)}명)`);
if (SHOW) console.log(shows.join('\n'));
