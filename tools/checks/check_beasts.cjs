// 짐승의 그림과 싸움: 올려 둔 그림이 모두 제 이름으로 이어지는가, 이야기에 나오는 짐승이 그림을 얻는가, 싸움 글에 사람의 말이 섞이지 않는가
const assert = require('assert'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'), R = f => path.join(root, f);
global.window = global; require(R('ui/beastart.js')); const A = global.BEASTART, B = require(R('v2/combat/engine/bout.js')), Z = require(R('v2/combat/engine/beast.js'));
const list = JSON.parse(fs.readFileSync(R('art/beasts/list.json'), 'utf8')), bad = [];
// 그림
for (const [k, o] of Object.entries(list)) {
  if (!fs.existsSync(R(`art/beasts/${k}.webp`))) bad.push(`${k}: 그림 파일이 없다`);
  if (A.pick(o.n) !== 'beast_' + k) bad.push(`${o.n}: ${A.pick(o.n)}로 이어진다`);
  const p = A.of('beast_' + k); if (!p) { bad.push(`${k}: 크기와 급소가 없다`); continue; }
  if (Math.abs(p.w - o.w / o.h) > .03) bad.push(`${k}: 가로세로 비가 그림과 다르다(${p.w} / ${(o.w / o.h).toFixed(3)})`);
  for (const [n, [x, y]] of Object.entries(p.at)) if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) bad.push(`${k}: ${n} 자리가 그림 밖이다`);
}
assert.equal(Object.keys(list).length, Object.keys(A.PIC).length, '그림 수와 표의 수가 다르다');
// 갈래: 이름표 둘이 같은 짐승을 다르게 읽지 않는다
const WANT = { snake: '뱀', white_snake: '뱀', moss_python: '뱀', blood_serpent: '뱀', imugi: '이무기', bear: '곰', giant_black_bear: '곰', white_ape: '원숭이', boar: '멧돼지', white_stag: '뿔', one_horn_goat: '뿔', old_eagle: '새', blue_phoenix: '새', white_falcon: '새', old_tortoise: '거북', golden_toad: '두꺼비' };
for (const [k, o] of Object.entries(list)) if (Z.of(o.n) !== (WANT[k] || '네발')) bad.push(`${o.n}: 싸움에서는 ${Z.of(o.n)}로 읽는다`);
// 싸움 글: 판을 끝까지 돌려 나온 줄을 모두 본다
let fights = 0, wins = 0, lines = 0;
for (const o of Object.values(list)) for (let s = 0; s < 12; s++) {
  const r = 1 + s % 6, b = B.create({ p: .5, lethal: true, seed: s * 131 + 7, me: { n: '나', realm: r, stage: 1, sty: s % 2 ? '강' : '쾌', forms: [{ n: '매화직도', sty: '쾌', pow: .5, weapon: s % 3 ? '검' : '권' }, { n: '매화단천', sty: '강', pow: .6, weapon: s % 3 ? '검' : '권' }], exp: .4, eye: 2 }, foes: [Object.assign({ id: 'f1', n: o.n, realm: r, stage: 1 }, Z.spec(o.n, r))], allies: [] });
  b.nounOf = () => '칼끝'; let g = 0;
  while (!b.over && g++ < 300) { const id = B.waiting(b); if (!id) break; if (id !== 'me') { const p = B.intent(b); if (p.fake) bad.push(`${o.n}: 짐승이 속임수를 쓴다`); }
    for (const e of id === 'me' ? B.act(b, B.autoChoice(b)) : B.step(b)) { const t = B.say(b, e); if (!t) continue; lines++;
      if (e.k === 'clash' || (e.who === 'f1' && (e.emit || e.shell || e.unity || e.k === 'snap'))) bad.push(`${o.n}: 짐승이 기운을 쓴다(${e.k})`);
      if (/undefined|NaN|\d/.test(t) || /옷깃|소매|병기|초식|무공/.test(t) || (e.who === 'me' && /손목|옷자락|주먹을/.test(t))) bad.push(`${o.n}: ${t}`); } }
  if (g >= 300) bad.push(`${o.n}: 싸움이 끝나지 않는다`); fights++; const st = B.result(b).stage; if (/승$/.test(st) && st !== '무승부') wins++;
}
const rate = wins / fights; if (rate < .35 || rate > .9) bad.push(`같은 경지의 짐승을 이기는 몫이 치우쳤다(${rate.toFixed(2)})`);
if (bad.length) { console.error([...new Set(bad)].slice(0, 30).join('\n')); process.exit(1); }
console.log(`짐승: 그림 ${Object.keys(list).length}장, 싸움 ${fights}판(이긴 몫 ${rate.toFixed(2)}), 글 ${lines}줄 이상 없음`);
