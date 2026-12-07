// 거둔 사람과 이어진 사람(2026-12-07, LIFE.RT). 설계·측정: docs/p26-orgs.md 9장
// 사용자 요구 T40~T43:
//  T40 살려 주기·수하로 들이기·하위 세력 영입이 한 번 고르고 끝나지 않는다. 몇 해에 걸친 이야기가 된다.
//  T41 들이기 전에 뒤탈이 보인다(「이 자를 들이면 이런 일이」). 사람 보는 눈(수읽기·관상)만큼 또렷하다.
//  T42 거둔 사람(수하·하위 세력)의 뒷이야기. 하위 세력은 스스로 일을 벌인다(공물, 내 이름을 판 행패, 구원 요청, 딴마음).
//  T43 이어진 사람(의형제·사형제·스승·벗·은인·하위 세력)이 비급·병기·영약·소식·사람을 보낸다.
// 그 밖에(p26-orgs 남은 것): 친척 밖 가까운 사람도 늙어 위독해지고, 임종을 지킬지 고른다.
// 무협 장르 관습: 은혜는 갚고 원한도 갚는다(恩怨分明). 거둔 사람은 저마다 지난날을 끌고 온다. 의형제는 서로 돕는다.
(function () {
const RT = LIFE.RT = {};
const I = () => LIFE._in;
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const alive = n => n && n.alive !== false && !n.gone && !n.captive && !n.missing && !n.beast;
const bump = (n, v) => { if (n) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + v)); };
const S = P => P.rt || (P.rt = { c: {}, subs: {} });
const cnt = (P, k) => { const c = S(P).c; c[k] = (c[k] || 0) + 1; };
RT.st = S;
const tsum = (P, k) => I().fxAll(P, 'check').reduce((x, c) => x + ((c && c[k]) || 0), 0);
const money = v => I().money(v);
const drop = (n, r) => { n.rels = (n.rels || []).filter(x => x !== r); };
for (const a of ['목숨을 맡긴 사이', '거둔 사람의 내일', '이어진 손', '하위 세력을 다스리다', '임종을 지키다']) if (LIFE.ACHS && !LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);

// 고르는 자리 하나. 자동 진행은 가중(w)으로 고른다
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n));
  if (!l.length) return null;
  let ch;
  if (P.auto) { const w = l.map(o => o.w == null ? 1 : o.w); let r = P.R() * w.reduce((a, b) => a + b, 0); ch = 0; for (let k = 0; k < w.length; k++) if ((r -= w[k]) <= 0) { ch = k; break; } }
  else ch = yield { ask: title, text, month: P.month, who: n, npc: n, options: l.map(o => [o.t, (typeof o.h === 'function' ? o.h(P, n) : o.h) || '']) };
  if (!Number.isInteger(ch) || !l[ch]) ch = 0;
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n && typeof n === 'object') (n.log = n.log || []).push(`${P.age}세 · ${title} — ${String(l[ch].t).replace(/[".]/g, '').slice(0, 14)}`);
  yield* l[ch].go(P, n);
  if (n && typeof n === 'object' && LIFE.RP) LIFE.RP.saw(P, n);
  return l[ch].t;
}
const note = (P, n, k, o) => LIFE.RP && LIFE.RP.note(P, n, k, o || {});

// ---------- T41: 들이기 전에 보이는 뒤탈 ----------
// 사람마다 지난날 하나(n.rtBag). 들일 때 정해지고, 들인 뒤 몇 해에 걸쳐 이야기가 된다(T40·T42)
const BAGS = {
  none: { w: 34, omen: ['눈빛이 곧다. 숨기는 것은 없어 보인다', '거칠지만 말과 눈이 같은 데를 본다', '밥을 먹는 데도 망설임이 없다. 뒤가 깨끗한 사람이다'], clear: '뒤탈은 없어 보인다' },
  foe: { w: 16, omen: ['손목에 오래 묶였던 자국이 있다. 어디선가 달아난 몸 같다', '말끝마다 문 쪽을 돌아본다. 쫓기는 사람의 버릇이다', '제 고향 이름을 묻자 말을 돌린다'], clear: '쫓기는 몸이다. 들이면 쫓는 자들도 함께 온다' },
  debt: { omen: ['손끝이 자꾸 소매 속 엽전을 센다. 노름판 사람의 손이다', '옷은 해졌는데 손가락의 가락지 자국은 새것이다. 큰돈을 잃은 지 얼마 안 됐다'], w: 14, clear: '빚이 있다. 빚쟁이가 따라올 것이다' },
  boss: { w: 14, omen: ['팔뚝에 지우다 만 문신이 있다. 어느 패거리의 표식이다', '허리를 숙이는 각도가 몸에 배어 있다. 오래 누군가를 모신 사람이다'], clear: '옛 두목이 있다. 그 두목이 순순히 놓아주지 않을 것이다' },
  spy: { w: 8, omen: ['대답이 너무 매끄럽다. 미리 외워 둔 말 같다', '묻지 않아도 될 것을 묻는다. 내 사람 수와 다니는 길목을 슬쩍 떠본다'], clear: '누군가의 끄나풀이다. 들이면 내 일이 샌다' },
  kin: { w: 14, omen: ['품에서 작은 약봉지가 비죽 나왔다. 앓는 식구가 있는 모양이다', '밥을 반만 먹고 반은 싸 둔다. 먹여 살릴 입이 있다'], clear: '먹여 살릴 식구가 있다. 그 식구가 약점도 되고 힘도 된다' },
};
RT.bag = function (P, n) {
  if (!n || typeof n !== 'object') return 'none';
  if (!n.rtBag) {
    const g = LIFE.temperOf ? LIFE.temperOf(P, n) : '담담';
    const w = k => BAGS[k].w * (k === 'spy' && g === '의' ? 0.3 : k === 'spy' && g === '탐' ? 1.6 : k === 'none' && g === '의' ? 1.3 : 1);
    n.rtBag = I().wpick(P, Object.keys(BAGS), w);
  }
  return n.rtBag;
};
// 들일지 고르는 자리의 귀띔: 사람 보는 눈(수읽기, 관상 특성)에 따라 또렷하게, 흐릿하게, 아무것도
RT.omen = function (P, n) {
  if (!n || typeof n !== 'object' || (n.age != null && n.age < 15)) return '';
  if (n.rtOmen && n.rtOmen.y === P.year) return n.rtOmen.t;
  const k = RT.bag(P, n), b = BAGS[k], i = I();
  const r = i.check(P, '수읽기', 52, tsum(P, '관상') + tsum(P, '용인') / 2);
  let t = '';
  if (r.ok) { t = `${b.clear}.`; n.rtSeen = 1; }
  else if (!r.fum && P.R() < 0.6) t = `${pk(P, b.omen)}.`;
  n.rtOmen = { y: P.year, t }; if (t) cnt(P, 'omen');
  return t;
};
RT.omenHint = (P, n) => { const t = RT.omen(P, n); return t ? ` · ${t}` : ''; };

