// 경지 도달 나이 측정. 실행: node scripts/simulations/sim_pace.js [출신마다 생 수] [출신,출신,...]
// 열여덟 살 때의 처지(명문 정식·작은 문파 정식·교·세가·기타 소속·무소속)로 나눠 삼류·이류·일류·절정에 처음 오른 나이(하위 사분·중앙·상위 사분)와, 이류에서 일류로 못 간 해에 막힌 축을 센다.
// 갈림길은 엔진의 자동 선택을 따르고, 「앞으로 몇 해」에서는 무공·사문 일을 고른다
const fs=require('fs'),path=require('path');global.window=global;const root=path.join(__dirname,'..', '..');
const html=fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'),'utf8');for(const m of html.matchAll(/<script src="([^"?]+)/g)) if(/^src\/(data|engine)\//.test(m[1])) require(path.join(root,m[1]));
LIFE.init();
const ORIG=(process.argv[3]||'sect_wudang,huashan_124,demon_188,gang,bandit,farmer_강남,merchant,military').split(',');
const N=+process.argv[2]||8, AX=['내공','깨달음','몸','운용','숙련','관문'];
const C={};const cls=P=>{const m=P.member,f=m&&LIFE._in.facDef(m.fid);if(!f)return '무소속';if(f.lad==='sect'&&m.kind==='정식')return (f.prestige||1)>=2?'명문 정식':'작은 문파 정식';if(f.lad==='demon')return '교';if(f.lad==='clan')return '세가';return '기타 소속';};
for(const o of ORIG)for(let s=0;s<N;s++){const P=LIFE.create({seed:11300+s*59+o.length*13,custom:{year:[1460,1480,1500,1520][s%4],origin:o}});P.auto=true;
 const g=LIFE.run(P);let r=g.next(),k=0,lastY=null;const first={};let c20=null;const blk={};let yrs2=0;
 try{while(!r.done&&k++<60000&&P.age<=40){const q=r.value;
  if(P.year!==lastY){lastY=P.year;for(const L of [1,2,3,4])if(P.realm>=L&&first[L]==null)first[L]=P.age;if(P.age===18)c20=cls(P);
   if(P.age>=15&&P.realm===2){yrs2++;const ax=LIFE.nextAxes(P);if(ax){let b=ax.ok.map((v,i)=>v?null:AX[i]).filter(Boolean).join('+');if(!b)b=LIFE.T.guide(P)<0.65?'길잡이':'판정';blk[b]=(blk[b]||0)+1;}}}
  let a=0;if(q&&q.options&&/앞으로 몇 해/.test(q.ask||'')){const labs=q.options.map(o=>String(o[0]));const i=labs.findIndex(l=>/도맡아|무공을 단련|무공을 닦는다/.test(l));a=i>=0?i:0;}
  r=g.next(a);}}catch(e){console.log('ERR',o,s,e.message);}
 if(!c20)continue;const X=C[c20]=C[c20]||{n:0,r1:[],r2:[],r3:[],r4:[],blk:{},enl:[],dead:0};X.n++;if(!P.alive&&P.age<=40)X.dead++;for(const L of [1,2,3,4])X['r'+L].push(first[L]??null);for(const[k2,v]of Object.entries(blk))X.blk[k2]=(X.blk[k2]||0)+v;}
const q=(a,p)=>{const v=a.filter(x=>x!=null).sort((x,y)=>x-y);return v.length?v[Math.floor((v.length-1)*p)]:'-'};
for(const[c,X]of Object.entries(C))console.log(`${c} n${X.n} 40전죽음${X.dead} | 삼류 ${q(X.r1,.5)} | 이류 ${X.r2.filter(x=>x!=null).length}명 ${q(X.r2,.25)}/${q(X.r2,.5)}/${q(X.r2,.75)} | 일류 ${X.r3.filter(x=>x!=null).length}명 ${q(X.r3,.25)}/${q(X.r3,.5)}/${q(X.r3,.75)} | 절정 ${X.r4.filter(x=>x!=null).length}명 ${q(X.r4,.5)} | 이류에서 막힌 해 ${JSON.stringify(X.blk)}`);
