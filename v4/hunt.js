// 짐승에게 다가가서 하는 일(2026-12-31 사용자: 「동물과의 전투나 포획도 있는지 모르겠네」). 설계: docs/design/world/v4-map-walk.md 「짐승과 영물」
//  짐승 곁에 멈춰 서면 발치에 단추가 뜬다(v4/hands.js의 문을 그대로 쓴다). 지켜보기, 먹을 것 주기, 잡기, 맞서기, 쓰다듬기
//  V4.hunt.hush(P) 얼마나 가까이 가도 놀라지 않는가   PET.step 곁의 짐승   last 지금 맞선 짐승(v4/scenes/hunt.js가 읽는다)
//  남는 것: P.hands.hunt 마지막으로 잡으러 나선 달, seen { 종류: 달 }, feed { 종류|고을: [번, 달] }, beat { 종류: 달 }   P.pet { k, c, n, mo 만난 달, cub }
//  판정은 해시로 하고 엔진의 난수를 쓰지 않는다. 잡는 일은 한 달에 한 번이라 벌이가 되지 않는다. 소문난 영물과 드물게 다녀가는 짐승은 여기서 잡지 못한다(엔진의 이야기가 맡는다)
(function (G) {
'use strict';
const LIFE = G.LIFE, V4 = G.V4; if (!LIFE || !V4 || !V4.hands || !V4.fauna) return;
const U = V4.hunt = { last: null }, W = V4.hands, B = V4.fauna, S = () => V4.stage, FL = () => V4.flow, H = k => LIFE.LAND.hash(k), now = P => P.year * 12 + (P.month || 1), J = (w, p) => LIFE._in.J(w, p);
const st = P => { const h = W.st(P); return h.wild = h.wild || { hunt: 0, seen: {}, feed: {}, beat: {} }; }, tell = (t, ms) => FL().tell(t, ms || 2600 + t.length * 80), say = (P, t) => { LIFE._in.say(P, t, 'act', P.month); tell(t); };
const trait = (P, re) => (P.traits || []).some(t => re.test(t.n)), kin9 = P => trait(P, /^짐승이 따름$/) ? .1 : 0, hand9 = P => trait(P, /^짐승을 다룸$/) ? .15 : 0, tongue = P => trait(P, /^짐승의 말$/);

// ---------- 물건 ---------- v2의 가게가 물건을 고르는 차례가 바뀌지 않게 여기서 더하고, 파는 곳(at)은 비운다
const T = (...l) => l, GD = { tokki: ['토끼 가죽', '하품', T('옷감', '흔함'), .15, '모', '귀 자리에 구멍이 두 개 났다. 장갑 한 짝은 된다.'], kkwong: ['장끼 꽁지깃', '하품', T('흔함'), .12, '깃', '눈금 같은 무늬가 끝까지 고르다. 모자에 꽂는 사람이 있다.'], noru: ['사슴 가죽', '하품', T('옷감', '흔함'), 1.3, '모', '털이 짧고 부드럽다. 장화를 짓는 집에서 찾는다.'], jeyuk: ['멧돼지 뒷다리', '하품', T('먹을것', '흔함'), .8, '육', '소금에 문질러 짚으로 묶었다. 연기 냄새가 배었다.'], yeouga: ['여우 가죽', '중품', T('옷감', '귀함'), 2.2, '모', '붉은 털이 빛을 따라 눕는다. 목에 두르는 데 쓴다.'], ikkari: ['늑대 가죽', '하품', T('옷감'), 1.9, '모', '등의 털이 바늘처럼 뻣뻣하다. 눈 오는 날 깔고 자면 등이 젖지 않는다.'], pyobeom: ['표범 가죽', '중품', T('옷감', '귀함'), 11, '모', '매화 같은 무늬가 등에서 꼬리까지 이어진다.'], ungdam: ['말린 웅담', '중품', T('약재', '귀함'), 7, '담', '검은 주머니를 실로 묶어 말렸다. 혀끝만 대도 쓰다.'], baemheo: ['구렁이 허물', '하품', T('약재'), .9, '피', '한 번도 끊기지 않고 벗은 허물이다. 종이처럼 바스락거린다.'], damga: ['담비 가죽', '중품', T('옷감', '귀함'), 3, '모', '손바닥만 한데도 손을 넣으면 금세 덥다.'], saengseon: ['버들가지에 꿴 물고기', '하품', T('먹을것', '흔함'), .15, '어', '아직 아가미가 움직인다. 오늘 안에 구워야 한다.'] };
if (G.GOODS) for (const id in GD) { const [n, g, tags, p, ch, d] = GD[id]; if (!G.GOODS[id]) G.GOODS[id] = { id, n, g, tags, p, lane: 'local', at: [], use: null, ch, d }; }
U.GOODS = Object.keys(GD);

// ---------- 어떤 짐승인가 ---------- game 잡으면 남는 것과 어려움   tame 몇 번 먹이면 따르는가(cub 새끼만)   see 지켜본 글
const K = {
  토끼: { game: ['tokki', .1], see: ['토끼가 앞발로 귀를 하나씩 당겨 닦았다. 오른쪽을 먼저 하고 왼쪽을 나중에 했다.', '토끼는 똑바로 달아나지 않는다. 세 번 뛰고 한 번 꺾는다. 꺾기 전에 귀가 먼저 돈다.'] },
  사슴: { game: ['noru', .3], tame: 5, cub: 1, see: ['앞선 놈이 고개를 들면 뒤엣놈들이 풀을 뜯는다. 고개를 드는 차례가 정해져 있었다.', '사슴은 소리보다 냄새에 먼저 놀란다. 바람이 바뀌자 모두 한꺼번에 이쪽을 보았다.'] },
  여우: { game: ['yeouga', .4], tame: 5, cub: 1, see: ['여우가 눈밭도 아닌데 네 발을 한 줄로 놓으며 걸었다. 지나간 자리에 발자국이 하나뿐인 것 같았다.', '여우가 쥐 소리를 듣고 제 키 두 배를 뛰어 거꾸로 꽂혔다. 뛰기 전에 엉덩이를 두 번 흔들었다.'] },
  꿩: { game: ['kkwong', .15], see: ['장끼가 앞서 걷고 까투리가 뒤를 따랐다. 위험할 때 먼저 소리를 내는 것은 장끼였다.'] },
  너구리: { game: null, tame: 4, cub: 1, see: ['너구리가 먹을 것을 물가로 가져가 앞발로 비볐다. 깨끗해졌는지 코를 대 보고 한 번 더 비볐다.'] },
  담비: { game: ['damga', .5], see: ['담비가 나무를 거꾸로 내려왔다. 뒷발목이 반 바퀴나 돌아갔다.'] },
  다람쥐: { game: null, tame: 4, see: ['다람쥐가 도토리를 묻고 흙을 두 번 두드렸다. 옆에 거짓 구덩이도 하나 팠다.'] },
  까마귀: { game: null, tame: 5, see: ['까마귀가 호두를 수레 길에 내려놓고 기다렸다. 바퀴가 지나가자 내려와 속만 먹었다.', '까마귀 한 마리가 내 얼굴을 보고 울자 지붕에 있던 놈들이 모두 이쪽을 보았다.'] },
  수달: { game: null, tame: 5, cub: 1, see: ['수달이 배 위에 돌을 올려놓고 조개를 두드렸다. 다 먹은 뒤에도 그 돌은 버리지 않았다.'] },
  백로: { game: null, see: ['백로가 한 발을 들고 서 있었다. 물이 다 가라앉을 때까지 숨도 쉬지 않는 것 같았다. 찌르는 것은 한 번이었다.'] },
  학: { game: null, see: ['학이 마주 서서 고개를 숙였다. 한쪽이 뛰면 다른 쪽이 비켰다. 발이 닿는 소리가 나지 않았다.'] },
  원숭이: { game: null, tame: 5, cub: 1, see: ['새끼가 어미 등에서 떨어지자 어미는 보지도 않고 꼬리로 받았다.'] },
  곰고양이: { game: null, see: ['곰고양이가 등을 대고 앉아 대를 분질렀다. 껍질을 벗겨 한쪽에 모으고 속만 먹었다. 하루 종일 그러고 있을 모양이었다.'] },
  잉어: { game: ['saengseon', .1], see: ['잉어가 내 그림자가 닿자 흩어졌다가 가만히 있으니 다시 모였다.'] },
  오리: { game: null, see: ['맨 앞의 오리가 방향을 틀면 물결이 뒤로 번지고, 뒤의 오리들은 그 물결을 따라 돌았다.'] },
  거북: { game: null, see: ['거북이 한 걸음을 떼는 동안 나는 숨을 네 번 쉬었다. 다음 걸음까지는 여섯 번이었다.'] },
  개: { pat: 1, tame: 3, see: null }, 고양이: { pat: 1, tame: 4, see: null }, 닭: { pat: 0, see: ['암탉이 땅을 두 번 긁고 뒤로 물러나 살폈다. 병아리들이 그 자리로 몰려들었다.'] },
  소: { pat: 1, see: null }, 염소: { pat: 1, see: null }, 양: { pat: 1, see: null }, 돼지: { pat: 1, see: null }, 낙타: { pat: 1, see: null }, 털소: { pat: 1, see: null },
  늑대: { fang: 1, tame: 6, cub: 1 }, 멧돼지: { fang: 1 }, 곰: { fang: 1, tame: 7, cub: 1 }, 표범: { fang: 1, tame: 7, cub: 1 }, 구렁이: { fang: 1 } };
U.K = K;
// 큰 그림이 있는 짐승과의 싸움은 사람과 겨룰 때처럼 전투 화면으로 연다(engine/life.js beastBout, v2/combat/engine/beast.js)
LIFE.BEAST_BOUT = n => !!(G.BEASTART && G.BEASTART.pick(n.name));
// 걸어서 다가가면 덜 놀란다. 경지가 오를수록 발소리가 준다
U.hush = P => P ? Math.max(.3, .56 - (P.realm || 0) * .04 - kin9(P) * 1.5 - (tongue(P) ? .2 : 0)) : 1;

// ---------- 곁에 선 짐승 ----------
const near = P => { const k = S(), me = k.me; if (!me) return null; let b = null; for (const m of B.on) { if (!K[m.fauna] || m.ev || m.scn || m.fly || m.soar || m.flock && (m.flock.name || m.flock.rare)) continue; const d = Math.hypot(m.x - me.x, m.y - me.y); if (d < (m.pet || K[m.fauna].pat ? 1.9 : HERD(m) ? 3 : 2) && (!b || d < b[0])) b = [d, m]; } return b && b[1]; };
const HERD = m => (B.HERD[m.fauna].shy || 0) >= 2 || K[m.fauna].fang;
let held = null;
const at0 = W.at; W.at = P => { const s = at0(P); if (s || P.jail || P.captivity || P.age < 5) return s; const m = near(P); if (!m) { held = null; return null; } if (!held || held.m !== m) held = { k: '짐승', key: '짐승' + m.fauna + (m.pet ? '벗' : Math.floor(m.hx * 7 + m.hy)), m }; return held; };
const kind = (P, m) => m.pet ? P.pet.n : m.fauna === '곰고양이' ? '곰고양이' : m.cub ? m.fauna + ' 새끼' : m.old9 ? '늙은 ' + m.fauna : m.fauna;
// 귀가 없는 짐승은 귀로 말하지 않는다
const MOOD9 = { 구렁이: ['몸을 감아 올리고 혀를 내밀었다 넣는다.', '눈을 깜박이지 않는다. 고개가 내 쪽으로 따라 움직인다.'], 잉어: ['물낯에 입만 내밀었다가 가라앉는다.', '내 그림자가 물에 닿지 않게 서야 한다.'], 까마귀: ['고개를 이리저리 꺾으며 내 손을 본다.', '한 걸음 다가가면 한 걸음 물러난다.'], 백로: ['한 발을 들고 물속만 본다.'], 학: ['긴 목을 세우고 이쪽을 한 번 보았다.'], 꿩: ['꽁지를 끌며 풀숲으로 들어갈 자리를 찾는다.', '눈가가 붉다. 이쪽을 보고 걸음을 멈추었다.'], 오리: ['물살에 떠서 조금씩 멀어진다.'], 거북: ['목을 반쯤 넣고 기다린다.'], 닭: ['땅을 긁다가 고개를 비스듬히 하고 올려다본다.'], 병아리: ['어미 쪽으로 몰려간다.'] };
const MOOD = { fang: ['달아나지 않는다. 귀가 뒤로 누웠다.', '이쪽을 보고 낮은 소리를 낸다.'], shy: ['귀가 이쪽을 향해 있다. 한 발만 더 가면 뛸 것이다.', '아직 나를 보지 못했다. 바람은 저쪽에서 이쪽으로 분다.'], pat: ['가까이 가도 달아나지 않는다.', '내 손의 냄새를 맡는다.'], cub: ['어미가 어디 있는지 먼저 보아야 한다.', '무서운 줄을 아직 모른다. 비틀거리며 다가온다.'] };
const word0 = W.word, head0 = W.head, list0 = W.list, sig0 = W.sig;
W.word = s => s.k === '짐승' ? s.m.pet ? '곁을 내려다본다' : (K[s.m.fauna].fang && !s.m.cub ? '맞닥뜨렸다' : '짐승을 본다') : word0(s);
W.head = (P, s) => { if (s.k !== '짐승') return head0(P, s); const m = s.m, q = K[m.fauna], l = m.pet ? [petLine(P)] : m.cub ? MOOD.cub : MOOD9[m.fauna] ? MOOD9[m.fauna] : q.fang ? MOOD.fang : q.pat ? MOOD.pat : MOOD.shy; return [kind(P, m), l[Math.floor(H(s.key) * l.length)]]; };
W.sig = (P, s) => s && s.k === '짐승' ? s.key + (m => (m.pet ? '벗' : '') + st(P).hunt + (st(P).feed[feedKey(P, m)] || ''))(s.m) : sig0(P, s);

// ---------- 하는 일 ----------
const feedKey = (P, m) => m.fauna + '|' + P.place, foodOf = P => LIFE.BAG.list(P).find(x => (x.tags || []).includes('먹을것') && !x.job);
const gone = m => { const f = m.flock; B.on = B.on.filter(q => q !== m); S().drop(m); if (f) { f.m = f.m.filter(q => q !== m); f.n = Math.max(0, f.n - 1); if (!f.m.length) f.gone = 1; } };
const flee = m => { const l = m.flock ? m.flock.m.slice() : [m]; for (const q of l) B.scare(q, S().me, 9); };
const watch = (P, m) => { const z = st(P), q = K[m.fauna], n = z.seen[m.fauna] || [0, 0]; if (n[1] === now(P)) return tell('더 보아도 같은 짓을 되풀이했다.'); z.seen[m.fauna] = [n[0] + 1, now(P)]; if (n[0] < q.see.length) { LIFE._in.grow(P, m.fauna === '학' || q.game ? '순발' : '이해', .02); say(P, q.see[n[0]]); } else tell(`${J(m.fauna, '이가')} 하는 짓을 오래 보았다. 이제 다음에 무엇을 할지 짐작이 간다.`); };
const pat = (P, m) => { B.pat(m); const z = st(P); if (z.pat !== now(P)) { z.pat = now(P); LIFE._in.grow(P, '정신력', .01); } tell({ 개: '개가 배를 보이고 누웠다. 꼬리가 흙바닥을 쓸었다.', 고양이: '고양이가 손바닥에 이마를 밀었다가 볼일이 끝났다는 듯 돌아앉았다.', 소: '소의 이마는 넓고 따뜻했다. 콧김에 소매가 젖었다.', 낙타: '낙타가 입술로 내 소매를 물어 보았다. 먹을 것이 아닌 줄 알고 놓았다.', 털소: '긴 털 속에 손을 넣자 손목까지 들어갔다. 안쪽은 봄처럼 더웠다.', 돼지: '돼지가 주둥이로 내 발등을 밀었다. 비키라는 뜻이었다.', 염소: '염소가 옷고름을 씹기 시작했다. 끝을 잡아당겨 겨우 빼냈다.', 양: '양털에 손을 묻자 기름이 배어 나왔다. 손등의 튼 자리가 부드러워졌다.' }[m.fauna] || '가만히 있어 주었다.'); };
// 잡는다. 새끼 딸린 짐승은 새끼 때문에 멀리 가지 못한다. 그것을 알고 잡는 것이다
const TOOL = P => P.age < 13 ? ['덤불 뒤에 엎드렸다가 덮친다', '맨손으로'] : (P.realm || 0) >= 4 ? ['손가락 끝의 기운으로 맞힌다', '소리도 없이'] : (P.realm || 0) >= 1 ? ['돌멩이를 골라 던진다', '돌 하나로'] : ['올가미를 놓고 몰아 본다', '올가미로'];
const MISS = { 토끼: '토끼가 세 번 뛰고 꺾었다. 나는 네 번째 자리를 덮쳤다. 손에 마른 풀만 잡혔다.', 사슴: '가지 하나를 밟았다. 고개를 들었을 때 엉덩이의 흰 털만 멀리서 흔들렸다.', 여우: '여우는 달아나다 멈추어 뒤를 한 번 보았다. 내가 못 따라올 줄 아는 얼굴이었다.', 꿩: '발밑에서 꿩이 터지듯 날아올랐다. 놀란 것은 내 쪽이었다.', 담비: '담비가 나무를 돌았다. 내가 돌면 저도 돌았다. 끝내 꼬리만 보았다.', 잉어: '물이 튀고 소매가 어깨까지 젖었다. 물고기는 한 마리도 없었다.' };
const hunt = (P, m) => { const z = st(P), [id, hard] = K[m.fauna].game, n = kind(P, m); if (z.hunt === now(P)) return tell('이달에는 이미 한 번 소란을 피웠다. 발자국들이 모두 멀리 나 있다.'); z.hunt = now(P); const v = .42 - hard + ((P.st && P.st.순발) || 30) / 170 + (P.realm || 0) * .05 + hand9(P) * .7 + kin9(P) + (P.pet && !P.pet.cub && /^(개|매|늑대|표범)$/.test(P.pet.k) ? .18 : 0), ok = H(P.seed + '사냥' + m.fauna + now(P)) < Math.min(.92, v), how = m.fauna === '잉어' ? '맨손으로' : TOOL(P)[1];
  if (!ok) { flee(m); return say(P, MISS[m.fauna]); }
  gone(m); if (m.flock) flee(m.flock.m[0] || m); LIFE._in.grow(P, '순발', .03); LIFE.BAG.add(P, id, '직접 잡은 것'); const g = G.GOODS[id].n; const kids = m.flock && m.flock.m.some(q => q.mom === m); if (kids && P.align != null) { P.align = Math.max(-100, P.align - 1); LIFE.HEART.pick(P, '', null, { cold: 3 }); }
  say(P, m.fauna === '잉어' ? `물가에 오래 엎드려 있다가 ${how} 한 마리를 건졌다. 버들가지를 꺾어 아가미에 꿰었다.` : `${how} ${J(n, '을를')} 잡았다.${P.pet && /^(개|매)$/.test(P.pet.k) ? ` 마지막에 길을 막아 준 것은 ${J(P.pet.n, '이었')}다.` : ''} ${J(g, '을를')} 손질해 짐에 넣었다.${kids ? ' 새끼들이 풀숲에서 나오지 못하고 있었다. 돌아보지 않으려고 걸음을 빨리했다.' : ''}`); };
const feed = (P, m) => { const z = st(P), key = feedKey(P, m), q = K[m.fauna], f = z.feed[key] || [0, 0]; if (f[1] === now(P)) return tell('방금 준 것을 아직 먹고 있다. 다음 달에 다시 오자.'); const grass = /^(소|염소|양|낙타|털소|토끼|사슴)$/.test(m.fauna), pond = m.fauna === '잉어', it = grass || pond ? null : foodOf(P); if (it) LIFE.BAG.take(P, it.id); LIFE.HEART.pick(P, '', null, { mercy: 1.5 }); /* 짐승을 먹이는 일도 성정을 움직인다 */ f[0] += tongue(P) ? 3 : 1 + (hand9(P) || kin9(P) ? 1 : 0); f[1] = now(P); z.feed[key] = f; m.peck = 1; m.wait = 4; const what = it ? it.n : grass ? '길가의 풀 한 줌' : '주먹밥 반 덩이', left = q.tame && (m.cub || !q.cub) ? q.tame - f[0] : 99;
  if (pond) return say(P, '주먹밥을 조금 떼어 물에 던졌다. 잉어들이 몰려와 물이 끓는 것처럼 튀었다.'); if (B.HERD[m.fauna].bird || /^(닭|병아리|까마귀|오리)$/.test(m.fauna) && left > 2) return say(P, `${J(what, '을를')} 잘게 부수어 뿌렸다. ${J(kind(P, m), '이가')} 하나씩 쪼아 먹고 더 없는지 내 손을 보았다.`);
  say(P, left > 90 ? `${J(what, '을를')} 놓아 주었다. ${J(kind(P, m), '이가')} 냄새를 맡고 먹었다.` : left > 2 ? `${J(what, '을를')} 놓고 물러나 앉았다. ${J(kind(P, m), '은는')} 내가 멀어진 뒤에야 와서 먹었다.` : left > 0 ? `${J(what, '을를')} 내려놓자 ${J(kind(P, m), '이가')} 기다리지 않고 다가왔다. 내 손등을 한 번 핥았다.` : `${J(what, '을를')} 다 먹고도 ${J(kind(P, m), '은는')} 가지 않았다. 일어서자 따라 일어섰다.`); };
const tameable = (P, m) => { const q = K[m.fauna], f = st(P).feed[feedKey(P, m)]; return !P.pet && q.tame && (m.cub || !q.cub) && f && f[0] >= q.tame && f[1] < now(P) + 1; };
const NAME = { 개: ['바우', '누렁이', '복실이', '검둥이', '달구'], 고양이: ['나비', '먹통이', '살찐이', '까망이'], 여우: ['단풍이', '불씨', '노을이'], 늑대: ['회색이', '달이', '서리'], 표범: ['매화', '얼룩이', '점박이'], 곰: ['꿀단지', '덩치', '먹보'], 사슴: ['꽃님이', '봄이', '껑충이'], 까마귀: ['먹물이', '밤톨이'], 다람쥐: ['도토리', '알밤이'], 너구리: ['두리', '안경이'], 수달: ['조약돌', '물동이'], 원숭이: ['날쌘이', '까불이'] };
const take = (P, m) => { const l = NAME[m.fauna] || ['친구'], n = l[Math.floor(H(P.seed + '이름' + m.fauna + P.year) * l.length)], c = m.coat | 0, f = m.flock; P.pet = { k: m.fauna, c, n, mo: now(P), cub: m.cub || 0 }; delete st(P).feed[feedKey(P, m)]; const x = m.x, y = m.y; gone(m); PET.put(P, x, y); say(P, `${J(kind(P, { fauna: m.fauna, cub: m.cub }), '을를')} 데리고 가기로 했다. ${J(n, '이라')}고 불렀더니 두 번째에 돌아보았다.${f && f.m.some(q => !q.cub) && m.cub ? ' 어미는 멀찍이 서서 보다가 숲으로 들어갔다.' : ''}`); };
const loose = P => { const p = P.pet, m = PET.m; say(P, /^(개|고양이)$/.test(p.k) ? `${J(p.n, '을를')} 마음씨 좋은 집에 맡겼다. 골목을 돌 때까지 짖는 소리가 들렸다.`.replace('짖는', p.k === '개' ? '짖는' : '우는') : `${J(p.n, '을를')} 놓아주었다. 몇 걸음 가다가 돌아보고, 또 몇 걸음 가다가 돌아보았다. 세 번째에는 돌아보지 않았다.`); LIFE._in.grow(P, '의지', .02); P.pet = null; if (m) { m.pet = 0; m.hx = m.x; m.hy = m.y; B.scare(m, S().me, 8); PET.m = null; } };
// 맞선다. 싸움은 장면이 맡는다(v4/scenes/hunt.js)
const fight = (P, m, why) => { const z = st(P); U.last = { k: m.fauna, m, cub: !!(m.flock && m.flock.m.some(q => q.cub)), pack: m.flock ? m.flock.m.filter(q => !q.cub).length : 1, old: !!m.old9, why }; z.beat[m.fauna] = now(P); S().halt(S().me); S().halt(m); document.body.classList.toggle('foe-right', S().side(m) > 0); S().shift(0, .13); /* 내 그림은 짐승의 반대쪽에 서고, 눈은 내려 두 몸이 대화창 위로 올라오게 한다 */ S().face(m, S().me); S().face(S().me, m); setTimeout(() => { if (!(FL().free && !FL().ev && !FL().covered())) { if (S().on) S().shift(0, 0); return; } V4.scene.start('hunt', { done: out => { if (S().on) S().shift(0, 0); const l = U.last; if (!l || l.m !== m) return; if (/이김|쫓음/.test(out)) { if (out === '이김') { const id = { 늑대: 'ikkari', 표범: 'pyobeom', 곰: 'ungdam', 멧돼지: 'jeyuk', 구렁이: 'baemheo' }[m.fauna]; LIFE.BAG.add(P, id, '맞서서 잡은 것'); gone(m); } if (m.flock) flee(m.flock.m[0] || m); } else if (m.flock) { const f = m.flock; for (const q of f.m.slice()) gone(q); f.gone = 1; f.n = 0; } } }); }, 700); };
const back = (P, m) => { const k = S(), me = k.me, a = Math.atan2(me.y - m.y, me.x - m.x); k.face(me, m); for (const d of [6, 5, 4, 3]) { const c = k.grid().near(me.x + Math.cos(a) * d, me.y + Math.sin(a) * d, 2); if (c && k.walk(me, [c[0] + .5, c[1] + .5], { run: .7 })) { me.back9 = m; break; } } m.calm9 = 12; tell('눈을 떼지 않고 뒤로 걸었다. 따라오지 않았다.'); };
W.list = (P, s) => { if (s.k !== '짐승') return list0(P, s); const m = s.m, q = K[m.fauna], l = [], add = (t, f, sub) => l.push({ t, f, s: sub || '' });
  if (m.pet) { add('쓰다듬는다', () => PET.pat(P)); add('여기서 헤어진다', () => loose(P)); return l; }
  if (q.fang && !m.cub) { if (P.age >= 13) add('맞선다', () => fight(P, m)); add('눈을 떼지 않고 물러선다', () => back(P, m)); return l; }
  if (tameable(P, m)) add('데리고 간다', () => take(P, m)); if (q.pat) add('쓰다듬는다', () => pat(P, m)); if (q.see) add('숨을 죽이고 지켜본다', () => watch(P, m)); if (P.age >= 7 && !q.fang) add('먹을 것을 놓아 준다', () => feed(P, m)); else if (q.fang && m.cub && P.age >= 10) add('먹을 것을 놓아 준다', () => { if (m.flock && m.flock.m.some(z => !z.cub && Math.hypot(z.x - m.x, z.y - m.y) < 6) && H(P.seed + '어미' + now(P)) < .5) { const d = m.flock.m.find(z => !z.cub); tell('손을 내미는데 뒤에서 풀이 갈라졌다. 어미였다.'); return P.age >= 13 ? fight(P, d, '새끼') : back(P, d); } feed(P, m); });
  if (q.game && P.age >= 8 && !m.cub) add(m.fauna === '잉어' ? '손으로 떠 올린다' : TOOL(P)[0], () => hunt(P, m), m.pond && !(W.ours && W.ours(P)) ? '남의 못이다' : ''); return l; };

// ---------- 곁의 짐승 ----------
const PET = U.pet = { m: null }; const SMALL = /^(까마귀|다람쥐)$/;
const petLine = P => { const p = P.pet, n = now(P) - p.mo; return n < 3 ? '아직 내 걸음을 재고 있다.' : p.cub ? '발이 몸보다 크다. 아직 더 자랄 모양이다.' : n > 120 ? '주둥이의 털이 희어졌다. 걸음이 전보다 느리다.' : (P.hurt || 0) >= 2 ? '다친 자리에 코를 대고 떨어지지 않는다.' : '부르기 전에 먼저 올려다본다.'; };
PET.put = (P, x, y) => { const p = P.pet, m = B.put(p.k, x, y, { coat: p.c, cub: p.cub, cm: B.cm(p.k) * (p.cub ? .55 : 1), pet: 1, n: p.n, tag: 1, sp: 3 }); return PET.m = m; };
PET.pat = P => { const m = PET.m, z = st(P); if (!m) return; B.pat(m); if (z.pat !== now(P)) { z.pat = now(P); LIFE._in.grow(P, '정신력', .02); } const l = { 개: '앞발을 내 무릎에 올렸다.', 고양이: '눈을 천천히 감았다 떴다.', 까마귀: '머리깃을 세우고 내 귓불을 살짝 물었다.', 다람쥐: '소매 속으로 들어가 어깨로 나왔다.' }; tell(`${J(P.pet.n, '이가')} ${l[P.pet.k] || '이마를 내 손바닥에 대고 가만히 있었다.'}`); };
const step0 = B.step; B.step = dt => { step0(dt); const P = typeof Game !== 'undefined' && Game.P, k = S(); if (!P || !k.me || !k.plan()) return;
  if (P.pet && (!PET.m || !k.folk.includes(PET.m))) { B.on = B.on.filter(m => m !== PET.m); const c = k.grid().near(k.me.x + 1, k.me.y + .6, 3); if (c) { PET.put(P, c[0] + .5, c[1] + .5); if (Math.hypot(c[0] - k.me.x, c[1] - k.me.y) < 1) PET.m.x += .3; } } if (!P.pet && PET.m && PET.m.pet) { k.drop(PET.m); PET.m = null; }
  const m = PET.m; if (m && P.pet) { m.tail9 = 9; const d = Math.hypot(m.x - k.me.x, m.y - k.me.y); m.hid9 = 0; if (d > 14) { const c = k.grid().near(k.me.x, k.me.y, 2); if (c) { m.x = c[0] + .5; m.y = c[1] + .5; m.path = null; } } }
  // 사람을 무서워하지 않는 짐승. 가까이 가면 먼저 소리를 내고, 그래도 다가서면 뛰어든다
  if (P.age >= 13 && FL().free && !FL().ev && !FL().covered()) for (const q of B.on) { const g = K[q.fauna]; if (!g || !g.fang || q.cub || q.pet || q.ev || q.scn || !(q.flock && q.flock.fang)) continue; if (q.calm9 > 0) { q.calm9 -= dt; continue; } const d = Math.hypot(q.x - k.me.x, q.y - k.me.y); if (d < 8 && !q.flock.told && k.sees(q)) { q.flock.told = 1; k.halt(q); k.face(q, k.me); V4.town.put(q, { 늑대: '크르르르.', 곰: '크어어.', 멧돼지: '푸르륵!', 표범: '…', 구렁이: '쉬이익.' }[q.fauna], 2200, 'say'); tell({ 늑대: '풀숲에서 늑대들이 고개를 들었다. 달아나지 않는다.', 곰: '큰 짐승이 일어섰다. 곰이다.', 멧돼지: '덤불이 흔들리고 멧돼지가 나왔다. 엄니가 이쪽을 향했다.', 표범: '바위인 줄 알았던 것이 꼬리를 움직였다. 표범이다.', 구렁이: '밟을 뻔한 통나무가 고개를 들었다.' }[q.fauna], 3600); } if (d < 1.5 && (now(P) - (st(P).beat[q.fauna] || -99)) >= 3) { fight(P, q, '다가섬'); break; } } };
// 달이 바뀔 때. 새끼는 열 달이면 자라고, 함께 산 짐승은 제 목숨만큼 산다
const LIVE = { 개: 156, 고양이: 180, 까마귀: 200, 다람쥐: 72, 곰: 260 };
const turn0 = W.turn; W.turn = P => { turn0(P); const p = P.pet; if (!p) return; const n = now(P) - p.mo; if (p.cub && n >= 10) { p.cub = 0; LIFE._in.say(P, `${J(p.n, '이가')} 어느새 다 자랐다. 전에 건너지 못하던 도랑을 한 번에 뛰어넘었다.`, 'act', P.month); if (PET.m) { S().drop(PET.m); PET.m = null; } } else if (n >= (LIVE[p.k] || 168) + Math.floor(H(P.seed + p.n) * 36)) { LIFE._in.say(P, `아침에 ${J(p.n, '이가')} 일어나지 않았다. 볕이 드는 쪽을 골라 묻고, 물그릇은 치우지 못했다.`, 'act', P.month); st(P).lost = (st(P).lost || []).concat(p.n); P.pet = null; } };
})(typeof window !== 'undefined' ? window : globalThis);