// ---------- T40·T42: 거둔 사람의 뒷이야기 ----------
// 수하마다 n.rt = { y(들인 해), st(지난 마디), next(다음 마디가 올 해) }. 지난날(rtBag)이 마디를 정한다
const men = P => P.bonds.filter(n => alive(n) && has(n, ['수하']) && (n.age || 25) >= 15);
function initMen(P) {
  for (const n of men(P)) if (!n.rt) { RT.bag(P, n); n.rt = { y: P.year, st: 0, next: P.year + 1 + Math.floor(P.R() * 2) }; }
}
const callMe = P => P.force ? (P.sex === 'f' ? '아가씨' : '대형') : (P.sex === 'f' ? '아가씨' : '형님');
const q = (P, s) => s.replace(/\{c\}/g, callMe(P));
const leave = (P, n, why) => { drop(n, '수하'); n.rt.st = 9; if (why) n.rels.push(why); if (P.men > 0) P.men--; else if (P.force && P.force.men > 0) P.force.men--; };
const core = (P, n) => { n.rt.core = 1; n.title = n.title || '심복'; bump(n, 10); I().addAch(P, '목숨을 맡긴 사이'); };
const ARC = {
  // 쫓기는 몸: 쫓는 자가 오고, 막아 주면 더 큰 손이 온다
  foe: [
    function* (P, n) {
      const why = pk(P, ['고향 현령의 아들을 때려눕히고 달아났습니다. 그놈이 제 누이를 건드렸습니다', '옛 주인집 곳간을 털고 나왔습니다. 굶는 식구들 때문이었습니다', '형님으로 모시던 분의 원수를 베고 쫓기는 몸입니다']);
      const text = `낯선 사내 셋이 고을 어귀에서 ${n.name}의 생김새를 묻고 다닌다. 그날 밤 ${J(n.name, '이가')} 얼굴이 하얘져 찾아왔다. "${q(P, `{c}, 숨긴 게 있습니다. ${why}. 저를 내주셔도 원망하지 않겠습니다.`)}"`;
      yield* ask(P, '쫓아온 자들', text, n, [
        { t: '내 사람이다. 쫓는 자들을 막아선다', h: '싸움', w: 1.2, go: function* (P, n) {
          const i = I(), f = i.makeNpc(P, '추격대 우두머리', [-1, 0], { martial: true }); f.men = 3;
          const r = yield* i.fightAsk(P, f, '쫓아온 자들', {}); if (!P.alive) return;
          if (r && r.win) { say(P, `추격대가 물러갔다. ${J(n.name, '이가')} 무릎을 꿇고 오래 일어나지 않았다. "${q(P, '이 목숨, 이제 {c} 것입니다.')}"`, 'ok'); bump(n, 15); n.rt.prot = 1; note(P, n, 'together', { t: '쫓아온 자들' }); }
          else { say(P, `추격대에게 밀렸다. 이튿날 ${J(n.name, '이가')} 짧은 서신만 남기고 사라졌다. "제 탓에 다치시는 것은 못 보겠습니다." 서신 끝이 젖어 있었다.`, 'ng'); leave(P, n, '은혜 입은 이'); bump(n, 10); }
        } },
        { t: '사정을 듣고 값을 치러 매듭짓는다', h: P => `언변, 또는 ${money(Math.max(2, Math.round(P.wealth * 0.1)))}`, w: 1, go: function* (P, n) {
          const v = Math.max(2, Math.round(P.wealth * 0.1));
          if (P.wealth >= v + 1 || ok(P, '언변', 55)) { if (P.wealth >= v + 1) P.wealth -= v; say(P, `쫓는 자들의 우두머리와 마주 앉았다. ${P.wealth >= v ? `${money(v)}을 내밀고` : '긴 말 끝에'} 셈을 끝냈다. "이 일은 여기서 끝이오." 우두머리가 손을 털고 일어섰다. ${J(n.name, '이가')} 문밖에서 다 듣고 있었다.`, 'ok'); bump(n, 12); n.rt.st = 8; core(P, n); }
          else { say(P, '말은 길었지만 셈이 맞지 않았다. 쫓는 자들은 다음 달에 다시 오겠다며 돌아갔다.', 'muted'); n.rt.prot = 1; }
        } },
        { t: '사람을 들인 내가 어리석었다. 내준다', w: 0.3, go: function* (P, n) {
          say(P, `${J(n.name, '을를')} 묶어 내주었다. ${J(n.name, '은는')} 끌려가며 한 번도 돌아보지 않았다. 그 일을 본 수하들이 그날부터 내 앞에서 말을 아꼈다.`, 'ng');
          leave(P, n, '등 돌린 사람'); n.gone = true; note(P, n, 'betray', { t: '쫓아온 자들' }); P.align = Math.max(-100, P.align - 5);
          for (const m of men(P)) bump(m, -5);
        } },
      ]);
    },
    function* (P, n) {
      if (!n.rt.prot) { n.rt.st = 8; return; }
      const text = `${J(n.name, '을를')} 쫓던 집안에서 이번에는 사람이 정식으로 왔다. 무게 있는 칼잡이 둘을 거느렸다. "그자를 내주면 우리 집안과 귀하의 일은 없던 것으로 하겠소. 아니면 우리 집안 전부를 상대해야 할 거요."`;
      yield* ask(P, '쫓던 집안의 사자', text, n, [
        { t: '담판을 짓는다', h: '위압·언변', w: 1, go: function* (P, n) {
          if (ok(P, I().stageOf(P.fame || 0) >= 2 ? '위압' : '언변', 55, I().stageOf(P.fame || 0) * 4)) { say(P, `"그 사람은 내 식구요. 식구를 데려가려면 나를 먼저 넘으시오." 사자가 한참 내 눈을 보다 고개를 숙였다. 그 집안은 다시 오지 않았다.`, 'ok'); core(P, n); }
          else { say(P, '사자는 대꾸 없이 돌아갔다. 몇 달 뒤 우리 쪽 짐바리가 털렸다. 누구 짓인지는 다 알았다.', 'ng'); P.wealth = Math.max(0, P.wealth * 0.9); bump(n, 6); }
        } },
        { t: '맞서 싸운다', h: '싸움', w: 0.8, go: function* (P, n) {
          const i = I(), f = i.makeNpc(P, '그 집안의 칼잡이', [0, 1], { martial: true });
          const r = yield* i.fightAsk(P, f, '쫓던 집안의 칼', {}); if (!P.alive) return;
          if (r && r.win) { say(P, `칼잡이를 꺾자 사자가 물러섰다. 그날 밤 ${J(n.name, '이가')} 내 방 앞을 밤새 지켰다. 아무도 시키지 않았다.`, 'ok'); core(P, n); i.addFame(P, 40); }
          else { say(P, `${J(n.name, '이가')} 쓰러진 내 앞을 막아서 대신 칼을 맞았다. 사자는 그 모습을 보고 칼을 거두었다. "…저런 사람을 두었으면 됐소."`, 'muted'); core(P, n); }
        } },
        { t: `${n.name}에게 스스로 정하게 한다`, w: 0.5, go: function* (P, n) {
          if ((n.bond || 0) >= 45) { say(P, `${J(n.name, '이가')} 사자 앞에 나섰다. "나는 이제 이분 사람이오. 끝을 보려면 나를 베시오." 사자는 오래 망설이다 돌아갔다.`, 'ok'); core(P, n); }
          else { say(P, `${J(n.name, '이가')} 사자를 따라 나섰다. "제 일은 제가 끝내겠습니다." 그 뒤로 소식이 없다.`, 'muted'); leave(P, n, '옛 수하'); n.gone = true; }
        } },
      ]);
    },
  ],
  // 노름빚: 빚쟁이가 오고, 갚아 주면 다시 손대거나 끊는다
  debt: [
    function* (P, n) {
      const v = Math.max(2, Math.round(3 + P.wealth * 0.08));
      const text = `빚쟁이 패거리가 문을 두드렸다. ${J(n.name, '이가')} 노름판에서 쓴 차용증을 흔들었다. ${money(v)}. ${J(n.name, '은는')} 마당 구석에서 고개를 들지 못했다.`;
      yield* ask(P, '수하의 빚', text, n, [
        { t: '대신 갚아 주고 다시는 손대지 말라 한다', h: money(v), w: 1, need: P => P.wealth >= v + 0.5, go: function* (P, n) { P.wealth -= v; say(P, `빚을 갚았다. ${J(n.name, '이가')} 제 손등을 칼등으로 내리치며 맹세했다. "다시 패를 잡으면 이 손을 자르겠습니다."`, 'ok'); bump(n, 10); n.rt.paid = 1; note(P, n, 'helped', { t: '노름빚' }); n.owe = (n.owe || 0) + 1; } },
        { t: '일로 갚게 한다', w: 1, go: function* (P, n) { say(P, `빚쟁이에게 석 달 말미를 받아 냈다. ${J(n.name, '은는')} 석 달 동안 남들 두 배로 일했다. 빚은 제 손으로 다 갚았다.`, 'ok'); bump(n, 3); n.rt.st = 8; n.rt.next = P.year + 3; } },
        { t: '빚쟁이를 겁줘 쫓아낸다', h: '위압', w: 0.6, need: P => P.realm >= 1, go: function* (P, n) { if (ok(P, '위압', 50)) { say(P, '칼집으로 문설주를 한 번 쳤다. 빚쟁이들이 차용증을 떨어뜨리고 달아났다. 고을에는 「빚도 칼로 지우는 집」이라는 말이 돌았다.', 'muted'); I().addFame(P, 20, 'infamy'); bump(n, 6); n.rt.paid = 1; } else { say(P, '빚쟁이들은 물러갔지만 관아에 고발장을 넣었다. 포쾌가 두 번 다녀갔다.', 'ng'); P.wealth = Math.max(0, P.wealth - v / 2); } } },
        { t: '제 빚은 제가 지라며 내보낸다', w: 0.4, go: function* (P, n) { say(P, `${J(n.name, '은는')} 말없이 짐을 쌌다. 문을 나서다 돌아서서 절을 한 번 했다.`, 'muted'); leave(P, n, '옛 수하'); } },
      ]);
    },
    function* (P, n) {
      if (!n.rt.paid) { n.rt.st = 8; return; }
      if (P.R() < 0.4) {
        const text = `${J(n.name, '이가')} 또 노름판에 앉아 있더라는 말이 들렸다. 찾아가 보니 판 위에 내가 맡긴 은자가 놓여 있었다.`;
        yield* ask(P, '다시 잡은 패', text, n, [
          { t: '그 자리에서 판을 엎는다', w: 1, go: function* (P, n) { say(P, `판을 엎었다. ${J(n.name, '이가')} 무릎을 꿇었다. 그날 밤 제 새끼손가락을 묶어 내게 보였다. 그 뒤로 노름판 근처에도 가지 않았다.`, 'ok'); bump(n, 4); core(P, n); } },
          { t: '내보낸다', w: 0.8, go: function* (P, n) { say(P, `"두 번은 없다고 했다." ${J(n.name, '은는')} 대꾸하지 못했다.`, 'ng'); leave(P, n, '옛 수하'); P.wealth = Math.max(0, P.wealth - 1); } },
          { t: '한 번 더 믿어 본다', w: 0.5, go: function* (P, n) { say(P, '모른 척 돌아섰다. 다음 날 맡긴 은자가 그대로 돌아와 있었다. 반쯤은 빌린 돈이었을 것이다.', 'muted'); bump(n, 6); } },
        ]);
      } else {
        const v = Math.max(1, Math.round(2 + P.wealth * 0.04));
        say(P, `${J(n.name, '이가')} 돈주머니 하나를 내밀었다. "그때 대신 갚아 주신 돈입니다. 이자까지 셈했습니다." 두 해 동안 술 한 잔 안 마시고 모은 돈이라고 했다. 받지 않으려 하자 ${n.name}이 처음으로 화를 냈다.`.replace(`${n.name}이 처음`, `${J(n.name, '이가')} 처음`), 'ok');
        P.wealth += v; core(P, n);
      }
    },
  ],
  // 옛 두목: 데려가려 하고, 끝내 두목이 직접 온다
  boss: [
    function* (P, n) {
      const B = I().makeNpc(P, `${n.name}의 옛 두목`, [0, 1], { martial: true }); B.men = 8 + Math.floor(P.R() * 12); n.rt.boss = B; I().fleshOut(P, B);
      const conf = (n.bond || 0) >= 30;
      const text = conf ? `${J(n.name, '이가')} 먼저 찾아와 털어놓았다. "${q(P, `옛 두목 ${B.name}이 사람을 보냈습니다. 돌아오지 않으면 {c} 일을 망쳐 놓겠답니다. …돌아가기 싫습니다.`).replace(`${B.name}이`, J(B.name, '이가'))}"` : `요즘 ${J(n.name, '이가')} 밤마다 낯선 자와 만난다. 알아보니 옛 두목 ${B.name}의 사람이다. ${J(n.name, '을를')} 다시 데려가려 한다는 것이다.`;
      yield* ask(P, '옛 두목의 손', text, n, [
        { t: '돌려보내지 않는다고 두목에게 전한다', h: '언변·위압', w: 1, go: function* (P, n) { if (ok(P, P.realm >= (B.realm || 0) ? '위압' : '언변', 52)) { say(P, `두목의 사자에게 말했다. "그 사람은 이제 내 식구요. 데려가고 싶으면 직접 오라 하시오." 사자가 얼굴을 붉히고 돌아갔다.`, 'ok'); bump(n, 10); n.rt.prot = 1; } else { say(P, '사자는 비웃고 돌아갔다. 몇 달 뒤 내 쪽 일 하나가 틀어졌다. 누가 손을 썼는지는 알 만했다.', 'ng'); bump(n, 4); n.rt.prot = 1; } } },
        { t: `${n.name}에게 고르게 한다`, w: 0.8, go: function* (P, n) { if ((n.bond || 0) >= 35 || conf) { say(P, `${J(n.name, '은는')} 사자 앞에서 옛 표식이 새겨진 팔뚝에 칼집을 그었다. "나는 이제 그 패거리 사람이 아니오." 사자는 아무 말 없이 돌아갔다.`, 'ok'); bump(n, 12); n.rt.prot = 1; } else { say(P, `${J(n.name, '은는')} 한참 망설이다 사자를 따라갔다. 떠나며 내 쪽은 보지 않았다.`, 'muted'); leave(P, n, '옛 수하'); n.gone = true; } } },
        { t: '돌려보낸다. 남의 사람을 탐내지 않는다', w: 0.4, go: function* (P, n) { say(P, `${J(n.name, '을를')} 두목에게 돌려보냈다. ${J(n.name, '은는')} 끌려가듯 떠났다. 수하들이 그날 저녁 말이 없었다.`, 'muted'); leave(P, n, '옛 수하'); n.gone = true; for (const m of men(P)) bump(m, -3); } },
      ]);
    },
    function* (P, n) {
      const B = n.rt.boss; if (!n.rt.prot || !B || B.alive === false) { n.rt.st = 8; return; }
      const text = `옛 두목 ${J(B.name, '이가')} 끝내 직접 왔다. 무리 ${B.men}명이 문 앞을 메웠다. "내 사람을 데려간 놈 얼굴이나 보자."`;
      yield* ask(P, '옛 두목이 오다', text, n, [
        { t: '두목과 맞선다', h: '싸움', w: 1.2, go: function* (P, n) { const i = I(); i.meet(P, B, '아는 사람'); const r = yield* i.fightAsk(P, B, '옛 두목', {}); if (!P.alive) return; if (r && r.win) { const g = Math.min(B.men, 2 + Math.floor(B.men / 4)); say(P, `두목이 칼을 떨어뜨렸다. 무리 가운데 몇이 칼을 내려놓고 ${n.name} 뒤에 섰다.`, 'ok'); i.gainMen(P, g, '두목의 무리 가운데'); core(P, n); } else { say(P, `두목에게 밀렸다. ${J(n.name, '이가')} 피 묻은 손으로 두목 앞에 엎드렸다. "그만하시오. 이분은 건드리지 마시오." 두목은 침을 뱉고 돌아갔다. ${J(n.name, '은는')} 그래도 남았다.`, 'muted'); core(P, n); } } },
        { t: '술상을 차려 두목과 셈을 끝낸다', h: P => `언변. ${money(Math.max(2, Math.round(P.wealth * 0.08)))}`, w: 0.7, need: P => P.wealth >= 3, go: function* (P, n) { const v = Math.max(2, Math.round(P.wealth * 0.08)); P.wealth -= v; if (ok(P, '언변', 48)) { say(P, `두목과 밤새 술을 마셨다. 새벽에 두목이 잔을 엎었다. "몸값은 받은 걸로 하지. 그놈, 잘 써먹으시오."`, 'ok'); core(P, n); } else { say(P, '두목은 돈만 챙기고 다시 오겠다고 했다.', 'ng'); n.rt.st = 0; n.rt.next = P.year + 2; } } },
      ]);
    },
  ],
  // 끄나풀: 일이 새고, 드러나면 어찌할지
  spy: [
    function* (P, n) {
      const seen = n.rtSeen;
      const text = `요즘 일이 자꾸 샌다. 표행 날짜가 바뀌어도 길목에 먼저 사람이 와 있다. ${seen ? `처음부터 ${n.name}의 매끄러운 말이 마음에 걸렸었다.` : '누가 흘리는지 짚이지 않는다.'}`;
      yield* ask(P, '새는 일', text, n, [
        { t: '수하마다 다른 날짜를 흘려 덫을 놓는다', h: '지략', w: 1, go: function* (P, n) { if (ok(P, '지략', 52, tsum(P, '관상') / 2 + (seen ? 10 : 0))) { say(P, `${n.name}에게만 흘린 날짜에 길목이 막혔다. 끄나풀은 바로 ${n.name}. 처음부터 저쪽 사람이었다.`, 'ng'); n.rt.out = 1; } else { say(P, '덫에는 아무도 걸리지 않았다. 그사이 짐 하나를 또 잃었다.', 'muted'); P.wealth = Math.max(0, P.wealth * 0.95); n.rt.st = 0; n.rt.next = P.year + 1; } } },
        { t: '모두 모아 놓고 묻는다', h: '위압', w: 0.8, go: function* (P, n) { if ((n.bond || 0) >= 25 && ok(P, '위압', 48)) { say(P, `모두를 마당에 세웠다. 한참 뒤 ${J(n.name, '이가')} 앞으로 나와 엎드렸다. "식구가 잡혀 있어 어쩔 수 없었습니다." 누구에게 무엇을 흘렸는지 다 털어놓았다.`, 'ok'); n.rt.out = 1; n.rt.conf = 1; } else { say(P, '아무도 나서지 않았다. 의심만 남아 수하들끼리 서로를 흘겨보았다.', 'muted'); for (const m of men(P)) bump(m, -2); n.rt.st = 0; n.rt.next = P.year + 1; } } },
        { t: '모르는 척 지켜본다', w: 0.4, go: function* (P, n) { say(P, '모르는 척했다. 그해 일 두 건이 틀어졌다.', 'muted'); P.wealth = Math.max(0, P.wealth * 0.93); n.rt.st = 0; n.rt.next = P.year + 1; } },
      ]);
    },
    function* (P, n) {
      if (!n.rt.out) { n.rt.st = 8; return; }
      const text = `끄나풀은 ${n.name}. ${n.rt.conf ? '제 입으로 털어놓았다.' : '덫에 걸렸다.'} 수하들이 내 입만 본다.`;
      yield* ask(P, '드러난 끄나풀', text, n, [
        { t: '거꾸로 쓴다. 저쪽에 내가 정한 말만 흘리게 한다', h: '지략', w: 1, go: function* (P, n) { if (ok(P, '지략', 50, n.rt.conf ? 10 : 0)) { n.rt.double = 1; say(P, `${J(n.name, '이가')} 그날부터 저쪽에 내가 써 준 말을 날랐다. 저쪽 길목이 거꾸로 우리 손에 들어왔다.`, 'ok'); bump(n, 8); n.rt.st = 8; } else { say(P, `${J(n.name, '은는')} 두 달 만에 달아났다. 어느 쪽 사람이었는지 끝내 모르겠다.`, 'ng'); leave(P, n, '등 돌린 사람'); n.gone = true; } } },
        { t: '놓아 보낸다. 다시는 내 앞에 서지 말라 한다', w: 0.8, go: function* (P, n) { say(P, `${J(n.name, '은는')} 문을 나서며 세 번 절했다. 수하들 몇이 고개를 저었지만, 몇은 나를 다시 보았다.`, 'muted'); leave(P, n, '옛 수하'); bump(n, 15); n.owe = (n.owe || 0) + 1; } },
        { t: '본보기로 벤다', w: 0.5, need: P => P.align <= 20, go: function* (P, n) { n.alive = false; n.died = P.year; drop(n, '수하'); n.rt.st = 9; say(P, `수하들 앞에서 ${J(n.name, '을를')} 베었다. 그 뒤로 일이 새는 일은 없었다. 웃음소리도 줄었다.`, 'ng'); I().addFame(P, 30, 'infamy'); for (const m of men(P)) bump(m, -4); } },
      ]);
    },
  ],
  // 먹여 살릴 식구: 앓는 누이를 돕고, 몇 해 뒤 그 누이(아우)가 찾아온다(T43 사람)
  kin: [
    function* (P, n) {
      const who = pk(P, ['누이', '어린 아우', '늙은 어머니']);
      const v = Math.max(1, Math.round(2 + P.wealth * 0.05));
      n.rt.kin = who;
      const text = `${J(n.name, '이가')} 일을 하다 자꾸 넋을 놓는다. 캐물으니 고향의 ${J(who, '이가')} 앓아누운 지 석 달째라고 했다. 약값을 대느라 제 몫은 한 푼도 안 쓰고 보냈다.`;
      yield* ask(P, '수하의 식구', text, n, [
        { t: '이름난 의원을 보낸다', h: money(v), w: 1.1, need: P => P.wealth >= v + 0.3, go: function* (P, n) { P.wealth -= v; say(P, `의원을 고향까지 보냈다. 한 달 뒤 ${n.name}에게 서신이 왔다. ${who === '늙은 어머니' ? '어머니가 죽 한 그릇을 다 비웠다고' : `${LIFE._in.J(who, '이가')} 일어나 마당을 걸었다고`} 했다. ${J(n.name, '은는')} 서신을 품에 넣고 하루 종일 웃었다.`, 'ok'); bump(n, 15); n.rt.help = 1; note(P, n, 'helped', { t: `${who}의 병` }); n.owe = (n.owe || 0) + 1; } },
        { t: '한 철 말미를 주어 다녀오게 한다', w: 0.9, go: function* (P, n) { say(P, `${J(n.name, '은는')} 한 철을 고향에서 보내고 돌아왔다. 돌아온 날부터 누구보다 먼저 일어났다.`, 'ok'); bump(n, 8); n.rt.help = 1; } },
        { t: '제 식구는 제가 돌보라 한다', w: 0.4, go: function* (P, n) { say(P, `${J(n.name, '은는')} 고개를 숙였다. 그해 겨울 고향에서 부고가 왔다는 말을 다른 수하에게 들었다.`, 'muted'); bump(n, -8); n.rt.st = 8; } },
      ]);
    },
    function* (P, n) {
      if (!n.rt.help) { n.rt.st = 8; return; }
      const i = I(), young = n.rt.kin === '어린 아우' || P.R() < 0.4, sex = n.rt.kin === '누이' ? 'f' : n.rt.kin === '어린 아우' ? (P.R() < 0.5 ? 'f' : 'm') : (P.R() < 0.5 ? 'f' : 'm');
      const k = i.makeNpc(P, `${n.name}의 ${young ? '아우' : '누이'}`, [-2, 0], { sex, surname: n.surname }); k.sex = sex; k.age = young ? 15 + Math.floor(P.R() * 3) : 19 + Math.floor(P.R() * 5); i.fleshOut(P, k);
      const text = `${J(n.name, '이가')} ${young ? '아우' : '누이'} 하나를 데리고 왔다. 그때 의원 덕에 살아난 ${n.rt.kin === '늙은 어머니' ? '어머니가 보낸' : ''} 그 식구였다. "${young ? '오라비처럼 대인 곁에서 일하고 싶습니다.' : '은혜를 갚으라고 집에서 보냈습니다. 무슨 일이든 시켜 주십시오.'}"`;
      yield* ask(P, '거둔 사람의 식구', text, k, [
        { t: '곁에 둔다', h: `수하로${RT.omenHint(P, k)}`, w: 1.1, go: function* (P, k) { i.meet(P, k, '수하'); k.bond = 30; i.gainMen(P, 1); k.rtBag = 'none'; say(P, `${J(k.name, '은는')} 오라비 옆자리에서 일을 배우기 시작했다. ${J(n.name, '이가')} 나보다 더 엄하게 가르쳤다.`, 'ok'); bump(n, 8); core(P, n); i.addAch(P, '거둔 사람의 내일'); cnt(P, 'giftPerson'); } },
        { t: '제자로 받는다', h: '내 경지가 높아야 한다', w: 0.6, need: P => P.realm >= 3 && young, go: function* (P, k) { i.meet(P, k, '제자'); i.relHook(P, k, '제자'); k.bond = 30; say(P, `${J(k.name, '을를')} 제자로 받았다. ${J(n.name, '이가')} 밖에 나가 혼자 울었다고 한다.`, 'ok'); core(P, n); i.addAch(P, '거둔 사람의 내일'); cnt(P, 'giftPerson'); } },
        { t: '고향에서 편히 살라며 돌려보낸다', w: 0.5, go: function* (P, k) { i.meet(P, k, '아는 사람'); say(P, `노자를 쥐여 돌려보냈다. ${J(n.name, '이가')} "이 은혜를 어찌…" 하고 말끝을 흐렸다.`, 'bond'); bump(n, 6); n.rt.st = 8; } },
      ]);
    },
  ],
  // 뒤탈 없는 사람: 공을 세우고, 장가를 들고, 끝내 제 길을 청한다
  none: [
    function* (P, n) {
      const did = pk(P, ['혼자 산채 셋을 돌며 빚을 받아 왔다', '불난 창고에서 장부를 들고 나왔다', '길목을 지키다 습격을 먼저 알아채 사람들을 피신시켰다', '말썽 많던 신참들을 사흘 만에 줄 세웠다']);
      const text = `${J(n.name, '이가')} ${did}. 수하들 사이에 ${n.name} 이름이 오르내린다. 다들 내가 무엇을 내릴지 본다.`;
      yield* ask(P, '거둔 사람의 공', text, n, [
        { t: '몫을 크게 떼어 준다', h: P => money(Math.max(1, Math.round(P.wealth * 0.06))), w: 1, need: P => P.wealth >= 2, go: function* (P, n) { const v = Math.max(1, Math.round(P.wealth * 0.06)); P.wealth -= v; say(P, `${money(v)}을 떼어 주었다. ${J(n.name, '은는')} 그 돈으로 수하들에게 술을 샀다. 그날 밤 내 이름으로 잔이 몇 번이고 돌았다.`, 'ok'); bump(n, 8); for (const m of men(P)) if (m !== n) bump(m, 2); } },
        { t: '수하들 앞에서 이름을 불러 치하한다', w: 1, go: function* (P, n) { say(P, `모두를 세워 놓고 ${n.name}의 이름을 불렀다. ${J(n.name, '은는')} 얼굴이 벌게져 고개만 숙였다.`, 'ok'); bump(n, 10); } },
        { t: '한 수를 직접 가르쳐 준다', h: '내 경지가 높아야 한다', w: 0.8, need: (P, n) => P.realm > (n.realm || 0), go: function* (P, n) { const up = (n.realm || 0) < P.realm - 1 && P.R() < 0.35; if (up) n.realm = (n.realm || 0) + 1; say(P, `한 달 동안 새벽마다 ${n.name}의 칼을 봐 주었다.${up ? ` 그해 가을 ${J(n.name, '이가')} 한 단계 올라섰다.` : ' 칼끝이 한결 무거워졌다.'}`, 'ok'); bump(n, 12); note(P, n, 'taught'); } },
      ]);
    },
    function* (P, n) {
      if ((n.age || 25) > 45 || (n.bond || 0) < 25) { n.rt.st = 2; n.rt.next = P.year + 2; return; }
      const mate = pk(P, n.sex === 'f' ? ['장터 약방 아들', '표국 표사', '이웃 고을 훈장의 아들'] : ['장터 국숫집 딸', '이웃 마을 과부', '포목점 셋째 딸']);
      const text = `${J(n.name, '이가')} 머리를 긁적이며 왔다. "${q(P, `${mate}과 혼례를 올리려 합니다. {c}께서 주례를 서 주셨으면 합니다.`).replace(`${mate}과`, J(mate, '과와'))}" 수하들이 뒤에서 킬킬거렸다.`;
      yield* ask(P, '거둔 사람의 혼례', text, n, [
        { t: '혼례를 치러 준다', h: P => money(Math.max(1, Math.round(P.wealth * 0.05))), w: 1, need: P => P.wealth >= 1.5, go: function* (P, n) { const v = Math.max(1, Math.round(P.wealth * 0.05)); P.wealth -= v; n.wed = P.year; say(P, `마당에 차일을 치고 혼례를 올려 주었다. ${J(n.name, '은는')} 절을 올리다 울어 버렸다. 수하들이 밤새 노래를 불렀다.`, 'ok'); bump(n, 14); for (const m of men(P)) if (m !== n) bump(m, 3); I().addAch(P, '거둔 사람의 내일'); } },
        { t: '축의만 보낸다', w: 0.8, go: function* (P, n) { n.wed = P.year; say(P, '일이 밀려 축의만 보냈다. 이튿날 떡 한 바구니가 돌아왔다.', 'bond'); bump(n, 4); } },
      ]);
    },
    function* (P, n) {
      if ((n.realm || 0) < 2 || (n.bond || 0) < 30) { n.rt.st = 8; return; }
      const text = `${J(n.name, '이가')} 무릎을 꿇었다. "${q(P, `{c} 곁에서 ${P.year - n.rt.y}년을 배웠습니다. 이제 제 무리를 차려 보고 싶습니다. 허락해 주십시오.`)}"`;
      yield* ask(P, '제 길을 청하다', text, n, [
        { t: '축복하고 보낸다', w: 1, go: function* (P, n) { say(P, `노자와 칼 한 자루를 내주었다. ${J(n.name, '은는')} 대문 밖에서 세 번 절하고 떠났다. "어디에 있든 {c} 사람입니다."`.replace('{c}', callMe(P)), 'ok'); drop(n, '수하'); n.rels.push('옛 수하'); n.rtAlly = P.year; n.rt.st = 9; bump(n, 10); if (P.men > 0) P.men--; else if (P.force && P.force.men > 0) P.force.men--; I().addAch(P, '거둔 사람의 내일'); } },
        { t: '아직 네가 필요하다며 붙잡는다', h: '언변', w: 0.7, go: function* (P, n) { if (ok(P, '언변', 50, (n.bond || 0) / 8)) { say(P, `${J(n.name, '은는')} 한참 말이 없다가 고개를 끄덕였다. "…세 해만 더 모시겠습니다."`, 'muted'); n.rt.st = 2; n.rt.next = P.year + 3; core(P, n); } else { say(P, `${J(n.name, '은는')} 끝내 떠났다. 떠나는 등이 무거웠다.`, 'muted'); drop(n, '수하'); n.rels.push('옛 수하'); n.rt.st = 9; bump(n, -6); } } },
      ]);
    },
  ],
};
function* arcYear(P) {
  const due = men(P).filter(n => n.rt && n.rt.st < (ARC[n.rtBag] || []).length && n.rt.next <= P.year && !n.rt.wait);
  if (!due.length) return false;
  const n = pk(P, due), l = ARC[n.rtBag] || ARC.none, step = l[n.rt.st];
  const before = n.rt.st;
  cnt(P, 'arc'); cnt(P, 'arc_' + n.rtBag);
  yield* step(P, n);
  if (n.rt.st === before) { n.rt.st++; n.rt.next = P.year + 1 + Math.floor(P.R() * 3); }
  return true;
}

