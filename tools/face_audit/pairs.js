// 화면에 실제로 서는 사람과 그림의 짝. 말한 사람(dlg+speakerPerson)과 장면에 나온 사람 모두
const fs=require('fs');const {ctx,R}=require('./lives.js');const [,,out,seed,ms]=process.argv;ctx.__P=null;R('var P_=()=>__P;');
const [LIFE,npcFace,face,dlg,dlgCtx,sp,nameText,plain,npcAge,npcResolve,sect]=['LIFE','npcFace','speakerFace','dlg','dlgCtx','speakerPerson','nameText','plain','npcAge','npcResolve','(id=>{const f=FACTIONS.find(x=>x.id===id);return f?f.n:"-"})'].map(R);
const pic={};let n=0,lives=0;const t0=Date.now(),err={};
const add=(P,p,id,t,say)=>{if(!id)return;const b=String(id).split('~')[0];const r=p.name?npcResolve(p,P):p;const a=p.name?Math.round(npcAge(r,P)):(p.age||-1);const k=[r.role||'?',r.sex||'?',a,r.fid?sect(r.fid):'-',r.family?'가족':'','r'+(r.realm??'?')].join('|');n++;const e=pic[b]=pic[b]||{c:0,k:{},t:[]};e.c++;e.k[k]=(e.k[k]||0)+1;if(e.t.length<4)e.t.push((p.name||p._cap)+'('+k+') '+t.slice(0,150));};
const look=(P,text,q)=>{text=String(text||'');const pool=[...(q.people||[]),q.who,q.npc].filter(Boolean),w=q.who||q.npc,t=plain(text);const done=new Set();
 if(/["“]/.test(text)){const c=dlgCtx([nameText(P)],w&&w.name,pool);dlg(text,c);for(const s of new Set(c.seq)){if(!s||s==='나'||s==='누군가'||s===nameText(P))continue;const r=sp(P,s,pool,c.person);if(r&&!r.nopic){done.add(r.name);add(P,r,face(P,r),t,1)}}}
 for(const p of pool)if(p.name&&!done.has(p.name)){done.add(p.name);add(P,p,npcFace(p,P),t)}};
for(let i=0;Date.now()-t0<+ms;i++){try{const SS=R('Object.keys(V2.STARTS)');ctx.V2_START=SS[(i+ +seed)%SS.length];const P=LIFE.create({seed:+seed+i*7919});ctx.__P=P;P.auto=true;const g=LIFE.run(P);let r=g.next(),k=0,seen=0;
 while(!r.done&&k++<60000&&Date.now()-t0<ms*1.2){const v=r.value||{};if(v.ask){look(P,v.text,v);r=g.next(v.input?'':Math.floor(Math.random()*Math.max(1,(v.options||[]).length)))}else r=g.next();
  const card=P.log&&P.log.at(-1);if(card&&card.lines.length!==seen){seen=card.lines.length;const l=card.lines.at(-1);if(l)look(P,l.t,v.ask?v:{})}}lives++}catch(e){err[e.stack.slice(0,400)]=1}}
fs.writeFileSync(out,JSON.stringify({n,lives,pic}));console.log('lives',lives,'n',n,'pics',Object.keys(pic).length,JSON.stringify(err).slice(0,400));
