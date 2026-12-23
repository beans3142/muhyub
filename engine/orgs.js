// 26단계 세력의 체제(docs/p26-orgs.md, data/orgforms.js). LIFE.ORG
// 소속한 세력에는 형태(대문파·중소 문파·사파 문파·세가·마교·산채·개방·표국…)가 있고, 형태가 기관과 그 수장, 돈벌이,
// 안에서의 평판, 승진 방식, 다른 세력과의 교류를 정한다. 기관 수장은 이름 있는 사람이고 해가 가도 같은 사람이다.
// 한 해에 하나: 맡은 기관의 일(수련·당번), 세력의 돈벌이 일, 같은 편 세력과의 교류, 자리 다툼. 결과는 작게, 평판과 정으로 쌓인다.
(function () {
const ORG = LIFE.ORG = {};
const G = typeof window !== 'undefined' ? window : globalThis;
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
// 같은 결과 줄을 한 생에 되풀이하지 않는다. 다 쓴 뒤에야 다시 돈다
const fresh = (P, k, l) => { const u = P._orgFresh || (P._orgFresh = {}), seen = u[k] || (u[k] = []); let c = l.filter(x => !seen.includes(x)); if (!c.length) { seen.length = 0; c = l; } const t = pk(P, c); seen.push(t); return t; };
const J = (w, p) => I().J(w, p);
// '창고를 지킨다' → '창고를 지키는'('지킨는 일' 막음, 2026-12-04 QA)
const jobAdn = j => /는다$/.test(j) ? j.replace(/는다$/, '는') : j.replace(/(.)다$/, (m, c) => { const k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k % 28 === 4 ? String.fromCharCode(c.charCodeAt(0) - 4) + '는' : c + '는'; });
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 대응 층의 수가 장면의 결말이면(route own) 바탕 길의 결과·값은 치르지 않는다(engine/bondev.js rpOwn 설명, 4차 검수 p10)
const rpOwn = (P, labs, ch) => !!(LIFE.BE && LIFE.BE.rpOwn && LIFE.BE.rpOwn(P, labs, ch));

// ---------- 형태와 기관 ----------
const WEAPON = { 검: ['검각', '검주'], 도: ['도각', '도주'], 권: ['권각', '권주'], 장: ['장각', '장주'], 창: ['창각', '창주'], 봉: ['봉각', '봉주'] };
function weaponOf(f) {
  const k = (f && f.style && f.style.kinds) || {};
  let best = null; for (const w of Object.keys(WEAPON)) if (k[w] && (!best || k[w] > k[best])) best = w;
  return best || (f && f.rel === '불' ? '권' : '검');
}
function formKey(f) { return G.orgFormOf ? G.orgFormOf(f) : 'mid'; }
function formOf(f) { return (G.ORG_FORMS || {})[formKey(f)] || null; }
ORG.formOf = formOf; ORG.formKey = formKey;
// 기관 목록: {병}을 사문의 병기로 채우고, 불가 문파의 병기 전각은 나한당으로
function insts(f, F) {
  F = F || formOf(f); if (!F) return [];
  const w = WEAPON[weaponOf(f)];
  return F.inst.map(x => {
    if (x.kind !== 'arms') return x;
    if (f && f.rel === '불') return Object.assign({}, x, { n: '나한당', head: '당주' });
    return Object.assign({}, x, { n: x.n.replace('{병}각', w[0]), head: x.head.replace('{병}주', w[1]) });
  });
}
ORG.insts = insts; ORG.weaponOf = weaponOf;
const instOf = (f, id) => insts(f).find(x => x.id === id);

// ---------- 수장(이름 있는 사람, 해가 가도 같은 사람) ----------
// 경지는 세력의 위상과 기관의 무게로 정한다. 같은 소속의 아는 사람(사형·사숙)이 자리에 앉아 있기도 하다
function headBand(f, x) {
  const pr = Math.min(3, Math.max(1, f.prestige || 1)), heavy = ['elder', 'law', 'arms', 'lib'].includes(x.kind) ? 1 : 0;
  const lo = Math.min(6, 1 + pr + heavy), hi = Math.min(6, lo + 1);
  return ['bandit', 'escort', 'guard', 'info'].includes(formKey(f)) ? [Math.max(1, lo - 1), hi - 1] : [lo, hi];
}
function castOf(P, f) { const c = P.orgCast || (P.orgCast = {}); return c[f.id] || (c[f.id] = { heads: {}, news: {} }); }
function head(P, f, x) {
  const c = castOf(P, f); let n = c.heads[x.id];
  if (n && n.me && !(P.member && P.member.fid === f.id && P.member.instHead === x.id)) n = null; // 내가 앉았던 자리 표시({me})는 내가 그 자리를 떠나면 비운다(2026-12-09 검사: 자리 표시가 사람으로 인연에 올라 rels 없는 인연이 생겨 멈췄다)
  if (n && n.alive !== false) return n;
  const i = I(), b = headBand(f, x);
  // 비어 있으면 같은 소속의 아는 사람 가운데 그릇이 되는 이가 먼저 앉는다
  // 이야기가 자리를 정해 둔 사람(v2 고정 인물: 가주·장로·직계 후계)과 수장·원로는 기관장으로 다시 앉히지 않는다(2026-12-14 사용자: 가주 당구가 「사천당가 무사대 대주」로 떴다)
  const mine = P.bonds.find(o => o.alive !== false && o !== P && !o.v2id && !o.legend && !o.saga && !/가주|장문|교주|방주|맹주|련주|태상|원로|소가주/.test(o.role || '') && (o.fid === f.id || o.org === f.n) && (o.realm || 0) >= b[0] && !o.instHead && (o.age || 0) >= 30 && !(o.rels || []).some(r => ['배우자', '자식', '아버지', '어머니'].includes(r)));
  if (mine) n = mine;
  else {
    n = i.makeNpc(P, x.head, [b[0] - P.realm, b[1] - P.realm], { band: b, keep: true, martial: true, clanF: f.lad === 'clan' ? f : null });
    n.age = 42 + Math.floor(P.R() * 24); n.org = f.n; n.fid = f.id;
    if (P.member && P.member.fid === f.id && LIFE.sectKinName) LIFE.sectKinName(P, n, '장로'); /* 내 사문의 기관장은 장로 배분의 도호·법명으로(2026-12-14) */
  }
  const was = c.heads[x.id] && !c.heads[x.id].me ? c.heads[x.id] : null;
  n.instHead = x.id; n.title = `${f.n} ${x.n} ${x.head}`; if (!mine) n.role = `${x.n} ${x.head}`;
  c.heads[x.id] = n;
  if (was && was !== n && P.member && P.member.fid === f.id) say(P, `${f.n} ${x.n}의 자리가 바뀌었다. ${was.alive === false ? `${was.name}의 뒤를 이어 ` : ''}${J(n.name, '이가')} ${J(x.head, '이가')} 되었다.${mine ? ` ${(mine.rels || []).length ? `내가 아는 ${(mine.rels || [])[0]}이다.` : ''}` : ''}`, 'bond');
  return n;
}
ORG.head = head;
// 처음 그 수장과 얽힐 때: 누구인지 한 줄로 소개하고 인연에 올린다
function touch(P, n, x, f) {
  const i = I();
  if (!P.bonds.includes(n)) { i.meet(P, n, '윗사람'); say(P, `${f.n} ${x.n}의 ${x.head} ${n.name}. ${x.does}. ${n.age >= 60 ? '머리가 센 노인이다.' : n.age >= 45 ? '마흔을 넘긴 무인이다.' : '아직 젊은 축이다.'}`, 'intro'); }
  n.met = P.year;
}

// ---------- 안에서의 평판 ----------
const ST_STEP = v => clamp(Math.floor(v / 20), 0, 4);
function stWord(P, f) { const F = formOf(f), m = P.member; return F ? F.st.words[ST_STEP(m && m.st != null ? m.st : 30)] : ''; }
ORG.stWord = stWord;
function st(P, d, why) {
  const m = P.member; if (!m) return; const f = I().facDef(m.fid), F = formOf(f); if (!F) return;
  const before = ST_STEP(m.st ?? 30); m.st = clamp((m.st ?? 30) + d, 0, 100); const after = ST_STEP(m.st);
  /* 문턱을 오르내릴 때마다 같은 줄이 되풀이됐다(2026-12-16 정독: 「성실한 사람으로 통한다」 세 번). 같은 평판은 몇 해 안에 다시 알리지 않는다 */
  const said = m.stSaid || (m.stSaid = {});
  if (after !== before && !(said[after] > P.year - 6)) { said[after] = P.year; say(P, `${why ? why + ' ' : ''}${f.n} 안에서 나는 이제 ${F.st.words[after]} 사람으로 통한다.`, after > before ? 'ok' : 'ng'); }
}
ORG.st = st;
// 승진 문턱: 다음 자리의 높이만큼 평판이 있어야 한다(life.js promote가 부른다)
ORG.promoteOk = function (P, next, len) {
  const m = P.member; if (!m || !formOf(I().facDef(m.fid))) return true;
  return (m.st ?? 30) >= Math.round(10 + 60 * next / Math.max(1, len - 1));
};
ORG.promoteBonus = P => { const m = P.member; return m ? ((m.st ?? 30) - 40) / 4 : 0; };

// ---------- 맡을 기관 고르기 ----------
function canIn(P, x) { const m = P.member; return (m.rank || 0) >= (x.rank || 0) && x.kind !== 'elder'; }
function* pickInst(P, f, again) {
  const m = P.member, l = insts(f).filter(x => canIn(P, x));
  if (!l.length) return;
  if (P.age < 14 || P.auto) {
    const kid = l.find(x => x.kind === 'train') || l.find(x => x.kind === 'guard') || l[0];
    const x = P.age < 14 ? kid : pk(P, l); m.inst = x.id; m.instY = P.year;
    if (P.age < 14) say(P, `어린 축은 ${x.n}에서 배운다. ${x.does}.`, 'muted');
    else say(P, `${f.n}의 ${J(x.n, '으로')} 갔다. ${x.does}.`, 'muted');
    return;
  }
  const hs = l.map(x => head(P, f, x));
  const text = again ? `${f.n}에서 맡은 일을 바꿀 수 있다는 말이 내려왔다. 지금은 ${(instOf(f, m.inst) || {}).n ? instOf(f, m.inst).n + '에' : '정해진 곳 없이'} 있다.` : `${f.n}의 일을 배울 곳을 정해야 한다. 어디서 일하느냐에 따라 만나는 사람과 맡는 일이 다르다.`;
  const ch = yield { ask: again ? '맡은 일을 바꾼다' : '일할 곳', text, month: P.month, _menu: 1, options: l.map((x, k) => [x.n, `${x.does} · ${x.head} ${hs[k].name}${P.bonds.includes(hs[k]) && hs[k].rels.length ? `(${hs[k].rels[0]})` : ''}`]).concat(again ? [['그대로 있는다', '']] : []) };
  if (again && ch >= l.length) return;
  const x = l[ch]; m.inst = x.id; m.instY = P.year;
  say(P, `${f.n}의 ${J(x.n, '으로')} 갔다.`, 'act'); touch(P, hs[ch], x, f);
}

// ---------- 사건 재료 ----------
// c: { f, F, x(내 기관), h(수장), inc(돈벌이), o(교류 상대 세력) }
const bump = (n, d) => { if (n) n.bond = clamp((n.bond || 0) + d, -100, 100); };
const merit = (P, d) => { P.merit = Math.max(0, (P.merit || 0) + d); };
const grow = (P, k, v) => I().grow(P, k, v * 0.04); // 사건 하나의 성장은 작게(남은 몫의 몇 %)
const KIND = {
  lib: [
    { t: '서고 당번', s: (P, c) => `${c.x.n} 당번이다. ${J(c.h.name, '이가')}${P.R() < 0.5 ? ' 책 먼지를 털라 하고는 자리를 비웠다' : ' 장부를 맞춰 보라 한다'}. 꽂힌 책 가운데 손때 묻은 한 권이 눈에 걸린다.`,
      o: [{ t: '맡은 일만 꼼꼼히 한다', go: function* (P, c) { st(P, 4); bump(c.h, 4); say(P, '해가 질 때까지 먼지를 털고 장부를 맞췄다. 다음 날 아침 ' + J(c.h.name, '이가') + ' 장부를 넘겨 보고 고개를 끄덕였다.', 'ok'); } },
        { t: '틈틈이 그 책을 읽는다', h: '이해', go: function* (P, c) { if (ok(P, '이해', 50)) { grow(P, '이해', 0.6); P.trigger = Math.max(P.trigger || 0, 1); say(P, '몇 장 넘기지 못했지만 한 구절이 머리에 박혔다.', 'ok'); } else say(P, '글자는 읽혔는데 뜻이 들어오지 않았다.', 'muted'); if (P.R() < 0.3) { st(P, -4); say(P, `${J(c.h.name, '이가')} 돌아와 펼쳐 둔 책을 말없이 덮었다.`, 'ng'); } } }] },
    { t: '빌려 간 비급', s: (P, c) => `${c.x.n} 장부에 빌려 간 지 반년이 넘은 비급이 하나 있다. 빌려 간 사람은 윗자리 사형이다. ${J(c.h.name, '이가')} 나더러 받아 오라 한다.`,
      o: [{ t: '찾아가 공손히 돌려 달라 한다', h: '언변', go: function* (P, c) { if (ok(P, '언변', 45)) { st(P, 5); bump(c.h, 5); say(P, '사형은 머쓱하게 웃고 책을 내주었다. "깜빡했다. 네가 고생이구나."', 'ok'); } else { st(P, 1); say(P, '사형은 아직 덜 읽었다며 문을 닫았다. 장부에는 "독촉함"이라고만 적었다.', 'muted'); } } },
        { t: `${'수장'}에게 그대로 아뢴다`, go: function* (P, c) { st(P, 2); say(P, `${J(c.h.name, '이가')} 혀를 차고 직접 받으러 갔다. 나는 이름만 올렸다.`, 'muted'); } }] },
    { t: '베껴 쓰는 일', s: (P, c) => `낡아 가는 구결집을 새로 베끼는 일이 내게 떨어졌다. 한 달은 붓만 잡아야 한다.`,
      o: [{ t: '한 획도 틀리지 않게 베낀다', h: '정교', go: function* (P, c) { grow(P, '학식', 0.5); if (ok(P, '정교', 45)) { st(P, 6); bump(c.h, 6); say(P, `한 달 뒤 ${J(c.h.name, '이가')} 새 책을 받아 들고 오래 넘겨 보았다. "글씨가 반듯하구나."`, 'ok'); } else { st(P, 1); say(P, '몇 군데 틀린 곳이 나와 다시 썼다. 손목이 시큰거린다.', 'muted'); } } },
        { t: '베끼며 구결을 외운다', h: '오성', go: function* (P, c) { grow(P, '이해', 0.4); grow(P, '학식', 0.3); st(P, 2); say(P, '쓰다 보니 구결이 저절로 입에 붙었다.', 'ok'); } }] },
  ],
  law: [
    { t: '계율 당번', s: (P, c) => `${c.x.n}에서 밤 순찰을 돌다가 담 밑에서 술 냄새 나는 사제를 붙잡았다. 사제가 눈치를 보며 손을 모은다.`,
      o: [{ t: '규율대로 이름을 올린다', go: function* (P, c) { st(P, 5); bump(c.h, 5); say(P, `${J(c.h.name, '이가')} "잘했다"고만 했다. 이튿날 사제는 연무장 돌바닥을 혼자 닦았다. 나를 보는 눈이 서늘하다.`, 'muted'); } },
        { t: '이번만 눈감아 준다', go: function* (P, c) { st(P, -2); say(P, '사제를 숙소로 들여보냈다. 며칠 뒤 사제가 말없이 내 빨래를 걷어 갔다.', 'bond'); if (P.R() < 0.25) { st(P, -6); say(P, `어떻게 알았는지 ${J(c.h.name, '이가')} 나를 불러 한마디 했다. "계율은 사람 봐 가며 있는 게 아니다."`, 'ng'); } } },
        { t: '타일러 보내고 혼자만 안다', h: '성품', go: function* (P, c) { if (ok(P, '성품', 50)) { st(P, 1); say(P, '사제는 고개를 숙이고 다시는 마시지 않겠다 했다. 정말로 다시는 담 밑에서 보이지 않았다.', 'ok'); } else say(P, '사제는 알겠다고 했지만 보름 뒤 또 담 밑에 있었다.', 'muted'); } }] },
    { t: '억울하다는 하소연', s: (P, c) => `벌을 받은 제자 하나가 나를 붙잡고 억울하다고 한다. 물건을 훔친 건 자기가 아니라는 것이다. 벌은 ${J(c.h.name, '이가')} 내렸다.`,
      o: [{ t: '그날 일을 다시 알아본다', h: '수읽기', go: function* (P, c) { if (ok(P, '수읽기', 50)) { st(P, 6); bump(c.h, 2); say(P, `물건은 다른 곳에서 나왔다. ${J(c.h.name, '이가')} 벌을 거두고, 그 제자에게 직접 말했다. "내가 잘못 봤다." 드문 일이었다.`, 'ok'); } else { st(P, -2); say(P, '알아낸 것이 없었다. 괜히 일을 들쑤셨다는 눈총만 받았다.', 'muted'); } } },
        { t: '내 일이 아니라며 돌려보낸다', go: function* (P, c) { say(P, '제자는 아무 말 없이 돌아섰다.', 'muted'); } }] },
  ],
  train: [
    { t: '단체 수련', s: (P, c) => `${c.x.n}의 새벽 수련. ${J(c.h.name, '이가')} 오늘은 마보만 한 시진이라 한다. 다리가 후들거리는 아이들이 하나둘 주저앉는다.`,
      o: [{ t: '끝까지 버틴다', h: '의지', go: function* (P, c) { if (ok(P, '의지', 45)) { grow(P, '지속', 0.5); st(P, 4); bump(c.h, 3); say(P, `해가 다 떠서야 ${J(c.h.name, '이가')} 그만하라 했다. 끝까지 선 사람은 나를 포함해 셋이었다.`, 'ok'); } else { grow(P, '지속', 0.2); say(P, '반 시진을 넘기고 무릎이 꺾였다. 그래도 다시 일어나 섰다.', 'muted'); } } },
        { t: '주저앉은 아이를 일으켜 세운다', go: function* (P, c) { grow(P, '지속', 0.3); grow(P, '성품', 0.3); st(P, 2); say(P, '쓰러진 아이의 팔을 끼고 함께 섰다. 아이는 이를 악물고 끝까지 버텼다.', 'bond'); } },
        // 2026-12-09 선택지 세분화: 경지·내공이 있으면 다른 길이 열린다
        { t: '앞줄에 나가 시범을 보인다', h: '지속', need: P => P.realm >= 1 && P.age >= 14, go: function* (P, c) { if (ok(P, '지속', 40, P.realm * 5)) { st(P, 5); bump(c.h, 4); grow(P, '지속', 0.3); say(P, `아이들 앞에서 한 시진을 꼼짝 않고 섰다. ${J(c.h.name, '이가')} 아이들에게 "저렇게 서는 거다"라고만 했다.`, 'ok'); } else { st(P, -1); say(P, '시범을 보이겠다고 나섰다가 아이들보다 먼저 무릎이 떨렸다. 웃음을 참는 소리가 들렸다.', 'muted'); } } },
        { t: '내기로 다리를 받치며 버틴다', need: P => P.realm >= 1 && (P.qi || 0) > 0, go: function* (P, c) { if (P.R() < 0.3) { st(P, -3); say(P, `${J(c.h.name, '이가')} 내 발밑의 흙이 들뜬 것을 보았다. "그건 마보가 아니다." 처음부터 다시 섰다.`, 'ng'); } else { grow(P, '지속', 0.2); st(P, 2); say(P, '단전의 기운을 다리로 돌리자 한 시진이 짧았다. 아무도 눈치채지 못했다.', 'muted'); } } }] },
    { t: '교두의 한 수', s: (P, c) => `대련이 끝나자 ${J(c.h.name, '이가')} 나를 불러 세웠다. "방금 그 초식, 다시 해 봐라."`,
      o: [{ t: '시키는 대로 다시 해 보인다', go: function* (P, c) { bump(c.h, 6); if (ok(P, '이해', 45)) { grow(P, '정교', 0.5); P.trigger = Math.max(P.trigger || 0, 1); say(P, `${J(c.h.name, '이가')} 내 팔꿈치를 한 치 내렸다. 그것만으로 초식이 달라졌다.`, 'ok'); } else say(P, '몇 번을 다시 했지만 무엇이 틀렸는지 끝내 몰랐다. 교두는 "내일 또 와라"고 했다.', 'muted'); } },
        { t: '왜 그렇게 하는지 묻는다', h: '이해', go: function* (P, c) { bump(c.h, 3); grow(P, '이해', 0.4); say(P, `${J(c.h.name, '이가')} 한참 나를 보다가 대답 대신 땅에 발 자리 셋을 그어 주었다.`, 'ok'); } },
        { t: '다른 데서 배운 수와 견주어 묻는다', h: '이해', need: P => (P.arts || []).length >= 2, go: function* (P, c) { if (ok(P, '이해', 50)) { grow(P, '이해', 0.5); P.trigger = Math.max(P.trigger || 0, 1); bump(c.h, 4); say(P, `${J(c.h.name, '이가')} 눈을 가늘게 떴다. "그쪽은 허리로 돌리고 여기는 어깨로 돌린다. 둘 다 알면 하나를 더 깊이 안다."`, 'ok'); } else { bump(c.h, -2); say(P, `${J(c.h.name, '이가')} 얼굴을 굳혔다. "여기서는 여기 것만 해라."`, 'ng'); } } },
        { t: '다친 데를 말하고 반만 펼쳐 보인다', need: P => (P.hurt || 0) > 0, go: function* (P, c) { bump(c.h, 1); say(P, `${J(c.h.name, '이가')} 한숨을 쉬더니 내 손목부터 잡아 보았다. "낫거든 다시 와라. 다친 몸으로 고친 버릇은 오래 간다."`, 'muted'); } }] },
    { t: '사형제 대련', noh: 1, s: (P, c) => `${c.x.n}에서 짝 대련이 붙었다. 상대는 나보다 한 해 먼저 들어온 사형이다. 진 사람이 저녁 설거지를 맡는다.`,
      o: [{ t: '정면으로 부딪쳐 본다', go: function* (P, c) { const w = ok(P, null, 50, (P.realm - 1) * 10); grow(P, '반응', 0.3); if (w) { st(P, 3); say(P, '세 합 만에 사형의 목검을 쳐 냈다. 사형이 웃으며 설거지 통을 들었다.', 'ok'); } else say(P, '팔목을 맞고 목검을 놓쳤다. 저녁 설거지는 내 몫이었다.', 'muted'); } },
        { t: '사형의 버릇을 보고 맞춘다', h: '수읽기', go: function* (P, c) { grow(P, '수읽기', 0.4); if (ok(P, '수읽기', 50)) { st(P, 3); say(P, '사형은 셋째 합마다 왼발이 먼저 나왔다. 그 자리를 막았다.', 'ok'); } else say(P, '버릇을 읽기도 전에 끝났다.', 'muted'); } },
        { t: '일부러 한 수 져 준다', need: P => P.realm >= 2, go: function* (P, c) { st(P, 1); say(P, '마지막 합에서 손을 늦췄다. 사형은 모르는 척 목검을 거두었다. 그날 밤 설거지 통 옆에 사형이 와서 그릇을 같이 닦았다.', 'bond'); } },
        { t: '설거지 대신 술 한 병을 걸자고 한다', need: P => P.age >= 16 && (P.wealth || 0) >= 1, go: function* (P, c) { const w = ok(P, null, 50, (P.realm - 1) * 10); if (w) { st(P, 2); say(P, '이겼다. 사형이 투덜대며 술 한 병을 사 왔고, 결국 둘이 나눠 마셨다.', 'ok'); } else { P.wealth = Math.max(0, P.wealth - 0.3); say(P, '졌다. 술값 삼백 문이 나갔고, 설거지도 내 몫이었다.', 'muted'); } } }] },
  ],
  arms: [
    { t: '병기 전각의 수련', s: (P, c) => `${c.x.n}에서는 하루에 같은 초식을 천 번 휘두른다. ${J(c.h.name, '이가')} 그 천 번을 다 센다.`,
      o: [{ t: '천 번을 채운다', go: function* (P, c) { if (LIFE.W && LIFE.W.drill) LIFE.W.drill(P, null, 2); grow(P, '정교', 0.4); st(P, 3); bump(c.h, 3); say(P, '천 번째에 팔이 들리지 않았다. 그래도 마지막 한 번이 가장 곧았다.', 'ok'); } },
        { t: '천 번 대신 백 번을 제대로 한다', h: '이해', go: function* (P, c) { if (ok(P, '이해', 50)) { if (LIFE.W && LIFE.W.drill) LIFE.W.drill(P, null, 2); bump(c.h, 4); say(P, `${J(c.h.name, '이가')} 세다 말고 내 칼끝을 보았다. "백 번이라도 그렇게 하면 됐다."`, 'ok'); } else { st(P, -3); say(P, '백 번 만에 멈추자 불호령이 떨어졌다. 다시 천 번을 했다.', 'ng'); } } }] },
  ],
  pill: [
    { t: '약재 말리기', s: (P, c) => `${c.x.n} 마당에 약재를 펴 말리는 날이다. 하늘이 흐려지기 시작했다. ${J(c.h.name, '이가')} 장에 나가 없다.`,
      o: [{ t: '혼자서라도 다 걷어 들인다', go: function* (P, c) { grow(P, '체력', 0.3); st(P, 5); bump(c.h, 5); say(P, `빗방울이 떨어지기 직전에 마지막 광주리를 들였다. 돌아온 ${J(c.h.name, '이가')} 마당을 보고 말없이 내 어깨를 두드렸다.`, 'ok'); } },
        { t: '귀한 것부터 골라 들인다', h: '학식', go: function* (P, c) { if (ok(P, '학식', 45)) { st(P, 4); say(P, '산삼 뿌리와 영지부터 들였다. 흔한 감초는 조금 젖었다.', 'ok'); } else { st(P, -2); say(P, '무엇이 귀한지 몰라 엉뚱한 것만 들였다.', 'ng'); } } }] },
    { t: '다친 사형의 머리맡', s: (P, c) => `바깥일에서 다쳐 돌아온 사형이 ${c.x.n}에 누워 있다. 밤 당번은 나다.`,
      o: [{ t: '밤새 곁을 지킨다', go: function* (P, c) { grow(P, '성품', 0.3); st(P, 3); say(P, '새벽에 열이 내렸다. 사형이 눈을 뜨고 처음 한 말은 물 달라는 것이었다.', 'bond'); } },
        { t: '약방문을 따라 직접 달인다', h: '학식', go: function* (P, c) { if (ok(P, '학식', 50)) { if (P.skill) P.skill.doctor = (P.skill.doctor || 0) + 3; st(P, 4); say(P, '약방문대로 불을 맞춰 달였다. 아침에 ' + J(c.h.name, '이가') + ' 약사발을 보고 냄새를 맡더니 "됐다"고 했다.', 'ok'); } else say(P, '불이 세서 약이 졸았다. 다시 달였다.', 'muted'); } }] },
  ],
  out: [
    { t: '바깥 심부름', s: (P, c) => `${J(c.h.name, '이가')} 서신 한 통을 내준다. 고을 ${pk(P, ['현령', '부잣집 영감', '이웃 문파의 집사'])}에게 전하고 답을 받아 오라는 것이다.`,
      o: [{ t: '곧장 다녀온다', go: function* (P, c) { st(P, 3); bump(c.h, 3); merit(P, 4); say(P, '답장을 받아 해 지기 전에 돌아왔다.', 'ok'); } },
        { t: '가는 길에 고을 사정도 듣고 온다', h: '눈치', go: function* (P, c) { st(P, 4); merit(P, 5); if (ok(P, '지략', 45)) { bump(c.h, 6); say(P, `답장과 함께 장터에서 들은 말을 전했다. ${J(c.h.name, '이가')} 그 말을 따로 적어 두었다.`, 'ok'); } else say(P, '들은 말이 쓸모없는 소문뿐이었다.', 'muted'); } }] },
    { t: '속가 집안의 손님', only: ['sect', 'clan'], s: (P, c) => `속가제자의 집안 어른이 산문을 찾았다. 아들의 안부를 묻고 선물을 한 수레 실어 왔다. 마중을 내가 맡았다.`,
      o: [{ t: '예를 갖춰 모신다', h: '풍모', go: function* (P, c) { if (ok(P, '풍모', 45)) { st(P, 5); I().addFame(P, 20); say(P, '어른은 돌아가며 내 이름을 물었다.', 'ok'); } else { st(P, 1); say(P, '실수 없이 모셨다. 그것으로 됐다.', 'muted'); } } },
        { t: '아들의 진짜 사정을 귀띔한다', go: function* (P, c) { st(P, -3); say(P, '아들이 수련을 게을리한다는 말을 넌지시 전했다. 어른의 얼굴이 굳었다. 그 뒤로 속가제자가 나를 피한다.', 'muted'); } }] },
  ],
  money: [
    { t: '장부 맞추기', s: (P, c) => `${c.x.n}의 장부가 맞지 않는다. 은자 몇 냥이 빈다. ${J(c.h.name, '이가')} 나더러 맞춰 보라 한다.`,
      o: [{ t: '한 줄씩 다시 따진다', h: '지략', go: function* (P, c) { if (ok(P, '지략', 50)) { st(P, 6); bump(c.h, 6); say(P, '쌀값을 두 번 적은 줄을 찾았다. 빈 돈은 없었다.', 'ok'); } else { st(P, -1); say(P, '밤새 따졌지만 어디서 비는지 찾지 못했다.', 'muted'); } } },
        { t: '어림잡아 맞춰 놓는다', go: function* (P, c) { if (P.R() < 0.3) { st(P, -6); say(P, '석 달 뒤 장부가 또 맞지 않자 내가 맞춘 쪽부터 의심받았다.', 'ng'); } else say(P, '그럭저럭 넘어갔다.', 'muted'); } }] },
  ],
  guard: [
    { t: '야간 경계', s: (P, c) => `${c.x.n}의 밤 경계를 섰다. 담 너머 숲에서 무언가 움직였다. 짐승인지 사람인지 모르겠다.`,
      o: [{ t: '소리를 내어 알린다', go: function* (P, c) { st(P, 2); say(P, '사람들이 횃불을 들고 나왔다. 멧돼지 한 마리가 달아났다. 웃음거리가 됐지만 대주는 "잘했다"고 했다.', 'muted'); } },
        { t: '혼자 다가가 확인한다', h: '기감', go: function* (P, c) { if (ok(P, '수읽기', 50)) { st(P, 5); merit(P, 5); say(P, '숲 가장자리에 발자국이 있었다. 사람이다. 대주에게 알리자 이튿날부터 경계가 두 배가 되었다.', 'ok'); } else say(P, '숲에는 아무것도 없었다.', 'muted'); } },
        { t: '기척을 죽이고 나무 위에서 지켜본다', h: '수읽기', need: P => P.realm >= 2, go: function* (P, c) { if (ok(P, '수읽기', 40)) { st(P, 6); merit(P, 6); say(P, '숲에서 나온 것은 사람 둘이었다. 담 높이를 재고 돌아갔다. 얼굴을 기억해 두었다가 이튿날 대주에게 일렀다.', 'ok'); } else say(P, '새벽까지 지켜보았지만 바람 소리뿐이었다.', 'muted'); } },
        { t: '돌을 던져 떠본다', go: function* (P, c) { if (P.R() < 0.55) { st(P, 1); say(P, '돌이 떨어지자 멧돼지 한 마리가 놀라 달아났다. 조용히 끝났다.', 'muted'); } else { st(P, 4); merit(P, 3); say(P, '돌이 떨어진 자리에서 사람 그림자가 몸을 낮췄다. 소리를 질러 사람들을 깨웠다. 그림자는 담을 넘지 못하고 달아났다.', 'ok'); } } }] },
    { t: '호위 차출', age: 15, s: (P, c) => `${c.x.n}에서 ${pk(P, ['약재 수레', '집안 어른의 나들이', '먼 고을로 보내는 서신 꾸러미', '상단 짐바리'])}를 지킬 호위를 뽑는다. ${c.x.head || '수장'} ${J(c.h.name, '이가')} 줄 선 사람들을 훑다가 나에게서 눈을 멈춘다.`,
      o: [{ t: '나선다', go: function* (P, c) { merit(P, 6); st(P, 4); grow(P, '반응', 0.3); say(P, '보름 동안 길을 지켰다. 별일 없이 돌아왔다. 별일이 없게 하는 것이 호위다.', 'ok'); } },
        { t: '수련을 핑계로 빠진다', go: function* (P, c) { st(P, -3); say(P, '다른 사람이 갔다.', 'muted'); } }] },
  ],
  intel: [
    { t: '소식 모으기', s: (P, c) => `${J(c.h.name, '이가')} 장터와 객잔에서 도는 말을 모아 오라 한다. 요즘 ${pk(P, ['관군', '이웃 세력', '낯선 무인'])}의 움직임이 궁금하다고.`,
      o: [{ t: '객잔에 앉아 귀를 연다', h: '눈치', go: function* (P, c) { if (ok(P, '지략', 45)) { st(P, 5); merit(P, 5); bump(c.h, 4); say(P, '술 취한 마부의 말에서 쓸 만한 것을 건졌다.', 'ok'); } else say(P, '들은 말이 다 뜬소문이었다.', 'muted'); } },
        { t: '아는 사람에게 묻는다', go: function* (P, c) { st(P, 3); say(P, '아는 얼굴 몇에게 물어 대강을 맞췄다.', 'muted'); } }] },
  ],
  faith: [
    { t: '포교', s: (P, c) => `${c.x.n}에서 신도를 모으러 마을로 내려간다. 굶주린 집 앞에서 ${J(c.h.name, '이가')} 쌀 한 되와 교리 한 줄을 함께 건넨다.`,
      o: [{ t: '시키는 대로 교리를 왼다', go: function* (P, c) { st(P, 5); say(P, '마을 사람 몇이 고개를 숙였다. 굶주린 사람은 무엇이든 믿는다.', 'muted'); } },
        { t: '쌀만 건네고 입을 다문다', go: function* (P, c) { st(P, -3); I().applyFx && (yield* fx(P, ['align+2'])); say(P, '쌀만 두고 나왔다. 향주가 등 뒤에서 나를 오래 보았다.', 'ng'); } }] },
  ],
};
KIND.elder = KIND.law;

// 같은 돈벌이 장면이 해마다 같은 글로 되풀이됐다(2026-12-16 정독: 「병든 신도의 은비녀」 다섯 번). 바로 앞에 본 것은 피하고, 한 번 고른 글은 질문과 기록에 같게 쓴다
const incText = (P, k, l) => { const f = P.flags.incT || (P.flags.incT = {}); if (f.cur && f.cur.k === k && f.cur.y === P.year && f.cur.m === P.month) return f.cur.t; const c = l.filter(x => x !== f[k]); const t = pk(P, c.length ? c : l); f[k] = t; f.cur = { k, y: P.year, m: P.month, t }; return t; };
// 돈벌이 일: 세력의 밥줄이 아래 사람에게 떨어지는 장면. 사정 봐줄지가 성향과 평판을 가른다
const INC_EV = {
  farm: { s: (P, c) => incText(P, 'farm', ['소작료를 걷으러 산 아래 마을에 갔다. 올해는 가물었다. 늙은 소작인이 빈 쌀독을 열어 보인다.', '소작료를 걷는 날, 셋째 집 사내가 다리를 절며 나왔다. 봄에 쟁기에 찍혀 반 철을 누워 지냈다고 한다.', '물난리가 휩쓸고 간 논배미에 벼 포기가 드문드문하다. 소작인 아낙이 아이를 업은 채 고개를 숙인다.']), soft: '절반만 받고 나머지는 내년으로 미룬다', hard: '정해진 만큼 받는다' },
  protection: { s: (P, c) => incText(P, 'protection', ['보호비를 걷는 날이다. 국수 가게 주인이 이번 달은 사정이 어렵다며 머리를 조아린다.', '약방 영감이 보호비 대신 약재 한 꾸러미를 내민다. 돈은 지난달 도둑에게 털렸다고 한다.', '새로 연 떡집 젊은 내외가 보호비가 무엇인지 모른다는 얼굴이다. 아직 첫 장사도 못 했다고 한다.']), soft: '이번 달은 넘어간다', hard: '다른 가게 보는 앞에서 받아 낸다' },
  usury: { s: (P, c) => incText(P, 'usury', ['빚을 받으러 간 집은 과부와 어린아이 둘뿐이다. 남편이 진 빚이라고 한다.', '빚진 서생이 과거 길 노자라며 책 보따리를 끌어안는다. 붙으면 열 배로 갚겠다고 한다.', '빚진 늙은 대장장이가 풀무 앞에서 망치를 내려놓는다. 손목이 상해 일을 못 한 지 석 달이라고 한다.']), soft: '이자를 덜어 주고 기한을 늘려 준다', hard: '세간이라도 가져간다' },
  toll: { s: (P, c) => incText(P, 'toll', ['길목에서 통행세를 받는다. 짐 진 노인 하나가 가진 것이 엽전 몇 닢뿐이라고 한다.', '길목에 상복 입은 일행이 섰다. 관을 고향에 묻으러 가는 길이라 가진 것이 없다고 한다.', '앳된 오누이가 길목에 섰다. 외가에 맡겨지러 가는 길이라며 누이가 동생 손을 꼭 쥔다.']), soft: '그냥 지나가게 한다', hard: '짐에서 값나갈 것을 골라 받는다' },
  tribute: { s: (P, c) => incText(P, 'tribute', ['상납을 걷으러 아래 표국에 갔다. 표두가 올해는 표물을 두 번이나 잃었다며 장부를 보인다.', '상납을 걷으러 아래 객잔에 갔다. 주인이 올봄 불이 나 뒤채를 새로 지었다며 빈 궤짝을 보인다.', '아래 무관에 상납을 걷으러 갔다. 관주가 제자들이 줄줄이 떠났다며 텅 빈 연무장을 가리킨다.']), soft: '사정을 위에 그대로 전한다', hard: '모자란 만큼 표두 몫에서 뗀다' },
  plunder: { s: (P, c) => incText(P, 'plunder', ['털기로 한 상단에 아낙과 아이들이 섞여 있다.', '털기로 한 수레에 실린 것이 약재다. 마부가 역병 도는 고을로 가는 길이라고 한다.', '털기로 한 행렬 맨 뒤에 늙은 부부가 있다. 딸을 시집보내러 가는 혼수라고 한다.']), soft: '짐만 털고 사람은 건드리지 않는다', hard: '시키는 대로 모두 턴다' },
  offering: { s: (P, c) => incText(P, 'offering', ['헌금을 거두는데 병든 신도 하나가 마지막 남은 은비녀를 내민다.', '헌금 함 앞에서 어린 신도가 제 몫의 밥을 판 엽전을 내민다. 손이 떨린다.', '늙은 신도가 아들의 장례 치를 돈이라며 쥔 주머니를 내놓는다. 교를 위해서라면 아깝지 않다고 한다.']), soft: '받지 않고 돌려준다', hard: '교를 위한 것이니 받는다' },
};
function* incomeEvent(P, c) {
  const k = c.inc, def = (G.ORG_INCOME || {})[k] || {}, sp = INC_EV[k];
  // 전답 소작·표국 지분은 그 자리의 속(흉년·숨긴 쌀·마을의 버팀·마름 / 수상한 짐·산적·관문)과 나에게서 나오는 선택지로(data/act_income.js, 2026-12-21)
  const ak = k === 'farm' ? 'px_farm' : k === 'escortShare' ? 'px_escort' : null;
  if (ak && G.LIFE.ACT && G.LIFE.ACT.def(ak)) { yield* G.LIFE.ACT.run(P, { id: ak, n: def.n, arg: { c, st, merit, dark: c.F.promo === '도전' || /clanS|evil|demon|bandit/.test(c.fk || '') } }, P.month); return; }
  if (sp) {
    const mp = c.F.promo === '도전' || /clanS|evil|demon|bandit/.test(c.fk);
    const ch = yield { ask: def.n || '세력의 돈벌이', text: sp.s(P, c), month: P.month, who: c.h, options: [[sp.soft, mp ? '위에서 좋게 보지 않는다' : '평판이 조금 깎일 수 있다'], [sp.hard, '마음이 무겁다']] };
    say(P, sp.s(P, c), 'bond'); say(P, `▸ ${[sp.soft, sp.hard][ch]}`, 'pick');
    if (rpOwn(P, [sp.soft, sp.hard], ch)) return;
    if (ch === 0) { st(P, mp ? -5 : -1); yield* fx(P, ['align+3']); say(P, fresh(P, 'incSoft', ['그 집 사람이 문밖까지 나와 몇 번이고 허리를 굽혔다.', '고맙다는 말을 들었다. 돌아오는 길이 가벼웠다.', '그날 밤 대문 앞에 말린 나물 한 묶음이 놓여 있었다.', '위에 올릴 셈이 모자랐다. 내 주머니에서 메웠다.', '다음 장날, 그 집 아이가 멀리서 꾸벅 인사를 했다.']), 'ok'); }
    else { st(P, 4); merit(P, 5); yield* fx(P, ['align-2']); say(P, fresh(P, 'incHard', ['받을 것을 받았다. 등 뒤에서 아무도 말하지 않았다.', '셈은 맞았다. 그 집 아이가 나를 오래 노려보았다.', '위에서는 잘했다고 했다.', '장부의 빈칸이 메워졌다. 돌아오는 길에 아무것도 먹히지 않았다.', '받아 든 것이 생각보다 가벼웠다. 그래도 받았다.']), 'muted'); }
    return;
  }
  const job = def.job || '세력의 일을 거든다';
  const ch = yield { ask: def.n || '세력의 돈벌이', text: `${c.f.n}의 밥줄은 ${def.n || '여러 일'}이다. 이번에는 내가 ${jobAdn(job)} 일을 맡았다.`, month: P.month, who: c.h, options: [['성실히 한다', ''], ['요령 있게 빨리 끝낸다', '지략'], ['돈 셈을 따로 챙긴다', '들키면 끝이다']] };
  say(P, `▸ ${['성실히 한다', '요령 있게 빨리 끝낸다', '돈 셈을 따로 챙긴다'][ch]}`, 'pick'); // 고른 줄은 보인 선택지 그대로(「셈을 따로 챙겼다」로 바뀌어 적혔다)
  if (rpOwn(P, ['성실히 한다', '요령 있게 빨리 끝낸다', '돈 셈을 따로 챙긴다'], ch)) return;
  if (ch === 0) { st(P, 4); merit(P, 5); say(P, `맡은 일을 마쳤다. 세력이 무엇으로 먹고사는지 조금 알게 되었다.`, 'ok'); }
  else if (ch === 1) { if (ok(P, '지략', 45)) { st(P, 5); merit(P, 6); say(P, '남들 절반 만에 끝냈다. 윗사람이 눈여겨보았다.', 'ok'); } else { st(P, -2); say(P, '서두르다 셈이 틀렸다. 다시 했다.', 'muted'); } }
  else { if (P.R() < 0.35) { st(P, -15); say(P, `셈이 맞지 않는 것을 ${J(c.h.name, '이가')} 알아챘다. 크게 혼이 났고, 한동안 아무도 나에게 돈을 맡기지 않는다.`, 'ng'); } else { P.wealth += 3 + Math.floor(P.R() * 8); say(P, '몇 냥이 주머니에 남았다. 아무도 몰랐다. 아직은.', 'muted'); } }
}

// 교류: 같은 편이거나 맹약한 세력과 오가는 일. 상대 세력 사람과 얼굴을 익힌다(싸우러 가는 길이 아니다)
function* exchangeEvent(P, c) {
  const i = I(), o = c.o, k = c.ex, en = (G.ORG_EXCH || {})[k] || '교류';
  // 2026-12-09 QA: 내 자리(직급)와 나이에 따라 맞는 손님과 내 몫이 다르다. 장로가 시중을 들고, 열 살 아이에게 나이 비슷한 손님이 오던 것을 고친다
  const lad = i.ladderOf(c.f), rk = (P.member && P.member.rank) || 0, top = rk >= Math.max(2, lad.length - 3), mid = !top && (rk >= 2 || P.age >= 30);
  // 2026-12-24 사용자(열다섯 살 교류 비무 상대가 「화경으로 보이지만」): 손님의 경지는 내 경지가 아니라 그쪽 세력의 그 나이 배분 자리가 정한다
  const gAge = top ? Math.max(30, P.age + Math.floor(P.R() * 15) - 7) : Math.max(P.age < 15 ? 10 : 15, P.age + Math.floor(P.R() * 9) - 4);
  // 경지는 자리표(data/seat_realms.js)가 그쪽 세력과 손님의 자리·나이로 정한다
  const guest = i.makeNpc(P, top ? pk(P, ['장로', '사절']) : pk(P, ['제자', '사절', '젊은 무인']), [0, 0], { fac: o, age: gAge, keep: true, martial: true }); guest.org = o.n; guest.fid = o.id;
  const gap = guest.age - P.age, ageL = Math.abs(gap) <= 3 ? `${J(guest.name, '이가')} 나와 나이가 비슷하다` : gap > 0 ? `${J(guest.name, '은는')} 나보다 ${LIFE.nativeN ? LIFE.nativeN(gap) : '몇'} 살 위다` : `${J(guest.name, '은는')} 나보다 ${LIFE.nativeN ? LIFE.nativeN(-gap) : '몇'} 살 아래다`;
  const T = {
    spar: [`${c.f.n}${J(c.f.n, '과와').slice(-1)} ${o.n}의 ${en}가 열렸다. 명단에 내 이름이 있다. 상대는 ${o.n}의 ${guest.name}.`, [['예를 갖춰 겨룬다', '이기든 지든 얼굴을 익힌다'], ['사문의 체면을 위해 반드시 이긴다', '이기면 평판이 크게 오른다']]],
    envoy: [`${o.n}에 사절이 간다. 장로 한 분을 모시고 짐을 지는 자리에 내가 뽑혔다. 그쪽에서 맞는 사람은 ${J(guest.name, '이다')}.`, [['예법을 지키며 조용히 따른다', ''], ['그쪽 제자들과 어울린다', '언변']]],
    pillTrade: [`${o.n}${J(o.n, '과와').slice(-1)} 영약을 맞바꾸는 자리에 섰다. 상자를 열어 보니 그쪽이 가져온 것이 한 알 모자란다. ${J(guest.name, '이가')} 얼굴을 붉힌다.`, [['장로에게만 조용히 아뢴다', ''], ['그 자리에서 짚는다', '체면이 걸린다']]],
    guest: top ? [`${o.n}에서 ${guest.role} ${J(guest.name, '이가')} 일행을 이끌고 찾아왔다. 이번에는 내가 주인 자리에 앉아 손님을 맞는다. ${gap >= 4 ? '나보다 한참 손위다.' : gap <= -4 ? '나보다 한참 손아래다.' : '나와 나이가 엇비슷하다.'}`, [['예를 다해 맞는다', '그쪽과 가까워진다'], ['짧게 맞고 돌려보낸다', '']]]
      : mid ? [`${o.n}에서 손님이 왔다. 손님을 맞고 산문 안을 안내하는 일이 내게 떨어졌다. 사절로 온 사람 가운데 ${ageL}.`, [['예를 갖춰 안내한다', '그쪽과 얼굴을 익힌다'], ['맡은 일만 하고 물러난다', '']]]
      : [`${o.n}에서 손님이 왔다. 며칠 묵어 가는 동안 시중을 내가 든다. 손님 가운데 ${ageL}.`, [['말을 붙여 본다', '벗이 될 수도 있다'], ['맡은 시중만 든다', '']]],
    alliance: [`${c.f.n}${J(c.f.n, '과와').slice(-1)} ${J(o.n, '이가')} 손을 잡는 자리다. 맹약의 술잔이 돌았다. 옆자리의 ${J(guest.name, '이가')} 잔을 건넨다.`, [['잔을 받고 이름을 나눈다', ''], ['정중히 사양한다', '']]],
    marriage: [`${c.f.n}${J(c.f.n, '과와').slice(-1)} ${o.n} 사이에 혼담이 오간다. 혼처를 보러 가는 행렬에 내가 끼었다. 그쪽 집안의 ${J(guest.name, '이가')} 우리를 맞는다.`, [['예를 다해 대한다', ''], ['그쪽 집안 사정을 살핀다', '눈치']]],
    turf: [`${o.n}${J(o.n, '과와').slice(-1)} 구역 경계를 두고 말이 오간다. 칼을 뽑기 전에 말로 정하자는 자리다. 저쪽에서 나온 자는 ${guest.name}.`, [['우리 몫을 끝까지 우긴다', '언변'], ['한 발 물러나 다음을 노린다', '']]],
    tribute: [`${o.n}에 바칠 몫을 지고 간다. 받는 쪽의 ${J(guest.name, '이가')} 상자를 열어 보며 코웃음을 친다.`, [['고개를 숙이고 넘긴다', ''], ['우리 몫을 깎지 말라 버틴다', '체면']]],
  }[k] || [`${o.n}${J(o.n, '과와').slice(-1)} 오가는 일이 있었다.`, [['따른다', '']]];
  // 처지로 열리는 셋째·넷째 길(2026-12-09 선택지 세분화: 교류 사건이 늘 두 갈래였다)
  const B = baseOf => i.baseOf(P, baseOf), W = P.wealth || 0;
  const EX = {
    guest: top ? [
      { t: '무공 교류를 조건으로 내건다', h: '지략', need: () => B('지략') >= 60, go: function* () { if (ok(P, '지략', 55)) { st(P, 6); merit(P, 8); guest.bond += 8; i.grow && i.grow(P, '수읽기', 0.01); say(P, `${J(guest.name, '이가')} 한참 수염을 쓸다가 고개를 끄덕였다. 해마다 두 사문의 제자 셋씩 서로의 연무장에 머물기로 했다.`, 'ok'); } else { guest.bond -= 6; say(P, `"손님을 불러 놓고 값부터 매기시오?" ${J(guest.name, '이가')} 웃었지만 눈은 웃지 않았다.`, 'ng'); } } },
      { t: '술상을 크게 차려 밤새 잔을 나눈다', h: '돈이 든다. 그쪽과 크게 가까워진다', need: () => W >= 5, go: function* () { const cost = Math.min(30, Math.max(2, Math.round(W * 0.05))); P.wealth -= cost; guest.bond += 20; st(P, 3); say(P, `${i.money ? i.money(cost) : cost + '냥'}을 들여 상을 차렸다. 새벽녘 ${J(guest.name, '이가')} 잔을 내려놓으며 말했다. "그쪽 사문 일이라면 이제 남의 일 같지 않소."`, 'bond'); } },
    ] : mid ? [
      { t: '연무장으로 데려가 제자들의 수련을 보인다', h: '사문의 얼굴이 선다. 흠이 보이면 깎인다', need: () => true, go: function* () { if (ok(P, '성품', 45, rk * 3)) { st(P, 5); i.addFame(P, 20); say(P, `${J(guest.name, '이가')} 연무장 끝에서 끝까지 걸으며 고개를 끄덕였다. "이 사문의 칼은 아직 젊구려."`, 'ok'); } else { st(P, -3); say(P, `하필 그날 어린 제자 하나가 목검을 놓쳤다. ${J(guest.name, '이가')} 못 본 척했지만 다 보았다.`, 'ng'); } } },
      { t: '그쪽 사문의 사정을 넌지시 묻는다', h: '지략', need: () => B('지략') >= 55 || B('수읽기') >= 60, go: function* () { if (ok(P, '지략', 50)) { merit(P, 6); say(P, `술이 두 순배 돌자 ${J(guest.name, '이가')} 그쪽 장로들 사이가 요즘 편치 않다는 말을 흘렸다. 들은 것을 윗분께 전했다.`, 'ok'); } else { guest.bond -= 8; say(P, `${J(guest.name, '이가')} 잔을 내려놓았다. "손님 대접이 이런 식이오?"`, 'ng'); } } },
    ] : [
      { t: '한 수 청해 본다', h: '겨뤄 보면 얼굴을 익힌다', need: () => P.age >= 12 && P.arts.length > 0, go: function* () { const r = yield* i.fight(P, guest, { spar: true, draw: true }); guest.bond += r && r.win ? 6 : 12; say(P, r && r.win ? `${J(guest.name, '이가')} 손을 털며 웃었다. "시중드는 사람한테 질 줄은 몰랐다."` : `${J(guest.name, '이가')} 내 어깨를 두드렸다. "손은 맵다. 다음에 또 하자."`, 'bond'); } },
      { t: '그쪽 사문 이야기를 졸라 듣는다', h: '견문이 넓어진다', need: () => P.age < 20, go: function* () { guest.bond += 10; i.grow && i.grow(P, '학식', 0.01); say(P, `밤마다 ${J(guest.name, '이가')} 제 사문 이야기를 해 주었다. 산이 얼마나 높은지, 사부가 얼마나 무서운지. 강호가 조금 넓어졌다.`, 'bond'); } },
    ],
    spar: [{ t: '일부러 비기게 끌고 간다', h: '수읽기. 두 사문의 체면이 다 선다', need: () => B('수읽기') >= 60, go: function* () { if (ok(P, '수읽기', 55, (P.realm - guest.realm) * 10)) { st(P, 6); guest.bond += 15; say(P, `서른 합 넘게 주고받다 둘이 동시에 칼을 거뒀다. 두 장로가 동시에 고개를 끄덕였다. ${J(guest.name, '이가')} 눈을 찡긋했다. 알고 있었다.`, 'ok'); } else { const r = yield* i.fight(P, guest, { spar: true, draw: true }); st(P, r && r.win ? 3 : 0); say(P, '비기게 끌려다가 수가 엉켰다. 결국 승부가 났다.', 'muted'); } } }],
    envoy: [{ t: '오가는 길의 지형과 사람을 적어 둔다', h: '지략. 들키면 곤란하다', need: () => B('지략') >= 55, go: function* () { if (ok(P, '지략', 50)) { merit(P, 8); say(P, '돌아와 적어 둔 것을 윗분께 드렸다. 고개 셋, 나루 둘, 그쪽 순찰이 바뀌는 때까지.', 'ok'); } else { st(P, -5); guest.bond -= 10; say(P, `${J(guest.name, '이가')} 내 소매에서 떨어진 쪽지를 주워 들었다. 아무 말 없이 돌려주었다. 그게 더 무서웠다.`, 'ng'); } } }],
    alliance: [{ t: '맹약 문서를 다시 읽어 본다', h: '학식. 빠진 조항이 있을지 모른다', need: () => B('학식') >= 60, go: function* () { if (ok(P, '학식', 55)) { merit(P, 10); say(P, '「원군은 청하는 쪽이 먼저 보낸다」는 한 줄이 빠져 있었다. 장로가 붓을 들어 고쳐 썼다.', 'ok'); } else say(P, '두 번을 읽었지만 이상한 데는 보이지 않았다.', 'muted'); } }],
    marriage: [{ t: '혼처 당사자를 따로 만나 본다', h: '풍모. 어른들 몰래다', need: () => P.age >= 15, go: function* () { if (ok(P, '풍모', 50)) { guest.bond += 12; say(P, `정원 뒤 연못가에서 잠깐 마주쳤다. 몇 마디 나누지 않았지만 그쪽 집안이 어떤 집인지는 알 것 같았다.`, 'ok'); } else { st(P, -4); say(P, '연못가에서 그쪽 집안 어른에게 들켰다. 돌아오는 길 내내 꾸중을 들었다.', 'ng'); } } }],
    turf: [{ t: '은자로 경계를 산다', h: '돈이 든다. 칼 없이 끝난다', need: () => W >= 10, go: function* () { const cost = Math.min(40, Math.round(W * 0.1)); P.wealth -= cost; st(P, 4); guest.bond += 6; say(P, `${i.money ? i.money(cost) : cost + '냥'}을 내밀었다. ${J(guest.name, '이가')} 은자를 세어 보고 경계 말뚝을 반 골목 뒤로 물렸다.`, 'ok'); } }],
    tribute: [{ t: '상자 밑에 은자를 따로 넣어 둔다', h: '돈이 든다. 받는 쪽의 낯이 풀린다', need: () => W >= 3, go: function* () { const cost = Math.max(1, Math.round(W * 0.04)); P.wealth -= cost; guest.bond += 12; st(P, 3); say(P, `상자 밑을 확인한 ${J(guest.name, '이가')} 코웃음을 거두었다. "다음에도 그쪽이 지고 오시오."`, 'ok'); } }],
    pillTrade: [{ t: '못 본 척 넘긴다', h: '그쪽이 빚을 진다', need: () => true, go: function* () { guest.bond += 15; st(P, -1); say(P, `한 알 모자란 상자를 그대로 받았다. 돌아서는 길에 ${J(guest.name, '이가')} 낮게 말했다. "이 일은 잊지 않겠소."`, 'bond'); } }],
  }[k] || [];
  const ex = EX.filter(x => x.need()).slice(0, 4 - T[1].length);
  const opts = T[1].concat(ex.map(x => [x.t, x.h]));
  const ch = yield Object.assign({ ask: en, text: T[0], month: P.month, who: guest, options: opts }, ['guest', 'alliance'].includes(k) ? {} : { npc: guest }); // 영약 교환·상납 자리에 「(대뜸) "내 앞을 막지 마."」 같은 곁말이 붙지 않게(2026-12-09 QA)
  say(P, T[0], 'bond'); say(P, `▸ ${opts[ch][0]}`, 'pick');
  if (rpOwn(P, opts.map(o => o[0]), ch)) { i.meet(P, guest, '아는 사람'); guest.bond = Math.max(guest.bond || 0, 10); return; }
  if (ch >= T[1].length) { i.meet(P, guest, '아는 사람'); guest.bond = Math.max(guest.bond || 0, 10); yield* ex[ch - T[1].length].go(); return; }
  i.meet(P, guest, '아는 사람'); guest.bond = 10;
  if (k === 'spar') {
    const r = yield* i.fight(P, guest, { spar: true, draw: true });
    if (ch === 1 && r && r.draw) { st(P, 4); say(P, `${o.n} 장로와 우리 장로가 동시에 헛기침을 했다. 승부는 다음으로 미뤄졌다.`, 'muted'); }
    else if (ch === 1) { if (r && r.win) { st(P, 10); i.addFame(P, 150); say(P, `${o.n} 장로의 얼굴이 굳었다. 우리 장로는 돌아오는 내내 웃었다.`, 'ok'); } else { st(P, -6); say(P, '돌아오는 길에 아무도 말을 걸지 않았다.', 'ng'); } }
    else { st(P, r && r.win ? 5 : 2); guest.bond += 15; say(P, `겨루고 나서 ${J(guest.name, '이가')} 먼저 손을 내밀었다. ${r && r.draw ? '"다음엔 끝을 봅시다."' : '"다음엔 내가 이기겠다."'}`, 'bond'); }
  } else if (k === 'pillTrade') {
    if (ch === 0) { st(P, 5); guest.bond += 10; say(P, `장로가 조용히 그쪽 장로와 이야기를 나눴다. 이튿날 모자란 한 알이 왔다. ${J(guest.name, '이가')} 나를 보고 고개를 숙였다.`, 'ok'); }
    else { st(P, 2); guest.bond -= 10; say(P, '모자란 한 알은 받았지만 그쪽 장로의 얼굴이 붉어졌다. 다음 교류는 한 해 미뤄졌다.', 'muted'); }
  } else if (k === 'turf' || k === 'tribute') {
    if (ch === 0 && k === 'turf') { if (ok(P, '언변', 50)) { st(P, 8); merit(P, 8); say(P, pk(P, ['저쪽이 먼저 눈을 내리깔았다. 경계는 우리 쪽으로 한 골목 넘어갔다.', '저쪽이 셈을 해 보더니 물러섰다. 다리 건너 장터까지가 우리 몫이 되었다.']), 'ok'); } else { st(P, -3); guest.bond -= 8; say(P, pk(P, ['말이 날카로워졌고, 결국 아무것도 정하지 못했다. 저쪽 얼굴이 나를 기억할 것이다.', '한 골목을 두고 해가 질 때까지 버텼다. 끝내 선을 긋지 못하고 헤어졌다.', `${J(guest.name, '이가')} 내 말을 끝까지 듣지도 않고 일어섰다. 다음엔 말로 끝나지 않을 것이다.`]), 'ng'); } }
    else if (ch === 1 && k === 'tribute') { if (ok(P, '의지', 55)) { st(P, 6); say(P, `${J(guest.name, '이가')} 혀를 차고 상자를 받았다. 깎이지 않았다.`, 'ok'); } else { st(P, -4); say(P, pk(P, ['버티다 뺨을 한 대 맞았다. 몫은 깎였다.', `${J(guest.name, '이가')} 상자를 발로 밀어 엎었다. 흩어진 것을 주워 담는 사이 몫이 깎였다.`, '말 한마디 더 했다가 몫이 두 배로 깎였다. 돌아오는 길에 아무도 나를 보지 않았다.']), 'ng'); } }
    else { st(P, 1); say(P, pk(P, ['일은 조용히 끝났다.', '큰소리 없이 넘어갔다. 그게 이 바닥에선 잘된 일이다.', '서로 얼굴만 확인하고 돌아섰다.']), 'muted'); }
  } else {
    if ((ch === 0 && ['guest', 'alliance', 'envoy'].includes(k)) || (ch === 1 && k === 'envoy')) { guest.bond += 15; if (ch === 1 && k === 'envoy' && !ok(P, '언변', 40)) { st(P, -2); say(P, '말이 헛돌았다. 장로가 눈짓으로 나를 불렀다.', 'muted'); } else { st(P, 3); say(P, pk(P, [`${J(guest.name, '과와')} 밤늦게까지 이야기를 나눴다. 그쪽 사문 이야기, 우리 사문 이야기.`, `${J(guest.name, '이가')} 떠나며 "언제 우리 쪽에 오면 찾으라"고 했다.`, `${J(guest.name, '과와')} 이름을 나눴다. 강호가 조금 넓어졌다.`]), 'bond'); if (guest.bond >= 25 && P.R() < 0.4) i.meet(P, guest, '벗'); } }
    else { st(P, 2); say(P, '맡은 일을 했다. 그것으로 됐다.', 'muted'); }
  }
  if (LIFE.LOVE && k === 'marriage' && LIFE.LOVE.matchFrom) LIFE.LOVE.matchFrom(P, o, guest);
}

// 자리 다툼: 사파·마교·산채는 꺾어서 빼앗고, 세가는 가주가 내리고, 나머지는 시험과 공적
function* seatEvent(P, c) {
  const i = I(), m = P.member, f = c.f, lad = i.ladderOf(f), next = (m.rank || 0) + 1;
  if (next >= lad.length - 1) return;
  if (c.F.promo === '도전') {
    const holder = i.makeNpc(P, lad[next], [0, 1], { fac: f, martial: true }); /* 그 자리에 앉은 사람은 그 세력의 그 자리 폭(2026-12-09) */ holder.org = f.n; holder.fid = f.id;
    const ch = yield { ask: '자리 다툼', text: `${f.n}에서 ${J(lad[next], '은는')} 꺾어서 차지하는 자리다. 지금 그 자리의 ${J(holder.name, '이가')} 나를 보는 눈이 곱지 않다. ${i.perceive ? i.perceive(P, holder).txt : ''}`, month: P.month, who: holder, options: [['도전한다', '이기면 자리를 얻는다. 지면 얕보인다'], ['때를 기다린다', '']] };
    if (rpOwn(P, ['도전한다', '때를 기다린다'], ch)) return;
    if (ch === 0) {
      const r = yield* i.fight(P, holder, { spar: true });
      if (r && r.win) { st(P, 12); i.promote(P, true); say(P, `${J(holder.name, '이가')} 무릎을 꿇었다. 무리가 내 이름을 외쳤다.`, 'big'); i.meet(P, holder, '맞수'); }
      else { st(P, -10); say(P, '흙바닥에 얼굴을 박았다. 그날부터 졸개들이 내 앞에서 웃는다.', 'ng'); }
    } else st(P, -2);
    return;
  }
  if (c.F.promo === '지명' && (m.st ?? 30) >= 55) {
    say(P, `연말 회합에서 가주가 내 이름을 불렀다. 앉는 자리가 한 칸 올라갔다.`, 'path'); i.promote(P, 'merit'); return;
  }
}

// ---------- 해마다 ----------
function memberOk(P) {
  const m = P.member; if (!m || !P.alive || P.captivity || P.age < 10) return false;
  if (['객경', '속가', '고용'].includes(m.kind) && formKey(I().facDef(m.fid)) !== 'escort') return false;
  return !!formOf(I().facDef(m.fid));
}
ORG.year = function* (P) {
  if (!memberOk(P)) return;
  const i = I(), m = P.member, f = i.facDef(m.fid), F = formOf(f), fk = formKey(f);
  if (m.st == null) m.st = 30;
  // 수장의 세월: 늙은 수장은 물러나고 다른 사람이 앉는다(아는 사람이면 그 사람이)
  const c0 = castOf(P, f);
  for (const [id, n] of Object.entries(c0.heads)) { if (n.alive !== false && (n.age || 0) >= 72 && P.R() < 0.2) { n.instHead = null; n.title = `${f.n}의 원로`; c0.heads[id] = null; const x = instOf(f, id); if (x) head(P, f, x); } }
  if (!m.inst || !instOf(f, m.inst)) { yield* pickInst(P, f); return; }
  if (P._askN && P._askN.y === P.year && P._askN.n >= 8) return;
  const x = instOf(f, m.inst), h = head(P, f, x);
  // 기관을 맡게 되는 자리: 사다리의 가운데를 넘으면 내 기관의 수장이 된다
  const lad = i.ladderOf(f);
  if (!m.instHead && (m.rank || 0) >= Math.ceil(lad.length * 0.55) && P.realm >= headBand(f, x)[0] - 1 && h !== P) {
    m.instHead = x.id; const old = h; old.instHead = null; old.title = `${f.n}의 장로`; castOf(P, f).heads[x.id] = { name: P.name, alive: true, me: true };
    say(P, `${f.n} ${J(x.n, '을를')} 맡게 되었다. ${old.name}${J(old.name, '은는').slice(-1)} 장로 자리로 물러나며 열쇠 꾸러미를 건넸다.`, 'big'); P.events.push(`${P.age}세에 ${f.n} ${x.n}의 ${J(x.head, '이가')} 되었다`); i.addAch && i.addAch(P, '기관의 수장');
    return;
  }
  if (m.instHead) { yield* headYear(P, f, F, x); return; }
  touch(P, h, x, f);
  // 몇 해 한곳에 있으면 옮길 수 있다
  if (P.year - (m.instY || P.year) >= 5 && P.R() < 0.25) { yield* pickInst(P, f, true); return; }
  const roll = P.R(), c = { f, F, fk, x, h };
  if (roll < 0.15 && P.age >= 16 && (m.rank || 0) >= 1) { yield* seatEvent(P, c); return; }
  if (roll < 0.35 && P.age >= 15) {
    const ex = (F.exch || []).filter(k => k !== 'marriage' || (P.age >= 16 && !(P.spouse && P.spouse.alive)));
    const o = ex.length && friendOf(P, f, ex);
    if (o) { c.o = o; c.ex = pk(P, ex); yield* exchangeEvent(P, c); return; }
  }
  if (roll < 0.6 && P.age >= 14 && (F.income || []).length) { c.inc = pk(P, F.income); yield* incomeEvent(P, c); return; }
  const l0 = KIND[x.kind] || KIND.train, evY = c.m ? (c.m.evY = c.m.evY || {}) : (P._orgEvY = P._orgEvY || {}), l0a = l0.filter(z => !(z.age && P.age < z.age) && !(z.only && !z.only.includes((c.f || {}).lad))), l1 = l0a.filter(z => !(evY[z.t] && P.year - evY[z.t] < 5)) /* 세 해마다 같은 일이 같은 글로 돌아왔다(2026-12-16 정독: 「속가 집안의 손님」 다섯 번, 마교에서도). 다섯 해로 늘리고, 속가가 있는 문파에만 */, l = l1.length ? l1 : null; if (!l) return; /* 2026-12-14 QA: 고를 일이 하나뿐인 기관(무사대의 야간 경계)이 세 해 내리 같은 글로 왔다. 쉴 차례면 그해는 건너뛴다 */ const e = pk(P, l); evY[e.t] = P.year; /* 같은 일이 해마다 같은 글로 오지 않게 세 해는 쉰다(2026-12-08 UI QA: '소식 모으기' 네 해에 세 번) */
  const duty=LIFE.CONT?.orgDuty(P,c,e),text=duty?duty.text:e.s(P,c),opts=duty?duty.opts:e.o.filter(o=>!o.need||o.need(P,c));
  const ch = P.auto ? LIFE.autoPick(P, opts) : yield { ask: e.t, text, month: P.month, who: e.noh ? null : h, options: opts.map(o => [o.t.replace('수장', x.head), o.h || '']) }; /* 상대가 수장이 아닌 장면(사형제 대련)은 수장을 머리에 세우지 않는다(2026-12-08 QA: 사형제 대련에 교두가 나옴) */
  say(P, text, 'bond'); say(P, `▸ ${opts[ch].t.replace('수장', x.head)}`, 'pick');
  (h.log = h.log || []).push(`${P.age}세 · ${e.t}`);
  if (rpOwn(P, opts.map(o => o.t.replace('수장', x.head)), ch)) return;
  yield* opts[ch].go(P, c);
  duty?.record(opts[ch].t);
};
// 교류할 상대: 같은 편이거나 관계가 나쁘지 않은 가까운 세력
function friendOf(P, f, ex) {
  const i = I(), F = G.FACTIONS || [];
  const hostile = ex.every(k => ['turf', 'tribute'].includes(k));
  const l = F.filter(o => o.id !== f.id && (!i.factionAlive || i.factionAlive(P, o.id)) && (hostile ? true : (o.t === f.t || (f.t === '정' && o.t === '중') || (f.t === '중' && o.t === '정'))) && o.lad !== 'guard');
  const near = i.nearFactions ? i.nearFactions(P, () => true).map(x => x.id) : [];
  const pref = l.filter(o => near.includes(o.id));
  return pref.length ? pk(P, pref) : l.length ? pk(P, l) : null;
}

// 내가 기관의 수장일 때: 아래 사람을 다루는 일
function* headYear(P, f, F, x) {
  if (P.R() > .45) return;
  const i=I(), key=f.id+':'+x.id, book=P.orgCases || (P.orgCases={});
  const ledger=book[key] || (book[key]={roster:[],cases:{},last:-99});
  if(P.year-ledger.last<2)return;
  // 처리한 일은 먼저 후일담으로 돌아온다. 새 이름만 바꿔 같은 문제를 되풀이하지 않는다.
  for(const c of Object.values(ledger.cases)) if(c.follow && P.year>=c.follow && !c.reported){
    c.reported=true;ledger.last=P.year;
    const n=P.bonds.find(n=>n.id===c.id);if(!n||n.alive===false)continue;
    say(P, `${J(n.name,'이가')} 직접 찾아와 그 뒤의 일을 전했다. ${c.result}`, 'bond');
    if(LIFE.REL){LIFE.REL.record(P,n,'promise',{trust:c.good?4:-2,loyalty:c.good?3:0},c.result);LIFE.REL.see(P,n);}return;
  }
  let pool=ledger.roster.map(id=>P.bonds.find(n=>n.id===id)).filter(n=>n&&n.alive!==false&&!n.gone);
  if(pool.length<2 && ledger.roster.length<6){
    const n=i.makeNpc(P,`${x.n}의 제자`,[-2,-1],{martial:true});n.org=f.n;n.fid=f.id;n.age=Math.max(16,P.age-8);i.meet(P,n,'수하');ledger.roster.push(n.id);pool.push(n);
  }
  const candidates=pool.flatMap(n=>['mistake','conflict','transfer'].filter(kind=>!ledger.cases[n.id+':'+kind]).map(kind=>({n,kind})));
  if(!candidates.length)return;
  const {n,kind}=pk(P,candidates),s=LIFE.REL?.state(P,n),ctx=LIFE.REL?.context(P,n);
  const desc={mistake:'지난번 맡긴 일을 그르친 까닭을 설명하러 왔다',conflict:'다른 단원과 일하는 방식이 맞지 않는다고 했다',transfer:'다른 일을 배우고 싶다며 자리를 옮길 수 있겠느냐고 물었다'}[kind];
  const opts=[{k:'listen',t:'남들 없는 곳에서 사정을 듣는다'}, {k:'discipline',t:kind==='mistake'?'책임을 분명히 하고 다시 맡긴다':'지금 맡은 일을 마칠 때까지 기다리게 한다'}];
  if(kind==='mistake' && P.realm>(n.realm||0))opts.push({k:'teach',t:'며칠 곁에 두고 직접 가르친다'});
  if(kind==='transfer' && (!s||s.trust>=25))opts.push({k:'transfer',t:'원하는 일을 함께 찾아 전근을 허락한다'});
  if((P.wealth||0)>=5 && kind==='mistake')opts.push({k:'help',t:'손해를 메우고 다시 배울 시간을 준다'});
  const ix=yield {ask:`${x.n}의 사람들`,text:`${J(n.name,"을를")} 따로 만났다. ${desc}.`,who:n,month:P.month,options:opts.map(o=>[o.t,''])};
  if(rpOwn(P,opts.map(o=>o.t),ix)){ledger.last=P.year;return;}
  const action=(opts[ix]||opts[0]).k;ledger.last=P.year;
  const c=ledger.cases[n.id+':'+kind]={id:n.id,kind,choice:action,follow:P.year+2,good:false};
  if(action==='teach'){
    const effect=LIFE.REL?LIFE.REL.influence(P,n,'practice',2):'';n.bond=(n.bond||0)+4;st(P,2);c.good=true;c.result='함께 연습한 순서를 후배에게도 설명할 수 있게 되었다고 했다.';
    say(P,`${J(n.name,'과와')} 새벽마다 일을 하나씩 다시 해 보았다. ${effect}`,'bond');
  }else if(action==='transfer'){
    n.assignment='새로운 업무 교습';n.bond=(n.bond||0)+5;st(P,1);c.good=true;c.result='옮긴 자리의 기초를 배우고 있다며, 먼저 맡았던 일도 인계했다고 했다.';
    say(P,`${J(n.name,'과와')} 인계할 일과 새로 배울 것을 정했다. 당장 모든 일이 풀리지는 않겠지만 갈 길은 분명해졌다.`,'bond');
  }else if(action==='help'){
    P.wealth-=5;n.wealth=(n.wealth||0)+5;c.good=true;c.result='급한 손해를 메우고 일을 다시 배웠다며 장부를 가져왔다.';n.bond=(n.bond||0)+3;
    if(LIFE.REL)LIFE.REL.influence(P,n,'help',1);say(P,'손해를 메울 돈 닷 냥을 내고, 다음번에는 함께 확인하기로 했다.','bond');
  }else if(action==='listen'){
    const chance=Math.max(.2,Math.min(.9,.3+(P.apt.심성||50)/250+(s?s.trust/250:0)+(ctx && ctx.warm ? .1 : 0)));
    c.good=P.R()<chance;
    if(c.good){n.bond=(n.bond||0)+5;st(P,2);c.result='그때 이야기한 방법을 시도해 보았고, 당장 풀린 것과 아직 어려운 것을 나누어 말했다.';say(P,`${J(n.name,'이가')} 처음에는 아끼던 말을 조금씩 꺼냈다. 나는 들은 뒤 다음에 확인할 일을 함께 정했다.`,'bond');}
    else{c.result='아직 해결하지 못했다며 더 시간이 필요하다고 했다.';say(P,`${J(n.name,'이가')} 말을 고르다 끝내 다 설명하지는 못했다. 오늘은 결론을 강요하지 않았다.`,'muted');}
  }else{
    const strict=/엄격|원칙|성실/.test(n.temper||'');n.bond=(n.bond||0)+(strict?1:-3);st(P,2);c.good=strict;c.result=strict?'책임을 분명히 해 준 것이 도움이 되었다며 마친 일을 보여 주었다.':'시키는 일은 마쳤지만, 내 앞에서는 전보다 말을 아꼈다.';
    if(LIFE.REL)LIFE.REL.record(P,n,'discipline',{respect:2,resentment:strict?0:4},'내가 책임과 기한을 정해 다시 맡겼다');say(P,'왜 책임을 물었는지 설명하고 기한을 정했다. 고개를 숙였다고 속까지 풀린 것은 아닐 것이다.','muted');
  }
  if(LIFE.REL){LIFE.REL.record(P,n,'work',{trust:c.good?3:0,loyalty:c.good?2:0},'맡은 일의 사정과 다음 할 일을 함께 이야기했다');LIFE.REL.see(P,n);}
}

// ---------- 화면: 내 세력과 남의 세력의 체제 ----------
ORG.view = function (P, fid) {
  const i = I(), f = i.facDef(fid); if (!f) return null; const F = formOf(f); if (!F) return null;
  const m = P.member && P.member.fid === fid ? P.member : null, c = castOf(P, f);
  return {
    n: f.n, form: F.n, d: F.d, promo: F.promo, stName: F.st.n, st: m ? stWord(P, f) : null, stHow: F.st.up, stBad: F.st.down,
    inst: insts(f).map(x => { const h = c.heads[x.id]; return { n: x.n, head: x.head, does: x.does, who: h ? (h.me ? '나' : h.name) : '', known: !!(h && (h.me || P.bonds.includes(h))), mine: !!(m && m.inst === x.id) }; }),
    income: (F.income || []).map(k => (G.ORG_INCOME[k] || {}).n).filter(Boolean),
    exch: (F.exch || []).map(k => G.ORG_EXCH[k]).filter(Boolean),
  };
};
// 아는 세력: 내 소속, 지난 소속, 아는 사람들의 소속
ORG.known = function (P) {
  const i = I(), ids = [];
  const add = id => { if (id && !ids.includes(id) && i.facDef(id)) ids.push(id); };
  if (P.member) add(P.member.fid); if (P.flags && P.flags.apostate) add(P.flags.apostate.fid);
  for (const b of P.bonds) if (b.alive !== false && b.fid && (b.rels || []).length) add(b.fid);
  return ids.slice(0, 8);
};

// ---------- 세력 창설: 형태를 고른다. 아는 세력의 체제를 본뜰 수도 있다 ----------
ORG.pickForm = function* (P, kind) {
  const i = I(), FF = G.ORG_FORMS || {}, base = ((G.ORG_FOUND || {})[kind] || []).filter(k => FF[k]);
  const models = ORG.known(P).map(id => i.facDef(id)).filter(f => f && FF[formKey(f)] && ((G.ORG_FOUND || {})[kind] || []).concat(kind === '문파' ? ['great', 'mid', 'evil'] : []).includes(formKey(f)));
  const opts = base.map(k => [FF[k].n, FF[k].d, { form: k }]).concat(models.slice(0, 3).map(f => [`${f.n}의 체제를 본뜬다`, `${insts(f).map(x => x.n).join('·')} · ${(FF[formKey(f)].income || []).map(k => G.ORG_INCOME[k].n).join('·')}`, { form: formKey(f), model: f.id }]));
  if (opts.length <= 1) return opts[0] ? opts[0][2] : null;
  const ch = P.auto ? LIFE.autoPick(P, opts) : yield { ask: '세력의 체제', text: `${J(kind, '을를')} 어떤 틀로 꾸릴까. 틀에 따라 두는 기관과 돈 버는 길, 사람을 올리는 방식이 다르다.`, options: opts.map(o => [o[0], o[1]]) };
  return opts[ch][2];
};
// 내 문파(engine/sect.js)의 다섯 당을 고른 체제의 기관 이름으로 부른다
const HALL_KIND = { 집법당: 'law', 전공당: 'train', 약당: 'pill', 외당: 'out', 장경각: 'lib' };
function hallMap(P) {
  const f = P.force; if (!f || !f.form) return null;
  if (f._hm) return f._hm;
  const pseudo = f.model ? I().facDef(f.model) : { prestige: 1, style: {}, form: f.form };
  const l = insts(Object.assign({}, pseudo, { form: f.form }), (G.ORG_FORMS || {})[f.form]), map = {};
  for (const [h, k] of Object.entries(HALL_KIND)) { const x = l.find(y => y.kind === k) || (k === 'train' ? l.find(y => y.kind === 'arms' || y.kind === 'guard') : k === 'law' ? l.find(y => y.kind === 'elder') : null); if (x) map[h] = [x.n, `${x.n} ${x.head}`, x.head]; }
  return (f._hm = map);
}
// 문장 속 당 이름을 바꾼다: "약당주" → "약방 방주", "장경각" → "서각"
ORG.hallText = function (P, s) {
  const map = hallMap(P); if (!map || typeof s !== 'string') return s;
  return s.replace(/(집법당|전공당|약당|외당|장경각)주/g, (a, h) => map[h] ? map[h][1] : a).replace(/(집법당|전공당|약당|외당|장경각)/g, (a, h) => map[h] ? map[h][0] : a);
};

// ---------- 누가 누구인지: 대화창 이름표와 머리말 ----------
const REL_ORDER = ['배우자', '혼약', '정혼자', '정인', '마음에 둔 사람', '아버지', '어머니', '자식', '형제자매', '손주', '장인어른', '친척', '처가 사람', '옛 배우자', '헤어진 사람', '스승', '제자', '사형', '사저', '사제', '사매', '의형제', '벗', '수하', '원수', '맞수', '은인', '은혜 입은 이', '윗사람', '고참', '아는 사람'];
ORG.relWord = function (P, n) {
  const r = (n.rels || []).slice().sort((a, b) => (REL_ORDER.indexOf(a) + 1 || 99) - (REL_ORDER.indexOf(b) + 1 || 99))[0];
  if (!r) return '';
  if (['배우자', '아버지', '어머니', '형제자매', '자식'].includes(r) && LIFE.kinWord) return LIFE.kinWord(P, n);
  if (r === '친척' && n.role) return n.role;
  /* 이야기 배역 이름(두목·왈패 등)은 나와의 사이가 아니라 그 사람의 자리다. '내게는 두목이다'로 읽히지 않게 뺀다(2026-12-08 QA: 자릿세 뜯는 흑도 두목) */
  if (/^(두목|부두목|우두머리|왈패|건달|졸개|도적|산적|관주|장궤|노인|아이|상인|노상인|거상|훈장|관리|포교|사또|습격자|습격대장|흉수|추격자|빚쟁이|제안자|같은 패)$/.test(r)) return '';
  return r === '아는 사람' ? '' : r;
};
// 찾아온 세력 사람(bindVisitor)이 어떤 사람인지: 동네 사람들이 들어 아는 만큼(별호·이름값·나이·맡은 일). 화면을 그릴 때 부르므로 난수를 쓰지 않고 이름으로 고른다
ORG.visitRep = function (P, n, famed) { /* famed: 본문이 이미 '이름난'이라 부른 사람은 이름값이 있는 쪽으로 말한다 */
  const h = [...String(n.name || '')].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0, pick = a => a[h % a.length];
  const org = n.org || '', kid = P.age < 15, who = kid ? '마을 어른들' : '사람들', r = famed ? Math.max(3, n.realm || 0) : n.realm || 0, age = n.age || 40, job = String(n.role || '').replace(org + '의 ', '');
  const yrs = Math.max(5, Math.min(40, age - 20 - (h % 6)));
  if (n.epithet) return pick([`${J("「" + n.epithet + "」", "이라")}는 별호로 더 알려진 사람이다. ${who}도 별호를 듣고서야 고개를 끄덕였다.`, `${org} 사람 가운데 「${n.epithet}」라고 하면 ${who}이 먼저 안다.`]);
  if (r >= 5) return pick([`${org}에서도 손꼽히는 고수라고 한다. 그런 사람이 직접 왔다는 데 ${who}이 놀랐다.`, `이름만 대면 이 근방 무관 관주들이 길을 비킨다는 사람이다.`]);
  if (r >= 3) return pick([`${org}에서 ${LIFE.yearsWord ? LIFE.yearsWord(yrs) : '여러 해'} 넘게 ${job} 일을 맡아 온 사람이라고 ${who}이 수군댔다.`, `근방 고을에는 꽤 알려진 이름이다. 산적 몇을 혼자 쫓아 보냈다는 이야기가 돈다.`, `크게 이름난 사람은 아니어도 ${org}의 옷을 입은 것만으로 ${who}의 말소리가 낮아졌다.`]);
  if (r >= 2) return pick([`사람 이름보다 ${org}라는 이름이 먼저 들렸다. 그 사람 자신은 ${org}에서 ${job} 노릇을 한 지 ${LIFE.yearsWord ? LIFE.yearsWord(Math.min(yrs, 12)) : '몇 해'}쯤 된다고 했다.`, `${who} 말로는 장터에서 왈패 셋을 맨손으로 눕힌 적이 있다고 한다. 이름난 고수까지는 아니다.`, `${org}에서 해마다 이 길로 사람을 보내는데, 올해 온 사람은 처음 보는 얼굴이다.`]);
  return pick([`${org}에서 왔다는 것 말고는 아는 것이 없다. ${age < 30 ? '아직 젊어 이름이 날 나이는 아니다.' : '이름이 날 만한 자리는 아닌 듯하다.'}`, `${org}에 몸담은 지 몇 해 안 되는 사람이라고 했다. 이름난 사람은 아니다.`, `${who}도 이름은 모른다. ${org}에서 보냈다니 믿을 뿐이다.`]);
};
// 처음 화면에 나오는 사람이면 소개 한 줄, 3년 넘게 안 보였으면 회상 한 줄(주인공이 아는 것만)
const cop = w => { const c = String(w).charCodeAt(String(w).length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? `${w}이다` : `${w}다`; };
ORG.whoNote = function (P, n) {
  if (!n || !n.name || !P.bonds.includes(n)) return '';
  const rel = ORG.relWord(P, n), seen = n.seenY;
  n.seenY = P.year;
  if (seen == null) {
    if (n.family || ['아버지', '어머니', '자식', '형제자매', '친척', '손주'].some(r => (n.rels || []).includes(r))) return ''; /* 친척도 식구다. '8년 전에 처음 알게 된 할머니'는 없다(2026-12-08 QA) */
    const where = n.title || (n.org && !String(n.role || '').startsWith(n.org) && !/에서 만난/.test(n.role || '') ? `${n.org}의 ${n.role || '사람'}` : n.role || ''); // 직함에 이미 소속이 들어 있으면 겹쳐 붙이지 않는다(2026-12-08: '하북팽가의 하북팽가의 동료')
    const when = n.since != null && n.since < P.year ? `${LIFE.yearsWord(P.year - n.since)} 전에 처음 알게 된 ` : '';
    const relIn = rel && where && where.includes(rel); /* '나부파의 사매 진연소, 내게는 사매다'처럼 겹치면 뒤를 뺀다(2026-12-08 QA) */
    const rep = n.visit ? ORG.visitRep(P, n) : '';
    return (rel && !relIn ? `${when}${where ? where + ' ' : ''}${n.name}, 내게는 ${cop(rel)}.` : `${when}${where ? where + ' ' : ''}${cop(n.name)}.`) + (rep ? ' ' + rep : '');
  }
  if (P.year - seen >= 3) {
    if (P.member && n.fid != null && n.fid === P.member.fid && !/유람|떠돈|강호/.test(P.plan || '') && n.alive !== false) return ''; /* 같은 방·같은 사문에서 날마다 얼굴을 보는 사람에게 「세 해 만에 보는 동료」는 없다(2026-12-15 정독: 흑수방 부두 행동대 동료) */
    if ((n.rels || []).includes('배우자') || ((n.rels || []).includes('자식') && (n.age == null || n.age < 20))) return ''; /* 한집 사는 짝·어린 자식에게 '13년 만에 보는 자식'은 없다(2026-12-08 UI QA) */
    // 첫 만남 머리말은 짧은 사건 이름일 때만, 식구에게는 붙이지 않는다(2026-12-04 QA: '1428년 일류에 올랐다고 한다.」 때', 아버지 '28살 때 처음 얽혔다')
    const fam = n.family || ['아버지', '어머니', '자식', '형제자매', '친척', '손주'].some(r => (n.rels || []).includes(r));
    const first0 = String((n.log || [])[0] || '').split(' — ')[0], first = !fam && /^\d+세 · [^.!?」「]{1,30}$/.test(first0) ? first0 : null; // 결과 한 마디(' — ')는 떼고 사건 이름만
    /* 마지막으로 본 해가 처음 만난 해보다 앞서면 처음 만난 해를 쓴다(2026-12-08 QA: 열여섯 살에 '16년 만에 보는 은인', 14살 때 처음 얽힘) */
    let base = seen;
    if (n.since != null && n.since > base) base = n.since;
    const fa = /^(\d+)세/.exec(first0); if (fa && P.age != null) base = Math.max(base, P.year - (P.age - +fa[1]));
    const ago = P.year - base;
    if (ago < 3) return '';
    return `${LIFE.yearsWord ? LIFE.yearsWord(ago) : '여러 해'} 만에 보는 ${rel ? rel + ' ' : ''}${cop(n.name)}.${first ? ` ${first.replace(/^(\d+)세 · /, (_, a) => `${LIFE.nativeN ? LIFE.nativeN(+a) : '어린'} 살 때 「`)}」 일로 처음 얽혔다.` : ''}`;
  }
  return '';
};
// 인연 탭 묶음
ORG.groupOf = function (n) {
  const r = n.rels || [];
  if (r.some(x => ['아버지', '어머니', '형제자매', '배우자', '자식', '가족', '손주', '친척', '장인어른', '처가 사람'].includes(x)) || n.kinOf) return '집안';
  if (r.some(x => ['정인', '혼약', '정혼자', '마음에 둔 사람', '헤어진 사람', '옛 배우자'].includes(x))) return '마음';
  if (r.some(x => ['스승', '사형', '사저', '사제', '사매', '동문', '윗사람', '고참'].includes(x)) || n.instHead) return '사문·소속';
  if (r.some(x => ['제자', '수하'].includes(x))) return '내 사람';
  return '강호';
};

// ---------- 사소한 일이 끝장으로 번지지 않게: 원수는 앙금이 쌓여야 된다 ----------
// life.js applyFx의 rel:원수가 부른다. 크게 다치거나 목숨이 걸린 일이 아니면 첫 두 번은 앙금으로만 남는다
ORG.grudgeGate = function (P, npc, list, t) {
  if (!npc) return true;
  const grave = (list || []).some(x => /^hurt:(중상|위중)|^death|^infamy\+\d{3,}/.test(x)) || (t && (t.saga || t.grave || t.src === '숙명' || t.src === '연계')) || (npc.rels || []).includes('원수');
  if (grave || (npc.grudge || 0) >= 2) return true;
  npc.grudge = (npc.grudge || 0) + 1;
  say(P, `${J(npc.name, '과와')} 사이에 앙금이 남았다.${npc.grudge >= 2 ? ' 다음에 또 부딪치면 돌이킬 수 없을 것이다.' : ''}`, 'muted');
  return false;
};
})();
