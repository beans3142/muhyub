// 뒤에서 오는 제안(T35, 2026-12-08 사용자: "뒤에서 오는 제안: 담합, 영입, 마교의 섭외").
// 공론에 오르는 장로회(engine/organizations/council.js)와 달리, 사문 몰래 한 사람에게만 오는 제안이다. 셋 다 까닭이 있어야 온다.
//  - 담합: 당주·장로 줄(사파는 두목 아래 줄)에 앉은 내게 이웃·맞수 세력의 사람이 뒷약조를 내민다. 정파는 시전·비무 회합, 사파는 길목과 상납 떼먹기.
//  - 영입: 이름이 났거나 사문에서 대우를 못 받는 내게 다른 세력이 자리를 약속하며 빼 가려 한다. 매인 몸이 건너가면 사문을 등진 것이 된다(join의 배신 처리).
//  - 마교의 섭외: 사문을 등졌거나, 쫓겨났거나, 이길 수 없는 원수가 있거나, 피를 묻혀 왔거나, 마기가 도는 사람에게만 온다. 강자존과 광신의 말투다.
// 고른 길마다 1~3년 뒤 후속이 온다. 아이(열여덟 아래)·수장·해당이 없는 사람에게는 오지 않고, 한 번 오면 대여섯 해는 다시 오지 않는다. 같은 갈래는 한 생에 두 번까지.
(function () {
const LIFE = (typeof window !== 'undefined' ? window : globalThis).LIFE; if (!LIFE) return;
const G = typeof window !== 'undefined' ? window : globalThis;
const O = LIFE.OFFER = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
const fd = id => I().facDef(id);
const league = P => { const l = fd('league'); return l && live(P, l) ? l : null; };
const town = f => (f && f.at && G.PLACES2 && G.PLACES2[f.at]) ? G.PLACES2[f.at].n : '고을';
const ess = w => String(w) + (J(w, '이가').endsWith('이') && J(w, '이가').length > String(w).length && J(w, '이가').slice(String(w).length) === '이' ? '이었' : '였'); // 받침 따라 이었/였
const lord = d => d && d.id === 'mingjiao' ? '명존' : '천마님'; // 명교는 광명의 명존을, 천마신교는 천마를 받든다
const ago = (P, d) => { const y = P.year - d.from; return y <= 1 ? '지난해' : y === 2 ? '두 해 전' : y === 3 ? '세 해 전' : '몇 해 전'; }; // 플레이어 글에 숫자를 쓰지 않는다(2026-12-22: 「3년 전」이 그대로 나왔다)

function st(P) { return P.offer || (P.offer = { cd: 0, n: {}, due: [], log: [] }); }
// 세력이 이 해에 살아 있나(세계가 없으면 개파·멸문 연도로 본다)
function live(P, f) {
  if (!f) return false;
  if (P.world && P.world.F) { const w = P.world.F[f.id]; return !!(w && w.alive && w.state !== '멸문' && w.state !== '잠적' && (w.foundY == null || w.foundY <= P.year)); }
  return (!f.from || f.from[0] <= P.year) && !(f.to && f.to[0] < P.year);
}
// 매인 몸: 정식 제자·직계·교도·산채 형제. 속가·고용·객경은 아니다
function bound(P) { const m = P.member; return !!(m && !['속가', '고용', '객경'].includes(m.kind) && m.disc !== '속가제자'); }
const SECT = ['sect', 'clan'], DARK = ['bandit', 'info'];
const later = (P, k, u) => st(P).due.push(Object.assign({ k, y: P.year + 1 + Math.floor(P.R() * 3), from: P.year }, u));
function envoy(P, role, x, up) {
  const n = I().makeNpc(P, role, [0, 1], { martial: true, fac: x });
  n.org = x.n; n.fid = x.id; n.age = Math.max(n.age || 0, 35 + Math.floor(P.R() * 20));
  return n;
}
function* ask(P, title, text, who, opts) {
  const l = opts.filter(o => !o.need || o.need());
  if (!l.length) return;
  const ch = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, l) : yield { ask: title, text, month: P.month, who: who || null, options: l.map(o => [o.t, LIFE.READ ? LIFE.READ.soft(P, o.h || '', who) : (o.h || '')]) };
  const k = Number.isInteger(ch) && l[ch] ? ch : 0;
  say(P, text, 'bond'); say(P, `▸ ${l[k].t}`, 'pick');
  yield* l[k].go();
}

// ---------- 누구에게 오나 ----------
// 담합: 남의 세력 사람이 아니라 내 사문의 줄에 앉은 사람. 정파 문파·세가는 장로회에 불려 가는 줄(당주·각주 이상), 사파는 사다리 위쪽
function colludeGate(P) {
  const m = P.member; if (!bound(P) || P.age < 25 || P.age > 75 || I().isHead(P) || P.force) return null;
  const f = fd(m.fid); if (!f || !['정', '사'].includes(f.t)) return null;
  if (SECT.includes(f.lad)) { const s = LIFE.COUNCIL && LIFE.COUNCIL.seat(P); if (!s || !s.hall || s.head) return null; }
  else if (DARK.includes(f.lad)) { const n = I().ladderOf(f).length; if ((m.rank || 0) < Math.max(2, n - 4)) return null; }
  else return null;
  // 상대: 맞수가 먼저, 없으면 같은 쪽 같은 꼴의 다른 세력
  const kinds = SECT.includes(f.lad) ? SECT : DARK;
  const riv = (G.RIVALS || []).filter(p => p.includes(f.id)).map(p => fd(p[0] === f.id ? p[1] : p[0])).filter(x => x && x.t === f.t && kinds.includes(x.lad) && live(P, x));
  const l = riv.length && P.R() < 0.6 ? riv : (G.FACTIONS || []).filter(x => x.id !== f.id && x.t === f.t && kinds.includes(x.lad) && live(P, x));
  if (!l.length) return null;
  return { f, x: pk(P, l) };
}
// 영입: 이름이 났거나(명성 둘째 단계 이상) 절정 이상인데, 사문 안에서는 대우가 박하거나 이름이 밖까지 났을 때. 수장·마교 교도는 아니다
function poachGate(P) {
  const m = P.member; if (!bound(P) || P.age < 20 || P.age > 55 || I().isHead(P) || P.force || LIFE.indoors && LIFE.indoors(P)) return null; // 산 아래 객잔으로 부르는 일이다. 산문 안에는 오지 않는다
  const f = fd(m.fid); if (!f || !['정', '사'].includes(f.t) || ![...SECT, ...DARK].includes(f.lad)) return null;
  const fame = I().stageOf(P.fame || 0);
  if (P.realm < 3 || (fame < 2 && P.realm < 4)) return null;
  const n = I().ladderOf(f).length; if ((m.rank || 0) >= n - 2) return null; // 이미 맨 윗줄 바로 아래면 빼 갈 자리가 없다
  const slight = (P.rep[f.id] || 0) < 20 || (P.merit || 0) < 30 + (m.rank || 0) * 20;
  const kinds = SECT.includes(f.lad) ? SECT : DARK;
  const l = (G.FACTIONS || []).filter(x => x.id !== f.id && x.t === f.t && kinds.includes(x.lad) && live(P, x) && I().sideOk(P, x) && x.prestige >= (f.prestige || 1) - 1);
  if (!l.length) return null;
  return { f, x: pk(P, l), slight };
}
// 마교의 섭외: 까닭이 있는 사람에게만. 마교 교도·수장·정파에 매인 착한 사람에게는 오지 않는다
function demonCause(P) {
  const fl = P.flags, foe = (P.bonds || []).find(b => b.alive && !b.captive && (b.rels || []).includes('원수') && b.realm > P.realm);
  if (fl.apostate) { const af = fd(fl.apostate.fid); return { k: 'apostate', s: `"${af && af.t === '정' ? '사문을' : '몸담던 곳을'} 버리고 쫓기는 몸이라지. ${af && af.t === '정' ? '정파는' : '그쪽은'} 한번 등진 자를 다시 받지 않는다. 너를 받아 줄 곳은 우리뿐이다."` }; } // 사파를 등진 사람에게도 「정파는」이라 하지 않는다(원장 L-A443)
  if (fl.expelled) return { k: 'expelled', s: '"쫓겨났다지. 그 늙은이들이 네 무엇을 알아보았나. 규율로는 사람을 못 키운다. 힘이 키운다."' };
  if (fl.gongjeok) return { k: 'gongjeok', s: '"무림공적이라. 온 중원이 네 목을 노리는데 혼자서 몇 해를 버티겠나."' };
  if (foe) return { k: 'foe', foe, s: `"${foe.name}. 네가 이길 수 없는 사람이지. 네 사문의 무공으로는 평생이 걸려도 못 이긴다. 우리 무공이면 삼 년이다."` };
  if (P.mad && P.mad.lv >= 1) return { k: 'mad', s: '"이미 마기가 몸에 돌고 있다. 정파 놈들은 그걸 병이라 부르지만, 우리는 길이라 부른다."' };
  // 「정파 흉내」는 정파에 매인 사람에게만. 사파 수적·떠돌이에게 그대로 붙던 것을 막는다(원장 L-A443)
  if (P.align <= -30 && (P.kills || 0) > 0) { const mf = P.member && fd(P.member.fid); return { k: 'blood', s: `"네 손에 묻은 피 냄새는 우리 쪽 냄새다. ${mf && mf.t === '정' ? '정파 흉내를 내며' : mf ? '남의 밑에서 푼돈에 칼을 팔며' : '혼자 떠돌며 푼돈에 칼을 팔며'} 살 까닭이 없다."` }; }
  return null;
}
function demonGate(P) {
  if (P.age < 18 || P.age > 70 || P.realm < 3 || I().isHead(P) || P.force || P.flags.talma) return null;
  const m = P.member, f = m ? fd(m.fid) : null;
  if (f && f.t === '마') return null;
  const d = [fd('demon'), fd('mingjiao')].find(x => x && live(P, x)); if (!d) return null;
  const c = demonCause(P); if (!c) return null;
  if (f && f.t === '정' && bound(P) && P.align > 20 && c.k !== 'foe') return null;
  // 교는 멀다. 교의 땅이 아니면 이 근처 마을에 숨어 사는 교의 눈이 있어야 한다(v2/engine/world/land.js). 없으면 아무도 오지 않는다
  let eye = null; if (P.v2 && LIFE.LAND) { const w = LIFE.LAND.why(P, d.id); if (w !== '이웃' && w !== '전선') { eye = LIFE.LAND.tieNear(P, d.id, 30); if (!eye) return null; } }
  return { f, d, c, eye };
}

// ---------- 담합 ----------
function* collude(P, g) {
  const { f, x } = g, dark = DARK.includes(f.lad);
  const n = envoy(P, dark ? `${x.n}의 부두목` : x.lad === 'clan' ? `${x.n}의 총관` : `${x.n}의 외당 장로`, x, 1);
  let text, opts;
  if (!dark) {
    const why = pk(P, ['market', 'bout']);
    const cause = why === 'market'
      ? `${town(f)} 근처 약재 시전의 행수 자리를 두고 두 ${f.lad !== x.lad ? '세력이' : f.lad === 'clan' ? '집안이' : '문파가'} 해마다 값을 깎아 왔다. 올해는 양쪽 장부가 다 붉다.`
      : `내년 봄 ${league(P) ? '무림맹' : '정파 문파들의'} 비무 회합에서 ${J(f.n, '과와')} ${x.n}의 제자가 맞붙는 자리가 이미 정해졌다. 이긴 쪽이 표행 길목 하나를 맡는다.`;
    const prop = why === 'market'
      ? '"값을 서로 깎지 맙시다. 남쪽 시전은 그쪽이, 북쪽은 우리가. 장문인들께는 장사가 원래 그렇다고 하면 그만이오."'
      : `"셋째 판은 우리 아이에게 양보하시오. 대신 다음 길목 셋 가운데 둘은 그쪽 몫이오. ${league(P) ? '무림맹' : '회합의'} 어른들은 칼끝만 보지 속은 보지 않소."`;
    text = `${J(n.name, '이가')} 사람을 보내 ${town(f)} 근처 장터의 찻집 이층으로 불렀다. ${f.n}에는 알리지 말라는 말이 붙어 있었다. ${cause} ${J(n.name, '이가')} 찻잔을 밀며 말했다. ${prop} ` +
      `그의 소매 끝에 상단 장부가 삐죽 나와 있었다. ${x.n}의 곳간 사정이 급하다는 뜻이다.`;
    opts = [
      { t: '손을 잡는다', h: '은자가 들어오고 그쪽과 가까워진다. 들키면 사문에서 설 자리가 흔들린다', go: function* () {
        I().repAdd(P, x.id, 8); yield* fx(P, [`wealth+${20 + P.realm * 8}`, 'align-3'], null); I().meet(P, n); yield* fx(P, ['bond+8'], n);
        say(P, `${J(n.name, '이가')} 웃으며 은표 한 장을 찻잔 밑에 밀어 넣었다. "이건 인사요." 찻집을 나오는 길에 ${f.n}의 외당 제자 하나와 눈이 마주쳤다. 그는 고개만 꾸벅하고 지나갔다.`, 'muted');
        later(P, 'collA', { x: x.id, n: n.id, fid: f.id, why }); } },
      { t: '받는 척하고 사문에 아뢴다', h: '공적이 오른다. 그쪽은 속은 것을 곧 안다', go: function* () {
        I().repAdd(P, f.id, 6); I().repAdd(P, x.id, -12); yield* fx(P, ['merit+10'], null);
        say(P, `그 자리에서는 고개를 끄덕여 두고, 그날 밤 ${f.n}의 윗분께 찻집 이야기를 그대로 올렸다. 이튿날 ${f.n}에서 ${x.n}에 서신이 갔다. 이름은 적지 않았지만 누가 말했는지는 ${J(n.name, '이가')} 알 것이다.`, 'ok');
        later(P, 'collB', { x: x.id, n: n.id, fid: f.id }); } },
      { t: '자르고 입을 다문다', h: '아무 일도 없던 것으로 한다', go: function* () {
        say(P, `"그런 일이라면 나는 모르는 걸로 하겠소." 찻값을 놓고 일어났다. ${J(n.name, '은는')} 붙잡지 않았다. "그쪽 사람이 당신 하나는 아니오."`, 'muted');
        later(P, 'collC', { x: x.id, fid: f.id, why }); } },
    ];
  } else {
    text = `${J(n.name, '이가')} 술자리에서 목소리를 낮췄다. 한 표국의 표행이 ${J(f.n, '과와')} ${x.n}의 길목을 번갈아 지나는데, 서로 먼저 뜯겠다고 칼을 맞댄 게 올해만 세 번이다. ` +
      `"길목을 반씩 나눕시다. 그리고 위에 올리는 상납은 반만 올리고 나머지는 우리 둘이 나눕시다. 위에는 표행이 줄었다고 하면 그만이오." ` +
      `사파에서 윗사람 몫을 떼먹는 일은 흔하다. 들키면 손목이 날아가는 것도 흔하다.`;
    opts = [
      { t: '손을 잡고 상납을 떼어먹는다', h: '은자가 크게 든다. 들키면 두목의 칼이 온다', go: function* () {
        yield* fx(P, [`wealth+${30 + P.realm * 10}`, 'align-4'], null); I().meet(P, n); yield* fx(P, ['bond+6'], n); I().repAdd(P, x.id, 6);
        say(P, `그날부터 길목 장부가 두 권이 되었다. 위로 올라가는 장부와, ${J(n.name, '과와')} 나만 아는 장부다.`, 'muted');
        later(P, 'collA', { x: x.id, n: n.id, fid: f.id, dark: true }); } },
      { t: '두목에게 고해바친다', h: '두목의 신임을 얻는다. 그쪽은 원한을 품는다', go: function* () {
        I().repAdd(P, f.id, 8); I().repAdd(P, x.id, -15); yield* fx(P, ['merit+12'], null);
        say(P, `두목은 이야기를 다 듣고 술잔을 비웠다. "그놈들이 우리 몫까지 넘본단 말이지." 이튿날 ${x.n} 쪽 길목에 우리 형제들이 먼저 칼을 들고 섰다.`, 'ok');
        later(P, 'collB', { x: x.id, n: n.id, fid: f.id, dark: true }); } },
      { t: '길목만 나누고 상납은 건드리지 않는다', h: '싸움은 줄고 뒤탈도 적다', go: function* () {
        I().repAdd(P, x.id, 5); yield* fx(P, ['merit+4'], null);
        say(P, `"길목은 나눕시다. 위에 올리는 몫은 손대지 않겠소." ${J(n.name, '은는')} 혀를 찼지만 손은 잡았다. 그해 길목에서 칼 부딪는 소리가 그쳤다.`, 'muted');
        later(P, 'collC', { x: x.id, fid: f.id, dark: true }); } },
    ];
  }
  yield* ask(P, '뒷자리의 약조', text, n, opts);
}
function* collAfter(P, d) {
  const x = fd(d.x), f = fd(d.fid), n = (P.bonds || []).find(b => b.id === d.n && b.alive);
  if (!x || !f || !P.member || P.member.fid !== f.id) return false;
  if (d.k === 'collA') {
    const r = I().check(P, '지략', 55, 0, '뒷약조를 감춘다');
    if (r.ok) {
      yield* fx(P, [`wealth+${15 + P.realm * 6}`], null);
      say(P, d.dark ? `${ago(P, d)} 시작한 두 번째 장부는 아직 들키지 않았다. 두목은 표행이 준 줄 알고 길목 형제들을 더 풀었다. 늘어난 형제들 몫도 내가 떼어야 했다. 장부는 갈수록 두꺼워졌다.`
        : `${ago(P, d)} ${J(x.n, '과와')} 맺은 뒷약조는 조용히 굴러갔다. 해마다 명절이면 은자 상자가 왔다. 올해 상자 밑에는 짧은 쪽지가 깔려 있었다. "다음엔 장로회 표 하나만 부탁하오." 이제는 거절하기도 어렵다.`, 'muted');
      if (n) yield* fx(P, ['bond+4'], n);
    } else {
      I().repAdd(P, f.id, d.dark ? -20 : -15); yield* fx(P, [d.dark ? 'merit-20' : 'merit-15'], null);
      if (d.dark) { say(P, `${ago(P, d)} 시작한 두 번째 장부가 두목 손에 들어갔다. ${n ? J(n.name, '이가') : '그쪽 부두목이'} 제 목숨값으로 내놓은 것이다. 두목은 장부를 펼쳐 놓고 아무 말 없이 단검을 탁자에 꽂았다. 그날 나는 떼먹은 은자를 두 배로 물어내고 왼손 새끼손가락 한 마디를 내놓았다.`, 'ng'); yield* fx(P, ['hurt:경상:손'], null); }
      else say(P, `${ago(P, d)} 찻집에서 마주쳤던 외당 제자가 결국 입을 열었다. ${d.why === 'bout' ? `비무 회합의 셋째 판이 너무 싱겁게 끝나자 ${league(P) ? '무림맹' : '회합'}이 뒷조사를 했고, ${x.n}의 장로가 내 이름을 댔다. 장부에도 내 이름이 적혀 있` : `${x.n} 쪽 장부가 송사에 걸려 관아에 나왔고, 그 안에 내 이름이 적혀 있`}었다. ${f.lad === 'clan' ? '가법당' : '집법당'}에서 장부를 내 앞에 펼쳤다. 받은 은자를 모두 사문 곳간에 내고 한 해 동안 회의에 나가지 못했다.`, 'ng');
    }
    return true;
  }
  if (d.k === 'collB') {
    if (n && P.R() < 0.6) {
      say(P, d.dark ? `${ago(P, d)} 고해바친 일로 ${J(n.name, '은는')} 제 두목에게 버림받았다. 밤길에 그가 칼을 들고 앞을 막았다. "술잔 앞에서 고개를 끄덕이던 얼굴이 기억나는군."`
        : `${ago(P, d)} 그 일로 ${J(n.name, '은는')} ${x.n}에서 자리를 잃고 내려갔다. 어느 밤 객잔 앞에서 그가 길을 막았다. "찻집에서 웃던 얼굴이 기억나오. 오늘은 내가 웃을 차례요."`, 'act');
      const r = yield* I().fightAsk(P, n, '원한을 품은 사람', { forced: true }); if (!P.alive) return true;
      if (r && r.win) { yield* fx(P, ['fame+30'], null); say(P, `그는 칼을 떨어뜨리고 어둠 속으로 사라졌다. ${f.n}에서는 그 일을 두고 말이 없었다. 말이 없다는 것이 곧 인정이었다.`, 'ok'); }
      return true;
    }
    I().repAdd(P, f.id, 5); yield* fx(P, ['merit+8'], null);
    say(P, d.dark ? `${ago(P, d)} 고해바친 일 뒤로 두목이 나를 곁에 두었다. 큰 털이가 있을 때마다 내 이름을 먼저 불렀다. ${x.n} 쪽은 장터에서 나를 보면 침을 뱉었다.`
      : `${ago(P, d)} 찻집 일을 윗분이 잊지 않았다. 올해 외당 일을 나누는 자리에서 내 몫이 하나 늘었다. ${x.n} 사람들은 그 뒤로 내게 찻자리를 청하지 않는다.`, 'ok');
    return true;
  }
  if (d.k === 'collC') {
    if (d.dark) { I().repAdd(P, x.id, 3); yield* fx(P, ['wealth+10'], null); say(P, `${ago(P, d)} 길목을 나눈 뒤로 ${x.n} 쪽과 칼 부딪는 일이 없었다. 표국은 통행세가 일정해지자 오히려 표행을 늘렸다. 떼먹지 않아도 들어오는 몫이 늘었다.`, 'ok'); return true; }
    const other = I().makeNpc(P, `${f.n}의 당주`, [-1, 0], { martial: true });
    const text = `${ago(P, d)} 내가 자른 그 제의를 ${f.n}의 다른 사람이 받았다. ${ess(other.name)}다. 일은 ${d.why === 'bout' ? '비무 회합의 셋째 판에서' : '시전 장부에서'} 터졌고, ${f.lad === 'clan' ? '가법당' : '집법당'}이 사람을 하나씩 불렀다. 내 차례가 되자 집법 어른이 물었다. "그때 ${x.n} 사람이 자네에게도 찾아왔다는 말이 있네."`;
    yield* ask(P, '집법당의 물음', text, other, [
      { t: '그때 일을 그대로 털어놓는다', h: '왜 진작 말하지 않았느냐는 꾸중은 듣는다', go: function* () {
        I().repAdd(P, f.id, 4); yield* fx(P, ['merit-3'], null);
        say(P, `찻집에서 들은 말을 그대로 옮겼다. 집법 어른이 붓을 놓았다. "자른 것은 잘했네. 입을 다문 것은 잘못했고." ${J(other.name, '은는')} 그해 겨울 ${f.lad === 'clan' ? '대문을 나섰다' : '산문을 내려갔다'}.`, 'muted'); } },
      { t: '모르는 일이라 한다', h: '풍모. 들키면 의심이 남는다', go: function* () {
        const r = I().check(P, '풍모', 50, 0, '집법당의 물음을 넘긴다');
        if (r.ok) say(P, `"찻자리는 많았지만 그런 말은 들은 적이 없습니다." 집법 어른은 한참 나를 보다가 다음 사람을 불렀다.`, 'muted');
        else { I().repAdd(P, f.id, -8); yield* fx(P, ['merit-10'], null); say(P, `${J(other.name, '이가')} 대질 자리에서 찻집 이층 이야기를 꺼냈다. "그날 저 사람도 같은 방에서 나왔소." 받은 것이 없어도 감춘 것은 남았다.`, 'ng'); } } },
    ]);
    return true;
  }
  return false;
}

// ---------- 영입 ----------
function* poach(P, g) {
  const { f, x, slight } = g, dark = DARK.includes(f.lad), m = P.member;
  const n = envoy(P, dark ? `${x.n}의 두목` : x.lad === 'clan' ? `${x.n}의 총관` : `${x.n}의 외당 장로`, x, 1);
  const myT = (LIFE.rankName && LIFE.rankName(P)) || '제자';
  const lad = I().ladderOf(x), promised = dark ? Math.min(lad.length - 3, (m.rank || 0) + 1) : 0;
  const cause = slight
    ? (dark ? `지금 두목이 공을 세운 놈보다 제 사람을 먼저 챙긴다는 말이 ${x.n}에까지 퍼져 있었다.` : `${f.n}에서 공을 세우고도 ${myT} 자리에 머물러 있다는 것을 그쪽은 알고 있었다.`)
    : `내 이름이 ${x.n}의 귀에까지 들어간 모양이다.`;
  const need = dark ? `${J(x.n, '은는')} 지난해 ${pk(P, ['관군 토벌에 형제 스물을 잃어', '부두목 둘이 서로 칼질을 해서'])} 손이 모자라다.` : `${J(x.n, '은는')} 요즘 ${pk(P, ['고수 둘을 연달아 잃어', '후계 다툼으로 사람이 빠져나가', '새 분타를 열며 사람이 모자라'])} 이름 있는 사람이 급하다.`;
  const prop = dark ? `"우리 쪽으로 와라. ${lad[promised]} 자리를 주지. 네 두목이 떼 가는 몫의 절반만 받겠다. 사파에 의리가 어딨나. 더 주는 데로 가는 거지."`
    : `"${x.n}의 객경 자리를 비워 두었소. 처소와 녹봉, 그리고 ${x.lad === 'clan' ? '서고' : '장경각'} 출입을 약속하오. 다만 ${f.n}에는 알리지 말고 오셔야 하오."`;
  const text = `${J(n.name, '이가')} ${dark ? '도박장 뒷방으로' : `${town(f)} 근처 객잔 별채로`} 나를 불렀다. ${cause} ${need} ${prop} ` +
    `${dark ? '산채를 말없이 떠난 자는 배신자로 쫓긴다.' : '매인 몸이 사문을 말없이 떠나는 것은 등지는 것과 같다.'}`;
  yield* ask(P, '은밀한 영입', text, n, [
    { t: '건너간다', h: '사문을 등진다. 추격과 배신자 소리가 따른다', go: function* () {
      P._betray = true; I().join(P, x.id, '뒤로 손을 잡고 ', promised, null, dark ? undefined : '객경'); P._betray = false;
      if (!P.member || P.member.fid !== x.id) { say(P, `끝내 ${x.n}의 문턱을 넘지 못했다.`, 'muted'); return; }
      I().meet(P, n); yield* fx(P, ['bond+10'], n);
      later(P, 'poachA', { x: x.id, old: f.id, n: n.id, dark }); } },
    { t: dark ? '두목에게 알린다' : '사문에 알린다', h: '사문의 믿음을 얻는다. 그쪽 체면이 깎인다', go: function* () {
      I().repAdd(P, f.id, 8); I().repAdd(P, x.id, -10); yield* fx(P, ['merit+10'], null);
      say(P, dark ? `두목에게 뒷방 이야기를 그대로 했다. 두목은 껄껄 웃더니 내 잔을 채웠다. "그놈이 너를 그 값에 사려 했단 말이지. 나는 더 쳐주마."` : `그날 밤 윗분께 객잔 별채의 일을 그대로 아뢰었다. "${J(x.n, '이가')} 그런 수를 쓴단 말이냐." 이튿날 ${x.n}에 날 선 서신이 갔다.`, 'ok');
      later(P, 'poachB', { x: x.id, old: f.id, n: n.id, dark }); } },
    { t: '조용히 사양한다', h: '아무에게도 말하지 않는다', go: function* () {
      say(P, `"고맙지만 갈 데가 있는 몸이오." ${J(n.name, '은는')} 아쉬운 얼굴로 술값을 치렀다. "마음이 바뀌면 이 객잔 주인에게 말만 하시오."`, 'muted');
      later(P, 'poachC', { x: x.id, old: f.id, dark }); } },
  ]);
}
function* poachAfter(P, d) {
  const x = fd(d.x), old = fd(d.old); if (!x || !old) return false;
  if (d.k === 'poachA') {
    if (!P.member || P.member.fid !== x.id) return false;
    const text = d.dark ? `${ago(P, d)} ${J(x.n, '으로')} 건너온 뒤로 형제들은 나를 반만 믿었다. 어느 날 두목이 술자리에서 대놓고 물었다. "${old.n}의 비밀 길목과 숨긴 곳간 자리를 다 말해 봐라. 그래야 너도 우리 형제다."`
      : `${ago(P, d)} ${J(x.n, '으로')} 온 뒤로 대접은 약속대로였다. 그런데 오늘 ${J(x.lad === 'clan' ? '가주' : '장문인', '이가')} 나를 따로 불렀다. "${old.n}의 비전 초식, 그 셋째 변화의 약점을 그대가 가장 잘 알 것이오."`;
    yield* ask(P, '옛 사문의 비밀', text, null, [
      { t: '아는 것을 털어놓는다', h: '새 자리가 단단해진다. 옛 사문과는 완전히 끝난다', go: function* () {
        I().repAdd(P, old.id, -25); I().repAdd(P, x.id, 10); yield* fx(P, ['merit+15', 'align-5'], null);
        say(P, d.dark ? `길목 셋과 곳간 하나의 자리를 그려 주었다. 석 달 뒤 ${old.n}의 곳간이 털렸다. 그날부터 형제들이 내 잔을 먼저 채웠다.` : `종이에 초식의 틈을 그려 주었다. 그해 비무 회합에서 ${old.n}의 제자가 바로 그 틈을 찔려 쓰러졌다. 관중석에서 옛 사형 하나가 나를 찾아 눈을 돌렸다.`, 'muted'); } },
      { t: '옛 사문의 일은 말하지 않는다', h: '새 사람들의 눈길이 식는다', go: function* () {
        I().repAdd(P, x.id, -8); yield* fx(P, ['merit-8'], null);
        say(P, d.dark ? `"떠난 집 곳간까지 털어 바칠 생각은 없소." 두목이 코웃음을 쳤다. "의리 있는 척은. 그럼 왜 건너왔나." 그 뒤로 큰 털이에서 내 이름이 빠졌다.` : `"사문을 떠났어도 조사님의 초식까지 팔 수는 없습니다." 상대는 한동안 말이 없다가 고개를 끄덕였다. 다음 날부터 처소 앞을 지키는 사람이 하나 늘었다. 한 번 떠난 사람은 두 번도 떠난다는 눈치였다.`, 'muted'); } },
    ]);
    return true;
  }
  if (!P.member || P.member.fid !== old.id) return false;
  if (d.k === 'poachB') {
    if (P.R() < 0.5) {
      I().repAdd(P, old.id, -4);
      say(P, `${ago(P, d)} 영입 제의를 일러바친 앙갚음인지, 강호에 소문이 돌았다. "${J(P.name || '그 사람', '이가')} ${x.n}에 몸값을 흥정하다 값이 안 맞아 돌아섰다더라." ${d.dark ? '형제 몇이 나를 곁눈질했다.' : '사문 안에서 몇몇이 나를 보는 눈이 달라졌다.'} 소문을 낸 쪽이 어디인지는 알지만 증거가 없다.`, 'ng');
      return true;
    }
    I().repAdd(P, old.id, 6); yield* fx(P, ['merit+10'], null);
    say(P, d.dark ? `${ago(P, d)} 일을 두목은 잊지 않았다. 올해 새 길목을 하나 열면서 그 길목을 나에게 맡겼다. "더 쳐준다고 했잖아."` : `${ago(P, d)} 일을 윗분이 잊지 않았다. 올해 새로 연 분타의 일을 나에게 맡기며 한마디 했다. "밖에서 그 값을 매기는 사람이면, 안에서도 그만큼은 써야지."`, 'ok');
    return true;
  }
  if (d.k === 'poachC') {
    const jr = I().makeNpc(P, d.dark ? `${old.n}의 형제` : `${old.n}의 사제`, [-2, -1], { martial: true });
    I().repAdd(P, old.id, 3);
    say(P, `${ago(P, d)} 내가 사양한 그 자리에 ${J(x.n, '은는')} 결국 ${old.n}의 다른 사람을 데려갔다. ${ess(jr.name)}다. 떠나기 전날 밤 ${J(jr.name, '이가')} 내 방에 와서 물었다. "${d.dark ? '형님' : P.sex === 'f' ? '사저' : '사형'}도 같은 말을 들었다면서요. 왜 안 가셨습니까." 대답하기 전에 그는 이미 짐을 메고 있었다. ${d.dark ? '산채' : '사문'}에서는 그 뒤로 나를 두고 "한 번 흔들렸어도 남은 사람"이라 했다.`, 'muted');
    return true;
  }
  return false;
}

// ---------- 마교의 섭외 ----------
function* demon(P, g) {
  const { f, d, c, eye } = g;
  const n = envoy(P, `${d.n}의 외전 사자`, d, 1);
  const V = eye && LIFE.LAND.vil(P, eye), cover = V && { 약초: '약재를 사러 다니던 장사꾼', 누에: '비단 실을 사던 중개인', 소금: '소금 짐을 지던 짐꾼', 길목: '주막에 달방을 얻어 살던 길손', 목장: '말을 사고팔던 거간꾼' }[V.work] || '그릇을 때우며 돌아다니던 땜장이';
  const come = V ? `${V.n}에서 몇 해째 ${cover} 하나가 밤길에 앞을 막았다. 장터에서 몇 번 본 얼굴이었다. 이름을 ${J(n.name, '이라')} 했다. ` : `밤길에 ${J(n.name, '이가')} 앞을 막았다. `;
  const text = `${come}칼은 뽑지 않았다. 소매 안쪽에 검은 불꽃 문양이 언뜻 보였다. ${d.n}의 사람이다. ${c.s} ` +
    `그가 품에서 구결 한 장을 꺼내 보였다. 첫 줄만 읽어도 단전이 꿈틀했다. "${lord(d)} 아래에서는 출신을 묻지 않는다. 강하면 위로 가고, 약하면 밟힌다. 그게 전부다. 사흘 뒤 이 자리에서 답을 듣겠다."`;
  const tell = league(P);
  yield* ask(P, '마교의 섭외', text, n, [
    { t: '입교한다', h: '마교 교도가 된다. 정파와는 돌아올 수 없는 길이다', go: function* () {
      if (bound(P)) P._betray = true; I().join(P, d.id, `${J(n.name, '을를')} 따라 `, 0); P._betray = false;
      if (!P.member || P.member.fid !== d.id) { say(P, `사흘 뒤 그 자리에 갔지만 ${J(n.name, '은는')} 오지 않았다.`, 'muted'); return; }
      I().meet(P, n); yield* fx(P, ['bond+6', 'align-8'], n);
      later(P, 'demonA', { d: d.id, n: n.id, cause: c.k, old: f ? f.id : null }); } },
    { t: '거절한다', h: '사자는 두 번 묻지 않는다', go: function* () {
      say(P, `사흘 뒤 그 자리에 가서 고개를 저었다. ${J(n.name, '은는')} 구결을 도로 품에 넣었다. "${lord(d)}은 두 번 묻지 않는다. 그리고 우리 얼굴을 본 자를 오래 두지도 않는다."`, 'muted');
      later(P, 'demonB', { d: d.id, n: n.id }); } },
    { t: tell ? '무림맹에 알린다' : '관아에 알린다', h: '정파의 신망을 얻는다. 마교가 알게 된다', need: () => P.align >= -10, go: function* () {
      if (tell) I().repAdd(P, tell.id, 10); yield* fx(P, ['fame+40', 'align+3'], null);
      say(P, `사흘 뒤 그 자리에 간 것은 내가 아니라 ${tell ? '무림맹의 무사들' : '관아의 포졸들'}이었다. ${J(n.name, '은는')} 포위를 뚫고 달아났지만 왼팔에 깊은 상처를 남겼다. 사자가 사라진 덤불에 구결 한 장이 반쯤 타다 남아 있었다.`, 'ok');
      later(P, 'demonC', { d: d.id, n: n.id, tell: tell ? tell.id : null }); } },
  ]);
}
function* demonAfter(P, dd) {
  const d = fd(dd.d); if (!d) return false;
  const n = (P.bonds || []).find(b => b.id === dd.n && b.alive);
  if (dd.k === 'demonA') {
    if (!P.member || P.member.fid !== d.id) return false;
    if (P.year - (P.member.since || P.year) > 3 || (P.member.rank || 0) >= 3) return false; // 「새로 든 자」의 시험은 갓 든 사람에게만(2026-12-22 QA 05e: 고참에게 옴)
    const judge = envoy(P, `${d.n}의 형당 장로`, d, 1);
    const text = `${ago(P, dd)} 입교한 뒤로 아무도 나를 믿지 않았다. 오늘 형당 장로 ${J(judge.name, '이가')} 나를 불렀다. "새로 든 자는 피로 증명한다. 네가 떠나온 쪽 사람 하나를 베어 오너라. 누구든 좋다." 곁에 선 교도들이 웃었다. 지난달 같은 말을 거절한 자는 형당 마당에 사흘 매달렸다.`;
    yield* ask(P, '피의 증명', text, judge, [
      { t: '시킨 대로 한다', h: '교단 안에 자리를 얻는다. 손에 피가 묻는다', go: function* () {
        yield* fx(P, ['align-15', 'infamy+60', 'merit+20'], null); if (dd.old) I().repAdd(P, dd.old, -20);
        say(P, `${dd.old ? fd(dd.old).n + '의 옛 동료' : '정파의 순찰 무사'} 하나를 밤길에서 베었다. 형당 장로가 피 묻은 소매를 보고 처음으로 이름을 불렀다. 그날 밤 꿈에 그 무사의 얼굴이 나왔다. 다음 날부터는 나오지 않았다.`, 'muted'); } },
      { t: '거절하고 칼로 답한다', h: '강자존. 이기면 아무도 다시 묻지 않는다', go: function* () {
        say(P, `"증명은 칼로 하겠소. 당신을 상대로." 마당이 조용해졌다. ${J(judge.name, '이가')} 웃으며 칼을 뽑았다. "좋다. 그것도 증명이다."`, 'act');
        const r = yield* I().fightAsk(P, judge, '형당 장로와의 겨룸', { forced: true }); if (!P.alive) return;
        if (r && r.win) { yield* fx(P, ['merit+25', 'infamy+40'], null); say(P, `장로가 무릎을 꿇자 아무도 웃지 않았다. 그 뒤로 내게 피의 증명을 묻는 사람은 없었다. 강한 자는 묻지 않는 곳이다.`, 'ok'); }
        else { yield* fx(P, ['merit-10'], null); say(P, `장로가 칼을 거두며 말했다. "약한 자는 증명할 자격도 없다. 다음엔 시킨 대로 해라." 교도들이 웃으며 흩어졌다. 그날 밤 상처를 싸매는 동안 물 한 그릇 떠다 주는 사람이 없었다.`, 'ng'); } } },
    ]);
    return true;
  }
  if (dd.k === 'demonB') {
    if (P.member && P.member.fid === d.id) return false;
    if (P.R() < 0.6) {
      const k = envoy(P, `${d.n}의 살수`, d, 1);
      say(P, `${ago(P, dd)} 거절한 그 밤의 말대로였다. 객잔 지붕에서 기척이 내려왔다. 검은 불꽃 문양을 단 사람이었다. "얼굴을 본 자는 오래 두지 않는다고 했다."`, 'act');
      const r = yield* I().fightAsk(P, k, '마교의 살수', { forced: true }); if (!P.alive) return true;
      if (r && r.win) { yield* fx(P, ['fame+40'], null); say(P, `살수의 품에서 내 이름과 생김새가 적힌 쪽지가 나왔다. 그 밑에 이름이 두 개 더 있었다. 둘 다 그해 봄 시신으로 발견된 사람이었다.`, 'ok'); }
      return true;
    }
    say(P, `${ago(P, dd)} 내가 거절한 그 사자가 다른 사람을 데려갔다는 말이 들렸다. ${ess(pk(P, ['파문당한 어느 문파의 이대제자', '원수를 못 갚아 술로 살던 낭인', '사문이 망해 떠돌던 검객']))}다고 한다. 올해 그 사람이 마교의 깃발 아래 정파 분타 하나를 불태웠다. 그 밤 내가 고개를 저었던 자리에 그가 대신 섰던 것이다.`, 'muted');
    return true;
  }
  if (dd.k === 'demonC') {
    if (P.R() < 0.5) {
      const k = envoy(P, `${d.n}의 무사`, d, 1);
      say(P, `${ago(P, dd)} 무림맹에 알린 일의 값을 마교가 받으러 왔다. 왼팔에 흉터가 있는 사자가 무사 하나를 데리고 길을 막았다. "${lord(d)}은 잊지 않는다." 사자는 뒤로 물러서고 무사가 앞으로 나왔다.`, 'act');
      const r = yield* I().fightAsk(P, k, '마교의 보복', { forced: true }); if (!P.alive) return true;
      if (r && r.win) { yield* fx(P, ['fame+50'], null); say(P, `무사가 쓰러지자 사자는 아무 말 없이 사라졌다. 강자존이다. 이긴 자에게는 다시 오지 않는다.`, 'ok'); }
      return true;
    }
    if (dd.tell) I().repAdd(P, dd.tell, 5); yield* fx(P, ['fame+30'], null);
    say(P, `${ago(P, dd)} 그 밤 덤불에서 주운 구결 조각을 무림맹이 풀었다. 마교가 정파 문파 셋에 심어 둔 사람들의 암호였다. 그해 가을 첩자 넷이 잡혔다. 맹의 서신 끝에 내 이름이 한 줄 적혀 있었다.`, 'ok');
    return true;
  }
  return false;
}

// ---------- 해마다 ----------
const KINDS = [['collude', colludeGate, collude, 1.5], ['poach', poachGate, poach, 1.5], ['demon', demonGate, demon, 1.0]];
const AFTER = { collA: collAfter, collB: collAfter, collC: collAfter, poachA: poachAfter, poachB: poachAfter, poachC: poachAfter, demonA: demonAfter, demonB: demonAfter, demonC: demonAfter };
O.KINDS = KINDS.map(k => k[0]);
O._gate = { colludeGate, poachGate, demonGate }; O._run = { collude, poach, demon, AFTER }; // 검산용
O.year = function* (P) {
  if (!P.alive || P.age < 18 || P.captivity) return;
  const c = st(P);
  // 몇 해 뒤 돌아오는 일 먼저. 사정이 바뀌어 맞지 않으면 조용히 지운다
  const due = c.due.find(d => d.y <= P.year);
  if (due) { c.due = c.due.filter(d => d !== due); const fn = AFTER[due.k]; if (fn) { const r = yield* fn(P, due); if (r) c.log.push([P.year, due.k]); } return; }
  if (c.cd > P.year || P.R() > 0.2) return;
  const l = KINDS.map(k => [k, (c.n[k[0]] || 0) < 2 ? k[1](P) : null]).filter(x => x[1]);
  if (!l.length) return;
  const [k, g] = I().wpick(P, l, x => x[0][3]);
  c.n[k[0]] = (c.n[k[0]] || 0) + 1; c.cd = P.year + 5 + Math.floor(P.R() * 3); c.log.push([P.year, k[0]]);
  yield* k[2](P, g);
};
})();
