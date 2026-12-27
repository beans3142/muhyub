require('../../src/combat/engine/conditions.js');
// 같은 시작 조건으로 성장 속도·영약·반복을 비교한다. BASELINE=1이면 현재 HEAD의 엔진을 읽는다.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),cp=require('node:child_process');global.window=global;
const root=path.join(__dirname,'..', '..'),baseline=process.env.BASELINE==='1';
const read=file=>baseline?cp.execFileSync('git',['show','HEAD:'+file],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}):fs.readFileSync(path.join(root,file),'utf8');
const html=read('scripts/lib/base_scripts.html');for(const [,file]of html.matchAll(/<script src="(src\/(?:data|engine)\/[^"?]+)/g))vm.runInThisContext(read(file),{filename:file});
LIFE.init();const N=+(process.argv[2]||24),rows=[];
for(let i=0;i<N;i++){
 const P=LIFE.create({seed:4000+i*7919,noWorld:true,custom:{year:1490,origin:'tang_178',apt:{근골:85,오성:85,심성:85,풍모:70,기연:70},traits:['b_0']}});P.auto=true;
 const gen=LIFE.run(P);let r=gen.next(),guard=0,first={};
 while(!r.done&&guard++<100000){if(P.realm>0&&first[P.realm]==null)first[P.realm]=P.age;r=gen.next(r.value?.ask?LIFE.autoPick(P,r.value.options||[],P.R):undefined);}
 const lines=P.log.flatMap(c=>c.lines.map(l=>l.t));const refined=lines.filter(t=>t.includes('고쳐 썼다')).length;
 rows.push({seed:P.seed,age:P.age,first,pills:P.cnt?.영약||0,arts:P.arts.length,refined,duplicates:P.arts.length-new Set(P.arts.map(a=>a.def.n)).size});
}
const median=x=>x.length?x.sort((a,b)=>a-b)[x.length>>1]:null;
const result={baseline,N,firstRealm:Object.fromEntries([1,2,3,4,5,6,7].map(r=>[LIFE.REALMS[r],{n:rows.filter(x=>x.first[r]!=null).length,median:median(rows.flatMap(x=>x.first[r]==null?[]:[x.first[r]]))}])),pillsMedian:median(rows.map(r=>r.pills)),duplicates:rows.reduce((a,b)=>a+b.duplicates,0),rows};
console.log(JSON.stringify(result,null,2));