// ---------- T40: 살려 보낸 사람을 다시 보다 ----------
// 살려 보낸 뒤 은혜(보은)나 원한(설욕적)으로 돌아오기 전, 그 사람의 소식을 한 번 더 듣는다. 무엇을 하는지 보고 내가 다시 고른다
function* spared(P) {
  const l = P.bonds.filter(n => alive(n) && n.spared && !n.rtSp && P.year - n.spared >= 1 && P.year - n.spared <= 5 && !has(n, ['수하', '원수', '벗', '의형제', '제자']));
  if (!l.length) return false;
  const n = pk(P, l); n.rtSp = P.year; cnt(P, 'spared');
  const hk = (P.hooks || []).find(h => h.n === n), ago = P.year - n.spared;
  const good = hk ? hk.k === '보은' : LIFE.temperOf && LIFE.temperOf(P, n) === '의', bad = hk ? hk.k === '설욕적' : !good && P.R() < 0.5;
  const i = I();
  if (good) {
    const text = `${ago}년 전 살려 보낸 ${J(n.name, '을를')} 산길 주막에서 다시 보았다. ${pk(P, ['장작을 패고 있었다. 칼은 도끼 옆에 세워 두었다.', '주막 아이에게 글자를 가르치고 있었다.', '나룻배 삯을 받고 있었다. 팔에 그날의 칼자국이 하얗게 남아 있었다.'])} 나를 알아보고 그 자리에 굳었다.`;
    yield* ask(P, '살려 보낸 사람', text, n, [
      { t: '아는 척하고 술 한잔 청한다', w: 1, go: function* (P, n) { say(P, `${J(n.name, '이가')} 떨리는 손으로 술을 따랐다. "그날 목숨을 받고 칼 쓰는 일을 그만두었소. 그 빚은… 언젠가 갚겠소." 헤어질 때 처음으로 웃었다.`, 'ok'); bump(n, 12); note(P, n, 'helped', { t: '살려 보낸 일' }); if (hk) hk.due = Math.max(P.year + 1, hk.due - 1); } },
      { t: '술값만 대신 내고 말없이 나온다', w: 0.8, go: function* (P, n) { say(P, `주인에게 그 사람 술값까지 쥐여 주고 나왔다. 등 뒤에서 의자가 넘어지는 소리가 났다. 돌아보지 않았다.`, 'bond'); bump(n, 8); } },
      { t: '모른 척 지나간다', w: 0.5, go: function* (P, n) { say(P, '모른 척 지나갔다. 그 사람도 끝내 말을 걸지 않았다.', 'muted'); } },
    ]);
  } else if (bad) {
    const text = `${ago}년 전 살려 보낸 ${J(n.name, '이가')} 이웃 고을에서 다시 칼을 휘두른다는 말이 들린다. ${pk(P, ['나룻터 상인들에게 통행세를 뜯는다고 한다.', '그날의 일을 떠벌리며 내 이름을 욕한다고 한다.', '사람 몇을 모아 밤길을 턴다고 한다.'])} 그날 칼을 거둔 것은 나였다.`;
    yield* ask(P, '살려 보낸 사람의 소문', text, n, [
      { t: '찾아가 그날 거둔 칼을 마저 쓴다', h: '싸움', w: 1, need: P => P.realm >= 1, go: function* (P, n) { const r = yield* i.fightAsk(P, n, '살려 보낸 자', { lethal: true }); if (!P.alive) return; if (r && r.win) { if (n.alive !== false) { n.alive = false; n.died = P.year; } P.hooks = (P.hooks || []).filter(h => h.n !== n); say(P, '그날 남긴 매듭을 묶었다. 고을 상인들이 처음으로 밤길을 나섰다.', 'ok'); i.addFame(P, 60); } } },
      { t: '관아와 그 고을 무관에 알린다', h: '언변', w: 0.8, go: function* (P, n) { if (ok(P, '언변', 48)) { say(P, `포쾌들이 ${J(n.name, '을를')} 잡아갔다. 감옥 창살 너머로 나를 보고 이를 갈았다고 한다.`, 'ok'); n.gone = 'jail'; n.jailY = P.year; P.hooks = (P.hooks || []).filter(h => h.n !== n); } else say(P, '관아는 움직이지 않았다. 소문은 더 커졌다.', 'muted'); } },
      { t: '내 일이 아니라며 잊는다', w: 0.5, go: function* (P, n) { say(P, '잊기로 했다. 그래도 그 이름이 들릴 때마다 칼자루가 무거웠다.', 'muted'); P.align = Math.max(-100, P.align - 2); if (hk) hk.due = Math.max(P.year + 1, hk.due - 1); } },
    ]);
  } else {
    say(P, `${ago}년 전 살려 보낸 ${n.name}의 소식을 들었다. ${pk(P, ['멀리 남쪽으로 내려가 표국에서 일한다고 한다.', '고향에 돌아가 땅을 부친다고 한다.', '이름을 바꾸고 산사에 들었다고 한다.'])} 그날의 칼끝이 한 사람의 길을 바꾼 모양이다.`, 'muted');
    note(P, n, 'event', { t: '살려 보낸 일' });
  }
  return true;
}

