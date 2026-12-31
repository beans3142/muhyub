// 사경: 죽음은 예고 뒤에, 내가 고른 길의 끝에 온다(2026-12-25 대개편 1-2).
// 죽음을 정하는 자리는 여기 한 곳이다. 싸움·병·덧난 상처·뒤집힌 기혈은 모두 life.js die()를 지나고, die()는 가장 먼저 LIFE.BR.hold에 묻는다.
//  - 처음 넘어가는 고비는 죽음이 아니라 사경이다: 크게 다치고(hurtMe), P.brink.open을 세워 두면 한 해의 고리(life.js year)가 곧 BR.scene을 연다.
//    장면에서 누워 몸을 살릴지, 목숨을 걸고 일어날지 내가 고른다. 빚·곁을 지킨 사람·원한·약해진 몸이 남는다.
//  - 진짜로 죽는 때: ① 목숨을 거는 길임을 알고 고른 싸움(P._stake: 사생결단·동귀어진·회광반조·필살의 한 수·덜 나은 몸으로 뒤쫓음)에서 졌다
//    ② 사경을 겪고 몇 해 안에 같은 위험을 되풀이했다 ③ 사경에서 요양을 마다하고 일어났다 ④ 늙은 몸의 병(마흔다섯이 지나면 한 번은 예고하고 그다음은 막지 않는다. 예순이 지나면 그대로)
//  - 고정 연표의 큰 사건(war)·이야기의 죽음·처형·등선·늙음은 막지 않는다.
//  - 열다섯 전의 아이는 어른들이 살려 낸다(예전 v2.js의 RESCUE·젖먹이 고비 두 겹을 여기로 합쳤다).
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in, BR = LIFE.BR = { stats: { hold: {}, real: {}, pick: {} } };
const J = (w, p) => I().J(w, p);
const REAL = new Set(['war', 'story', 'execution', 'ascend', 'age', 'era']);
const REPEAT = 4, REPEAT_FIGHT = 6; // 이 햇수 안에 같은 위험을 되풀이하면 죽는다. 칼에 쓰러진 몸은 더 오래 간다(싸움 앞에서 BR.warn이 알려 준다)
const count = (o, k) => { o[k] = (o[k] || 0) + 1; };
const st = P => P.brink || (P.brink = { n: 0, last: {}, push: null, open: null });
const typeOf = (kind, cause) => /상처/.test(cause || '') ? '상처' : /사고/.test(cause || '') ? '사고' : kind === 'combat' ? '싸움' : ['qi', 'vein', 'pill', 'poison'].includes(kind) ? '기혈' : '병';

// 지금 지면 정말 죽는가. 손으로 겨루는 판(v2/combat)이 판에 들어가기 전에 묻는다: 판의 끝 글과 이 생의 결말이 같게
BR.mortal = function (P, type = '싸움', staked = P._stake) {
  const b = P.brink || {}, y = (b.last || {})[type];
  if (P.age < 15) return false;
  if (b.open) return false; // 쓰러진 그 자리에서 또 죽지는 않는다. 고른 뒤의 일이다
  if (staked) return true;
  if (b.push != null && P.year - b.push <= 2) return true;
  if (type === '병' || type === '사고') return P.age >= 60 || (P.age >= 45 && b.old != null);
  if (type === '상처') return P.age >= 60;
  return y != null && P.year - y <= (type === '싸움' ? REPEAT_FIGHT : REPEAT);
};

// 올해 사경을 겪었는가: 한 해의 죽음 판정(life.js mortality)이 묻는다. 늙어 죽는 것은 막지 않는다(그 판정은 이 물음 뒤에 있지 않다)
BR.spent = P => !!(P.brink && P.brink.y === P.year && P.age < 60);
// 이번에 지면 정말 죽는 몸이면 싸움 앞에서 알려 준다(대치 글에 붙는다. 이런 싸움은 쉬운 상대라도 묻지 않고 넘기지 않는다)
BR.warn = (P, opts = {}) => opts.lethal && !opts.spar && BR.mortal(P, '싸움', false) ? '의원이 하던 말이 떠올랐다. 이번에 쓰러지면 붙들 것이 없다.' : '';

