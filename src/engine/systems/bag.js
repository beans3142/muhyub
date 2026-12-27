// 가방(LIFE.BAG): 산 것, 받은 것, 주운 것을 두고 골라 쓰거나 건넨다. 설계: docs/design/systems/v2-economy.md 4절.
//   add(P, 물건 열쇠|{…}, from) · list(P, 거르는 함수?) · get(P, id) · take(P, id) · use*(P, id)
//   물건 { id, g(GOODS 열쇠), n, tags, q(품), y, from } + worn 차고 있다 · broken 부러지거나 해졌다 · hot 임자가 찾는 물건 · sect 문파의 낙인 · job 맡은 짐
// 영약(P.pills)과 보물(P.treasures)은 다른 사건들도 읽고 쓴다. 두 벌로 갖고 있으면 어긋나므로 영약은 P.pills를 그대로 가방의 칸으로 쓰고,
// 보물은 볼 때마다 이름 목록과 맞춘다(sync). 옛 저장은 처음 볼 때 이렇게 옮겨 담긴다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const BAG = LIFE.BAG = {}, I = () => LIFE._in, GD = () => G.GOODS || {};
const byName = n => { for (const x of Object.values(GD())) if (x.n === n) return x; return null; };
const store = P => { if (!P.bag) P.bag = { no: 0, items: [] }; return P.bag; };
const newId = P => 'b' + (++store(P).no);
const WORD = [[/검/, '검'], [/도/, '도'], [/창|극/, '창'], [/봉|곤/, '봉'], [/권|장|지|조|각|금나/, '수투'], [/비|암기/, '비도'], [/편/, '채찍'], [/궁/, '활'], [/부/, '도끼'], [/선/, '철선']];
// 내 손에 맞는 병기 이름: 주무공의 갈래를 따른다
BAG.arm = P => { const m = (I().mainArt && I().mainArt(P)) || (P.arts || []).find(a => a.def && a.def.role === '공격'), k = m && m.def && m.def.role !== '심법' ? m.def.k || '' : ''; const r = WORD.find(x => x[0].test(k)); return r ? r[1] : '검'; };
BAG.name = (P, g) => { const x = typeof g === 'string' ? GD()[g] : g; const n = x.n.replace('{w}', BAG.arm(P)); return x.id === 'myeong' ? `이름난 장인의 ${BAG.arm(P)}` : n; };
// 병기 그림은 이름 끝의 병기 낱말을 따른다(「운철 도 「이름」」처럼 붙은 이름은 떼고 본다). 검과 갈래를 알 수 없는 이름은 물건에 적힌 그림을 쓴다
const ARM_ART = [[/비도$|암기$/, 'w_bido'], [/수투$|장갑$/, 'w_sutu'], [/철선$/, 'w_seon'], [/도끼$/, 'w_bu'], [/채찍$|편$/, 'w_pyeon'], [/도$/, 'w_do'], [/창$/, 'w_chang'], [/봉$|곤$/, 'w_bong'], [/활$|궁$/, 'w_gung']];
// 물건 목록(GOODS)에 없는 보물과 짐의 그림
const OLD_ART = { '가시 속갑': 'gasigap', '냉옥 좌대': 'naengok', 화섭자: 'hwaseopja', 만년한철: 'wanniantie', 운철: 'wanniantie', '봉인한 궤짝': 'gwejjak' };
// 이름난 약이 아니면 품을 따른다. 화면이 이름으로 먼저 찾아보고(itemArt) 없을 때 쓴다(alt)
BAG.PILL_ART = { 최하품: 'pill_1', 하품: 'pill_1', 중품: 'pill_2', 상품: 'pill_3', 극품: 'pill_4', 내단: 'naedan' };
BAG.pic = (n, d) => { const arm = d.use === 'arm' && ARM_ART.find(x => x[0].test(String(n).replace(/\s*「.*$/, ''))); return { art: arm ? arm[1] : d.art || OLD_ART[n] || null, alt: BAG.PILL_ART[d.id === 'pill' ? d.g : ''] || null, ch: d.ch || null }; };
const PILLT = ['영약'];
const pillView = (P, x) => { if (!x.id) x.id = newId(P); if (!x.n) x.n = LIFE.pillName(P, x.g); const d = byName(x.n); return { id: x.id, g: d ? d.id : 'pill', n: x.n, tags: d ? d.tags : PILLT.concat(['상품', '극품', '내단'].includes(x.g) ? ['귀함'] : []), q: x.g, y: x.y, from: x.from, hot: x.hot, sect: x.sect, paid: x.paid, pill: x }; };
// 옛 이름만 있는 보물과 병기의 뜻풀이
const OLD = { '가시 속갑': ['갑옷', '귀함'], '냉옥 좌대': ['귀함'], 만년한철: ['병기', '귀함'], 운철: ['병기', '귀함'], 화섭자: ['흔함'], 진천뢰: ['병기', '귀함'] };
BAG.def = it => GD()[it.g] || { id: it.g, n: it.n, tags: it.tags, p: it.g === 'pill' ? ({ 최하품: 3, 하품: 7, 중품: 95, 상품: 1600, 극품: 30000, 내단: 1800 }[it.q] || 7) : ({ 상품: 1500, 극품: 20000 }[it.q] || 60), lane: 'local', g: it.q, use: it.g === 'pill' ? 'pill' : null, d: '' };