// ---------- T42·T43: 하위 세력 ----------
// 거둔 세력(P.force.subs)과 무리째 무릎 꿇은 우두머리(n.kneelY, n.men>1)는 제 일을 벌인다
function heads(P) {
  const s = S(P), out = [], f = P.force, i = I();
  if (f) for (const nm of (f.subs || [])) {
    let n = s.subs[nm] != null ? P.bonds.find(b => b.id === s.subs[nm]) : null;
    if (n && !alive(n)) continue;
    if (!n) { n = i.makeNpc(P, `${nm}의 우두머리`, [-2, 0], { martial: true }); n.org = nm; n.rtSub = nm; n.age = 30 + Math.floor(P.R() * 20); i.fleshOut(P, n); i.meet(P, n, '수하'); n.bond = 8; s.subs[nm] = n.id; RT.bag(P, n); n.rt = { y: P.year, st: 9, next: P.year + 99 }; }
    out.push(n);
  }
  for (const n of men(P)) if (n.kneelY && (n.men || 0) > 1 && !n.rtSub) out.push(n);
  return out;
}
const subName = n => n.rtSub || `${n.name}의 무리`;
const SUB = [
  { k: 'tribute', w: 1, run: function* (P, n) {
    const i = I(), nm = subName(n), v = Math.max(2, Math.round(3 + P.wealth * 0.05)), what = pk(P, [
      { t: '은자', d: '은자 한 상자', silver: true },
      { t: '영약', d: '산채 깊이 묵혀 둔 약초 단지', eff: ['pill:하품'] },
      { t: '병기', d: '털어 온 짐에서 나온 칼 한 자루', eff: [(P.weapon || 0) >= 1 ? 'weapon:보검' : 'weapon:명병'], need: P2 => (P2.weapon || 0) < 2 },
      { t: '소식', d: '길목에서 주워들은 소문 꾸러미', eff: ['rumor:any'] },
    ].filter(x => !x.need || x.need(P)));
    const text = `${nm}에서 ${J(n.name, '이가')} 사람을 보냈다. 해마다 바치기로 한 몫이라며 ${J(what.d, '을를')} 내려놓았다. 짐꾼 뒤에 선 사내들이 내 눈치를 본다.`;
    yield* ask(P, '하위 세력의 공물', text, n, [
      { t: '받는다', w: 1, go: function* (P, n) { if (what.silver) P.wealth += v; if (what.eff) yield* fx(P, what.eff); say(P, `공물을 받았다.${what.silver ? ` ${money(v)}어치였다.` : ''} 사내들이 그제야 어깨를 폈다.`, 'ok'); bump(n, 3); cnt(P, 'subGift'); I().addAch(P, '이어진 손'); } },
      { t: '절반은 그쪽 아이들 몫으로 돌려보낸다', w: 0.8, go: function* (P, n) { if (what.silver) P.wealth += v / 2; else if (what.eff) yield* fx(P, what.eff); say(P, `"${what.silver ? '절반은 가져가서 아이들 먹여라' : '수고했다. 올해 몫은 너희 아이들 먹이는 데 써라'}." 사내들이 서로 보다 고개를 숙였다. 그해 ${nm}에서 내 이름은 두려운 이름에서 고마운 이름이 되었다.`, 'ok'); bump(n, 12); cnt(P, 'subGift'); } },
      { t: '공물 대신 쓸 만한 사람을 보내라 한다', w: 0.5, go: function* (P, n) { i.gainMen(P, 2 + Math.floor(P.R() * 3), `${nm}에서 보낸 젊은이들`); bump(n, 2); cnt(P, 'giftPerson'); } },
    ]);
  } },
  { k: 'abuse', w: 0.8, run: function* (P, n) {
    const nm = subName(n), what = pk(P, ['장터 상인들에게 보호세를 두 배로 걷는다', '내 이름을 대고 이웃 마을 우물을 막았다', '혼삿날 신부 가마를 세워 통행세를 받았다']);
    const text = `${nm}이 ${what}고 한다. 「${P.force ? P.force.name : '그 사람'}이 시켰다」는 말까지 붙여서다. 고을 노인 하나가 문 앞에 무릎을 꿇었다.`.replace(`${nm}이`, J(nm, '이가'));
    yield* ask(P, '내 이름을 판 일', text, n, [
      { t: `${n.name}을 불러 벌한다`.replace(`${n.name}을`, J(n.name, '을를')), h: '위압', w: 1, go: function* (P, n) { if (ok(P, '위압', 50, (P.realm - (n.realm || 0)) * 6)) { say(P, `${J(n.name, '을를')} 마당에 꿇렸다. 걷은 돈을 다 돌려주게 하고 매를 쳤다. 고을에는 「그 집은 아랫것도 단속한다」는 말이 돌았다.`, 'ok'); I().addFame(P, 50); P.align = Math.min(100, P.align + 3); bump(n, -10); } else { say(P, `${J(n.name, '은는')} 고개는 숙였지만 돌아가서 걷는 돈을 줄이지 않았다.`, 'muted'); bump(n, -5); I().addFame(P, 20, 'infamy'); } } },
      { t: '눈감고 몫을 받는다', w: 0.6, go: function* (P, n) { const v = Math.max(1, Math.round(2 + P.wealth * 0.04)); P.wealth += v; say(P, `노인을 돌려보냈다. 다음 달 ${nm}에서 ${money(v)}이 더 올라왔다. 고을 사람들은 이제 내 이름을 낮게 부른다.`, 'ng'); I().addFame(P, 40, 'infamy'); P.align = Math.max(-100, P.align - 4); bump(n, 5); } },
      { t: `${nm}과 연을 끊는다`.replace(`${nm}과`, J(nm, '과와')), w: 0.4, go: function* (P, n) { if (P.force) P.force.subs = (P.force.subs || []).filter(x => x !== n.rtSub); drop(n, '수하'); n.rels.push('등 돌린 사람'); n.rt.st = 9; n.rtSub = null; say(P, `${nm}에 깃발을 거두라 일렀다. 고을 사람들이 반겼다. ${J(n.name, '은는')} 내 사자를 돌려보내며 말했다. "두고 봅시다."`, 'muted'); I().addFame(P, 30); if (P.R() < 0.4) I().addHook(P, { k: '설욕적', n, due: P.year + 2 + Math.floor(P.R() * 3), why: `${nm}과 연을 끊은 일` }); } },
    ]);
  } },
  { k: 'help', w: 0.7, run: function* (P, n) {
    const i = I(), nm = subName(n);
    const text = `${nm}에서 피투성이 사내가 달려왔다. "이웃 패거리가 쳐들어왔습니다. ${n.name} 두목께서 버티고 계십니다. 도와주십시오!"`;
    yield* ask(P, '하위 세력의 구원 요청', text, n, [
      { t: '직접 간다', h: '싸움', w: 1, need: P => P.realm >= 1, go: function* (P, n) { const f = i.makeNpc(P, '쳐들어온 패거리 두목', [-1, 0], { martial: true }); f.men = 6; const r = yield* i.fightAsk(P, f, `${J(nm, '을를')} 지키다`, {}); if (!P.alive) return; if (r && r.win) { say(P, `패거리 두목이 달아났다. ${J(n.name, '이가')} 피 묻은 얼굴로 웃었다. "${q(P, '{c}께서 오실 줄 알았습니다.')}" 그날 ${nm}의 깃발 아래 내 이름이 하나 더 새겨졌다.`, 'ok'); bump(n, 15); I().addAch(P, '하위 세력을 다스리다'); note(P, n, 'together', { t: `${J(nm, '을를')} 지키다` }); } else { say(P, `밀려났다. ${LIFE._in.J(nm, '은는')} 땅 절반을 잃었다. ${J(n.name, '은는')} 그래도 내가 와 준 것을 잊지 않았다.`, 'muted'); bump(n, 5); } } },
      { t: '사람만 보낸다', w: 0.8, go: function* (P, n) { const lost = Math.max(1, Math.round(i.myMen(P) * 0.04)); i.loseMen(P, Math.min(lost, i.myMen(P))); say(P, `수하들을 보냈다. ${lost}명이 돌아오지 못했지만 ${LIFE._in.J(nm, '은는')} 버텼다.`, 'muted'); bump(n, 6); } },
      { t: '스스로 버티게 둔다', w: 0.4, go: function* (P, n) { say(P, `사람을 보내지 않았다. ${LIFE._in.J(nm, '은는')} 혼자 버텼다. 그 뒤로 ${n.name}의 공물이 늦게 오기 시작했다.`, 'ng'); bump(n, -15); } },
    ]);
  } },
  { k: 'ambition', w: 0.3, wl: n => (n.bond || 0) < 15 ? 3 : 1, run: function* (P, n) {
    const i = I(), nm = subName(n);
    const text = `${n.name}의 공물이 두 해째 늦다. ${nm}에서 새 깃발을 만든다는 말이 들린다. 내 이름 대신 제 이름을 쓴 깃발이다.`;
    yield* ask(P, '하위 세력의 딴마음', text, n, [
      { t: '놓아준다. 제 길을 가라 한다', w: 0.7, go: function* (P, n) { if (P.force) P.force.subs = (P.force.subs || []).filter(x => x !== n.rtSub); drop(n, '수하'); n.rels.push('옛 수하'); n.rtAlly = P.year; n.rtSub = null; n.rt.st = 9; say(P, `사자를 보내 말했다. "제 깃발을 올려라. 다만 내 길목은 건드리지 마라." ${J(n.name, '은는')} 놀란 얼굴로 절을 했다고 한다.`, 'muted'); bump(n, 10); } },
      { t: '불러다 다그친다', h: '위압', w: 1, go: function* (P, n) { if (ok(P, '위압', 52, (P.realm - (n.realm || 0)) * 6 + i.stageOf(P.fame || 0) * 3)) { say(P, `${J(n.name, '이가')} 불려 와 새 깃발을 제 손으로 불살랐다. 그해 공물은 두 배로 왔다.`, 'ok'); bump(n, 5); P.wealth += 3; i.addAch(P, '하위 세력을 다스리다'); } else { say(P, `${J(n.name, '은는')} 오지 않았다. 사자만 돌려보냈다. ${LIFE._in.J(nm, '은는')} 이제 내 것이 아니다.`, 'ng'); if (P.force) P.force.subs = (P.force.subs || []).filter(x => x !== n.rtSub); drop(n, '수하'); n.rels.push('원수'); n.rtSub = null; n.rt.st = 9; } } },
      { t: '본보기로 친다', h: '싸움', w: 0.6, need: P => P.realm >= 1, go: function* (P, n) { const r = yield* i.fightAsk(P, n, `${nm}의 딴마음`, {}); if (!P.alive) return; if (r && r.win) { say(P, `${J(n.name, '이가')} 무릎을 꿇었다. ${nm}의 사내들이 보는 앞이었다. 그 뒤로 딴마음을 먹는 자는 없었다.`, 'ok'); bump(n, -5); i.addAch(P, '하위 세력을 다스리다'); } else { say(P, `졌다. ${LIFE._in.J(nm, '은는')} 깃발을 바꿔 달았다.`, 'ng'); if (P.force) P.force.subs = (P.force.subs || []).filter(x => x !== n.rtSub); drop(n, '수하'); n.rels.push('원수'); n.rtSub = null; n.rt.st = 9; } } },
    ]);
  } },
];
function* subYear(P) {
  const l = heads(P).filter(n => !(n.rtSubY > P.year - 2));
  if (!l.length) return false;
  const n = pk(P, l);
  const ev = I().wpick(P, SUB, e => e.w * (e.wl ? e.wl(n) : 1));
  n.rtSubY = P.year; cnt(P, 'sub'); cnt(P, 'sub_' + ev.k);
  yield* ev.run(P, n);
  return true;
}