const KID = {
  사: '숨이 넘어가려는 찰나, 형님들이 나를 둘러메고 빠져나왔다. 사흘 만에 눈을 떴다.', 마: '쓰러진 나를 같은 조의 교도가 끌어냈다. 교의 의원이 사흘 밤을 붙들고 있었다.', '': '쓰러진 나를 어른들이 둘러업고 뛰었다. 사흘 만에 눈을 떴다.',
};
function kid(P, kind, type) {
  const i = I(), s = P.v2 && G.V2 && G.V2.STARTS && G.V2.startOf(P), side = s && KID[s.side] ? s.side : '';
  if (type === '싸움') { P._rescueNow = true; i.say(P, KID[side], 'big'); i.hurtMe(P, 2, { kind: '외상', why: '칼끝에서 끌려 나오며' }); P.events.push(`${P.age}세에 칼끝에서 끌려 나와 살았다`); }
  else { i.say(P, kind === 'hunger' ? '굶주려 숨이 가늘어졌다. 이웃이 나눠 준 미음 한 그릇으로 겨우 고비를 넘겼다.' : LIFE.fresh(P, 'brKid', ['앓다가 숨이 넘어가는 줄 알았다. 이레 만에 열이 내렸다.', '사흘 밤을 헛소리로 지새웠다. 나흘째 아침에 물을 찾았다. 방 안에 있던 어른들이 한꺼번에 숨을 내쉬었다.', '의원이 고개를 저으며 돌아간 밤이었다. 새벽에 식은땀이 나더니 숨이 고르게 돌아왔다.']), 'big'); if (P.age >= 6) i.hurtMe(P, 1, { kind: type === '기혈' ? '내상' : '병' }); }
}
// 쓰러지기까지의 앞 사정(2026-12-31 손 플레이: 장면 없이 한 줄로 넘기는 고비에는 무엇 때문에 쓰러졌는지가 없었다). 철에 맞는 병과 사고로 적는다. 난수는 쓰지 않는다
function onset(P, type) {
  const m = P.month || 1, s = m <= 2 || m === 12 ? 0 : m <= 5 ? 1 : m <= 8 ? 2 : 3, odd = P.year % 2;
  if (type === '병') return P.illYear ? `다 나은 줄 알았던 ${J(P.illYear, '이가')} 도졌다. 열이 다시 오르더니 사흘째부터는 물도 넘기지 못했다.` : [
    ['고뿔이려니 하고 며칠을 참고 지냈다. 어느 밤부터 열이 펄펄 끓고 숨을 쉴 때마다 가슴이 찢어지는 것 같았다.', '눈길을 오래 걸은 날 밤부터 온몸이 떨렸다. 이불을 세 겹 덮어도 떨림이 멎지 않았고 기침에 피가 섞여 나왔다.'],
    ['고을에 돌림병이 돌았다. 옆집 사람이 눕고 며칠 뒤 나도 자리에 누웠다. 열이 내리지 않았다.', '환절기에 든 기침이 두 달을 갔다. 어느 아침 일어나려는데 눈앞이 캄캄해지더니 그대로 쓰러졌다.'],
    ['더위에 상한 것을 먹었는지 밤새 토했다. 이틀이 지나자 손끝 하나 움직일 힘이 없었다.', '장마가 길어지자 물이 나빠졌다. 우물물을 마신 사람 여럿이 배를 앓았고 나는 그 가운데서도 심했다.'],
    ['하루는 춥고 하루는 뜨거웠다. 학질이었다. 이레가 지나자 사람을 알아보지 못했다.', '찬비를 맞고 돌아온 날부터 열이 올랐다. 약을 달여 먹어도 듣지 않았고 헛소리를 하기 시작했다.']][s][odd];
  if (type === '사고') return ['얼어붙은 비탈에서 발이 미끄러졌다. 구르다가 바위에 부딪친 것까지만 기억이 난다.', '눈이 녹아 무른 산길을 걷다가 길이 통째로 무너져 내렸다. 흙더미에 깔렸다.', '장마에 불어난 개울을 건너다 발을 헛디뎠다. 물살에 떠밀려 가며 바위에 여러 번 부딪쳤다.', '젖은 낙엽을 밟고 벼랑길에서 미끄러졌다. 나무뿌리를 잡았지만 뿌리째 뽑혔다.'][s];
  return '';
}
// 죽음을 붙드는가. true면 die()는 아무것도 하지 않는다
BR.hold = function (P, kind, cause) {
  if (REAL.has(kind) || /회광반조/.test(cause || '')) { count(BR.stats.real, kind); return false; }
  const b = st(P), type = typeOf(kind, cause);
  if (b.open) return true;
  if (P.age < 15) { kid(P, kind, type); return true; }
  if (BR.mortal(P, type)) { count(BR.stats.real, type); return false; }
  count(BR.stats.hold, type);
  const i = I(), foe = type === '싸움' && P._foeNow && P._foeNow.y === P.year && P._foeNow.n.name && !P._foeNow.n.beast ? P._foeNow.n : null, near = b.last[type] != null && P.year - b.last[type] <= 6;
  b.last[type] = P.year; b.y = P.year; b.n++; if (type === '병' && P.age >= 45) b.old = P.year;
  b.open = { type, y: P.year, mo: P.month || 1, foe, cause, mute: near && type !== '싸움' && type !== '기혈' }; // mute: 여섯 해 안에 같은 고비가 또 오면 장면을 다시 세우지 않고 한 줄로 넘긴다
  P.events.push(`${P.age}세에 사경을 헤맸다`);
  if (P.walks && b.open.mute) { /* 장면을 세우는 해에는 그 장면의 글(OPEN)이 앞 사정을 말한다 */ const t = onset(P, type); if (t) i.say(P, t, 'ng'); }
  i.hurtMe(P, 3, { kind: type === '싸움' || type === '사고' ? '외상' : type === '상처' ? undefined : type === '기혈' ? '내상' : '병', why: foe ? `${foe.name}에게 쓰러져` : null, maim: type === '싸움', lifeTrial: true });
  return true;
};

