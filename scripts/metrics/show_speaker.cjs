// 이름판 검사: 장면이 말하게 한 사람과 화면(src/ui/core.js dlg)이 이름판에 띄울 사람이 같은지 견준다.
// 쓰는 법: node scripts/metrics/show_speaker.cjs tests/checks/check_tone.cjs   (장면을 돌리는 검사 도구를 넘기면 그 도구가 그리는 장면을 다 본다)
//          node scripts/metrics/show_speaker.cjs tests/checks/check_evledger.cjs bonds --seconds 40
// 앞 서술에 다른 사람이 나오고 지문이 비어 있으면 화면은 그 사람 말로 읽는다. 지문에 말하는 사람을 주어로 한 몸짓을 넣어 고친다.
// 어림이다: 역할로 부르는 사람(떠돌이, 교두님)은 이름과 달라 잘못 걸릴 수 있다.
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), Mod = require('node:module');
process.chdir(path.join(__dirname, '..', '..'));
const target = path.resolve(process.argv[2] || 'tests/checks/check_tone.cjs'); process.argv.splice(1, 2, target);
function hook() {
const L = fs.readFileSync('src/ui/core.js', 'utf8').split(/\r?\n/);
const a=L.findIndex(x=>x.startsWith('const SPK_ROLES')),b=L.findIndex((x,i)=>i>a&&x.startsWith('function dlg('));let e=b;while(L[e]!=='}')e++;
const spk=vm.runInNewContext('(()=>{'+L.slice(a,e+1).join('\n')+';return dlg;})()',{});
const S=LIFE.ACT,r0=S.render,bad=new Map();let N=0,miss=0;
S.render=(c,beats)=>{const arr=[].concat(typeof beats==='function'?beats(c):beats||[]).map(x=>{if(typeof x==='function')x=x(c);if(Array.isArray(x)&&typeof x[2]==='function'){x=x.slice();x[2]=x[2](c);}return x;});
 const out=r0(c,arr);try{const names=Object.values(c.cast||{}).map(n=>n&&n.name).filter(Boolean);const m=c.cast&&(c.cast[c.main||'n']||Object.values(c.cast)[0]);
 const x={names:['주인공',...names],last:m&&m.name,first:m&&m.name,cnt:{n:0},alias:{},seq:[]};spk(out,x);
 const exp=arr.filter(q=>Array.isArray(q)&&q[0]!=='nar'&&q[2]).map(q=>q[0]);if(exp.length!==x.seq.length)return out;
 exp.forEach((k,i)=>{N++;const got=x.seq[i];if(!got){miss++;return;}const ok=k==='me'?got==='나':[c.label[k],c.cast[k]&&c.cast[k].name,c.cast[k]&&c.cast[k].role].filter(Boolean).some(z=>z===got||z.endsWith(got)||got.endsWith(z));
  if(!ok){let t=-1,z=-1;for(let q=0;q<arr.length;q++)if(Array.isArray(arr[q])&&arr[q][0]!=='nar'&&arr[q][2]&&++z===i){t=q;break;}const pv=arr[t-1],ps=pv?String(Array.isArray(pv)?pv[1]||pv[2]:pv):'';const key=ps.slice(-60)+'#'+(arr[t][1]||'')+'#'+k;if(!bad.has(key))bad.set(key,'] '+k+'→'+got+' «'+ps.slice(-60)+'» '+(arr[t][1]||'-')+' "'+String(arr[t][2]).slice(0,28));}});}catch(e){bad.set('ERR '+e.message,'ERR '+e.message);}return out;};
process.on('exit',()=>{const u=new Map();for(const v of bad.values()){const q=v.slice(v.indexOf('] ')+2);if(!u.has(q))u.set(q,v);}console.log('말 '+N+', 이름판 없음 '+miss+', 틀림(갈래) '+u.size);if(!process.env.QUIET)for(const v of [...u.values()].slice(0,+process.env.MAXN||60))console.log(' ',v);});
}
global.__speakerHook = hook;
const m = new Mod(target, module); m.filename = target; m.paths = Mod._nodeModulePaths(path.dirname(target));
m._compile(fs.readFileSync(target, 'utf8').replace('LIFE.init();', 'LIFE.init();__speakerHook();'), target);
