// 하위 경로에서 끝 슬래시가 없어도 데이터 경로가 유지되어야 한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
const landing = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
const land = [...landing.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes('location.replace'));
assert(land, 'public entry must redirect to V2');
for (const [pathname, search, hash, expected] of [
  ['/muhyub', '?seed=42', '#start', '/muhyub/v2/index.html?seed=42#start'],
  ['/muhyub/', '', '', '/muhyub/v2/index.html'],
  ['/muhyub/index.html', '', '', '/muhyub/v2/index.html'],
  ['/', '', '', '/v2/index.html'],
]) {
  let redirected;
  vm.runInNewContext(land[1], { URL, location: { origin: 'https://example.com', pathname, search, hash, replace: v => { redirected = v; } } });
  assert.equal(redirected, expected, pathname);
}
assert(/<base href="..\/">/.test(html), 'V2 base must refer to repository root');
const guard = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(m => m[1].includes('location.pathname'));
assert(guard, 'restore the subpath redirect before loading relative scripts');
assert(guard.index < html.indexOf('<script src='));
for (const [pathname, search, hash, expected] of [
  ['/muhyub/v2', '?seed=42', '#start', '/muhyub/v2/?seed=42#start'],
  ['/muhyub/v2/', '?seed=42', '#start', null],
  ['/muhyub/v2/index.html', '', '', null],
  ['/v2/index.html', '', '', null],
]) {
  let redirected = null;
  vm.runInNewContext(guard[1], { location: { pathname, search, hash, replace: url => { redirected = url; } } });
  assert.equal(redirected, expected, pathname);
  const resolved = new URL('src/data/world/factions.js', new URL('../', 'https://example.com' + (redirected || pathname)));
  if (pathname.startsWith('/muhyub')) assert.equal(resolved.pathname, '/muhyub/data/factions.js');
}
// 시작 설정은 숨긴다: 보이는 버튼·안내 없이 [ 키로만 연다(사용자 결정 2026-11-30)
assert(!html.includes('id="startSettings"') && !/>\s*시작 설정\s*</.test(html.replace(/<h2>시작 설정<\/h2>/, '')), 'start settings must have no visible entry');
assert(/e\.code === 'BracketLeft'[\s\S]{0,200}showCustom\(\)/.test(html), 'the [ key must open the start settings dialog');
assert(html.includes('role="switch"'), 'unlocked options must be keyboard-accessible controls');
// 배포 뒤 옛 엔진이 캐시에서 섞이지 않게 로컬 스크립트는 모두 ?v= 버전을 단다(node scripts/maintenance/stamp.js)
for (const [, src] of html.matchAll(/<script src="((?:data|engine|ui|art)\/[^"]+)"/g)) assert(/\?v=\w+$/.test(src), `missing cache stamp: ${src}`);
console.log('startup: public root and V2, 8 URL cases, hidden settings via [, accessible option controls passed');