// ---------- 곁을 지킨 사람 ----------
const fam = r => ['배우자', '어머니', '아버지', '스승', '의형제', '자식', '형제자매', '벗', '정인', '제자'].indexOf(r);
function carer(P) {
  const i = I(), ok = n => n && n.alive !== false && !n.far && !n.captive && !n.storyOnly && !n.jail && !(n.rels || []).includes('원수') && (n.age == null || n.age >= 12) && (!n.home || n.home === P.place || n.id === P.comp || (n.fid && P.member && n.fid === P.member.fid)) && (!LIFE.V3 || !LIFE.V3.castWhy(P, n));
  const l = (P.bonds || []).filter(n => ok(n) && (n.rels || []).some(r => fam(r) >= 0)).sort((x, y) => Math.min(...x.rels.map(fam).filter(k => k >= 0)) - Math.min(...y.rels.map(fam).filter(k => k >= 0)));
  if (l.length) return { n: l[0], known: true };
  const n = i.makeNpc(P, i.pk(P, ['약초꾼', '나무꾼', '산지기', '뱃사공']), [0, 0], { keep: true }); n.age = 40 + Math.floor(P.R() * 25); n.born = P.year - n.age; n.home = P.place;
  return { n, known: false };
}
const REL_CALL = { 배우자: P => (P.sex === 'f' ? '남편' : '아내'), 어머니: () => '어머니', 아버지: () => '아버지', 스승: () => '사부', 자식: () => '아이' };
function nameOf(P, c) { const r = (c.n.rels || []).find(x => REL_CALL[x]); return !c.known ? `${c.n.role} ${c.n.name}` : r && r !== '자식' ? REL_CALL[r](P) : c.n.name; }

