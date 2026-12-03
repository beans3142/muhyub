// 25단계: 싸움을 장면으로. 버튼 한 번에 결과가 쏟아지지 않고, 대치 → 교전(난전) → 전환점 → 끝과 그 뒤로 나누어
// 장면마다 상황을 읽고 그에 맞는 선택을 한다. 판정의 바탕은 그대로(무위·승산)이고, 선택이 흐름(기세)을 바꿔 마지막 판정에 실린다.
// 자동 진행·헤드리스는 예전처럼 한 번에 끝난다. 싸우는 도중의 깨달음은 묘리(P.myori)로 남아 무위에 실린다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const SC = LIFE.SC = {};

// ---------- 묘리 ----------
// 쾌(빠름)·중(무거움)·변(변화)·수(지킴)·검로(읽기). 단계마다 무위 +4%(합쳐 최대 +40%)
function jo(w, a, b) { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); }
const MYORI = { 쾌: '쾌(快)', 중: '중(重)', 변: '변(變)', 수: '수(守)', 독: '수읽기' };
const MYORI_LINE = {
  쾌: ['칼이 생각보다 먼저 나갔다. 빠름 속에 길이 있다.', '상대의 칼이 느리게 보였다. 한 박자 먼저 닿는 법을 알 것 같다.'],
  중: ['힘을 한 점에 모으자 상대의 칼이 꺾였다. 무거움이 무엇인지 알 것 같다.', '휘두르지 않고 눌렀다. 묵직한 한 수가 열 수를 이긴다.'],
  변: ['같은 초식이 세 번 다른 길로 갔다. 변화의 끝이 조금 보였다.', '정해진 길을 버리자 초식이 살아났다.'],
  수: ['막는 것이 곧 치는 것이었다. 지키는 칼의 이치가 트였다.', '한 치도 물러서지 않고 받아 냈다. 지킴 속에 틈이 보였다.'],
  독: ['상대의 어깨가 움직이기 전에 칼이 올 곳이 보였다. 수를 읽는 눈이 한 겹 트였다.', '세 수 앞이 보였다. 상대가 그 길로 왔다.'],
};
SC.myoriMul = P => { const m = P.myori || {}; const sum = Object.values(m).reduce((a, v) => a + v, 0); return 1 + Math.min(0.4, sum * 0.04); };
SC.myoriText = P => Object.entries(P.myori || {}).filter(([, v]) => v > 0).map(([k, v]) => `${MYORI[k]} ${v}단`).join(' · ');
function kindOfArt(P) { const m = I().mainArt(P), k = m ? m.def.k : '권'; return /도|부|봉|퇴/.test(k) ? '중' : /검|암기|지/.test(k) ? '쾌' : /창|편|장/.test(k) ? '변' : '수'; }
// 싸우는 도중의 깨달음: 힘겨울수록, 오성이 높을수록 온다. 경지도 한 걸음 다가온다
function* insightBeat(P, n, hard) {
  const i = I(); const p = (0.05 + 0.1 * Math.max(0, hard)) * (0.6 + P.apt.오성 / 100) * Math.pow(0.85, Object.values(P.myori || {}).reduce((a, v) => a + v, 0));
  if (P.R() >= p) return false;
  const k = P.R() < 0.35 ? '독' : P.R() < 0.6 ? kindOfArt(P) : i.pk(P, ['쾌', '중', '변', '수']);
  P.myori = P.myori || {}; P.myori[k] = (P.myori[k] || 0) + 1; P.trigger = Math.max(P.trigger, 1);
  i.say(P, `${i.pk(P, MYORI_LINE[k])} ${MYORI[k]}의 묘리가 한 단계 깊어진 것 같다.${P.myori[k] >= 3 ? ' 경지의 벽이 한 뼘 가까워진 느낌이다.' : ''}`, 'big');
  (P.fxNotes || (P.fxNotes = [])).push({ k: '깨달음', v: `${MYORI[k]}의 묘리`, why: `${jo(n.name, '과', '와')} 싸우다`, good: true });
  return true;
}