BAG.sync = function (P) {
  const b = store(P), items = b.items;
  // 보물: 다른 사건이 이름 목록에 더하거나 뺀 것을 따라간다
  const want = {}; for (const t of P.treasures || []) { const n = typeof t === 'string' ? t : t && t.n; if (n) want[n] = (want[n] || 0) + 1; }
  for (let k = items.length - 1; k >= 0; k--) { const x = items[k]; if (!x.tr) continue; if (want[x.n] > 0) want[x.n]--; else items.splice(k, 1); }
  for (const n of Object.keys(want)) for (let k = 0; k < want[n]; k++) { const d = byName(n), t = (G.TREASURES || []).find(x => x.n === n); items.push({ id: newId(P), g: d ? d.id : 'old', n, tags: d ? d.tags : OLD[n] || ['귀함'], q: d ? d.g : t ? t.q : '중품', y: P.year, from: '전에 얻은 것', tr: 1 }); }
  // 병기: P.weapon이 정본이다. 싸움에서 얻거나 부러지거나 빼앗긴 것을 가방에 옮긴다
  const w = items.find(x => x.worn && x.lv != null), lv = P.weapon || 0;
  if (w && lv < w.lv) { if (P.flags.lostBlade && P.flags.lostBlade.y >= P.year - 1 && !P.flags.lostBlade.bag) { P.flags.lostBlade.bag = 1; items.splice(items.indexOf(w), 1); } else { w.worn = false; w.broken = P.year; } }
  if (lv > 0 && (!w || lv > w.lv)) { if (w) w.worn = false; const g = [null, 'myeong', 'bogeom', 'sinbyeong'][lv]; items.push({ id: newId(P), g, n: ['', '손에 익은 ', '보검이라 불리는 ', '이름 있는 '][lv] + BAG.arm(P), tags: GD()[g].tags, q: GD()[g].g, y: P.year, from: '전에 얻은 것', worn: true, lv }); }
  // 속갑: 얻은 것은 flags.armor로만 남아 있었다
  if (P.flags.armor && !items.some(x => x.worn && GD()[x.g] && GD()[x.g].use === 'mail')) { const t = items.find(x => x.n === '천잠보의'); if (t) t.worn = true; else items.push({ id: newId(P), g: 'swaeja', n: '품에 받쳐 입은 속갑', tags: ['갑옷', '귀함'], q: '중품', y: P.year, from: '전에 얻은 것', worn: true }); }
  return b;
};
BAG.list = function (P, f) { const b = BAG.sync(P), l = (P.pills || []).map(x => pillView(P, x)).concat(b.items); return f ? l.filter(f) : l; };
BAG.get = (P, id) => BAG.list(P).find(x => x.id === id) || null;
BAG.has = (P, g) => BAG.list(P).some(x => x.g === g && !x.broken);

