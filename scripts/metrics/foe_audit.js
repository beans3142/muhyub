// 싸움 선택지 중 상대(foe)를 따로 적지 않아 사건의 {who}와 싸우는 것을 모두 뽑는다. {who}가 지킬 사람·의뢰인·같은 편이면 src/engine/life.js FOE_FIX에 상대를 넣는다
// 실행: node scripts/metrics/foe_audit.js
global.window = global; const path=require('path'), fs=require('fs'); const root=process.argv[2] || path.join(__dirname,'..', '..');
const html=fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'),'utf8');
for (const m of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g)) require(path.join(root,m[1]));
const LIFE=global.LIFE; LIFE.init();
let n=0; for (const t of LIFE.TPL) { if(!t.who||!t.ch) continue; for (const c of t.ch) if (c.c==='싸움'&&!c.foe) { n++; console.log([t.id,t.who.r||t.who.k,c.t,(t.s||'').slice(0,50)].join(' | ')); } }
console.error('total',n, 'tpl', LIFE.TPL.length);