const aheadUs = (m, us) => us ? ahead(m).replace('내가', '우리가') : ahead(m);
const ahead = m => m >= 1.5 ? '내가 확실히 앞선다' : m >= 0.5 ? '내가 조금 앞선다' : m > -0.5 ? '서로 쉽게 물러서지 않는다' : m > -1.5 ? '조금씩 밀린다' : '크게 밀린다';
function trueP(P, n) { const i = I(); return i.winP(P, LIFE.wuwei(P) * SC.myoriMul(P), i.npcWuwei(n), 1, 1, Math.max(P.realm, n.realm)); }
const roll = (P, p, bonus) => (P.R() < Math.min(0.95, Math.max(0.05, p + bonus)) ? 1 : -1);

// ---------- 일대일 ----------
SC.duel = function* (P, n, opts, per) {
  const i = I(), title = opts.title || '싸움';
  let m = 0, res = '평상', hard = n.realm > P.realm ? n.realm - P.realm : 0;
  const p0 = trueP(P, n);
  // 내 쪽이 크게 앞서면 장면으로 묻지 않고 넘긴다(2026-12-03 사용자: 경지 차이가 극심하면 자동으로 넘어가도 된다)
  if (!opts.mustAsk && !opts.saga && !n.saga && p0 >= (opts.spar ? 0.93 : 0.9)) { i.say(P, `상대: ${String(per.txt).replace(/<[^>]+>/g, '')}. ${i.pk(P, ['겨룰 만한 상대가 아니었다.', '몇 합이면 끝날 싸움이었다.', '칼을 다 뽑을 것도 없었다.'])}`, 'act'); return yield* i.fight(P, n, Object.assign({}, opts, { noScene: true, noGap: true, quiet: opts.quiet })); }
  const unaware = !opts.spar && P.R() < (LIFE.senseScore ? Math.min(0.5, LIFE.senseScore(P) / 400) : 0.2) && P.realm >= n.realm - 1;
  // 1. 대치
  const sense = LIFE.senseScene ? LIFE.senseScene(P, n, true) : '';
  const A = [['정면으로 맞선다', i.guessOdds(P, n, per), 'fore'], ['먼저 피하며 수를 읽는다', '버릇이 보이면 한결 나을 것 같다', 'fore']];
  if (unaware) A.push(['먼저 친다', '상대가 아직 나를 알아채지 못한 것 같다', 'fore']);
  if ((i.myMen(P) || 0) > 0 && !opts.spar) A.push(['수하를 불러 함께 친다', '머릿수로 누를 수 있을 것 같다', 'fore']);
  if (!opts.spar) A.push(['물러난다', '몸을 빼면 체면이 깎일 것 같다', 'fore']);
  const a = yield { ask: title, text: `${LIFE._in.J(per.txt, opts.spar ? '과와' : '이가')}${opts.spar ? ' 마주 섰다.' : ' 앞을 막았다.'}${LIFE.talk ? ' ' + LIFE.talk(P, n, opts.spar ? 'spar' : 'foe') : ''}${sense}${unaware ? '<div class="sense">상대는 아직 이쪽을 알아채지 못했다.</div>' : ''}`, who: n, options: A };
  const pick = (A[a] || A[0])[0]; { const lc = P.log[P.log.length - 1], ll = lc && lc.lines && lc.lines[lc.lines.length - 1]; if (!ll || ll.t !== `▸ ${pick}`) { i.say(P, `상대: ${String(per.txt).replace(/<[^>]+>/g, '')}.`, 'act'); i.say(P, `▸ ${pick}`, 'pick'); } } /* 상대 소개도 기록에 남긴다 */ /* 숙명의 '정면으로 맞선다' 바로 뒤에 같은 줄이 두 번 찍히지 않게 */
  if (pick === '물러난다') { const r = i.check(P, '순발', 50, P.real / 60); if (r.ok) { i.say(P, '틈을 보아 몸을 뺐다.', 'muted'); return { win: false, retreat: true, outcome: '실패' }; } i.say(P, '물러나려 했지만 상대가 놓아주지 않았다.', 'ng'); m -= 0.5; }
  else if (/수를 읽는다/.test(pick)) { const r = i.check(P, '수읽기', 50, P.real / 50); if (r.ok) { m += 0.7; i.say(P, `몇 합을 흘려보내며 지켜보았다. ${i.pk(P, ['오른 어깨가 먼저 움직인다.', '세 번째 수 뒤에 숨을 고른다.', '왼발을 디딜 때 틈이 생긴다.'])}`, 'ok'); } else { m -= 0.3; i.say(P, '지켜보는 사이 상대가 먼저 몰아쳤다.', 'ng'); } }
  else if (/먼저 친다/.test(pick)) { m += 1.2; i.say(P, '상대가 고개를 돌리는 순간 먼저 파고들었다.', 'ok'); }
  else if (/수하를/.test(pick)) { m += 0.9; i.say(P, i.pk(P, ['수하들이 사방을 막았다. 상대가 혼자 버텨야 한다.', '휘파람 한 번에 수하들이 뒤를 끊었다. 상대의 눈이 흔들렸다.', '수하 둘이 좌우로 붙고 하나가 뒤를 막았다. 달아날 길이 없어졌다.', '내가 앞을 막는 사이 수하들이 상대를 둥글게 에워쌌다.']), 'ok'); }
  // 2. 교전
  for (let round = 0; round < 2; round++) {
    m += roll(P, p0, m * 0.08) * (round === 0 ? 0.8 : 1);
    if (P.alive && (yield* insightBeat(P, n, hard + (m < 0 ? 1 : 0)))) m += 0.6;
    if (round === 1) break;
    const B = [['몰아친다', m >= 0 ? '이 기세면 끝낼 수 있을 것 같다' : '밀리는 중에 몰아치면 크게 다칠 것 같다', 'fore'], ['버티며 틈을 본다', '크게 무너지지는 않을 것 같다', 'fore']];
    if (opts.lethal || m < -0.5) B.push(['사생결단으로 나선다', '마음이 버텨 주면 뒤집을 수도 있을 것 같다', 'fore']);
    if (!opts.spar) B.push(['물러난다', '', 'fore']);
    const b = yield { ask: title, text: `칼과 칼이 열 합을 넘었다. ${ahead(m)}.${m < -0.5 && n.realm > P.realm ? ' 상대의 내공이 한 수 위다.' : ''}${LIFE.EG ? LIFE.EG.hint(P, n) : ''}`, who: n, options: B };
    const pb = (B[b] || B[1])[0]; i.say(P, `▸ ${pb}`, 'pick');
    if (pb === '몰아친다') { m += 0.4; if (m < 0 && P.R() < 0.3) i.hurtMe(P, 1, { kind: '외상', why: `${n.name}에게 무리하게 덤비다` }); }
    else if (pb === '버티며 틈을 본다') m += 0.15;
    else if (/사생결단/.test(pb)) { if (i.check(P, '의지', 50).ok) { res = '사생결단'; m += 0.5; i.say(P, '물러설 길을 지웠다. 칼끝에 살기가 실렸다.', 'big'); } else i.say(P, '마음이 따라 주지 않았다.', 'muted'); }
    else if (pb === '물러난다') { const r = i.check(P, '순발', 55, P.real / 60 + m * 10); if (r.ok) { i.say(P, '틈을 보아 몸을 뺐다.', 'muted'); return { win: false, retreat: true, outcome: '실패' }; } i.say(P, '등을 보인 순간 칼이 날아왔다.', 'ng'); m -= 0.6; }
  }
  // 3. 끝 — 바탕 판정에 기세를 싣는다
  const r = yield* i.fight(P, n, Object.assign({}, opts, { noScene: true, noGap: true, res, pMul: Math.max(0.4, Math.min(2, (opts.pMul || 1) * (1 + 0.16 * m))) }));
  return r;
};

