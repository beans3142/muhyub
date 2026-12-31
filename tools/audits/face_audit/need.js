// 뽑아야 할 그림: node tools/audits/face_audit/need.js <pairs.js가 쓴 json>…
// ① 맞는 그림이 없어 검은 실루엣으로 나온 자리 ② 그림은 있으나 한 생에 서는 사람보다 장수가 적어 같은 얼굴이 되풀이되는 자리
const fs=require('fs');const ST=['열 살 아래','열~열다섯','열여섯~서른넷','서른다섯~쉰넷','쉰다섯 위'],st=a=>a<10?0:a<16?1:a<35?2:a<55?3:4;
const KO={civ:'평민',gov:'관원·군인',farm:'농부',fish:'어부',hunt:'사냥꾼',herb:'약초꾼',smith:'대장장이',merchant:'상인',inn:'객잔·부엌',craft:'장인',artist:'예인',troupe:'광대',geo:'점쟁이·지관',scholar:'선비',med:'의원',shady:'저잣거리',escort:'표사',mart:'떠돌이 무인',tao:'도사',beggar:'거지·개방',clan:'세가',demon:'마교',black:'산적·흑도',shadow:'살수',monk:'승려',foreign:'새외',sect:'문파 무복',story:'이야기꾼',steward:'하인·집사',village:'촌장·마을 어른',porter:'짐꾼',court:'궁인'};
global.window={};const M=new Function('window',fs.readFileSync('art/portrait_meta.js','utf8')+';return window.PORTRAIT_META')(window);
const has={};for(const[k,m]of Object.entries(M))if(m.cls&&require('../../assets/charfile.cjs').hasChar(k)){const c=[m.cls,m.sex,st(m.age)].join('|');has[c]=(has[c]||0)+1}
const sil={},cell={},use={};let lives=0,ppl=0;
for(const f of process.argv.slice(2)){const j=JSON.parse(fs.readFileSync(f));lives+=j.lives;for(const k in j.who){const[c,s,a,role,fid,fam,b]=j.who[k];ppl++;const q=[c,s,st(a)].join('|');
 if(/^SIL/.test(b)){const e=sil[q]=sil[q]||{n:0,r:{}};e.n++;const rr=role+(fid?'('+fid+')':'');e.r[rr]=(e.r[rr]||0)+1}
 else{(cell[q]=cell[q]||{n:0,p:{}}).n++;cell[q].p[b]=(cell[q].p[b]||0)+1}}}
const nm=q=>{const[c,s,t]=q.split('|');return `${KO[c]||c} ${s==='f'?'여':'남'} ${ST[t]}`},top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]);
console.log(`생 ${lives}, 사람 ${ppl}, 실루엣 ${Object.values(sil).reduce((a,b)=>a+b.n,0)}`);
console.log('== 그림 없음');for(const[q,e]of Object.entries(sil).sort((a,b)=>b[1].n-a[1].n))console.log(`${nm(q)}\t${e.n}명\t있는 그림 ${has[q]||0}장\t${top(e.r).slice(0,6).map(x=>x[0]+' '+x[1]).join(', ')}`);
console.log('== 장수 부족(실제로 쓰인 그림 한 장에 몰린 사람 수가 많은 순)');
for(const[q,e]of Object.entries(cell).map(([q,e])=>[q,{...e,u:Object.keys(e.p).length}]).filter(x=>x[1].n>=25).sort((a,b)=>b[1].n/b[1].u-a[1].n/a[1].u).slice(0,30))console.log(`${nm(q)}\t${e.n}명\t쓰인 그림 ${e.u}장\t가장 많은 것 ${top(e.p).slice(0,3).map(x=>x[0]+' '+x[1]).join(', ')}`);
