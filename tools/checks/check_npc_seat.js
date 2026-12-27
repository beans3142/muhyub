// 같은 자리의 사람이 내 경지에 따라 달라지지 않는지, 세력 위상·자리별로 경지가 맞는지 본다(2026-12-09).
// node tools/checks/check_npc_seat.js  — 내가 삼류일 때와 화경일 때 같은 자리 사람 200명씩의 평균 경지
global.window = global;
const path = require('path'), ROOT = process.env.NPC_ROOT || path.join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const mk = LIFE._in.makeNpc;
const ROLES = ['동네 왈패', '무관 사범', '무관 관주', '무가의 아들', '떠돌이 칼잡이', '현상금 사냥꾼', '산적', '녹림의 두목', '녹림의 채주', '녹림의 총채주',
  '청성파의 제자', '화산파의 제자', '소림사의 제자', '화산파의 장로', '소림사의 장로', '청성파의 장로', '구화파의 장로', '화산파의 장문인', '소림사의 장문인', '남궁세가의 장로', '석가장의 가주',
  '천마신교의 교도', '천마신교의 상급 무사', '천마신교의 마검대원', '천마신교의 대주', '천마신교의 향주', '천마신교의 당주', '천마신교의 호법', '천마신교의 장로', '천마신교의 좌사', '천마신교의 소교주', '천마신교의 부교주', '천마신교의 교주', '배교의 당주', '배교의 교주', '사도련의 조장', '사도련의 두목', '사도련의 총채주', '무림맹의 맹원', '무림맹의 대주', '무림맹의 장로', '무림맹의 군사', '무림맹의 맹주', '개방의 5결', '무영살문의 살주', '하오문의 무사', '금의위의 천호'];
const avg = (realm, role) => { const P = LIFE.create({ seed: 7 }); P.realm = realm; P.age = 30; let s = 0, mx = 0, mn = 9; for (let i = 0; i < 200; i++) { const n = mk(P, role, [-1, 1], {}); s += n.realm; mx = Math.max(mx, n.realm); mn = Math.min(mn, n.realm); P.bonds.length = 0; } return { a: s / 200, mn, mx }; };
const R = LIFE.REALMS; let bad = 0;
for (const role of ROLES) {
  const lo = avg(1, role), hi = avg(6, role), drift = hi.a - lo.a;
  if (Math.abs(drift) > 0.6) bad++;
  console.log(`${role.padEnd(12, ' ')} 내가 삼류: ${lo.a.toFixed(2)} (${R[lo.mn]}~${R[lo.mx]})  내가 화경: ${hi.a.toFixed(2)} (${R[hi.mn]}~${R[hi.mx]})${Math.abs(drift) > 0.6 ? '  ← 내 경지를 따라간다' : ''}`);
}
console.log(bad ? `내 경지를 따라가는 자리 ${bad}개` : '모든 자리가 내 경지와 무관');