// ---------- 무리 싸움 ----------
SC.melee = function* (P, enemy, core) {
  const i = I(), L = enemy.leader; let mine = P._squadN != null ? P._squadN : i.myMen(P) + (i.allyHelp ? i.allyHelp(P) : 0), theirs = enemy.men, m = 0;
  const read = LIFE.V ? LIFE.V.insight(P, '수읽기') : 0;
  const myAvg = P._squadAvg != null ? P._squadAvg : Math.max(0.6, P.realm * 0.4 + (P.force ? P.force.avg || 1 : 1) * 0.6 - 0.3); // 이야기 속 임시 단원은 그 이야기가 정한 무위
  const stronger = enemy.avg > myAvg + 0.3 ? `상대들의 평균적인 무위가 ${mine > 1 ? '우리' : '나'}보다 높은 것 같다` : enemy.avg < myAvg - 0.3 ? '상대들은 머릿수만 많고 손이 서툰 것 같다' : '양쪽 무위가 엇비슷한 것 같다';
  const lp = i.wuwei && i.winP ? i.winP(P, i.wuwei(P), i.npcWuwei(L)) : 0.5;
  const A = [['정면으로 부딪친다', '', 'fore'], ['진을 짜고 받아 낸다', '지략이 받쳐 주면 피해가 적을 것 같다', 'fore'], [`적장 ${jo(L.name, '을', '를')} 노린다`, lp < 0.3 && read >= 50 ? '적장을 꺾으면 판이 갈리겠지만, 내 손에 버거운 상대 같다' : '적장을 꺾으면 판이 갈릴 것 같다', 'fore']];
  if (read >= 70 || (LIFE.senseScore && LIFE.senseScore(P) >= 110)) A.push(['돌아가 옆구리를 친다', '저쪽이 아직 측면을 보지 못한 것 같다', 'fore']);
  A.push(['물러난다', '', 'fore']);
  if (mine <= 1) { const k = A.findIndex(o => /진을/.test(o[0])); if (k >= 0) A.splice(k, 1); const o = A.find(o => /옆구리/.test(o[0])); if (o) o[0] = '돌아가 등 뒤를 친다'; }
  const open = P._squadOpen; P._squadOpen = null; // 이야기 쪽에서 이미 첫 수(매복 등)를 정했으면 대치 없이 그 수로 시작한다
  if (open) { A.length = 0; A.push([open.t, '', 'fore']); }
  const a = open ? 0 : yield { ask: '난전', text: `${mine > 1 ? `우리 ${mine}명` : '나 혼자'}, 저쪽 ${theirs}명이 마주 섰다. ${read >= 50 ? stronger + '.' : ''}${LIFE.senseScene ? '<div class="sense">앞장선 자는 ' + jo(L.name, '이다', '다') + '.</div>' + LIFE.senseScene(P, Object.assign({}, L, { men: 0 })) : ''}`, who: L, options: A };
  const pa = (A[a] || A[0])[0]; i.say(P, mine > 1 ? `우리 ${mine}명과 저쪽 ${theirs}명이 맞붙었다.` : `혼자서 ${theirs}명과 맞붙었다.`, 'act'); i.say(P, `▸ ${pa}`, 'pick');
  if (pa === '물러난다') { const lost = Math.min(theirs, Math.round(mine * 0.1 * Math.min(1, 2 * theirs / Math.max(1, mine)))); i.loseMen(P, lost); i.say(P, `싸움을 피해 물러났다.${lost ? ` 뒤를 막던 ${lost}명을 잃었다.` : ''}`, 'muted'); return { win: false, retreat: true, outcome: '실패' }; }
  if (/진을/.test(pa)) { if (i.check(P, '지략', 55).ok) { m += 0.6; i.say(P, '진을 짜고 받아 냈다. 저쪽의 첫 돌격이 꺾였다.', 'ok'); } else { m -= 0.3; i.say(P, '진이 채 짜이기 전에 저쪽이 들이쳤다.', 'ng'); } }
  if (open) { m += open.m || 1; if (open.say) i.say(P, open.say, 'ok'); }
  if (/옆구리|등 뒤/.test(pa)) { m += 1; i.say(P, mine > 1 ? '능선을 돌아 저쪽 옆구리를 쳤다. 저쪽 대열이 흔들렸다.' : '몸을 숨겨 돌아가 저쪽 등 뒤를 쳤다. 대열이 흔들렸다.', 'ok'); }
  let leaderDown = false;
  if (/적장/.test(pa)) { const r = yield* i.fight(P, L, { lethal: true, noScene: true, noGap: true, quiet: false }); if (!P.alive) return { win: false, outcome: '실패' }; if (r.win) { leaderDown = true; m += 1.5; } else m -= 1; }
  // 난전 두 마당
  const a0 = core.power(P, mine, theirs, myAvg, enemy);
  for (let round = 0; round < 2 && !leaderDown; round++) {
    const s = roll(P, a0, m * 0.08); m += s;
    const lm = Math.round(mine * (s > 0 ? 0.04 + P.R() * 0.05 : 0.08 + P.R() * 0.1)), le = Math.round(theirs * (s > 0 ? 0.12 + P.R() * 0.1 : 0.03 + P.R() * 0.05));
    mine -= lm; theirs -= le; i.loseMen(P, lm);
    i.say(P, `난전이다. ${lm && le ? `우리 쪽 ${lm}명, 저쪽 ${le}명이 쓰러졌다.` : lm ? `우리 쪽 ${lm}명이 쓰러졌다. 저쪽은 한 명도 쓰러지지 않았다.` : le ? `저쪽 ${le}명이 쓰러졌다. 우리 쪽은 아무도 쓰러지지 않았다.` : '양쪽 다 쓰러진 사람 없이 칼만 부딪친다.'} ${aheadUs(m, mine > 1)}.`, s > 0 ? 'ok' : 'ng');
    if (P.alive && (yield* insightBeat(P, L, Math.max(0, L.realm - P.realm) + (m < 0 ? 1 : 0)))) m += 0.5;
    if (round === 1) break;
    const B = [['계속 싸운다', '', 'fore'], mine > 1 ? ['피해를 감수하고 물러난다', '사람은 잃겠지만 살아 나갈 것 같다', 'fore'] : ['몸을 빼 달아난다', '상처는 입겠지만 빠져나갈 것 같다', 'fore'], ['사생결단으로 앞장선다', mine > 1 ? '내가 앞서면 기세가 오를 것 같다. 다칠 수도 있을 것 같다' : '목숨을 걸면 뚫을 수도 있을 것 같다. 다칠 것 같다', 'fore'], [`적장 ${L.name}에게 칼을 겨눈다`, '', 'fore']];
    const b = yield { ask: '난전', text: `${mine > 1 ? `우리 ${mine}명` : '나 혼자'}, 저쪽 ${theirs}명이 남았다. ${aheadUs(m, mine > 1)}.`, who: L, options: B };
    const pb = (B[b] || B[0])[0]; i.say(P, `▸ ${pb}`, 'pick');
    if (/달아난다/.test(pb)) { i.hurtMe(P, 1, { kind: '외상', why: '포위를 뚫고 달아나다' }); i.say(P, '포위를 뚫고 몸을 뺐다. 등에 칼자국 하나를 얻었다.', 'ng'); return { win: false, retreat: true, outcome: '실패' }; }
    if (/물러난다/.test(pb)) { const lost = Math.round(mine * 0.15); i.loseMen(P, lost); i.say(P, lost ? `피해를 감수하고 물러났다. ${lost}명을 더 잃었다.` : '피해를 감수하고 물러났다.', 'ng'); return { win: false, retreat: true, outcome: '실패' }; }
    if (/사생결단/.test(pb)) { m += 0.7; if (P.R() < 0.35) i.hurtMe(P, 1, { why: '앞장서 싸우다' }); i.say(P, '맨 앞에서 칼을 휘둘렀다. 뒤따르는 함성이 커졌다.', 'big'); }
    if (/적장/.test(pb)) { const r = yield* i.fight(P, L, { lethal: true, noScene: true, noGap: true }); if (!P.alive) return { win: false, outcome: '실패' }; if (r.win) { leaderDown = true; m += 1.5; } else m -= 1; }
  }
  // 수장을 잃은 저쪽의 반응
  if (leaderDown) {
    const t = L.t === '마' || /마교|혈교|교도/.test(L.org || '') ? (P.R() < 0.6 ? '광폭' : '투항') : P.R() < 0.4 ? '투항' : P.R() < 0.7 ? '오합' : '광폭';
    const txt = { 광폭: '수장을 잃은 저쪽이 물러서기는커녕 미친 듯이 날뛰기 시작했다.', 투항: '수장을 잃은 저쪽이 하나둘 칼을 버리고 무릎을 꿇었다.', 오합: '수장을 잃은 저쪽이 오합지졸이 되어 흩어지기 시작했다.' }[t];
    const C = t === '광폭' ? [['끝까지 친다', '피해가 나겠지만 끝낼 수 있을 것 같다', 'fore'], ['물러서며 지치게 한다', '저들이 지칠 때까지 버티면 될 것 같다', 'fore']]
      : t === '투항' ? [['투항을 받아들인다', '사로잡은 이들 가운데 따르는 이가 나올 것 같다', 'fore'], ['모두 벤다', '뒤탈은 없겠지만 이름이 검어질 것 같다', 'fore']]
      : [['추격한다', '전리품을 더 챙길 것 같다', 'fore'], ['다친 이부터 돌본다', '우리 쪽을 잃지 않을 것 같다', 'fore']];
    const c = yield { ask: '난전', text: txt, who: L, options: C };
    const pc = (C[c] || C[0])[0]; i.say(P, txt, 'big'); i.say(P, `▸ ${pc}`, 'pick');
    if (/끝까지/.test(pc)) { const lm = Math.round(mine * 0.12); i.loseMen(P, lm); i.say(P, lm ? `끝까지 쳐서 꺾었다. 우리도 ${lm}명을 더 잃었다.` : '끝까지 쳐서 꺾었다.', 'ok'); }
    else if (/지치게/.test(pc)) i.say(P, '날뛰던 자들이 제풀에 지쳐 쓰러졌다.', 'ok');
    else if (/투항을/.test(pc)) { const k = Math.max(1, Math.round(theirs * (0.15 + P.R() * 0.2))); i.gainMen(P, k, '투항한 이들 가운데'); i.addFame(P, 50); }
    else if (/모두 벤다/.test(pc)) { i.addFame(P, 200, 'infamy'); P.align = Math.max(-100, P.align - 6); i.say(P, '무릎 꿇은 이들까지 베었다. 주위가 조용해졌다.', 'ng'); }
    else if (/추격/.test(pc)) {
      // 추격은 본거지까지 이어진다(2026-12-02). 달아나는 자의 뒤를 밟아 소굴을 찾고, 칠지 곳간만 노릴지 고른다
      const home = L.org || `${L.name}의 무리`, bad = L.t === '사' || L.t === '마' || /산적|녹림|흑도|수적|마적|채주|두목/.test(L.role || '');
      const lair = bad ? '목책을 두른 산채' : '담 높은 장원';
      const t0 = [`흩어지는 자들 가운데 다리를 저는 하나를 골라 뒤를 밟았다.`, `산길을 두 번 꺾자 ${jo(lair, '이', '가')} 보였다. ${home}의 본거지였다.`,
        theirs > 5 ? `달아난 ${theirs}명이 문 안으로 뛰어들었다. 망루에 횃불이 하나둘 켜졌다.` : '망루에 횃불 하나가 졸고 있었다.', mine > 1 ? `우리 쪽은 ${mine}명이 따라왔다.` : '혼자였다.'].join(' ');
      const D = [['밤을 틈타 친다', theirs > 5 ? '남은 자들이 문 안에서 버틸 것 같다' : '지키는 자가 적을 것 같다', 'fore'], ['곳간만 노린다', '싸움은 짧고 챙기는 건 적을 것 같다', 'fore'], ['돌아선다', '다친 이들을 데리고 돌아간다', 'fore']];
      const d = yield { ask: '소굴 앞에서', text: t0, who: L, options: D };
      const pd = (D[d] || D[0])[0]; i.say(P, t0, 'act'); i.say(P, `▸ ${pd}`, 'pick');
      if (/친다/.test(pd)) {
        const g = i.makeNpc(P, `${home}의 부두목`, [-1, 0], { band: [Math.max(1, (L.realm || 1) - 1), Math.max(1, L.realm || 1)], keep: true });
        i.say(P, `자정이 지나 목책을 넘었다. 막사에서 뛰쳐나온 ${g.name}${jo(g.name, '이', '가')} 앞을 막았다. "두목을 쓰러뜨린 놈이 제 발로 왔구나."`, 'act');
        const r = yield* i.fight(P, g, { lethal: true, noScene: true });
        if (!P.alive) return { win: false, outcome: '실패' };
        if (r.win) {
          i.sackForce(P, home, Math.max(6, theirs + (enemy.men || 0) / 2), Math.max(1, enemy.avg || 1));
          if (bad && P.R() < 0.5) { i.addFame(P, 150); P.align = Math.min(100, P.align + 4); i.say(P, `광 문을 부수자 묶여 있던 사람 몇이 눈을 떴다. 지난달 끌려온 마을 사람들이었다. 날이 밝자 그들이 앞장서 산을 내려갔다.`, 'ok'); }
          if (i.afterBeatBacked) i.afterBeatBacked(P, L);
        } else i.say(P, `${g.name}의 칼을 끝내 넘지 못했다. 목책 밖으로 몸을 뺐다. 등 뒤에서 횃불이 길게 따라왔다.`, 'ng');
      } else if (/곳간/.test(pd)) {
        const ok = i.check(P, '은신', 50).ok;
        if (ok) { const c = Math.round(theirs * (3 + (enemy.avg || 1) * 4) * (0.6 + P.R() * 0.6)); P.wealth += c; i.say(P, `개 짖는 소리가 멎기를 기다려 뒤쪽 담을 넘었다. 곳간 자물쇠는 녹슬어 있었다. 은자 ${c}냥이 든 궤짝을 지고 나왔다.`, 'ok'); }
        else { i.hurtMe(P, 1, { kind: '외상', why: '곳간을 털다 들켜' }); i.say(P, '곳간 문을 여는 순간 징이 울렸다. 빈손으로 담을 넘었다. 팔에 화살 한 대가 스쳤다.', 'ng'); }
      } else i.say(P, '본거지의 위치를 눈에 담고 돌아섰다. 다친 이들이 먼저였다.', 'muted');
    }
    return core.finish(P, enemy, true, 0);
  }
  const win = P.R() < Math.max(0.05, Math.min(0.97, 0.5 + 0.25 * m));
  if (!win && m > 0) i.say(P, `앞서던 판이 끝에 뒤집혔다. ${jo(L.name, '이', '가')} 몸소 앞으로 나서 길을 텄다.`, 'ng');
  return core.finish(P, enemy, win, theirs);
};
})(typeof window !== 'undefined' ? window : globalThis);
