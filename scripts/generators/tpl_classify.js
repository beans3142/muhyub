// 템플릿 분류(v3 설계 7.3): 기존 사건 전부를 기계로 살림·합침·가둠·뺌으로 나눠 src/data/events/tplclass.js에 적는다.
//   가둠: 문파 낱말(산문·사문·장문인·문규·사형제)을 제 집 일로 쓰는데 세력 조건이 없는 사건 → 문파·불문에서만(세가는 가문 일이면 함께)
//   합침: 제목이 같은 사건 여럿 → 한 줄기의 변형. 한 생에 그 줄기는 한 번만
//   뺌:  장소가 맞지 않음(사막·설원 장면인데 고장 조건이 없음) → 그 고장 밖에서는 내지 않음. 파일은 남긴다
//   살림: 나머지
// 쓰기: node scripts/generators/tpl_classify.js   (src/data/events/tplclass.js를 다시 쓴다)
global.window = global;
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', '..'); process.chdir(root);
const html = fs.readFileSync('v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1]) && !/tplclass/.test(m[1])) require(path.resolve(m[1]));
LIFE.init();
const T = LIFE.TPL, out = {}, cnt = { 살림: 0, 합침: 0, 가둠: 0, 뺌: 0 };
const txt = t => [t.n, t.s, ...(t.ch || []).flatMap(c => [c.t, c.r && c.r.ok, c.r && c.r.bad])].filter(Boolean).join(' ');
const DESERT = /(사막|모래 ?폭풍|모래바람|오아시스|낙타 떼)/, SNOW = /(설원|빙하|얼음 벌판)/;
// 문파 낱말을 쓰고 세력 조건이 없는 사건 아흔다섯 가운데, 낱말 바꾸기(V3.selfWords)로는 줄거리가 맞지 않는 것만 사람이 골랐다(2026-12-16).
// 나머지(사형제의 질투, 사문 어른의 눈총 같은 것)는 방회·관·교에서도 「형제들·윗분」으로 읽혀 그대로 둔다
const LOCK = {
  x_9_meeting: '문파', s_sect_exchange: '문파세가', cl_spy_hunt: '문파', gt_promotion: '문파세가', p13_disband_sect: '문파세가', p13_forbidden_room: '문파세가',
  s4_rival_sect_marriage: '문파세가', v_lover_sect_ban: '문파세가', fl_cross_love: '문파세가', fl_cross_love2: '문파세가', sc_w_visit: '문파', sc_c_branch: '문파세가', s2_sect_war_front: '문파세가', p12_library: '문파세가', // 「숙적 문파와 전면전」·장경각: 표국·녹림 고용에게 오던 것(2026-12-16 계측)
};
const byTitle = {};
for (const t of T) (byTitle[t.n] = byTitle[t.n] || []).push(t);
for (const t of T) {
  const s = txt(t), n = t.need || {};
  if (n.start || /^kp_|^hk_/.test(t.id)) { out[t.id] = ['살림']; cnt.살림++; continue; }
  if (LOCK[t.id]) { out[t.id] = ['가둠', LOCK[t.id]]; cnt.가둠++; continue; }
  if ((DESERT.test(t.s || '') || t.at === '사막') && !(n.region || n.home || n.prov || n.place)) { out[t.id] = ['뺌', '사막']; cnt.뺌++; continue; }
  if (SNOW.test(t.s || '') && !(n.region || n.home || n.prov || n.place)) { out[t.id] = ['뺌', '설원']; cnt.뺌++; continue; }
  const g = byTitle[t.n];
  if (g && g.length > 1 && t.n) { out[t.id] = ['합침', t.n]; cnt.합침++; continue; }
  out[t.id] = ['살림']; cnt.살림++;
}
const body = `// scripts/generators/tpl_classify.js가 만든다. 손으로 고치지 않는다(v3 설계 7.3 템플릿 분류).\n// [분류, 꼬리]: 가둠(문파·문파세가·관밖), 합침(줄기 제목), 뺌(사막·설원), 살림\nwindow.TPL_CLASS = ${JSON.stringify(out)};\n`;
fs.writeFileSync('src/data/events/tplclass.js', body);
console.log(`사건 ${T.length} · ` + Object.entries(cnt).map(([k, v]) => `${k} ${v}`).join(' · '));