// ---------- T43: 이어진 사람이 보내오는 것 ----------
// 의형제·사형제·스승·벗·은인·옛 수하가 비급(요결)·병기·영약·소식·사람을 보낸다. 받을지, 답례할지 고른다
const GIVER = ['의형제', '사형', '사저', '사제', '사매', '옛 동문', '스승', '사부', '벗', '은인', '옛 수하', '은혜 입은 이'];
function givers(P) {
  return P.bonds.filter(n => alive(n) && has(n, GIVER) && !has(n, ['원수', '배우자', '자식', '아버지', '어머니']) && (n.bond || 0) >= 30 && (n.age || 30) >= 16 && !(n.rtGiftY > P.year - 4) && !(n.cut && n.cut.m === 'hostile'));
}
function giftOf(P, n) {
  const teacher = has(n, ['스승', '사부']), sib = has(n, ['의형제', '사형', '사저', '사제', '사매', '옛 동문']), strong = (n.realm || 0) >= P.realm;
  const l = [];
  if ((teacher || (sib && strong)) && P.arts.length) l.push({ k: 'manual', w: teacher ? 2 : 1 });
  if (sib || has(n, ['벗', '옛 수하'])) { if ((P.weapon || 0) < 2 && P.realm >= 1) l.push({ k: 'weapon', w: 0.8 }); l.push({ k: 'pill', w: 0.8 }); }
  if (has(n, ['은인', '은혜 입은 이']) || (n.owe || 0) > 0) l.push({ k: 'pill', w: 0.6 });
  l.push({ k: 'news', w: 1 });
  if (P.age >= 20) l.push({ k: 'person', w: 0.7 });
  return I().wpick(P, l, x => x.w).k;
}
function* gift(P) {
  const l = givers(P); if (!l.length) return false;
  const i = I(), n = i.wpick(P, l, b => (b.bond || 0) + (has(b, ['의형제', '스승', '사부']) ? 30 : 0)), k = giftOf(P, n);
  n.rtGiftY = P.year; cnt(P, 'gift'); cnt(P, 'gift_' + k);
  const rel = (LIFE.ORG && LIFE.ORG.relWord ? LIFE.ORG.relWord(P, n) : '') || (n.rels || [])[0] || '';
  const who = rel && rel !== n.name && !/사람$/.test(rel) ? `${rel} ${n.name}` : n.name;
  const far = n.home && n.home !== P.place;
  const by = far ? `${who}에게서 인편이 왔다.` : `${J(who, '이가')} 찾아왔다.`;
  const m = i.mainArt(P);
  let text, eff = [], after = null, title = '이어진 사람의 선물';
  if (k === 'manual') {
    const big = has(n, ['스승', '사부']) && (n.bond || 0) >= 60 && P.R() < 0.25 && (n.realm || 0) > P.realm;
    title = '보내온 요결';
    text = `${by} 기름종이에 싼 얇은 책 한 권이 들어 있었다. ${big ? `"평생 아껴 둔 것이다. 네 손이면 되겠다 싶어 보낸다."` : `"${m ? `${LIFE._in.J('「' + m.def.n + '」', '을를')} 쓰는 걸 보니 생각나 적어 보낸다. 내가 막혔던 데를 어찌 넘었는지 적었다.` : '내가 젊어 적어 둔 요결이다. 쓸 데가 있을 것이다.'}"`}`;
    eff = big ? ['manual:다음 등급'] : ['art:견식'];
  } else if (k === 'weapon') {
    title = '보내온 칼';
    text = `${by} 천으로 감싼 칼 한 자루가 왔다. "${pk(P, ['이름난 대장장이에게 맡겨 둔 것이다. 네 손에 더 맞을 거다.', '지난번 네 칼날이 나간 걸 봤다. 쓰던 칼은 버려라.', '내 쓰던 칼이다. 이제 나는 칼 들 일이 줄었다.'])}"`;
    eff = [(P.weapon || 0) >= 1 ? 'weapon:보검' : 'weapon:명병'];
  } else if (k === 'pill') {
    title = '보내온 영약';
    const g = (n.realm || 0) >= 4 ? '상품' : (n.realm || 0) >= 2 ? '중품' : '하품';
    text = `${by} 손바닥만 한 옥함이 왔다. 안에 환약 한 알. "${pk(P, ['어렵게 구한 것이다. 아껴 먹지 말고 몸이 상했을 때 먹어라.', '사문에서 내린 것인데 나보다 네게 쓸모가 있겠다.', '그때 진 빚에 견주면 약소하다.'])}"`;
    eff = [`pill:${g}`];
  } else if (k === 'news') {
    title = '보내온 소식';
    text = `${by} ${pk(P, ['짧은 서신이었다. 끝에 한 줄이 덧붙어 있었다.', '술 한 병과 함께 들은 이야기를 풀어 놓았다.', '서신 귀퉁이에 작은 글씨로 무언가를 적어 두었다.'])} "${pk(P, ['이건 너만 알아라.', '네가 찾는 것과 닿아 있을지 모르겠다.', '요즘 그쪽으로 사람들이 몰린다더라. 조심해라.'])}"`;
    eff = ['rumor:any'];
  } else {
    title = '보내온 사람';
    const p = i.makeNpc(P, pk(P, i.myMen(P) >= 3 || P.force ? ['소개받은 젊은 무인', '추천받은 장정'] : ['소개받은 의원', '소개받은 젊은 무인', '소개받은 서생']), [-2, 0]); i.fleshOut(P, p); p.age = 18 + Math.floor(P.R() * 12);
    const asMan = i.myMen(P) >= 3 || !!P.force;
    text = `${by} 서신을 든 사람 하나가 함께 왔다. ${J(p.name, '이다')}. "${pk(P, ['믿을 만한 사람이다. 곁에 두면 쓸모가 있을 거다.', '내 고향 사람이다. 사람 됨됨이는 내가 보증한다.', '갈 곳 없는 아이다. 네가 맡아 줘라.'])}"`;
    after = asMan ? function* (P) { yield* ask(P, '소개받은 사람', `${J(p.name, '이가')} 허리를 굽혔다. 곁에 둘까.`, p, [
      { t: '곁에 둔다', h: `수하로${RT.omenHint(P, p)}`, w: 1, go: function* (P, p) { i.meet(P, p, '수하'); p.bond = 22; i.gainMen(P, 1); say(P, `${J(p.name, '이가')} 수하가 되었다. ${n.name}의 이름을 등에 업고 왔으니 함부로 굴지는 않을 것이다.`, 'ok'); } },
      { t: '정중히 돌려보낸다', w: 0.4, go: function* (P, p) { i.meet(P, p, '아는 사람'); say(P, `노자를 쥐여 돌려보냈다.`, 'muted'); } }]); }
      : function* (P) { i.meet(P, p, /의원/.test(p.role) ? '은인' : '벗'); p.bond = 20; say(P, `${J(p.name, '과와')} 술잔을 나눴다. ${/의원/.test(p.role) ? '몸이 상하면 언제든 오라고 했다.' : '말이 잘 통했다. 오래 갈 사람 같았다.'}`, 'bond'); };
  }
  yield* ask(P, title, text, n, [
    { t: '감사히 받고 답례를 보낸다', h: P => money(Math.max(0.5, Math.round(P.wealth * 0.03 * 10) / 10)), w: 1.2, need: P => P.wealth >= 1, go: function* (P, n) { P.wealth -= Math.max(0.5, Math.round(P.wealth * 0.03 * 10) / 10); if (eff.length) yield* fx(P, eff); if (after) yield* after(P); say(P, `답례로 ${pk(P, ['좋은 술 두 동이', '이름난 차', '비단 한 필', '손수 쓴 서신과 약재'])}를 보냈다. "${pk(P, ['받은 것보다 보낸 것이 적어 부끄럽다', '언제든 부르면 가겠다', '이 빚은 꼭 갚겠다'])}"고 적었다.`, 'ok'); bump(n, 6); note(P, n, 'helpMe', { t: title }); n.iowe = (n.iowe || 0) + 1; I().addAch(P, '이어진 손'); } },
    { t: '받는다', w: 1, go: function* (P, n) { if (eff.length) yield* fx(P, eff); if (after) yield* after(P); bump(n, 2); note(P, n, 'helpMe', { t: title }); n.iowe = (n.iowe || 0) + 1; I().addAch(P, '이어진 손'); } },
    { t: '너무 귀하다며 돌려보낸다', w: 0.25, go: function* (P, n) { say(P, `돌려보냈다. 한 달 뒤 짧은 서신이 왔다. "${has(n, ['스승', '사부']) ? '고집은 여전하구나.' : '나를 남으로 아는 거냐.'}"`, 'muted'); bump(n, -3); } },
  ]);
  return true;
}

