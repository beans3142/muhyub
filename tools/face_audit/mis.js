const fs=require('fs');const {ctx,R}=require('./lives.js');const pre=process.argv[2]||'q';
const M=R('PORTRAIT_META'),F=R('(o=>{const n=kinFid(withFid(roleSex(o),null),null);const a=npcAge(n,null);return npcClasses(n,null,a)})'),J=R('((k,n,a)=>jobOff(k,n,a))'),PP=R('PLAIN_PIC'),TP=R('TOOL_PIC'),id=R('(s=>{const f=FACTIONS.find(x=>x.n===s);return f?f.id:null})');
const bad={},ag={},sx={},c={};let n=0,nb=0;
for(const i of [1,2,3]){const j=JSON.parse(fs.readFileSync(`artifacts/face-audit/${pre}${i}.json`));for(const b in j.pic){const m=M[b];if(!m)continue;for(const k in j.pic[b].k){const q=j.pic[b].k[k];const [role,s,a,f,fam,r]=k.split('|');n+=q;if(/^(V2_|P_|F_)/.test(b))continue;
 const o={name:'x',role,sex:s,age:+a,fid:f==='-'?null:id(f),family:!!fam,realm:+r.slice(1)||0,rels:[]};
 const add=(g,t)=>{g[t]=(g[t]||0)+q};
 if(Math.abs(m.age-a)>14)add(ag,`${role} ${a}세 ← ${b}(${m.age})`);
 if(m.sex!==s)add(sx,`${role} ${s} ← ${b}(${m.sex})`);
 if(!m.cls)continue;const w=F(o);if(!(w[m.cls]>0)){nb+=q;add(bad,`${role}${f==='-'?'':'/'+f}${fam?'(가족)':''} r${o.realm} ${s}${a} ← ${b}:${m.cls} [${Object.entries(w).filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,3).join(' ')}]${TP.has(b)?'도구':''}`)}
 else if(m.cls==='civ'){const w1=Math.max(...Object.values(w));if(J(b,o,+a)>=6&&!fam){nb+=q;add(c,`${role} ${s}${a} ← ${b} 일감`)}}}}}
const pr=(t,g,l)=>{const e=Object.entries(g).sort((a,b)=>b[1]-a[1]);console.log(`== ${t} ${e.reduce((x,y)=>x+y[1],0)}/${n}`);console.log(e.slice(0,l).map(x=>x[0]+' x'+x[1]).join('\n'))};
pr('부류 어긋남',bad,+process.argv[3]||110);pr('일감',c,40);pr('나이차',ag,40);pr('성별',sx,30);
