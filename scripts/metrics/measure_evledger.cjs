// 새 장면의 결을 잰다: node scripts/metrics/measure_evledger.cjs <묶음>. 통과 기준이 아니라 어디를 다시 읽을지 고르는 데 쓴다.
const fs=require('fs'),vm=require('vm'),path=require('path');const b=process.argv[2];process.chdir(path.join(__dirname,'..', '..'));global.window=global;const h=fs.readFileSync('v2/index.html','utf8');for(const m of h.matchAll(/<script src="([^"?]+)/g))if(/^src\/(data|engine)\//.test(m[1]))vm.runInThisContext(fs.readFileSync(m[1],'utf8'),{filename:m[1]});LIFE.init();
const ids=new Set(fs.readFileSync(`docs/ev-ledger/${b}.tsv`,'utf8').trim().split('\n').slice(1).map(l=>l.split('\t')[0]).map(i=>LIFE.EVL.key(i)));
const src=fs.readdirSync('src/data/scenes/evl').filter(f=>f.startsWith(b)&&/^\d*\.js$/.test(f.slice(b.length))).map(f=>fs.readFileSync('src/data/scenes/evl/'+f,'utf8')).join('\n');
let br=0,talk=0,ind=0,sc=0,multi=0,err=0;const run=LIFE.ACT.run;
const mk=(k)=>new Proxy(function(){},{get:(t,p)=>p===Symbol.toPrimitive?()=>1:p===Symbol.iterator?function*(){}:mk(),apply:()=>mk()});
const P=V2.create({seed:4000,start:V2.START_IDS[0]});
const c0=()=>({P,age:30,me:LIFE.ACT.me(P),mem:[],picks:[],acc:{},label:{},cast:{},F:()=>1,lastOf:()=>null,src:'',ok:true});
for(const id of ids){const A=ACTS[id];if(!A)continue;for(const hp of A.happen){sc++;let m=false;const c=c0();try{if(hp.prep)hp.prep(c)}catch(e){}let os;try{os=typeof hp.opts==='function'?hp.opts(c):hp.opts}catch(e){err++;continue}
for(const o of os||[])for(const ok of o.c?[true,false]:[true]){let r;try{r=o.res(c,ok)}catch(e){err++;continue}if(!r)continue;br++;let bs=r.beats||[];if(typeof bs==='function')try{bs=bs(c)}catch(e){bs=[]}if(r.next||r.go)m=true;if(!Array.isArray(bs))bs=[bs];if(bs.some(x=>Array.isArray(x)&&x[0]!=='nar'))talk++;const s=bs.map(x=>Array.isArray(x)?'':String(x)).join(' ');if((s.match(/[라다자]고 (했|말했|물었|한다|하고)/g)||[]).length>=2)ind++}if(m)multi++}}
const w={};for(const k of['담배','담뱃','고추','감자','고구마','옥수수','땅콩','토마토','성냥','유리창','시계'])w[k]=src.split(k).length-1;
console.log(b,'장면',sc,'두 번 이상 고름',Math.round(multi/sc*100)+'%','| 갈래',br,'직접 대사 있음',Math.round(talk/br*100)+'%','간접 인용 둘+',Math.round(ind/br*100)+'%','못 읽음',err,JSON.stringify(Object.fromEntries(Object.entries(w).filter(x=>x[1]))))
