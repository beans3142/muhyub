// 세력마다 자리별로 절세·신공을 받을 수 있는지 표로 본다(2026-12-09). node scripts/metrics/show_art_seats.js
global.window = global; const ROOT = require("path").join(__dirname, "..", "..");
const html = require('fs').readFileSync(ROOT + '/scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
// 세력마다 가상의 자리를 만들어 절세·신공을 받을 수 있는지 표로 본다
const seats = {
  sect: [['삼대 입문', { gen: 3, rank: 1, disc: '입문제자', kind: '정식' }], ['이대 진산', { gen: 2, rank: 3, disc: '진산제자', kind: '정식' }], ['일대 친전(장로 사부)', { gen: 1, rank: 3, disc: '친전제자', kind: '정식' }, '장로'], ['일대 친전(장문 사부)', { gen: 1, rank: 3, disc: '친전제자', kind: '정식' }, '장문인'], ['장문', { gen: 1, rank: 4, kind: '정식' }, null, true]],
  clan: [['외성 무사', { rank: 1, kind: '고용' }], ['방계', { rank: 2, kind: '방계' }], ['직계 일류', { rank: 2, kind: '직계', born: true }], ['가주', { rank: 4, kind: '직계', born: true }, null, true]],
  demon: [['교도', { rank: 1, kind: '정식' }], ['당주', { rank: 3, kind: '정식' }], ['교주 친전', { rank: 3, kind: '정식' }, '교주'], ['교주', { rank: 4, kind: '정식' }, null, true]],
  beggar: [['거지', { rank: 1, kind: '정식' }], ['장로', { rank: 3, kind: '정식' }], ['방주', { rank: 4, kind: '정식' }, null, true]],
};
const tops = global.ARTS.filter(a => ['절세', '신공'].includes(a.g) && a.f && a.f !== 'own' && a.f !== 'free');
const out = {};
for (const a of tops) {
  const f = global.FACTIONS.find(x => x.id === a.f); if (!f || !seats[f.lad]) continue;
  const row = [];
  for (const [nm, mem, mrole, lead] of seats[f.lad]) {
    const P = LIFE.create({ seed: 5, noWorld: true }); P.member = Object.assign({ fid: f.id }, mem); P.realm = 4; P.flags.leader = lead ? f.id : null; P.origin = { n: '평범한 집' };
    if (mrole) P.bonds.push({ name: '사부', role: mrole, rels: ['스승'], fid: f.id, org: f.n, alive: true });
    row.push(`${nm}:${LIFE.T.artSeat(P, f, a) ? 'O' : '-'}`);
  }
  console.log(`${f.n.padEnd(6)} ${a.n.padEnd(10)} ${a.g} ${LIFE.T.artTier(a).padEnd(4)} | ${row.join('  ')}`);
}
