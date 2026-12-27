const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..', '..');
const ctx = { window: null, npcFace: () => 'ordinary', esc: s => String(s).replace(/[&<>"']/g, '') };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['src/data/characters/cast-portraits.js', 'src/data/characters/cast-wear.js', 'src/ui/cast-visuals.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const ui = ctx.V2_CAST_UI;
assert.equal(Object.keys(ctx.V2_CAST_PORTRAITS).length, 37);
assert.equal(Object.keys(ui.themes).length, 37);
const p = { v2: {}, year: 1513, bonds: [] };
assert.equal(ctx.npcFace({ name: '당소미', v2id: 'pr_dang_somi' }, p), 'V2_dangsomi_s1');
assert.equal(ctx.npcFace({ name: '위소청' }, { ...p, year: 1505 }), 'V2_wisocheong_s0');
assert.equal(ctx.npcFace({ name: '위소청' }, { ...p, year: 1560 }), 'V2_wisocheong_s4');
assert.equal(ctx.npcFace({ name: '단목휘' }, { ...p, year: 1617 }), 'V2_danmokhwi_s4');
assert.equal(ctx.npcFace({ name: '단목휘' }, { ...p, year: 1597 }), 'V2_danmokhwi_s3');
assert.equal(ctx.npcFace({ name: '원각' }, { ...p, year: 1570 }), 'V2_wongak_s4');
assert.equal(ctx.npcFace({ name: '신도겸' }, { ...p, year: 1513 }), 'V2_sindogyeom_s3');
assert.equal(ctx.npcFace({ name: '아무개' }, p), 'ordinary');
assert.equal(ctx.npcFace({name:'단목휘',age:8},{...p,year:ctx.V2_CAST_PORTRAITS['단목휘'].born+8}), 'V2_danmokhwi_s0');
assert.equal(ctx.npcFace({ name: '위소청', disguise: true }, p), 'ordinary');
assert.equal(ctx.npcFace({ name: '위소청' }, { year: 1513 }), 'ordinary');
assert.match(ui.name('위소청'), /lead-name.*plum/s);
assert.match(ui.name('설빙화'), /lead-name.*ice/s);
assert.doesNotMatch(ui.name('나', true), /lead-name/);
assert.doesNotMatch(ui.name('평범한 행인'), /lead-name/);
// Exercise the game's actual dialogue renderer, rather than only its theme helper.
const gameHtml = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8');
ctx.plateName = n => n;
ctx.plain = s => s.replace(/<[^>]*>/g, '');
vm.runInContext(gameHtml.slice(gameHtml.indexOf('function vnWrap(html)'), gameHtml.indexOf('const SAY_TONE')), ctx);
assert.match(vm.runInContext(`vnWrap('<span class="dq" data-spk="설빙화"><span class="dqt">기다리세요.</span></span>').html`, ctx), /lead-name motif-ice/);
assert.doesNotMatch(vm.runInContext(`vnWrap('<span class="dq me" data-spk="위소청"><span class="dqt">내 이름이다.</span></span>').html`, ctx), /lead-name/);
assert.ok(gameHtml.includes('src/ui/cast-visuals.js?v='));
assert.ok(gameHtml.includes('src/ui/cast-visuals.css?v='));
let images = 0, people = 0;
for (const [name, c] of Object.entries(ctx.V2_CAST_PORTRAITS)) {
  if (c.stages.length) people++;
  for (const [, id] of c.stages) {
    assert.ok(fs.existsSync(path.join(root, 'assets/chars', id + '.png')), name + ' body');
    assert.ok(fs.existsSync(path.join(root, 'assets/thumbs', id + '.webp')), name + ' thumb');
    images++;
  }
}
assert.equal(people, 37);
assert.equal(images, 161);
console.log(`cast visuals passed: 37 themes, ${people} illustrated leads, ${images} complete image pairs; ages, partial sets, peers, disguises, v1 fallback`);
