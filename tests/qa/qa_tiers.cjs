// QA 표본의 특성 단계(skills/muhyub-life-qa). 2026-12-22 사용자: 출신마다 특성을 기본·하·중·상·극으로 차등해 QA한다.
// 특성 등급(하·중·상·극, docs/phases/p34-trait-grades.md)은 src/engine/cultivation/grade.js에 구현되어 있다. 이 QA의 단계는 품과 특성 이름으로 구성하며 실제 등급을 고정하지 않는다.
// 기본 = 타고난 굴림 그대로. 나머지는 타고난 굴림에 아래 특성을 더한다(V2.create의 custom.traits).
// 출신의 결에 맞는 것을 고른다(화산은 검, 당가는 암기·독, 소림은 권·몸, 녹림은 힘). 직접 QA의 「흠」 단계는 해로운 특성으로 처지 처리를 본다.
const TIERS = {
  jeong:   { 하: ['무골', '꾸준함'], 중: ['검재', '싸움 감각'], 상: ['오성 천재', '철골', '검재'], 극: ['천무지체'], 흠: ['무골', '절름발이'] },
  sa:      { 하: ['눈치 빠름', '말재주'], 중: ['도재', '질긴 명줄'], 상: ['천생신력', '기연의 별', '싸움 감각'], 극: ['패왕지체', '천생신력'], 흠: ['눈치 빠름', '외팔'] },
  ma:      { 하: ['무골', '결의의 별'], 중: ['도재', '몰아치는 기질'], 상: ['일심이용', '선천진기', '권재'], 극: ['마왕지체', '천생신력'], 흠: ['결의의 별', '병약'] },
  il:      { 하: ['똑똑함', '말재주'], 중: ['재복', '귀인의 운'], 상: ['천재', '기연의 별', '사람이 모이는 덕'], 극: ['천기를 읽음', '천재'], 흠: ['똑똑함', '말더듬'] },
  shaolin: { 하: ['무골', '계율이 몸에 밴'], 중: ['권재', '굳센 심맥'], 상: ['철골', '받아들이는 경맥', '권재'], 극: ['금강지체', '오성 천재'], 흠: ['계율이 몸에 밴', '구음절맥'] },
  namgung: { 하: ['무골', '꾸준함'], 중: ['검재', '내가의 재능'], 상: ['오성 천재', '일문지십', '검재'], 극: ['검골지체', '천재'], 흠: ['꾸준함', '좁은 하단전'] },
  tang:    { 하: ['빠른 손목', '꾀주머니'], 중: ['암기의 재능', '독공의 재능'], 상: ['겹눈동자', '천재', '암기의 재능'], 극: ['만독지체', '오성 천재'], 흠: ['빠른 손목', '맹인'] },
  nokrim:  { 하: ['장대한 체구', '묵직한 손'], 중: ['도재', '질긴 명줄'], 상: ['천생신력', '철골', '싸움 감각'], 극: ['패왕지체', '천생신력'], 흠: ['묵직한 손', '추한 얼굴'] },
  river:   { 하: ['꾸준함', '센 술배'], 중: ['빠른 회복', '싸움 감각'], 상: ['천생신력', '기연의 별', '창재'], 극: ['수행지체', '천생신력'], 흠: ['센 술배', '귀머거리'] },
  bingung: { 하: ['무골', '꾸준함'], 중: ['냉체', '내가의 재능'], 상: ['선천진기', '받아들이는 경맥', '검재'], 극: ['태음지체', '오성 천재'], 흠: ['꾸준함', '유리몸'] },
  guan:    { 하: ['관가의 자제', '꾸준함'], 중: ['전략가의 머리', '창재'], 상: ['오성 천재', '기연의 별', '매의 눈'], 극: ['싸움의 천재', '천재'], 흠: ['관가의 자제', '멍청함'] },
  il_s:    { 하: ['똑똑함', '빠른 손목'], 중: ['옥면', '재복'], 상: ['천재', '오성 천재', '귀인의 운'], 극: ['경국지색', '천무지체'], 흠: ['빠른 손목', '박복'] },
};
const AUTO_LEVELS = ['기본', '하', '중', '상', '극'];
// 직접 QA는 출신마다 셋: 기본, 흠(하품 하나 + 해로운 특성 하나), 그리고 출신 순서로 상·극을 번갈아
const DIRECT_LEVELS = (i) => ['기본', '흠', i % 2 ? '극' : '상'];
function traitIds(G, start, level) {
  if (level === '기본') return [];
  const names = (TIERS[start] || {})[level] || [];
  const pool = [...G.TRAITS, ...G.TRAITS_MINOR];
  return names.map(n => { const t = pool.find(x => x.n === n); if (!t) throw Error(`qa_tiers: 특성 없음 ${start}/${level}/${n}`); return t.id; });
}
// 타고난 굴림 + 단계 특성. 타고난 특성은 LIFE.run의 첫 단계(태어남)에서 굴리고 custom.traits가 그것을 통째로 바꾼다.
// 그래서 같은 시드로 한 번 태어나게 해 타고난 특성(TRAITS·TRAITS_MINOR에 있는 것)을 읽고, 그 위에 단계 특성을 더해 다시 만든다.
// 굴림은 custom.traits 적용보다 먼저 같은 난수를 쓰므로 같은 시드의 타고난 특성이 그대로 나온다. 다만 custom 경로는 숨은 특성을 모두 드러낸다.
// 기본 단계 표본에 극품·천품(과 경국지색) 굴림이 섞이면 기본이 아니다. 그 특성만 빼고 나머지 타고난 굴림으로 다시 만든다(원장 L-I086)
const RARE_BORN = t => !!t && (t.tier === '극품' || t.tier === '천품' || t.n === '경국지색');
function startTraits(G, V2, start, seed, level) {
  const add = traitIds(G, start, level);
  if (!add.length && level !== '기본') return null;
  const P0 = V2.create({ seed, start }); P0.auto = true;
  try { G.LIFE.run(P0).next(); } catch (e) { /* 태어남까지만 본다 */ }
  const ok = new Set([...G.TRAITS, ...G.TRAITS_MINOR].map(t => t.id));
  const born = (P0.traits || []).map(t => t.id).filter(id => ok.has(id));
  if (level === '기본') { const all0 = [...G.TRAITS, ...G.TRAITS_MINOR]; if (!born.some(id => RARE_BORN(all0.find(t => t.id === id)))) return null; return born.filter(id => !RARE_BORN(all0.find(t => t.id === id))); }
  // 단계 특성을 앞에 둔다. 엔진은 부딪히는 짝(반대·같은 묶음)에서 앞의 것을 남기므로, 타고난 특성과 부딪히면 단계 특성이 남는다.
  // (2026-12-23: 무골+병약처럼 단계 특성이 굴림과 부딪혀 흠 특성이 빠진 생이 있었다)
  const all = [...G.TRAITS, ...G.TRAITS_MINOR], byId = id => all.find(t => t.id === id), kept = add.map(byId);
  const clash = G.LIFE.traitClash || (() => false);
  for (const id of born) { const t = byId(id); if (t && !kept.includes(t) && !clash(kept, t)) kept.push(t); }
  return [...new Set(kept.map(t => t.id))];
}
module.exports = { TIERS, AUTO_LEVELS, DIRECT_LEVELS, traitIds, startTraits };