// ---------- 늙음: 가까운 사람이 위독해지고, 임종을 지킬지 고른다 ----------
// npcYear(engine/life.js)의 죽음 굴림이 늙은(60세 넘은) 가까운 사람에게 걸리면 한 해 미루고 위독 기별을 보낸다.
// 스승·부모·배우자·자식은 엔진의 본래 길(유품 비급, 가산 상속)을 그대로 탄다
const OLD_SKIP = ['스승', '사부', '배우자', '아버지', '어머니', '자식', '원수', '습격자'];
RT.oldDeath = function (P, n) {
  if (!n || (n.age || 0) < 60 || n.rtDying || has(n, OLD_SKIP) || P.age < 14) return false;
  if ((n.bond || 0) < 25 && !has(n, ['의형제', '은인', '사숙', '사문 어른', '단골', '옛 수하', '수하'])) return false;
  if (P.R() >= 0.6) return false;  // 나머지는 기별 한 줄로 떠난다(본래 길)
  n.rtDying = P.year; return true;
};
function* dyingYear(P) {
  const l = P.bonds.filter(n => n.rtDying && n.alive !== false && !n.rtDead);
  if (!l.length) return false;
  const i = I();
  for (const n of l.filter(n => n.rtDying < P.year)) { n.alive = false; n.died = P.year; n.rtDead = 1; say(P, `${J(n.name, '이가')} 세상을 떠났다는 기별이 늦게 닿았다. 노환이었다.`, 'muted'); }
  const n = l.find(n => n.rtDying === P.year); if (!n) return false;
  n.rtDead = 1; cnt(P, 'dying');
  const far = n.home && n.home !== P.place;
  const rel = (LIFE.ORG && LIFE.ORG.relWord ? LIFE.ORG.relWord(P, n) : '') || '';
  const who = rel && rel !== n.name && !/사람$/.test(rel) ? `${rel} ${n.name}` : n.name;
  const text = `${far ? `${i.placeName(n.home)}에서 기별이 왔다.` : '아침에 사람이 달려왔다.'} ${J(who, '이가')} 자리에 누운 지 보름째라고 한다. ${n.age}세. 의원은 이번 겨울을 넘기기 어렵다고 했다.`;
  const die = (line) => { n.alive = false; n.died = P.year; n.causeOld = 1; say(P, line, 'muted'); };
  yield* ask(P, '위독한 기별', text, n, [
    { t: '달려가 곁을 지킨다', h: far ? '먼 길이다. 한 달을 쓴다' : '', w: 1.3, go: function* (P, n) {
      const e = (n.mem || []).filter(x => x.k !== 'event').pop();
      const last = e ? `"${e.a}세 때 ${e.k === 'spar' ? '너랑 겨뤘던 날' : e.k === 'drink' ? '밤새 마시던 날' : e.k === 'helped' ? '네가 나를 도와준 날' : e.k === 'helpMe' ? '내가 너를 도와준 날' : '그날'} 말이다… 그게 좋았다."` : '"와 줬구나. …그거면 됐다."';
      say(P, `${J(n.name, '이가')} 마른 손으로 내 손을 잡았다. ${last} 사흘 뒤 새벽, 숨이 고요해졌다.`, 'bond');
      i.addAch(P, '임종을 지키다'); bump(n, 10);
      // 유품: 무인이면 칼이나 요결, 아니면 소식이나 은자
      if ((n.realm || 0) >= 2 && P.arts.length && P.R() < 0.5) { say(P, '베갯머리에서 낡은 책 한 권이 나왔다. 내 이름이 적혀 있었다.', 'ok'); yield* fx(P, ['art:견식']); }
      else if ((n.realm || 0) >= 1 && (P.weapon || 0) < 1 && P.R() < 0.4) { say(P, '식구들이 그 사람이 쓰던 칼을 내게 내밀었다. "당신에게 주라고 했습니다."', 'ok'); yield* fx(P, ['weapon:명병']); }
      die(`${J(who, '이가')} 세상을 떠났다. 노환이었다.`);
    } },
    { t: '서신과 약값을 보낸다', h: P => money(1), w: 0.7, need: P => P.wealth >= 1, go: function* (P, n) { P.wealth -= 1; die(`서신과 약값을 보냈다. 한 달 뒤 부고가 왔다. 서신은 그 사람 베갯머리에 놓여 있었다고 한다. 노환이었다.`); } },
    { t: '갈 수 없다', w: 0.3, go: function* (P, n) { die(`갈 수 없었다. 석 달 뒤 부고가 왔다. 그해 제삿날 술 한 잔을 따라 놓았다. 노환이었다.`); } },
  ]);
  return true;
}

