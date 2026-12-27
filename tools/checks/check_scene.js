// 장면은 현재 공개된 기록과 선택지만 보여 주고 인물의 숨은 의도는 읽지 않는다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync(require('node:path').join(__dirname,'../../v2/index.html'),'utf8');
const match = html.match(/function sceneState\(P, current\) \{[\s\S]*?\n\}/);
assert(match, '장면에 표시할 공개된 사건 모델 필요');
const ctx = vm.createContext({plain: s => String(s), portrait: () => 'A14', npcFace: () => 'A23', nameText: () => '주인공', auraOf: () => ''});
vm.runInContext(match[0], ctx);
const state = (p,c) => {ctx.p=p;ctx.c=c;return vm.runInContext('sceneState(p,c)',ctx);};
const p={log:[{lines:[{t:'지나간 이야기',m:1},{t:'현재 이야기',m:2}]}],month:2,bonds:[]};
assert.equal(state(p,null).lines[0].t,'현재 이야기');
assert.equal(state(p,{type:'ask',face:'A23',q:{ask:'이번 달',text:'무엇을 할까?'}}).face,'A23');
assert.equal(state(p,{type:'res',r:{face:'A14',lines:[{t:'결과'}]}}).kind,'res');
assert.equal(state(p,{type:'ask',q:{who:{name:'대화 상대'}}}).people.length,2, '단독 대화 상대와 주인공 표시');
assert.equal(state(p,{type:'ask',q:{people:[{name:'중매쟁이'},{name:'상대'}]}}).people.length,2, '중매쟁이와 상대 모두 장면에 표시');
assert(!html.includes('esc(P.saga.def.n)'), '진행 전 숙명 제목 노출 제거');
assert.match(html,/aria-controls="feed"/,'기록 토글의 접근성 연결');
console.log('scene checks passed');
