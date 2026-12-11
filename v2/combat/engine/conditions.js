// 전투 상태와 무공·신체 상성. 시간은 화면 재생 속도가 아닌 판정기의 대기 시각이다.
(function (root) {
'use strict';
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
const num = (v,d) => Number.isFinite(v) ? v : d;
const parts = ['왼팔','오른팔','왼다리','오른다리','몸통'];
const names = {bleed:'피가 흐른다',poison:'독이 돌고 있다',numb:'저리다',internal:'내력이 흐트러졌다',cold:'한기에 몸이 굳는다'};
const effects = f => [...new Set([f.fx,f.effects].flatMap(v=>Array.isArray(v)?v:typeof v==='string'?v.split(/[,·\s]+/):[]).filter(Boolean))];
function kind(f) {
  if (f.kind) return f.kind;
  const k=f.weapon||f.k||'';
  if (/검|도|부|겸|륜/.test(k)) return 'slash';
  if (/창|침|지|암기|비수/.test(k)) return 'pierce';
  return 'blunt';
}
function init(f) {
  f.resist=Object.assign({cut:50,bone:50,balance:50,organ:50,poison:50,cold:50,pain:50,circulation:50,bleed:50},f.resist);
  f.conditions=Object.fromEntries(Object.entries(f.conditions||{}).filter(([k,v])=>names[k]&&v&&num(v.power,0)>0).map(([k,v])=>[k,{...v,power:clamp(v.power,0,3),until:v.until===Infinity?1e9:num(v.until,90),parts:v.parts?Object.fromEntries(Object.entries(v.parts).map(([p,x])=>[p,{...x}])):undefined}]));
  f.missing=(f.missing||[]).filter(p=>parts.includes(p));
  if ((f.traits||[]).includes('외팔')&&!f.missing.length) f.missing.push((f.traits||[]).includes('왼손잡이')?'오른팔':'왼팔');
  f.staggered=0;
}
const level=(f,k)=>f.conditions?.[k]?.power||0;
const resist=(f,k)=>num(f.resist?.[k],50);
const resistance=(f,k)=>clamp(1-(resist(f,k)-50)/160,.2,1.35);
function limb(f,p) {
  if ((f.missing||[]).includes(p)) return 0;
  const all=f.conditions?.numb, n=all?.parts?.[p] || (all?.part===p?all:null);
  return n ? 1-.24*n.power*clamp(1-(resist(f,'pain')-50)/200,.5,1.2) : 1;
}
function mod(f,k) {
  const n=level(f,'poison'), c=level(f,'cold'), i=level(f,'internal');
  if(k==='speed') return clamp((1-.07*n-.09*c)*limb(f,'왼다리')*limb(f,'오른다리'),.35,1);
  if(k==='power') return clamp(1-.06*n-.09*i,.4,1);
  if(k==='qiCost') return 1+.25*i;
  return 1;
}
function damageMul(a,d,f) {
  const fx=effects(f), k=kind(f), hard=(d.traits||[]).includes('철골')?15:0;
  const key=k==='slash'?'cut':k==='internal'?'organ':k==='pierce'?'cut':'bone';
  const shield=clamp((resist(d,key)+hard-50)/350,-.12,.25);
  return (1-shield*(fx.includes('파갑')?.4:1))*(k==='internal'?clamp(1+(a.qiLv-d.qiLv)*.06,.7,1.2):1);
}
function add(B,f,k,power,duration,part,ev) {
  if(!f.alive||f.mob||power<=0||(part&&(f.missing||[]).includes(part)))return;
  const old=f.conditions[k];
  if(k==='numb'&&part){
    const ps={...(old?.parts||{})};if(old?.part&&!ps[old.part])ps[old.part]={power:old.power,until:old.until};
    const before=ps[part];ps[part]={power:clamp(Math.max(before?.power||0,power)+(before?power*.15:0),0,3),until:Math.max(before?.until||0,B.clock+duration)};
    f.conditions.numb={power:Math.max(...Object.values(ps).map(x=>x.power)),until:Math.max(...Object.values(ps).map(x=>x.until)),parts:ps,known:true};
    if(!before||ps[part].power-before.power>.2)ev.push({k:'condition',who:f.id,condition:k,part});return;
  }
  f.conditions[k]={power:clamp(Math.max(old?.power||0,power)+(old?power*.15:0),0,3),until:Math.max(old?.until||0,B.clock+duration),part:part||old?.part,known:true};
  if(!old||f.conditions[k].power-old.power>.2)ev.push({k:'condition',who:f.id,condition:k,part:part||null});
}
function impact(B,a,d,form,e,ev) {
  if(!(e.dmg>0)||!d.alive||d.mob||B.guide)return;
  const fx=effects(form), contact=!['block','parry'].includes(e.k), pressure=e.k==='parry'?.12:e.k==='block'?.3:1;
  const ratio=clamp(Math.pow((a.ax.tec+a.ax.str)/Math.max(1,d.ax.tough+d.ax.tec),.35),.35,1.7);
  const part=e.aim||(parts.filter(p=>!(d.missing||[]).includes(p))[Math.floor(B.R()*parts.filter(p=>!(d.missing||[]).includes(p)).length)]||'몸통');
  const strength=clamp(e.dmg*4,.15,1.2)*ratio;
  if(contact&&fx.includes('中毒'))fx.push('중독');
  if(contact&&fx.includes('중독')&&!d.poisonImmune) add(B,d,'poison',strength*resistance(d,'poison'),1e9,null,ev);
  if(contact&&(fx.includes('출혈')||(kind(form)==='slash'&&e.dmg>=.16)))add(B,d,'bleed',strength*resistance(d,'bleed')*resistance(d,'cut'),50,part,ev);
  if((fx.includes('마비')||fx.includes('점혈'))&&contact&&B.R()<clamp(.45+.2*Math.log2(a.ax.tec/Math.max(1,d.ax.tec)),.08,.85))add(B,d,'numb',strength*resistance(d,'circulation'),24,part,ev);
  if(fx.includes('둔화')||fx.includes('동결'))add(B,d,'cold',strength*pressure*resistance(d,'cold'),35,null,ev);
  if(fx.includes('내상')||kind(form)==='internal'||(kind(form)==='blunt'&&a.qiLv>=1&&a.qi>.1&&e.dmg>=.18&&['강','중'].includes(e.myo)&&B.R()<.2))add(B,d,'internal',strength*pressure*resistance(d,'organ')*resistance(d,'circulation'),70,null,ev);
  if(contact&&fx.includes('흡기')) { const q=Math.min(d.qi,.06*strength);d.qi-=q;a.qi=clamp(a.qi+q*.5,0,1);ev.push({k:'drain',who:a.id,to:d.id}); }
}
function stagger(f,amount) {
  const remain=Math.max(0,6-(f.staggered||0));
  const actual=Math.min(remain,Math.max(0,amount)*resistance(f,'balance'));
  f.t+=actual;f.staggered=(f.staggered||0)+actual;return actual;
}
function advance(B,to) {
  const dt=Math.max(0,to-B.clock), ev=[];if(!dt)return ev;
  for(const f of Object.values(B.fighters)) {
    if(!f.alive||f.gone||f.mob)continue;
    const oldHp=f.hp;
    const wound=Object.values(f.hurt||{}).filter(v=>v>=3).length;
    const bleeding=f.conditions.bleed;
    const bleedTime=bleeding?Math.max(0,Math.min(to,bleeding.until)-B.clock):0;
    const woundsRate=.0012*wound*resistance(f,'bleed')*(f.bandaged?.3:1);
    // 상처와 출혈 효과를 중복 계산하지 않고 큰 쪽을 쓴다.
    const extra=bleeding?Math.max(0,.0025*bleeding.power-woundsRate):0;
    let loss=woundsRate*dt+extra*bleedTime;
    const poison=f.conditions.poison, pt=poison?Math.max(0,Math.min(to,poison.until)-B.clock):0;
    if(poison) {loss+=.0025*poison.power*pt;f.sta=clamp(f.sta-.0015*poison.power*pt,0,1);}
    f.hp=clamp(f.hp-loss,0,1);
    const numb=f.conditions.numb;if(numb?.parts){for(const [p,s] of Object.entries(numb.parts))if(s.until<=to)delete numb.parts[p];if(Object.keys(numb.parts).length){numb.power=Math.max(...Object.values(numb.parts).map(x=>x.power));numb.until=Math.max(...Object.values(numb.parts).map(x=>x.until));}}
    for(const [k,s] of Object.entries(f.conditions))if(s.until<=to){delete f.conditions[k];if(s.known)ev.push({k:'conditionEnd',who:f.id,condition:k,part:s.part});}
    if(f.hp<=0&&oldHp>0){f.alive=false;ev.push({k:'fall',who:f.id,art:poison?'독':'출혈'});}
  }
  B.clock=to;return ev;
}
function status(f,own=false) {
  const out=Object.entries(f.conditions||{}).filter(([,s])=>own||s.known).flatMap(([k,s])=>k==='numb'?(s.parts?Object.keys(s.parts).map(p=>`${p}${p.endsWith('팔')||p==='몸통'?'이':'가'} 저리다`):[`${s.part||'몸'} 저림`]):[names[k]]);
  if(Object.values(f.hurt||{}).some(v=>v>=3)&&!out.includes(names.bleed)&&(own||Object.keys(f.hurt).some(p=>f.info?.seen?.has('hurt:'+p))))out.push(names.bleed);
  return out;
}
function snapshot(f) {
  return Object.fromEntries(Object.entries(f.conditions||{}).filter(([k])=>['poison','internal','bleed'].includes(k)).map(([k,s])=>[k,{...s}]));
}
function utility(a,d,form,known) {
  const fx=effects(form); let v=0;
  if(fx.includes('중독')&&!d.poisonImmune)v+=.05*resistance(d,'poison')/(1+level(d,'poison'));
  if(fx.includes('출혈'))v+=.025*resistance(d,'bleed')/(1+level(d,'bleed'));
  if(fx.includes('마비')||fx.includes('점혈'))v+=.025;
  if(fx.includes('둔화')||fx.includes('동결'))v+=.02*resistance(d,'cold');
  if(fx.includes('내상')||kind(form)==='internal')v+=.025*resistance(d,'organ');
  // 알지 못하는 상대의 체질을 NPC가 미리 들여다보지 않는다.
  return known?v:Math.min(v,.045);
}
const api={init,effects,kind,limb,mod,resistance,damageMul,impact,stagger,advance,status,snapshot,utility,names};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
root.BOUT_CONDITIONS=api;
})(typeof window!=='undefined'?window:globalThis);