// ---------- 한 해 ----------
RT.year = function* (P) {
  if (!P.alive || P.age < 14 || P.captivity || P.jail) return;
  initMen(P);
  if (yield* dyingYear(P)) return;
  if (P._askN && P._askN.y === P.year && P._askN.n >= 7) return;
  const mo0 = P.month; P.month = 2 + Math.floor(P.R() * 9);
  try {
    const r = P.R();
    if (r < 0.40 && (yield* arcYear(P))) return;
    if (r < 0.62 && (yield* subYear(P))) return;
    if (r < 0.70 && (yield* spared(P))) return;
    if (r >= 0.70 && r < 0.775) yield* gift(P);  // 한 생에 0.7번 남짓(첫 측정 1.7번은 너무 잦았다)
  } finally { if (P.alive) P.month = mo0; }
};
// 인연 카드 한 줄: 거둔 사람의 지난날과 이야기가 어디까지 왔는가
RT.cardLine = function (P, n) {
  if (!n || !n.rt || !n.rtBag) return '';
  const b = BAGS[n.rtBag];
  const seen = n.rtSeen || n.rt.st >= 1;
  return [n.rt.core ? '목숨을 맡긴 심복' : '', seen && n.rtBag !== 'none' ? `지난날: ${b.clear.split('.')[0]}` : '', n.rt.double ? '저쪽에 내 말을 나른다' : ''].filter(Boolean).join(' · ');
};
RT._t = { arcYear, subYear, spared, gift, dyingYear, heads, ARC };
})();
