// 하위 경로에서 끝 슬래시가 없어도 데이터 경로가 유지되어야 한다.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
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
assert(html.includes('id="startSettings"'), 'start settings must have a visible entry');
assert(html.includes("$('startSettings').onclick = showCustom"), 'start settings must open the existing dialog');
assert(html.includes('role="switch"'), 'unlocked options must be keyboard-accessible controls');
console.log('startup: 4 URL cases, visible settings, accessible option controls passed');
