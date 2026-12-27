// 실제 생에서 플레이어가 보는 물음을 갈래별로 센다
const fs=require('fs'),vm=require('vm');process.chdir(require("path").join(__dirname, '..', '..'));global.window=global;
for(const m of fs.readFileSync('v2/index.html','utf8').matchAll(/<script src="([^"?]+)/g))if(/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]))vm.runInThisContext(fs.readFileSync(m[1],'utf8'),{filename:m[1]});
LIFE.init();const S=LIFE.ACT,from=+process.argv[2],N=+process.argv[3],row={},put=(k,t)=>{const r=row[k]=row[k]||{n:0,lives:{},t};r.n++;r.lives[cur]=1};let cur=0,cw=[];
const run0=S.run;S.run=function*(P,t,mo){const l0=((P.actMem||{})[t.id]||[]).length;cw.push(t.id);try{return yield* run0.call(S,P,t,mo)}finally{cw.pop();const m=(P.actMem||{})[t.id]||[];if(m.length&&(m.length!==l0||m[m.length-1].y===P.year))put('ACT '+t.id+'/'+m[m.length-1].h,((S.def(t.id).happen.find(h=>h.id===m[m.length-1].h)||{}).title)||t.n)}};
const plain=s=>String(s==null?'':s).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
for(let i=from;i<from+N;i++){cur=i;cw=[];const P=V2.create({seed:9100+i*7919,start:V2.START_IDS[i%12]});P.auto=false;const g=LIFE.run(P),t0=Date.now();let r=g.next(),k=0;
 try{while(!r.done&&k++<30000&&Date.now()-t0<90000){const v=r.value;let a=null;
  if(v&&v.talk)put('TALK '+(v.talk.id||v.talk.key||plain(v.talk.title)),plain(v.talk.title));
  else if(v&&v.ask&&!v.input){a=LIFE.autoPick(P,v.options||[],P.R);if(!Number.isInteger(a))a=0;put(cw.length?'  (장면 안)':'ASK '+plain(v.ask).replace(/[「」]/g,''),plain(v.ask))}
  r=g.next(a)}}catch(e){console.error(i,e.message)}
fs.writeFileSync(process.argv[4],JSON.stringify(Object.fromEntries(Object.entries(row).map(([k,r])=>[k,{n:r.n,l:Object.keys(r.lives).length,t:r.t}]))));console.error(i,P.age,k,((Date.now()-t0)/1000|0)+'s')}
fs.writeFileSync(process.argv[4],JSON.stringify(Object.fromEntries(Object.entries(row).map(([k,r])=>[k,{n:r.n,l:Object.keys(r.lives).length,t:r.t}]))));
