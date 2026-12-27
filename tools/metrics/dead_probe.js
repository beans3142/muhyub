// 죽은 인연이 죽은 해 뒤 글에 산 사람으로 나오는지 센다(2026-12-21). 추모·지난 일 문맥은 뺀다.
// 실행: node tools/metrics/dead_probe.js . [생 수]   (--long처럼 예순 전엔 죽지 않게 돌린다)
global.window=global;const fs=require('fs'),path=require('path');const root=path.resolve(process.argv[2]);
const html=fs.readFileSync(path.join(root,'v2','index.html'),'utf8');
for(const m of html.matchAll(/<script src="([^"?]+)/g)){const s=m[1];if(!/^(data|engine|v2\/data|v2\/engine)\//.test(s))continue;require(path.join(root,s));}
LIFE.init();const o=LIFE.AF.save;LIFE.AF.save=function(P){return P.age<60?true:o.apply(this,arguments);};
const N=+(process.argv[3]||24);const MEM=/죽은|무덤|생전|떠난 뒤|떠나기 전|기일|제사|영전|넋|살아 있었다면|그리워|묘|위패|장례|부고|숨을 거|세상을 떠|눈을 감|명복|원수를 갚|복수|죽인|베었던|숨통을 끊|살아 계셨|그날|옛 /;
let hits=0,lives=0,ex=[];
for(let i=0;i<N;i++){const P=V2.create({seed:7000+i*131,start:V2.START_IDS[i%V2.START_IDS.length]});P.auto=true;const g=LIFE.run(P);let r=g.next(),k=0;while(!r.done&&k++<200000){const v=r.value;r=g.next(v&&v.ask&&!v.input?LIFE.autoPick(P,v.options||[],P.R):undefined);}lives++;
 const dead=(P.bonds||[]).filter(b=>b.alive===false&&b.died&&b.name&&b.name.length>=2);
 for(const b of dead){for(const c of P.log){if(c.year<=b.died)continue;for(const l of c.lines){const t=String(l.t).replace(/<[^>]+>/g,'');const nre=new RegExp('(?<![가-힣])'+b.name+'(?:이|가|은|는|을|를|과|와|의|에게|도|이가|이는|이를|이와|[ ,.!?"」])');if(!nre.test(t))continue;const seg=t.split(/(?<=[.!?"])\s/).filter(s=>nre.test(s)).join(' ');if(MEM.test(seg))continue;hits++;if(ex.length<40)ex.push(`${V2.START_IDS[i%12]} d${b.died} y${c.year} [${l.cls}] ${b.name}(${(b.rels||[]).join('/')}): ${seg.slice(0,110)}`);}}}}
console.log({lives,hits});console.log(ex.join('\n'));
