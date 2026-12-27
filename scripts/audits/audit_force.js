// 내 세력을 쥔 생을 잰다. node scripts/audits/audit_force.js [생 수] [--realm 7] [--show]
// 2026-12-09 사용자(현경·생사경으로 제 세력의 수장): 세력 운영이 운영 같지 않다. 머릿수가 10~20씩 걸어 들어오고, 정사마·은원 가리지 않고 받고,
// 추살대주도 나를 따라 현경으로 오고, 무림맹이 높은 경지를 꼽준다. 이 도구는 스물여덟 살 무렵 경지·명성·재산을 올리고 세력을 세운 뒤
// 수동 흉내(선택은 무작위, '앞으로 몇 해'는 세력 운영)로 돌리며 다음을 센다.
//   - 한 해 머릿수 변화(세력 크기별), 한 번에 늘어난 크기
//   - 쫓는 칼(추살대·추격자·집법·관군 장수·토벌)의 경지와 그때 내 경지
//   - 한 해 세력 관련 기록 줄(물음 없이 지나간 것)과 물음 수
//   - 무림맹·정파가 나를 대하는 말
global.window = global; const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const argv = process.argv.slice(2), N = +(argv.find((x, i) => /^\d+$/.test(x) && argv[i - 1] !== '--realm') || 20);
const REALM = argv.includes('--realm') ? +argv[argv.indexOf('--realm') + 1] : 7, SHOW = argv.includes('--show'), YRS = 25;
const plain = t => String(t || '').replace(/<[^>]+>/g, '');
let seedR = 4242; const rnd = () => (seedR = (seedR * 1103515245 + 12345) % 2147483648) / 2147483648;
const HUNT = /추살|추격|집법|관군 장수|토벌|자객 대주|살막의 자객|현상금 사냥꾼/;
const hunters = [], growth = [], jumps = [], perYear = [], leagueLines = [], recruitLines = [], madLines = [];
let lives = 0;
const sizeBin = m => m < 30 ? '<30' : m < 100 ? '30~99' : m < 300 ? '100~299' : m < 1000 ? '300~999' : '1000+';
for (let s = 1; s <= N; s++) {
  const P = LIFE.create({ seed: 9100 + s }); P.auto = false;
  const gen = LIFE.run(P); let r = gen.next(), g = 0, made = false, y0 = 0, lastY = 0, lastMen = 0, asks = 0, lineMark = 0;
  const allLines = () => P.log.flatMap(c => c.lines);
  LIFE.npcTap = (PP, n) => { if (made && PP === P && HUNT.test(n.role || '')) hunters.push({ role: n.role, r: n.realm, me: P.realm }); };
  while (!r.done && g++ < 400000) {
    const v = r.value; let ans;
    if (!made && P.age >= 28 && P.alive) {
      made = true; y0 = P.year; lives++;
      P.realm = REALM; P.stage = 1; P.qi = Math.max(P.qi || 0, [0, 5, 15, 30, 60, 120, 240, 480, 900][REALM]); P.real = Math.max(P.real || 0, 700);
      P.fame = P.fameMax = Math.max(P.fame, REALM >= 6 ? 3000000 : 60000); P.wealth = Math.max(P.wealth, 5000); P.align = 30;
      if (P.chain) P.chain = null;
      LIFE._in.foundForce(P, '문파', '시험문');
      lastY = P.year; lastMen = P.force.men; lineMark = allLines().length;
    }
    if (v && v.ask) {
      if (made) asks++;
      if (v.input) ans = '무명';
      else { const i = (v.options || []).findIndex(o => /세력을 다진다|내 세력/.test(o[0])); ans = v.ask === '앞으로 몇 해' && i >= 0 ? i : Math.floor(rnd() * v.options.length); }
    }
    r = gen.next(ans);
    if (made && P.year !== lastY) {
      const ls = allLines().slice(lineMark).map(l => ({ t: plain(l.t), k: l.k })); lineMark = allLines().length;
      const F = P.force;
      if (F) {
        const d = F.men - lastMen; growth.push({ bin: sizeBin(lastMen), d, rel: lastMen ? d / lastMen : 0 });
        const fl = ls.filter(l => l.t.includes(F.name) && l.k !== 'pick');
        perYear.push({ lines: fl.length, asks });
        for (const l of ls) { const m = l.t.match(/(\d+)명이 (?:새로 들었다|따르게 되었다)/); if (m) jumps.push(+m[1]); }
        for (const l of ls) if (/(새로 들|따르게 되|영입|찾아와 몸을 의탁|합쳤|투항|귀순)/.test(l.t)) recruitLines.push(`[${P.seed} ${P.age}세 ${F.men}명] ${l.t.slice(0, 150)}`);
        lastMen = F.men;
      }
      for (const l of ls) if (/무림맹|맹의 /.test(l.t)) leagueLines.push(`[${P.seed} ${P.age}세 ${['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'][P.realm]}] ${l.t.slice(0, 170)}`);
      for (const l of ls) if (/마공|마기/.test(l.t) && F) madLines.push(`[${P.seed} ${P.age}세] ${l.t.slice(0, 150)}`);
      asks = 0; lastY = P.year;
      if (P.year - y0 >= YRS || !P.force) break;
    }
    if (!P.alive) break;
  }
}
LIFE.npcTap = null;
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length) : 0;
console.log(`생 ${lives} (경지 ${REALM}로 세력을 세운 뒤 최대 ${YRS}년), 세력 해 ${growth.length}`);
console.log('\n[머릿수] 크기별 한 해 변화: 평균 명(평균 비율)');
for (const b of ['<30', '30~99', '100~299', '300~999', '1000+']) { const l = growth.filter(x => x.bin === b); if (l.length) console.log(`  ${b.padEnd(8)} ${String(l.length).padStart(4)}해  ${avg(l.map(x => x.d)).toFixed(1).padStart(7)}명  (${(avg(l.map(x => x.rel)) * 100).toFixed(1)}%)`); }
console.log(`  "N명이 새로 들었다/따르게 되었다" 한 번 크기: ${jumps.length}번, 평균 ${avg(jumps).toFixed(1)}, 10~20명 ${jumps.filter(x => x >= 10 && x <= 20).length}번`);
console.log('\n[쫓는 칼] 경지(내 경지)');
const hb = {}; for (const h of hunters) { const k = `${h.role.replace(/^.*?(추살|추격|집법|관군 장수|토벌|현상금 사냥꾼|자객).*$/, '$1')} ${h.r}(${h.me})`; hb[k] = (hb[k] || 0) + 1; }
console.log('  ' + (Object.entries(hb).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}×${n}`).join(', ') || '없음'));
console.log(`  내 경지 이상인 쫓는 칼: ${hunters.filter(h => h.r >= h.me).length}/${hunters.length}`);
console.log(`\n[한 해] 세력 이름이 든 기록 줄 평균 ${avg(perYear.map(x => x.lines)).toFixed(1)}, 물음 평균 ${avg(perYear.map(x => x.asks)).toFixed(1)}`);
console.log(`\n[무림맹] 줄 ${leagueLines.length}`); for (const l of leagueLines.slice(0, SHOW ? 40 : 8)) console.log('  ' + l);
console.log(`\n[사람이 듦] 줄 ${recruitLines.length}`); for (const l of recruitLines.slice(0, SHOW ? 40 : 10)) console.log('  ' + l);
if (SHOW) { console.log(`\n[마공] 줄 ${madLines.length}`); for (const l of madLines.slice(0, 20)) console.log('  ' + l); }
// 엔진 통계(있으면): 저절로 지나간 일·물음·거둠의 까닭·들일 때 반발·견제·무림맹·마공·천재, 원정의 압도
if (LIFE.FR) { const s = LIFE.FR.stats; console.log(`\n[세력의 한 해] 저절로 지나간 일 ${s.auto}건(한 해 ${(s.auto / Math.max(1, growth.length)).toFixed(2)}), 물음 ${s.ask}건, 거둠 ${JSON.stringify(s.absorb)}, 반발 ${JSON.stringify(s.vet)}, 견제 ${JSON.stringify(s.press)}, 무림맹 ${JSON.stringify(s.league)}, 마공 드러남 ${s.ma}, 천재 ${JSON.stringify(s.prodigy)}`); }
if (LIFE.WAR && LIFE.WAR.stats) console.log(`[원정] ${LIFE.WAR.stats.camp}번, 압도로 끝남 ${LIFE.WAR.stats.sweep || 0}, 물음 ${LIFE.WAR.stats.asks}`);
// 쫓는 칼 시험: ties.js·society.js처럼 [내 경지-1, +1]로 부른 상대
{ const P = LIFE.create({ seed: 77, noWorld: true }); P.realm = REALM; const out = [];
  for (const role of ['무림맹 추살대주', '무림맹 집법장로', '소림사의 추격자', '관군 장수', '천마신교의 추살대주', '육가장의 적 두목', '소림사의 고수', '시험문의 고수', '천마신교의 호법', '무림맹주']) {
    const a = []; for (let k = 0; k < 40; k++) a.push(LIFE._in.makeNpc(P, role, [0, 1], { band: [Math.max(1, P.realm - 1), Math.min(7, P.realm + 1)] }).realm);
    out.push(`${role} 평균 ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2)} 최고 ${Math.max(...a)}`); }
  console.log(`\n[내 경지 ${REALM}에서 부른 상대]\n  ` + out.join('\n  ')); }
