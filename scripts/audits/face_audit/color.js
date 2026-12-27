// 세력별 그림 검수판. 게임이 실제로 칠하는 함수(src/ui/core.js palSwap)로 색을 입혀 찍는다.
// 세력마다 한 줄: 자리·나이·성별이 다른 사람들이 같은 옷 색인지, 나이가 맞는지 눈으로 본다.
// 끝에 0/3, 1/3, 2/3을 붙이면 셋 중 한 몫만 찍는다(역할판은 한 번에 두 분이 넘는다. 한꺼번에 둘까지만 나란히).
// 실행(저장소 뿌리에서): node scripts/audits/face_audit/color.js        → artifacts/face-audit/color/NN.png
//                        node scripts/audits/face_audit/color.js roles  → 역할 이름 전부의 그림판 artifacts/face-audit/roles/NN.png
const fs = require('fs'), path = require('path'), cp = require('child_process'), http = require('http');
const { ctx, R } = require('./lives.js');
const mode = process.argv[2] || 'color', [part, parts] = (process.argv[3] || '0/1').split('/').map(Number), out = `artifacts/face-audit/${mode}`; fs.mkdirSync(out, { recursive: true });
const face = R('npcFaceOnce'), F = R('FACTIONS'), M = R('PORTRAIT_META'), esc = s => String(s).replace(/[<&]/g, c => ({ '<': '&lt;', '&': '&amp;' }[c]));
const rows = [], cell = n => { let id = null; try { id = face(n, null); } catch (e) { id = 'ERR'; } const b = String(id).split('~')[0], m = M[b] || {}; return { id: String(id), b, cap: `${n.role} ${n.sex === 'f' ? '여' : '남'}${n.age}`, sub: `${b} 그림 ${m.sex || ''}${m.age || ''} ${m.cls || ''}` }; };
if (mode === 'color') {
  for (const f of F) {
    const top = { clan: '가주', gang: '방주', demon: '교주' }[f.lad] || '문주';
    const L = [['제자', 'm', 9], ['제자', 'f', 13], ['제자', 'm', 18], ['제자', 'f', 22], ['무사', 'm', 30], ['무사', 'f', 38], ['당주', 'm', 46], ['당주', 'f', 50], ['장로', 'm', 62], ['장로', 'f', 66], [top, 'm', 55], ['태상장로', 'm', 78]];
    rows.push({ t: `${f.n} (${f.id}, ${f.lad || ''}${f.rel ? ' ' + f.rel : ''}${R('SECT_PAL')[f.id] ? ' 색 ' + R('SECT_PAL')[f.id] : ' 전용 옷'})`, c: L.map(([r, s, a], i) => cell({ name: '검' + i + f.id, role: `${f.n}의 ${r}`, sex: s, age: a, fid: f.id, realm: a < 15 ? 0 : 2 })) });
  }
} else {
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : /\.js$/.test(e.name) ? [d + '/' + e.name] : []), S = new Set();
  for (const f of ['src', 'v2'].flatMap(walk)) for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:makeNpc|npc)\(P, *'([^'$]{1,24})'|\brole: *'([^'$]{1,24})'|(?:makeNpc|npc)\(P, *pk\(P, *\[([^\]]+)\]/g)) for (const r of m[3] ? [...m[3].matchAll(/'([^']+)'/g)].map(x => x[1]) : [m[1] || m[2]]) if (!/[{}]/.test(r)) S.add(r);
  for (const f of ['artifacts/face-audit/q1.json', 'artifacts/face-audit/q2.json', 'artifacts/face-audit/q3.json']) if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f)); for (const b in j.pic) for (const k in j.pic[b].k) S.add(k.split('|')[0]); }
  const kid = /아이|소년|소녀|꼬마|동자|막내/, old = /늙은|노인|노파|할멈|할미|할아|영감/, list = [];
  // 사람마다 그 나이에 있을 법한 두 때: 아이 말이면 어린 때, 늙은 말이면 늙은 때, 나머지는 스물여섯과 마흔여섯. 성별을 말하는 역할은 엔진(roleSex)이 맞춘다
  const rs = R('roleSex'); for (const role of [...S].sort()) for (const age of kid.test(role) ? [11] : old.test(role) ? [66] : [26, 46]) { const n = { name: '검' + role, role, age, realm: 1 }; const s = rs(n).sex; for (const sex of s ? [s] : ['m', 'f']) list.push(cell({ ...n, sex })); }
  for (let i = 0; i < list.length; i += 12) rows.push({ t: '', c: list.slice(i, i + 12) });
  fs.writeFileSync(`${out}/list.txt`, list.map((x, i) => `${String(Math.floor(i / 60)).padStart(2, '0')}\t${x.cap}\t${x.sub}`).join('\n')); console.log('역할', S.size, '칸', list.length);
}
// 칠하기: 원본 함수와 표를 그대로 옮겨 싣는다
const js = ['PAL', 'BAND', 'VAR', 'HAIR', 'SKIN', 'BADGE'].map(k => `const ${k}=${JSON.stringify(R(k))};`).join('') + `const DIRTY=new Set(${JSON.stringify([...R('DIRTY')])}),palCache=new Map();` + ['grime', 'hairPass', 'skinPass', 'palSwap'].map(k => R(k).toString()).join('\n');
const per = 5, pages = []; for (let i = 0; i < rows.length; i += per) pages.push(rows.slice(i, i + per));
const html = p => `<meta charset=utf-8><style>body{margin:0;background:#7c867c;font:12px Malgun Gothic;width:1860px}.r{display:flex;border-bottom:2px solid #222}.c{width:155px;text-align:center}.c img{height:200px;max-width:153px;object-fit:contain}.c b{display:block;background:#111;color:#fff;height:32px;overflow:hidden}.c i{display:block;background:#222;color:#fd6;font-style:normal;height:16px;overflow:hidden}h4{margin:0;padding:2px 6px;background:#ddd}</style>${p.map(r => (r.t ? `<h4>${esc(r.t)}</h4>` : '') + `<div class=r>${r.c.map(x => `<div class=c><img ${x.id.includes('~') ? `data-pal="${x.id.split('~')[1]}"` : ''} src="/assets/chars/${x.b}.webp"><b>${esc(x.cap)}</b><i>${esc(x.sub)}</i></div>`).join('')}</div>`).join('')}<script>${js}
onload=()=>document.querySelectorAll('img[data-pal]').forEach(palSwap)</script>`;
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]), m = /^\/p(\d+)$/.exec(u); if (m) { s.setHeader('content-type', 'text/html'); return s.end(html(pages[+m[1]])); } let f = '.' + u; if (!fs.existsSync(f)) f = f.replace('.webp', '.png'); if (!/^\.\/assets\//.test(f) || f.includes('..') || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.end(fs.readFileSync(f)); }).listen(0, async () => {
  const port = srv.address().port, chrome = process.env.QA_BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe', q = pages.map((_, i) => i).filter(i => i % parts === part);
  await Promise.all([0, 1, 2].map(async w => { while (q.length) { const i = q.shift(); await new Promise(r => cp.execFile(chrome, ['--headless', '--mute-audio', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${path.resolve('artifacts/face-audit/.prof' + part + w)}`, `--window-size=1860,${per * (248 + (mode === 'color' ? 24 : 2))}`, '--virtual-time-budget=9000', `--screenshot=${path.resolve(out, String(i).padStart(2, '0') + '.png')}`, `http://127.0.0.1:${port}/p${i}`], { timeout: 60000 }, () => r())); } }));
  console.log('줄', rows.length, out, fs.readdirSync(out).filter(x => /png$/.test(x)).length, '/', pages.length); srv.close(); process.exit(0);
});
