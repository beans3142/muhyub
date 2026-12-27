// 사건의 결(tone) 꼬리표를 낱말로 매겨 src/data/dialogue/tonebook.js(G.EVENT_TONE)에 쓴다(점검표 T61).
// 결: 처절(죽음·굶주림·버팀·잃음) · 아름(정·은혜·풍경·화해) · 잔혹(학살·고문·짓밟힘) · 통쾌(응징·이김·이름이 퍼짐) · 일상(그 밖)
// 사건 데이터에 tone이 직접 적혀 있으면 그 값을 따르고, 여기서는 매기지 않는다. 손으로 고친 값은 FIX에 적는다.
// 실행: node scripts/generators/tag_tone.js  (결과 분포를 찍는다. --dry는 파일을 쓰지 않는다)
global.window = global;
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..') + '/';
const html = fs.readFileSync(R + 'scripts/lib/base_scripts.html', 'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) { if (/tonebook/.test(m[1])) continue; require(R + m[1]); }
const L = global.LIFE; L.init();
const KW = {
  잔혹: [[/학살|도륙|몰살|참살|살육|멸문|혈겁|혈세|난도질|능지|고문|생매장|산 채로|불태워 죽|목을 베|목이 잘|목이 졸|사지를|눈을 뽑|혀를 자르|피바다|피로 물든|시신이 쌓|수십 구|인신|제물로|짓밟|잔혹|잔인|채찍|낙인을 찍|손목을 자르|손가락을 자르|불타는 마을|노략|노비로 끌|끌려온|씨를 말리|본보기로/g, 3]],
  처절: [[/숨을 거두|죽었다|죽어 가|임종|장례|상여|무덤|굶주|굶어|기근|흉년|역병|폐인|단전이 깨|불구|피를 토|통곡|울부짖|홀로 남|고아|유언|목숨을 걸|버텼|버티|마지막 숨|쫓기|빚에 팔|팔려 가|잃었다|돌아오지 않|시신|주화입마|원수를 갚|복수|핏물|무너졌|피투성이/g, 2], [/눈물|죽음|원수|상처|피를|목숨|외로|쓸쓸/g, 1]],
  아름: [[/달빛|노을|꽃잎|꽃이 피|봄비|첫눈|별빛|피리 소리|거문고|정인|연정|손을 맞잡|포근|은혜를 갚|화해|용서|우정|벗이 되|의형제|함께 늙|품에 안|아이가 웃|첫걸음|안아 주|다정|그리웠|기다려 주|보름달|연서|첫사랑|고향 생각|그리움|업어 주|어깨를 기대|손을 꼭/g, 2], [/꽃|인연|약속|위로|따뜻|고맙|미소/g, 1]],
  통쾌: [[/쫓아냈|혼쭐|박살|무릎을 꿇|무릎 꿇|굴복|갈채|환호|응징|코를 납작|벌벌 떨|꼬리를 내|단칼에|한 수에|일 초에|낯빛이 하얗/g, 2]],
};
// 손으로 고친 값(표본을 읽고 고침). id: 결
const FIX = {
  // 표본 읽기(2026-12-08): 낱말만 보고 잘못 매긴 것
  rm_rumor_tomb: '일상', qy_beast_core: '일상', tk_bloodline: '일상', b_village: '잔혹', fm_parent_sick: '처절',
  fb_demon_tithe: '잔혹', hf_ox: '일상', tr_fa_hi_elder: '일상', tr_sm_master: '일상', k_lost: '일상', m_poisoned_well: '처절',
  // 자주 뜨는 사건 상위 170개(300생 측정)를 읽고 고친 것(2026-12-08)
  sb_og_formation: '일상', bl_name: '일상', sb_pantry: '처절', al_inn_meet: '일상', k_tale: '일상', ob_info_two_buyers: '일상', k_sick: '처절',
  rq_hit: '잔혹', rq_find_person: '처절', al_friend_base: '아름', k_puppy: '아름', m_kid_wooden_sword: '아름', k_kite: '아름', k_go: '아름',
  cl_snakebite_friend: '처절', ob_info_missing_girl: '처절', k_fire: '처절', hd_enter: '일상', rq_medicine: '일상', m_life_old_friend: '아름',
  j4_bandit_young_recruit: '처절', fb_sect_herb_shop: '일상', ob_info_fake_rumor: '일상', ob_bandit_vengeance_raid: '잔혹', fm_spouse_worry: '아름',
  s4_masked_benefactor: '아름', ob_bandit_raid_village: '잔혹', p12_rice: '처절', b3_robin: '통쾌', s4_two_masters: '일상', al_friend_home: '처절',
  al_dano: '아름', e_ambush: '일상', m_find_runaway: '잔혹', ob_bandit_cave_treasure: '일상', nw_jiangshi: '일상', b3_split_loot: '처절',
  ag_disciple_leaves: '아름', w3_navy: '일상', fl_demon_price: '처절', sb_gate_shout: '일상',
};
const SEED = +(process.env.SEED || 0);
function texts(x, out, key) {
  if (x == null) return out;
  if (typeof x === 'string') { if (!/^(need|_sit|who|tw|tag|at|c|grade|src|id|ok|bad|crit|fum)$/.test(key || '') || key === undefined) out.push(x); return out; }
  if (Array.isArray(x)) { for (const y of x) texts(y, out, key === 'ok' || key === 'bad' ? 'r' : key); return out; }
  if (typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (/^(need|_sit|who|tw|tag|facts|_kin|_fit|_sc|_money|_rare|grade|src|id|c|dc|crit|fum)$/.test(k)) continue; if ((k === 'ok' || k === 'bad') && Array.isArray(v) && v.every(s => typeof s === 'string' && /^[a-zA-Z가-힣_]*[:+\-]/.test(s))) continue; texts(v, out, k); }
  return out;
}
function score(str) {
  const sc = {};
  for (const [tone, rules] of Object.entries(KW)) { let s = 0; for (const [re, w] of rules) s += (str.match(re) || []).length * w; sc[tone] = s; }
  return sc;
}
function tag(t) {
  if (FIX[t.id]) return FIX[t.id];
  const sn = L.SCENES && L.SCENES[t.id];
  const head = texts({ n: t.n, s: t.s, ss: sn && sn.s }, []).join(' ');
  const body = texts({ ch: t.ch, sc: sn && Object.assign({}, sn, { s: null }) }, []).join(' ');
  // 앞머리(제목·처음 장면)가 결을 정한다. 결과 글은 반만 센다
  const a = score(head), b = score(body), sc = {};
  for (const k of Object.keys(KW)) sc[k] = a[k] * 2 + b[k] * 0.5;
  const len = Math.max(300, head.length * 2 + body.length * 0.5);
  // 결은 앞머리(제목과 처음 장면)가 정한다. 결과 글(장면 대사 포함)은 같은 결을 거들 때만 센다.
  // 2026-12-08 표본: 결과 글만 보고 매기면 훈련·심부름 장면의 '버텼다·쓰러졌다'가 처절로 잡혔다
  if (a.잔혹 >= 3 && a.잔혹 >= a.처절) return '잔혹';
  const best = ['처절', '아름', '통쾌', '잔혹'].map(k => [k, a[k] * 2 + b[k] * 0.3]).filter(([k]) => a[k] >= 2).sort((x, y) => y[1] - x[1])[0];
  if (best && best[1] * 500 / len >= 1) return best[0];
  return '일상';
}
const out = {}, dist = {};
for (const t of L.TPL) { if (!t || !t.id || t.tone) continue; const v = tag(t); out[t.id] = v; dist[v] = (dist[v] || 0) + 1; }
console.log('tagged', Object.keys(out).length, dist);
if (!process.argv.includes('--dry')) {
  const by = {}; for (const [id, v] of Object.entries(out)) (by[v] = by[v] || []).push(id);
  let s = '// 사건의 결(점검표 T61). scripts/generators/tag_tone.js가 낱말로 매겨 쓴 표다. 손으로 고칠 값은 그 도구의 FIX에 적고 다시 돌린다.\n// 사건 데이터에 tone이 직접 적힌 사건은 여기 없다(데이터 값이 먼저다).\n(function (G) {\nconst T = {};\n';
  for (const v of Object.keys(by).sort()) s += `for (const id of ${JSON.stringify(by[v].sort())}) T[id] = '${v}';\n`;
  s += 'G.EVENT_TONE = T;\n})(typeof window !== \'undefined\' ? window : globalThis);\n';
  fs.writeFileSync(R + 'src/data/dialogue/tonebook.js', s.replace(/\n/g, '\r\n'));
}
if (process.argv.includes('--sample')) { const ids = Object.keys(out); for (let i = 0; i < 40; i++) { const id = ids[(i * 7919 + SEED) % ids.length]; const t = L.TPL.find(x => x.id === id); console.log(out[id], '|', id, t.n, '|', (t.s || '').slice(0, 90)); } }
if (process.argv.includes('--why')) { const id = process.argv[process.argv.indexOf('--why') + 1]; const t = L.TPL.find(x => x.id === id); const sn = L.SCENES && L.SCENES[t.id]; const head = texts({ n: t.n, s: t.s, ss: sn && sn.s }, []).join(' '), body = texts({ ch: t.ch, sc: sn && Object.assign({}, sn, { s: null }) }, []).join(' '); console.log(id, tag(t), head.length, body.length, JSON.stringify(score(head)), JSON.stringify(score(body))); for (const [tone, rules] of Object.entries(KW)) for (const [re] of rules) console.log(tone, String(head.match(re)), '/', String(body.match(re))); }
