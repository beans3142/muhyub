// 진산 절학의 이름 머리는 그 절학의 것(2026-12-10 사용자: "뭔 일류 무공에 천마를 담아").
// 「천마」는 교주의 계보, 절세·신공에만 붙는다. 다른 세력의 대표 절학 머리(일월·태극·자하·타구·역근·창궁·오호·만천·빙백·범천)도 같다.
// 장르 공통 이름(o: fixed)과 절세·신공은 그대로 두고, 그 아래 생성 무공의 머리만 같은 결의 다른 말로 바꾼다.
// gen_arts.js가 쓰기 직전에 부르고, 이미 만들어진 src/data/cultivation/arts.js에는 이 파일을 직접 돌려 고친다: node scripts/generators/reserve_art_names.js
const RESERVED = {
  천마: ['혈마', '수라', '유명', '흑염', '마라', '구유', '마룡'],
  일월: ['광명', '성화', '흑목', '열화'],
  태극: ['양의', '현허', '청허', '무극'],
  자하: ['매화', '청매', '낙화', '암향'],
  타구: ['취선', '걸개', '노개', '팔보'],
  역근: ['나한', '복호', '반야'],
  창궁: ['창천', '경천', '천뢰'],
  오호: ['맹호', '흑호', '산군'],
  만천: ['비화', '산화', '유성'],
  빙백: ['한빙', '설화', '빙정', '북풍'],
  범천: ['뇌음', '범음', '보리'],
};
const TOP = new Set(['절세', '신공']);
const hash = s => { let h = 0; for (const c of s) h = (h * 31 + c.codePointAt(0)) >>> 0; return h; };
// arts: [{n, g, o, ...}] → 바꾼 이름 짝 [[옛, 새]]. 이름만 정하고, 다른 칸의 이름은 부르는 쪽이 바꾼다
function plan(arts) {
  const names = new Set(arts.map(a => a.n)), out = [];
  for (const a of arts) {
    if (a.o === 'fixed' || TOP.has(a.g)) continue;
    const w = Object.keys(RESERVED).find(r => a.n.startsWith(r)); if (!w) continue;
    const alt = RESERVED[w], rest = a.n.slice(w.length);
    let nn = null;
    for (let k = 0; k < alt.length * 3 && !nn; k++) { const c = alt[(hash(a.n) + k) % alt.length] + (k >= alt.length ? ['', '진', '신'][Math.floor(k / alt.length)] : '') + rest; if (!names.has(c)) nn = c; }
    if (!nn) continue;
    names.delete(a.n); names.add(nn); out.push([a.n, nn]);
  }
  return out;
}
// 객체 목록에 바로 적용(생성기용)
function apply(arts) {
  const pairs = plan(arts), m = new Map(pairs);
  const fix = v => (typeof v === 'string' && m.has(v) ? m.get(v) : v);
  for (const a of arts) {
    a.n = fix(a.n); if (a.base) a.base = fix(a.base);
    for (const k of ['pre', 'nx']) if (Array.isArray(a[k])) a[k] = a[k].map(fix);
    if (a.syn && a.syn.w) a.syn.w = fix(a.syn.w);
  }
  return pairs;
}
module.exports = { RESERVED, plan, apply };
if (require.main === module) {
  // 이미 만들어진 src/data/cultivation/arts.js·src/data/cultivation/signature.js와 다른 데이터·엔진에 박힌 이름까지 고친다
  const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..');
  global.window = global; require(path.join(root, 'src/data/cultivation/arts.js'));
  const pairs = plan(global.ARTS);
  const files = ['src/data', 'src/engine'].flatMap(d => require('../lib/src_files.js').find(d, /./)).map(f => path.join(root, f));
  const esc = s => s; // 무공 이름은 한글뿐이라 정규식 특수문자가 없다
  // 긴 이름부터 바꾼다(짧은 이름이 긴 이름의 앞부분일 때 덮어쓰지 않게). 앞뒤가 한글이면 다른 이름의 일부이므로 건드리지 않는다
  const sorted = pairs.slice().sort((a, b) => b[0].length - a[0].length);
  let touched = 0;
  for (const f of files) {
    let s = fs.readFileSync(f, 'utf8'), t = s;
    for (const [o, n] of sorted) t = t.replace(new RegExp('(?<![가-힣])' + esc(o) + '(?![가-힣])', 'g'), n);
    if (t !== s) { fs.writeFileSync(f, t); touched++; }
  }
  console.log('renamed', pairs.length, 'files', touched);
  const by = {}; for (const [o] of pairs) { const w = Object.keys(RESERVED).find(r => o.startsWith(r)); by[w] = (by[w] || 0) + 1; }
  console.log(by);
}
