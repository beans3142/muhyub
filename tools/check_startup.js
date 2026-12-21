// 하위 경로에서 끝 슬래시가 없어도 데이터 경로가 유지되어야 한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'v1', 'index.html'), 'utf8');
const guard = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes('location.pathname'));
assert(guard, 'restore the subpath redirect before loading relative scripts');
assert(guard.index < html.indexOf('<script src='));
for (const [pathname, search, hash, expected] of [
  ['/muhyub', '?seed=42', '#start', '/muhyub/?seed=42#start'],
  ['/muhyub/', '?seed=42', '#start', null],
  ['/muhyub/index.html', '', '', null],
  ['/', '', '', null],
]) {
  let redirected = null;
  vm.runInNewContext(guard[1], { location: { pathname, search, hash, replace: url => { redirected = url; } } });
  assert.equal(redirected, expected, pathname);
  const resolved = new URL('data/factions.js', 'https://example.com' + (redirected || pathname));
  if (pathname.startsWith('/muhyub')) assert.equal(resolved.pathname, '/muhyub/data/factions.js');
}
// 시작 설정은 숨긴다: 보이는 버튼·안내 없이 [ 키로만 연다(사용자 결정 2026-11-30)
assert(!html.includes('id="startSettings"') && !/>\s*시작 설정\s*</.test(html.replace(/<h2>시작 설정<\/h2>/, '')), 'start settings must have no visible entry');
assert(/e\.code === 'BracketLeft'[\s\S]{0,200}showCustom\(\)/.test(html), 'the [ key must open the start settings dialog');
assert(html.includes('role="switch"'), 'unlocked options must be keyboard-accessible controls');
// 배포 뒤 옛 엔진이 캐시에서 섞이지 않게 로컬 스크립트는 모두 ?v= 버전을 단다(node tools/stamp.js)
for (const [, src] of html.matchAll(/<script src="((?:data|engine|ui|art)\/[^"]+)"/g)) assert(/\?v=\w+$/.test(src), `missing cache stamp: ${src}`);
console.log('startup: 4 URL cases, hidden settings via [, accessible option controls passed');
