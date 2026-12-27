// 소속·성정 길 전수 검사(2026-12-09). 길 글이 전제하는 것(싸움·위협·칼·죽음·의식 자리)이 그 장면에 있는지 본다.
// 1) 길마다 붙을 수 있는 갈래 목록: node tools/audits/audit_opts.js --table
// 2) 짝 검사: ORIG=<출신> PAIRS=1 node tools/simulations/sim_opts.js 30 > 파일  을 출신마다 돌린 뒤  node tools/audits/audit_opts.js 파일...
//    (길, 사건 id) 짝마다 한 번씩 보고, 전제가 장면에 없으면 FLAG로 적는다
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const args = process.argv.slice(2);

// 길 글이 전제하는 것
const PREM = {
  fight: /(?<!그 자리에서 )덤빈|덤벼|들이친|손을 섞|맞선|벤다|베어|칼날 속|먼저 손을 쓴|무릎 꿇린|기세로|곧장|한 손으로 상대|세 수를 양보|떨리는 손을 감추고|물고 늘어진|손목만 친|손가락을 꺾|비도를 던|달려든|자세부터|꺾은 뒤|턱부터 꺾|혈만 짚어 제압|포승을 꺼낸/,
  threat: /물러가라|멱살|무릎부터 꿇고 빈다|무릎을 붙들고 버틴다|뒷배부터|얼마 받았나|통행세를 되받|등 뒤의 사람들|눈만 맞춘다|얼굴을 새겨 두고 물러|경문 문신을 보인다|신호 화살|혈서를 받아|포승을 꺼낸/,
  blade: /칼날|칼을|칼부터|벤다|베어|비도|손목만 친/,
  death: /숨통|입을 막|입을 영원히|목숨값|시신|죽은|독을 삼키|죽는다면|목숨은 받지/,
  rival: /서열을 가린|붙자 한다|그 자리에서 덤/,
  captive: /혈을 짓눌러 입을|형틀 앞에 앉혀|계율원에 데려|턱부터 꺾|결박|몸값을 매/,
  ritual: /성화|형당|연무장|계율원|장로께|경문을 외게|경문을 왼/,
};
// 장면에 그것이 있다는 표시(사건 제목·상황 글, 원래 길)
const EVID = {
  fight: (s, base) => /⚔/.test(base) || /덤벼|덤비|덤볐|칼을 뽑|칼을 들|습격|매복|기습|비무|겨루|결투|도전|주먹|막아섰|튀어나|에워|싸움|치고받|대련|한판|붙자|덤빈|자객|복면/.test(s),
  threat: s0 => { const s = s0.replace(/빼앗긴|빼앗겼|뜯긴|뜯겼/g, ''); return /막는|막았|막은|보호비|자릿값|얕보|손을 섞자|덤벼|덤비|덤볐|칼을 뽑|칼을 들|칼집으로|위협|으름장|막아|에워|노려|행패|시비|멱살|뜯|빼앗|걷어차|윽박|보호세|통행세|자릿세|협박|습격|매복|튀어나|비웃|도전|침을 뱉|이를 갈/.test(s); },
  blade: (s, base) => /⚔/.test(base) || /칼|검|비수|창|무기|병기|비도|도끼/.test(s),
  death: s => /죽|목숨|시신|살해|살인|숨통|피투성이|청부|입막음/.test(s),
  rival: s => /노려|이를 악물|비웃|시비|텃세|떠넘|도전|겨루|비무|앞질|윗자리|서열/.test(s),
  captive: s => /묶|포로|사로잡|결박|붙잡|잡아 온|잡아왔|끌려온|심문|문초|인질|사로|꿇린|무릎을 꿇/.test(s),
  ritual: (s, base, id, mem) => /^(sb_|ob_demon|x_dm|dm_|og_|fb_demon|fb_sect)/.test(id) || /성화|형당|연무장|산문|교단|사문|장로|교도/.test(s),
};
function premOf(t) { return Object.keys(PREM).filter(k => PREM[k].test(t)); }

if (args.includes('--table')) {
  const root = path.join(__dirname, '..', '..');
  const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
  for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
  const ST = LIFE.ST;
  const rows = [];
  for (const o of ST.FAC) rows.push(['소속', [].concat(o.b).join('/'), o.t, o.k.join(',')]);
  for (const o of ST.TMP) rows.push(['성정', o.b.join('/'), o.t, o.k.join(',')]);
  for (const [id, l] of Object.entries(ST.ID)) for (const o of l) rows.push([Object.keys(ST.TEMPER).some(g => o.b.includes(g)) ? '성정' : '소속', [].concat(o.b).join('/'), o.t, 'id:' + id]);
  for (const [g, l] of Object.entries(ST.FB || {})) for (const v of l) rows.push(['성정', g, v.t, '장면의 싸움 길(맞선 상대·겨루기 자리)']);
  for (const r of rows) console.log(r.join('\t') + '\t' + (premOf(r[2]).join(',') || '-'));
  console.log(`길 ${rows.length}개`);
  process.exit(0);
}

const seen = new Map();
for (const f of args) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
  if (!l.startsWith('PR\t')) continue;
  const [, org, id, tag, t, s, base, role] = l.split('\t');
  const key = t.replace(/ 「[^」]+」$/, '') + '\t' + id;
  if (!seen.has(key)) seen.set(key, { org, id, tag, t, s, base: base || '', role: role || '', n: 0 });
  seen.get(key).n++;
}
let flagged = 0;
const out = [];
for (const v of seen.values()) {
  const miss = premOf(v.t).filter(k => !EVID[k](v.s, v.base, v.id));
  if (miss.length) { flagged++; out.push(`FLAG\t${miss.join(',')}\t${v.id}\t${v.t}\t${v.n}\t${v.s.slice(0, 160)}`); }
}
for (const l of out.sort()) console.log(l);
console.log(`짝 ${seen.size}개 중 전제 없는 짝 ${flagged}개`);
