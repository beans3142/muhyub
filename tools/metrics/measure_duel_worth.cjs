// 갈래와 무공의 값이 같은 경지의 승률을 얼마나 옮기나. node tools/metrics/measure_duel_worth.cjs <저장소 경로> <판수> way1|way2|way3|q
// 균형을 맞추는 목표가 아니라, 한쪽이 무조건 이기거나 경지의 벽이 무너지는지를 보는 도구다(docs/phases/p38-handoff.md)
const path=require('path');const root=process.argv[2];global.window=global;const B=require(path.join(path.resolve(root),'v2/combat/engine/bout.js')),EN=B.energy;
const F=(r,o={})=>Object.assign({n:'무인',realm:r,stage:1,sty:'강',exp:.5,eye:1,weapon:'검',base:[1,1,1,1],emit:EN.emitOf(r,1)},o);
let seed=0;const run=(a,b)=>{const g=B.create({lethal:true,me:{...a},foes:[{id:'f1',...b}],seed:7919*++seed});let k=0;while(!g.over&&k++<400){if(B.waiting(g)==='me')B.act(g,B.autoChoice(g));else B.step(g)}return /승$/.test(g.over&&g.over.stage||'')};
const rate=(a,b,n)=>{let w=0;for(let i=0;i<n;i++){const f=i%2;if(run(f?b:a,f?a:b)!==!!f)w++}return (100*w/n).toFixed(0)};
const N=+process.argv[3]||400,R=(rs,a,b)=>rs.map(r=>r+':'+rate(F(r,a),F(r,b),N)).join(' ');
const Q={마공:{way:'마공',pur:70,forms:[{n:'마검',pow:.5,t:'공',weapon:'검',demonic:true}]},정종:{way:'정종',pur:95},사공:{way:'사공',pur:78},보통:{}};
const PF=[{n:'독장',pow:.5,t:'공',weapon:'독공',effects:['중독']}],NF=[{n:'장법',pow:.5,t:'공',weapon:'장'}],p={weapon:'독공',forms:PF},j={weapon:'장',forms:NF};
const q=(gi,t,s,e=0)=>({q:Math.max(-.24,Math.min(.55,.13*(gi+[-.36,0,.36][t]-1.4)+.018*(s-8.5)+e))});
const T={
way1:()=>console.log('마공 대 보통',R([1,2,3,4,5,6,7],Q.마공,Q.보통)),
way2:()=>console.log('마공 대 정종',R([1,2,3,4,5,6,7],Q.마공,Q.정종)),
way3:()=>{console.log('사공 대 정종',R([1,2,3,4,5,6,7],Q.사공,Q.정종));console.log('독공 대 보통',R([1,2,3,4,5,6,7],p,j))},
q:()=>{console.log('일류 상 대 하',R([3,4],q(2,2,9),q(2,0,9)));console.log('이웃 등급',R([2,3,4],q(2,1,9),q(1,1,9)),'상승 대 일류',R([4,5],q(3,1,9),q(2,1,9)));
console.log('늦은 무공 6성',R([3,4],q(2,1,6,-.09),q(2,1,6)),'대성',R([3,4],q(2,1,12,.09),q(2,1,12)));console.log('이류 상승 6성 대 일류 초입',rate(F(2,q(3,1,6)),F(3,{stage:0}),N));console.log('신공 대성 아래 경지 대 위(보통)',[3,4,5].map(r=>rate(F(r,q(5,1,12)),F(r+1,{stage:0,emit:EN.emitOf(r+1,0)}),N)).join(' '))}};
T[process.argv[4]]();