BAG.add = function (P, g, from, o = {}) {
  const d = typeof g === 'string' ? GD()[g] : null, b = BAG.sync(P);
  if (typeof g === 'string' && !d) throw Error('없는 물건: ' + g);
  if (d && d.use === 'pill') { const x = Object.assign({ id: newId(P), g: d.g, from, y: P.year, n: d.n }, o); (P.pills = P.pills || []).push(x); return pillView(P, x); }
  if (o.pillG) { const x = { id: newId(P), g: o.pillG, from, y: P.year, n: o.n, sect: o.sect }; (P.pills = P.pills || []).push(x); return pillView(P, x); }
  const it = Object.assign({ id: newId(P), g: d ? d.id : g.g || 'old', n: d ? BAG.name(P, d) : g.n, tags: (d || g).tags || [], q: (d ? d.g : g.q) || '하품', y: P.year, from }, d ? {} : g, o);
  if (d && d.lv != null) it.lv = d.lv;
  if (d && d.tr) { it.tr = 1; it.n = d.n; P.treasures = (P.treasures || []).concat(d.n); }
  b.items.push(it); return it;
};
// 꺼낸다. 차고 있던 것이면 몸에서도 벗는다
BAG.take = function (P, id) {
  const it = BAG.get(P, id); if (!it) return null;
  if (it.pill) { P.pills.splice(P.pills.indexOf(it.pill), 1); return it; }
  if (it.worn) off(P, it);
  const b = store(P); b.items.splice(b.items.indexOf(it), 1);
  if (it.tr) { const k = (P.treasures || []).findIndex(t => (typeof t === 'string' ? t : t && t.n) === it.n); if (k >= 0) { P.treasures = P.treasures.slice(); P.treasures.splice(k, 1); } }
  return it;
};
function off(P, it) { it.worn = false; if (it.lv != null) P.weapon = 0; else { P.flags.armor = false; delete P.flags.armorK; } }
BAG.off = off;
BAG.wear = function (P, it) {
  const d = BAG.def(it), mail = d.use === 'mail'; if (it.broken || !(mail || it.lv != null)) return false;
  for (const x of store(P).items) if (x !== it && x.worn && (mail ? BAG.def(x).use === 'mail' : x.lv != null)) x.worn = false;
  it.worn = true; if (mail) { P.flags.armor = true; P.flags.armorK = d.k || 0.4; } else { P.weapon = it.lv; P.flags.sharp = Math.max(P.flags.sharp || 0, it.y || 0); }
  return true;
};
// 지금 쓸 수 있는가, 단추에 적을 말
BAG.verb = function (P, it) {
  const d = BAG.def(it);
  if (it.job || it.broken) return null;
  if (it.pill) return '먹는다';
  if (d.use === 'heal') return (P.wounds || []).length ? '상처에 쓴다' : null;
  if (d.use === 'cure') return P.poison > 0 ? '삼킨다' : null;
  if (d.use === 'mend') return (P.wounds || []).length ? '달여 마신다' : null;
  if (d.use === 'side') return '먹는다';
  if (d.use === 'arm') return it.worn ? null : '몸에 찬다';
  if (d.use === 'mail') return it.worn ? '벗어 둔다' : '받쳐 입는다';
  if (d.use === 'read') return it.read || (P.traits || []).some(t => t.n === '문맹') ? null : '읽는다';
  if (d.use === 'hone') return P.weapon >= 1 && P.flags.sharp !== P.year ? '날을 세운다' : null;
  return null;
};
BAG.use = function* (P, id, how) { // how: 간직한 영약 장면에서 고른 길(src/engine/activities/teach.js)
  const i = I(), it = BAG.get(P, id); if (!it) return false;
  const v = BAG.verb(P, it), d = BAG.def(it), J = i.J, say = (t, k) => i.say(P, t, k || 'act', P.month);
  if (!v) { say(`${J(it.n, '을를')} 꺼냈다가 도로 넣었다. 지금은 쓸 데가 없다.`, 'muted'); return false; }
  // 가짜는 써 보아야 드러난다
  if (it.fake && (it.pill || d.use === 'side')) { BAG.take(P, id); say(`${J(it.n, '을를')} 먹었다. 이틀을 기다려도 아랫배에서는 물소리만 났다. 남은 부스러기를 물에 띄워 보니 먹물 같은 것이 풀려 나왔다.`, 'ng'); return true; }
  if (it.fake && it.lv != null) { it.fake = 0; it.broken = P.year; it.lv = Math.min(it.lv, 1); say(`${J(it.n, '을를')} 차고 나가 마른 대나무를 베었다. 대나무는 멀쩡하고 날이 주먹만큼 떨어져 나갔다. 끊어진 자리가 엿처럼 검고 푸석했다.`, 'ng'); return true; }
  if (it.pill) {
    BAG.take(P, id);
    const side = ((G.PILLS || []).find(x => x.n === it.n) || {}).side || ((G.HERBS || []).find(h => (h.ages || []).some(a => a[1] === it.n)) || {}).side;
    // 깨진 단전은 공청석유 같은 것으로만 다시 붙는다. 그 전에는 먹은 약 기운이 고이지 않는다
    if (P.flags.crippled) {
      if (side && /단전/.test(side.cure || '')) { P.flags.crippled = false; for (const k of ['단전 파괴', '폐공']) i.loseTrait(P, k); say(`「${it.n}」의 기운이 깨진 단전 자리로 스며들었다. 사흘 밤낮을 앓고 나서야 아랫배에 아주 작은 온기가 다시 고였다.`, 'big'); }
      else { say(`「${it.n}」${J(it.n, '을를').slice(it.n.length)} 먹었지만 기운이 고일 자리가 없었다. 약 기운이 깨진 단전을 그대로 빠져나갔다.`, 'ng'); return true; }
    }
    yield* i.eatPill(P, it.q, Object.assign({ name: it.n, fromStash: true }, how)); return true;
  }
  if (d.use === 'heal') { BAG.take(P, id); i.treatWound(P, 0.5, it.g === 'hosim' ? '호심단을 물에 풀어 마셨다. 가슴에 걸려 있던 것이 조금 내려갔다.' : '금창약을 뿌리고 새 천으로 감았다. 이를 악물 만큼 따가웠다. 이튿날 진물이 멎었다.'); return true; }
  if (d.use === 'mend') { BAG.take(P, id); i.treatWound(P, 0.35, '동충하초를 닭과 함께 하루 내 고았다. 국물을 비우고 이틀을 내리 잤다. 일어나 보니 다친 데가 덜 당겼다.', { deep: true }); return true; }
  if (d.use === 'cure') { BAG.take(P, id); P.poison = 0; say('해독단을 씹어 삼켰다. 시커먼 것을 한 번 토하고 나자 손끝에 감각이 돌아왔다.', 'ok'); return true; }
  if (d.use === 'side') { BAG.take(P, id); say(`${J(it.n, '을를')} 먹었다. 꽃향기가 사흘 동안 숨에서 났다.`); if (LIFE.AF) LIFE.AF.pillSide(P, it.n); return true; }
  if (d.use === 'arm') { const old = store(P).items.find(x => x.worn && x.lv != null); BAG.wear(P, it); say(old ? `${J(old.n, '을를')} 풀어 짐에 넣고 ${J(it.n, '을를')} 몸에 지녔다. 한동안은 손이 자꾸 옛 무게를 찾았다.` : `${J(it.n, '을를')} 몸에 지녔다. 걸을 때마다 무게가 느껴졌다.`); return true; }
  if (d.use === 'mail') { if (it.worn) { off(P, it); say(`${J(it.n, '을를')} 벗어 짐에 넣었다. 어깨가 가벼웠다.`); } else { BAG.wear(P, it); say(`옷 안에 ${J(it.n, '을를')} 받쳐 입었다. 숨을 크게 쉬면 가슴에 닿는다.`); } return true; }
  if (d.use === 'read') { it.read = P.year; i.grow(P, d.stat, 0.04); say({ byeongseo: '병서를 겨울 내 읽었다. 여백에 토를 단 사람은 셋째 장의 진을 두 번이나 비웃었다. 나는 네 번째 읽을 때에야 왜 비웃었는지 알았다.', sijip: '자기 전에 한 수씩 읽었다. 외우려고 한 적은 없는데 길을 걷다 보면 다음 구절이 먼저 나왔다.', gibo: '돌을 놓아 가며 끝까지 따라 두었다. 두다 만 마지막 판은 백이 던진 것이 아니라 흑이 일어선 것이었다.', uiseo: '그림을 보며 내 팔을 눌러 뼈를 찾았다. 어디를 묶으면 피가 멎는지 이제 손이 안다.' }[it.g] || `${J(it.n, '을를')} 다 읽었다.`, 'ok'); return true; }
  if (d.use === 'hone') { P.flags.sharp = P.year; it.used = (it.used || 0) + 1; if (it.used >= 3) BAG.take(P, id); say(it.used >= 3 ? '날을 세우고 나니 숫돌이 반으로 갈라졌다. 가운데가 닳을 만큼 닳아 있었다.' : '물을 묻혀 천천히 날을 밀었다. 엄지에 닿는 느낌이 달라졌다.'); return true; }
  return false;
};
// 소지품 화면에 보일 줄
BAG.rows = P => BAG.list(P).map(it => { const d = BAG.def(it), v = BAG.verb(P, it); return { id: it.id, it, k: it.pill ? '영약' : it.lv != null || d.ore ? '병기' : d.use === 'mail' ? '갑옷' : (it.tags || []).find(t => !['귀함', '흔함'].includes(t)) || '물건', n: it.n, verb: v, ...BAG.pic(it.n, d),
  d: [it.job ? `${it.job.toN} ${it.job.shop}에 전할 짐` : '', it.broken ? (d.use === 'mail' ? '해졌다' : '부러졌다') : '', it.worn ? '몸에 지니고 있다' : '', it.pill && LIFE.pillOver(P.realm, it.q) >= 1 ? '지금 내 그릇에는 세다' : '', d.d || (it.from && it.from !== '전에 얻은 것' ? `${it.from}에서 얻었다` : '')].filter(Boolean).join('. ') }; });
})(typeof window !== 'undefined' ? window : globalThis);
