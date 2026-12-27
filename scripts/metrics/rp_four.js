// 등록 사건마다 처지 둘에서 화면에 설 넷과 후보 수를 적는다. 나눠 돌린다(하나에 일 분 안쪽):
// for i in 0 1 2 3; do SH=$i/4 node scripts/metrics/rp_four.js <내보낼 폴더> & done; wait
// 줄 꼴: [후보 수] 바탕 / +전용 수 / +공)공통 수 / +◆ 특수 수
global.window=global;global.addEventListener=()=>{};const fs=require('fs'),path=require('path');
const html=fs.readFileSync('v2/index.html','utf8');for(const m of html.matchAll(/<script src="([^"?]+)/g)){if(/^src\/(ui|combat\/shared)/.test(m[1]))continue;for(const p of [path.resolve('v2',m[1]),path.resolve(m[1])])if(fs.existsSync(p)){try{require(p)}catch(e){}break}}
LIFE.init();const OUT=process.argv[2]||'.',[sh,sn]=(process.env.SH||'0/1').split('/').map(Number);
const want=[8,12,17,24,34,50],S={};const T=LIFE.TPL.filter((t,i)=>i%sn===sh);
for(const a of want){S[a]=[];for(let t=0;t<6&&S[a].length<2;t++){const P=V2.create({seed:6100+sh*1777+t*31+a,start:V2.START_IDS[(sh*5+t*3+a)%V2.START_IDS.length]});P.auto=true;const g=LIFE.run(P);let r=g.next(),k=0;while(!r.done&&k++<90000&&P.alive&&P.age<a)r=g.next(0);if(P.alive&&!P.captivity)S[a].push(P)}}
const EX=/^(지나친다|물러난다|물러선다|나간다|그대로 둔다|응하지 않는다|사양한다|거절한다|피한다|자리를 피한다|돌려보낸다)/;
const L=[];const plain=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
for(const t of T){const A=(t.need||{}).age||[8,60],as=want.filter(a=>a>=A[0]&&a<=A[1]),a=as.length?as[as.length>>1]:want.find(x=>x>=A[0])||50;const txt=plain(typeof t.s==='function'?'':[].concat(t.s||'').join(' '));L.push(`■ ${t.n} (${a}세) ${txt.slice(0,230)}`);
for(const P of S[a]){P._scene={id:t.id,cast:{}};P._tplName=String(t.n).split(/[:：]/)[0].trim();P.auto=false;let n=null;const w=t.who&&t.who.r!=='없음'?(t.who.r||t.who.rel||null):null,b0=(P.bonds||[]).length;if(w){try{n=LIFE._in.makeNpc(P,w,[0,1],{band:[1,2]});n.role=w}catch(e){}}
const q={ask:t.n,text:txt,options:(t.ch||[]).map(c=>[typeof c.t==='function'?'(함수)':c.t,'']),who:n};try{const D=LIFE.RPT.open(P,q,[]);const q2=Object.assign({},q,{options:q.options.concat(D.map(x=>[x.label,x.hint])),_rp:Object.fromEntries(D.map(x=>[x.label,{id:x.id,grp:x.grp,fit:x.fit,special:x.special}])),_bn:q.options.length});
const it=q2.options.map((o,i)=>({i,label:o[0],o}));const r=LIFE.RPT.four(P,q2,it,l=>EX.test(l));L.push(`   [${it.length}] `+r.map(x=>(x.i>=q.options.length?'+'+(/^rp_ev_/.test((q2._rp[x.label]||{}).id)?'':'공)'):'')+x.label).join(' / '))}catch(e){L.push('   오류 '+e.message)}if(P.bonds)P.bonds.length=b0}}
fs.writeFileSync(OUT+`/four_${sh}.txt`,L.join('\n'));console.log(T.length);process.exit(0)
