// 원본에 적힌 역할 이름 전부를 성별·나이대마다 넣어 검은 실루엣이 되는 자리를 센다: node tools/audits/face_audit/roles.js
const fs=require('fs'),path=require('path');const{R}=require('./lives.js');const face=R('npcFaceOnce'),cls=R('npcClasses'),rs=R('roleSex');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):/\.js$/.test(e.name)?[path.join(d,e.name)]:[]),roles=new Set();
for(const f of['engine','data','v2'].flatMap(walk))for(const m of fs.readFileSync(f,'utf8').matchAll(/(?:makeNpc|npc)\(P, *'([^'$]{1,24})'|\brole: *'([^'$]{1,24})'|\br: *'([가-힣 ]{2,20})', *(?:k|d):/g))roles.add(m[1]||m[2]||m[3]);
const A={'어린이(8)':8,'소년(13)':13,'청년(25)':25,'중년(45)':45,'노년(66)':66},KID=/아이|소년|소녀|어린|꼬마|동자|사미|아기/,OLD=/노인|노파|늙은|할머니|할아버지|노승|할멈|원로|태상/,out={};let n=0,s=0;
for(const role of roles)for(const sex of['m','f']){const o={name:'가',role,sex,realm:1};if(rs(o).sex!==sex)continue;for(const[an,age]of Object.entries(A)){if(age<16!==KID.test(role)||OLD.test(role)&&age<60)continue;n++;const id=face({...o,age},null);if(!/^SIL/.test(id||''))continue;s++;const w=cls({...o,age},null,age),c=Object.keys(w).sort((a,b)=>w[b]-w[a])[0],q=c+' '+(sex==='f'?'여':'남')+' '+an;(out[q]=out[q]||[]).push(role)}}
console.log('역할',roles.size,'짝',n,'실루엣',s);for(const[q,l]of Object.entries(out).sort((a,b)=>b[1].length-a[1].length))console.log(q,l.length,l.slice(0,9).join(', '));