// ---------- 장면 글 ----------
const OPEN = {
  싸움: [
    ['사흘 만에 뜬 눈', x => `눈을 떴을 때 가장 먼저 보인 것은 서까래였다. ${x.foe ? `${x.foe}의 칼이 지나간 자리가 아직 불에 덴 듯했다. ` : '베인 자리가 아직 불에 덴 듯했다. '}${x.wi} 물그릇을 든 채 벽에 기대어 졸고 있었다. 사흘을 그렇게 앉아 있었다고 했다.`],
    ['문짝에 실려 온 몸', x => `문짝에 실려 왔다고 했다. ${x.foe ? `${x.foe}에게 쓰러진 것까지는 생각나는데 그 뒤가 비어 있었다. ` : '쓰러진 것까지는 생각나는데 그 뒤가 비어 있었다. '}몸을 일으키려다 도로 누웠다. ${x.wi} 핏물이 밴 이불을 말없이 걷어 갔다.`],
    ['꺼지지 않은 등불', x => `밤인지 새벽인지 알 수 없었다. 등불 하나가 켜져 있고 ${x.wi} 그 밑에서 붕대를 삶고 있었다. ${x.foe ? `눈을 감으면 ${x.foe}의 마지막 수가 다시 떨어졌다.` : '눈을 감으면 마지막에 본 칼빛이 다시 떨어졌다.'} 숨을 들이쉴 때마다 안쪽에서 무엇이 갈렸다.`],
  ],
  상처: [
    ['덧난 상처', x => `다 나은 줄 알았던 자리가 밤새 부어올랐다. 아침에 붕대를 풀자 방 안에 있던 ${x.wi} 고개를 돌렸다. 살이 검붉었고 손가락을 대자 물컹했다.`],
    ['오한이 든 여름', x => `한낮에 이가 부딪쳤다. 겹쳐 입은 옷 밑으로 묵은 상처가 뜨겁게 뛰었다. ${x.wi} 내 이마를 짚어 보더니 그길로 의원을 부르러 뛰었다.`],
    ['칼을 달군 의원', x => `곪은 데를 도려내야 한다고 했다. 의원이 작은 칼을 불에 달구는 동안 ${x.wi} 내 어깨를 눌렀다. 끝났을 때는 입에 물었던 수건이 찢어져 있었다.`],
  ],
  병: [
    ['내리지 않는 열', x => `고뿔인 줄 알았다. 열흘이 지나도 열이 내리지 않았고, 열하루째에는 천장이 돌았다. ${x.wi} 젖은 수건을 갈아 얹는 손만 보였다.`],
    ['문밖의 약 달이는 냄새', x => `기침 끝에 붉은 것이 묻어 나왔다. 손바닥을 이불에 문질러 닦았지만 ${x.wi} 이미 본 뒤였다. 그날부터 문밖에서 약 달이는 냄새가 그치지 않았다.`],
    ['자리에서 맞은 아침', x => `일어나려는데 다리가 말을 듣지 않았다. 방바닥에 주저앉은 나를 ${x.wi} 부축해 눕혔다. 입안이 바짝 말라 고맙다는 말이 나오지 않았다.`],
  ],
  사고: [
    ['비탈 아래', x => `발밑이 꺼진 것까지만 생각났다. 비탈 아래에서 나를 찾아낸 것은 ${x.wn}${J(x.wn, '이가') === x.wn + '이' ? '이었다' : '였다'}. 해가 질 때까지 이름을 불렀다고 했다. 다리를 움직여 보려 했지만 허리 아래가 남의 것 같았다.`],
    ['무너진 돌더미', x => `돌더미에 깔린 채 하룻밤을 보냈다. 새벽에 돌 치우는 소리가 들렸다. ${x.wi} 손톱이 다 빠지도록 돌을 들어냈다.`],
    ['불어난 물', x => `불어난 물에 휩쓸려 한참 아래 모래톱에서 건져졌다. 물을 다 토하고 나서야 숨이 돌아왔다. ${x.wi} 내 등을 두드리던 손을 그제야 멈췄다.`],
  ],
  기혈: [
    ['거꾸로 흐른 기운', x => `기운이 갈 길을 잃고 가슴 한복판에서 부딪쳤다. 코와 귀로 피가 흘렀다. 깨어났을 때 ${x.wi} 내 등에 손을 대고 있었다. 손이 떨리고 있었다.`],
    ['얼음장 같은 아랫배', x => `단전이 얼음장처럼 식어 있었다. 기를 돌리려 하면 경맥마다 바늘이 섰다. ${x.wi} 화로를 하나 더 들여놓았지만 추위는 안에서 왔다.`],
    ['검은 피 한 그릇', x => `의원이 침을 뽑자 검은 피가 그릇에 고였다. 그것을 다 쏟고서야 눈이 보였다. ${x.wi} 그 그릇을 들고 나가 오래 돌아오지 않았다.`],
  ],
};
const WARN = [
  ['"한 번 더 이러면 내 손으로는 못 붙드오. 눕겠소, 일어나겠소?"', '"한 번 더 이러면 내 손으로는 못 붙든다. 눕겠느냐, 일어나겠느냐?"'],
  ['"명줄이 실 한 가닥이오. 그 실을 어찌 쓸지는 임자가 정하시오."', '"명줄이 실 한 가닥이다. 그 실을 어찌 쓸지는 네가 정해라."'],
  ['"살고 싶으면 누우시오. 이 몸으로 문턱을 넘으면 다시는 못 돌아오오."', '"살고 싶으면 누워라. 이 몸으로 문턱을 넘으면 다시는 못 돌아온다."'],
];
BR.scene = function* (P) {
  const b = P.brink, o = b && b.open; if (!o || !P.alive) return;
  const i = I(), { say, pk } = i, mo = P.month || 1;
  if (o.mute) { b.open = null; say(P, LIFE.fresh(P, 'brMute', ['또 고비가 왔다. 지난번처럼 자리를 깔고 누워 넘겼다. 일어나니 몸이 한 뼘 더 가벼워져 있었다.', '의원이 지난번과 같은 약을 지어 주고 갔다. 이번에도 넘겼다. 다음에도 넘기리라는 말은 하지 않았다.']), 'ng', mo); rest(P, 1); return; }
  // 산채·수채의 칼에 쓰러진 떠돌이는 그대로 끌려가기도 한다
  const ff = o.foe && o.foe.fid && i.facDef(o.foe.fid);
  if (ff && ff.lad === 'bandit' && !P.member && !P.force && !P.captivity && !P.jail && !(P.chain && !P.chain.paused) && P.R() < 0.3) {
    b.open = null; say(P, `눈을 떠 보니 손목에 밧줄이 감겨 있었다. ${J(o.foe.name, '은는')} 나를 죽이지 않았다. 일손이 모자란다고 했다.`, 'ng', mo);
    yield* i.capture(P, ff, o.foe); return;
  }
  const c = carer(P), who = nameOf(P, c), foe = o.foe && o.foe.alive !== false ? o.foe : null;
  const set = OPEN[o.type] || OPEN.병, last = (P.flags.brT = P.flags.brT || []), fr = set.filter(s => !last.includes(s[0]) && !(P.walks && /여름/.test(s[0]) && !(mo >= 6 && mo <= 8))), [title, open] = pk(P, fr.length ? fr : set); last.push(title);
  const text = `${open({ foe: o.foe && o.foe.name, wi: J(who, '이가'), wn: who })} 의원이 맥을 짚던 손을 뗐다. ${pk(P, WARN)[P.age < 20 ? 1 : 0]}`;
  const rich = (P.wealth || 0) >= 80, chase = foe && !foe.legend && !foe.seated && !foe.v2id && !foe.saga;
  const opts = [
    ['"눕겠습니다." 하고 몸부터 살린다', '칼도 일도 놓고 오래 쉰다. 목숨은 건진다', 'rest'],
    rich ? ['돈을 아끼지 않고 이름난 의원을 부른다', '살림이 헐리지만 빨리 일어난다', 'pay'] : ['빚을 내어 비싼 약을 쓴다', '빨리 일어나지만 빚이 남는다', 'debt'],
    chase ? [`상처를 동여매고 ${foe.name}의 뒤를 쫓는다`, '목숨을 거는 길이다. 다시 지면 일어나지 못한다', 'chase'] : ['의원의 손을 뿌리치고 하던 일로 돌아간다', '목숨을 거는 길이다. 쓰러지면 다시 일어나지 못한다', 'push'],
  ];
  if (P.walks) opts.splice(2, 0, ['스스로 기운을 돌려 상처를 다스린다', '돈은 들지 않는다. 잘못 돌리면 더 오래 눕는다', 'self']); // 넷째 길(v4: 선택지는 둘 아니면 넷)
  const ch = yield { ask: title, text, month: mo, who: c.n, npc: { name: c.n.name, role: c.n.role }, options: opts.map(x => [x[0], x[1], 'fore']), stake: 4, keepTalk: true, noVar: true, _menu: 1 };
  const k = (opts[ch] || opts[0])[2]; b.open = null; count(BR.stats.pick, k);
  say(P, text, '', mo); say(P, `▸ ${(opts[ch] || opts[0])[0]}`, 'pick', mo);
  // 곁을 지킨 사람이 남는다
  if (!c.known) { i.meet(P, c.n, '은인'); i.addHook(P, { k: '연', n: c.n, due: P.year + 4 + Math.floor(P.R() * 6), why: '사경에서 나를 거두어 준 일', owe: 'me' }); }
  c.n.bond = Math.min(100, (c.n.bond || 0) + 12); (c.n.log = c.n.log || []).push(`${P.age}세 · 사경에서 곁을 지켰다`); c.n.met = P.year;
  if (foe && o.type === '싸움') { i.meet(P, foe, '원수'); }
  if (k === 'chase' || k === 'push') { yield* push(P, o, k, foe, mo); return; }
  if (!P.traits.some(t => t.n === '죽다 살아난 몸')) i.gainTrait(P, '죽다 살아난 몸', '죽음의 문턱까지 갔다 돌아왔다.');
  if (k === 'self') {
    const r = i.check(P, '의지', 55, Math.min(20, (P.realm || 0) * 5), '운기');
    for (const w of P.wounds || []) w.left = Math.max(1, Math.round(w.left * (r.ok ? 0.55 : 1.2)));
    say(P, r.ok ? '누운 채로 하루에 두 번씩 기운을 돌렸다. 처음에는 배꼽 아래에서 멈추던 기운이 열흘째에는 다친 곳까지 닿았다. 한 달 만에 혼자 마당에 나섰다.' : '기운을 돌리다가 중간에 막혔다. 피를 한 번 토하고 나서야 그만두었다. 의원이 화를 내며 침을 새로 놓았다.', r.ok ? 'ok' : 'ng', mo); rest(P, 1);
  } else if (k === 'rest') {
    say(P, LIFE.fresh(P, 'brRest', [`누워서 계절이 바뀌는 것을 보았다. 처음 마당에 내려선 날, ${who === '아내' || who === '남편' ? who + '가' : J(who, '이가')} 뒤에서 두 팔을 벌리고 따라왔다. 넘어지지 않았다.`, `손가락부터 하나씩 다시 움직였다. 젓가락을 제대로 쥔 날 ${J(who, '이가')} 고개를 돌리고 부엌으로 나갔다.`, `오래 누웠다. 문밖의 소리로 때를 알았다. 새벽의 물 긷는 소리, 저녁의 솥뚜껑 소리. 그것이 나를 붙들었다.`]), 'ok', mo);
    for (const w of P.wounds || []) w.left = Math.max(2, Math.round(w.left * 0.75)); rest(P, 2);
  } else {
    if (k === 'pay') { P.wealth = Math.max(5, P.wealth * 0.65); say(P, '성에서 이름난 의원이 가마를 타고 왔다. 침 놓는 손이 빨랐다. 약값으로 궤짝 하나가 비었지만, 보름 만에 문턱을 넘었다.', 'ok', mo); }
    else { P.debt = (P.debt || 0) + 40; if (!P.traits.some(t => t.n === '빚진 몸')) i.gainTrait(P, '빚진 몸', '약값으로 빚을 졌다.'); say(P, `${J(who, '이가')} 전당포에 다녀왔다. 무엇을 잡혔는지는 말하지 않았다. 쓴 약을 스무 첩 먹고 일어났다. 갚아야 할 종이 한 장이 베개 밑에 있었다.`, 'ok', mo); }
    for (const w of P.wounds || []) { w.left = Math.max(1, Math.round(w.left * 0.35)); w.y = P.year - 2; } rest(P, 1);
  }
  P.flags.brUpY = P.year; // 자리를 털고 일어나면 앞날을 한 번 돌아본다(life.js commitYear)
};
function rest(P) {
  if (P.captivity || P.jail || P.closed) return;
  if (P.chain && !P.chain.paused) { P.chain.paused = true; P.chain.pausedAt = P.year * 12 + (P.month || 1); }
  if (P.plan !== '요양') { P.planBeforeRest = P.planBeforeRest || P.plan; P.plan = '요양'; }
}
// 목숨을 걸고 일어난다
function* push(P, o, k, foe, mo) {
  const i = I(), { say } = i; P.brink.push = P.year;
  if (k === 'chase') {
    say(P, `붕대 위에 옷을 겹쳐 입었다. 말리는 손을 뿌리치고 ${foe.name}의 자취를 물었다.`, 'act', mo);
    P._stakeNext = 1; const r = yield* i.fightAsk(P, foe, '피가 마르기 전에', { lethal: true, noAfter: true }); P._stakeNext = 0;
    if (P.alive && r && r.win) { i.addFame(P, 40); say(P, '돌아오는 길에 두 번 주저앉았다. 그래도 내 발로 돌아왔다.', 'big', mo); }
    return;
  }
  const p = 0.42 * [1.2, 1.1, 1, 0.8, 0.6, 0.4, 0.25, 0.1, 0.03][P.realm || 0] * (P.age >= 45 ? 1.2 : 1);
  if (P.R() < p) {
    say(P, i.pk(P, ['사흘째 되던 날 길에서 무릎이 꺾였다. 이번에는 땅이 차갑지 않았다.', '괜찮은 줄 알았다. 저녁에 옷을 벗다가 붉게 젖은 것을 보았다. 앉은 채로 숨이 얕아졌다.', '일을 마치고 돌아와 신을 벗지 못했다. 문간에 기대앉은 채 사람들 소리가 멀어졌다.']), 'ng', mo);
    P._stake = true; i.die(P, o.type === '병' ? '병든 몸을 끌고 나섰다가 병으로 세상을 떠났다' : o.type === '기혈' ? '뒤집힌 기혈을 안고 일어섰다가 주화입마로 숨이 끊어졌다' : '덜 아문 상처를 안고 일어섰다가 상처가 덧나 세상을 떠났다', o.type === '병' ? 'sick' : o.type === '기혈' ? 'qi' : 'combat'); P._stake = false;
    return;
  }
  for (const w of P.wounds || []) w.left = Math.max(1, Math.round(w.left * 0.6));
  i.grow(P, '의지', 0.05); say(P, '이를 악물고 문턱을 넘었다. 며칠은 하늘이 노랬다. 쓰러지지 않은 것은 몸이 아니라 고집이었다. 다음에 또 쓰러지면 붙들 것이 없다는 것을 안다.', 'big', mo);
}
})(typeof window !== 'undefined' ? window : globalThis);
