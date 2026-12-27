// 무위의 세 축(2026-12-07 사용자): 전투력을 숫자 하나로 보이지 않는다.
//   삼류·이류·일류는 종합 전투력의 호칭. 절정부터 깨달음의 경지다.
//   내공: 갑자로(한 갑자 = 예순 해)
//   외공: 몸의 단련 단계(연피·연육·연근·연골·세수, 각 초성·소성·대성, 그리고 금강불괴). 경지의 말은 붙이지 않는다
//   주력 무공: 가장 센 무공 하나(위력 × 실전 숙련)
// 상대의 외공은 부딪혀 보기 전에는 모른다(칼이 박히지 않는다 — 외공이 심상치 않다). 내공은 기감으로 짐작하지만, 숨긴 고수는 느껴지지 않는다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const GA = LIFE.GA = {};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const jo = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && !(a === '으로' && c % 28 === 8) ? a : b) /* ㄹ 받침 뒤는 「로」 */; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MULT = () => LIFE.MULT || [1, 1, 1.5, 2, 3, 5, 8, 15, 30];

// ---------- 기량 / 깨달음 ----------
// 기량 = 경지 기준 × 경지 숙련 × 무학 × 묘리 × 경지 밖의 힘. 내공·몸은 뺀다(그건 따로 보인다). 그 값이 경지 사다리의 어디쯤인가
function ladderPos(v) {
  const B = LIFE.BASEV; let r = 0; while (r < B.length - 2 && v >= B[r + 1]) r++;
  const t = clamp(Math.log(Math.max(v, 1e-9) / B[r]) / Math.log(B[r + 1] / B[r]), 0, 0.999);
  return { r, t };
}
// 경지의 주무공 조건(NEXT: 등급·성)을 그 경지의 「보통 손」으로 본다. 손(무학)이 그보다 깊으면 위로, 얕으면 아래로 기운다
const TECH = [1, 1.5, 2.2, 4, 8, 15];
function normMh(r) { const N = I().NEXT, n = N && N[r]; if (!n) return r ? 1 : 0.3; return TECH[n[2]] * Math.pow(n[3] / 12, 1.4); }
GA.skill = function (P) {
  LIFE.wuwei(P); const w = P._ww; if (!w) return { r: 0, t: 0 };
  const off = clamp(Math.log(Math.max(1e-3, w.mh * w.my * w.eg) / normMh(P.realm)) / Math.log(4), -1, 1.2);
  const idx = clamp(P.realm + (P.realm ? P.stage / 3 + 0.1 : 0.3) + off * 0.6, 0, 8.99);
  return { r: Math.floor(idx), t: idx - Math.floor(idx) };
};
const PATH = { 검: '검', 도: '도', 권: '주먹', 장: '손바닥', 지: '손가락', 각: '다리', 창: '창', 봉: '봉', 조: '손', 편: '채찍', 암기: '암기', 심법: '기', 외공: '몸', 음공: '소리', 진법: '진' };
GA.axis1 = function (P) {
  const i = I(), R = i.REALMS;
  if (P.realm >= 4) {
    const m = i.mainArt(P), h = i.heartArt(P), via = PATH[(m || h || { def: {} }).def.k] || '마음';
    // 반박귀진은 작품마다 화경·현경으로 갈린다(나무위키 「반박귀진」은 화경, 『묵향』은 현경). 여기서는 화경 완숙에 둔다.
    // 화경 초입의 삼화취정·환골탈태, 화경 극의 오기조원은 src/engine/life.js realmTraits와 맞춘다
    const d = ({
      4: ['초식에 담긴 뜻과 내력이 하나로 이어졌다', '초식의 뜻을 자유롭게 펼친다', '강기의 이치가 어렴풋이 보인다'],
      5: ['기운이 강기로 맺힌다', '강기를 거두고 펼치는 데 막힘이 줄었다', '몸과 기운과 뜻을 하나로 엮는 문턱에 섰다'],
      6: ['삼화취정. 임독양맥이 열리며 환골탈태를 이루었고, 진기로 물건을 움직이는 문에 들어섰다', '반박귀진. 쌓은 것이 모두 안으로 갈무리되어 겉으로는 범인과 다르지 않다', '오기조원. 오행의 기운이 몸 안에서 하나로 돌아간다'],
      7: ['천인합일. 천지의 기운이 숨을 따라 드나든다', '이기어검강. 허공의 병기에 강기를 싣는다', '이기유형. 병기 없이도 허공에 강기를 응집한다'],
      8: ['무형의 기로 검을 이룬다. 생사의 벽 너머를 보았다', '역량이 하나로 이어진다. 한 세력과도 홀로 맞선다', '역량의 일원화를 온전히 이룬 전설의 경지다'],
    }[P.realm] || [''])[P.stage] || '';
    return { k: '깨달음', v: `${R[P.realm]} ${LIFE.STAGES[P.stage]}`, s: '', tip: `${jo(via, '으로', '로')} 들어섰다. ${d}.` };
  }
  const s = ladderPos(LIFE.wuwei(P));
  if (P.realm === 0 && !P.arts.length) return { k: '기량', v: '무공을 모른다', s: '', tip: '' };
  if (P.flags.crippled) return { k: '기량', v: '폐인', s: '', tip: '단전이 깨져 쌓아 온 내공이 흩어졌다. 몸에 남은 초식만 기억한다.' };
  // 호칭은 경지 하나만 따른다(2026-12-16 사용자: 「일류에 올랐다」 연출 뒤에 왼쪽은 이류, 다치거나 늙으면 호칭이 내려갔다).
  // 경지는 한번 오르면 내려가지 않는다(단전이 깨진 폐인만 예외). 그때그때의 싸움 실력은 호칭을 바꾸지 않고 풀이 말로만 덧붙인다
  const r = P.realm, sr = Math.min(3, s.r), how = !r ? '' : sr < r ? (sr >= 1 ? ` 다만 지금 손은 ${R[sr]} 티를 다 벗지 못했다.` : ' 다만 아직 손이 서툴다.') : sr > r ? ` 손은 벌써 ${R[sr]}에 견줄 만하다.` : '';
  return { k: '기량', v: R[r], s: '', tip: '무인으로 인정받은 경지. 절정부터는 깨달음의 경지로 구분한다.' + how };
};

// ---------- 내공: 갑자 ----------
const NUM = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
GA.gapja = function (y) {
  if (!(y >= 1)) return '내공이라 할 것이 없다';
  if (y < 25) return y < 5 ? '몇 해 쌓은 내공' : y < 12 ? '십 년이 못 되는 내공' : '십수 년 쌓은 내공'; // 플레이어 글에 숫자 금지(2026-12-14)
  const g = y / 60, w = Math.floor(g + 1e-9), f = g - w;
  const n = x => x <= 10 ? NUM[x] : LIFE.nativeN(x);
  if (w === 0) return f >= 0.75 ? '한 갑자에 조금 못 미친다' : f >= 0.55 ? '반 갑자 남짓' : '반 갑자';
  return `${n(w)} 갑자${f >= 0.75 ? ` — ${n(w + 1)} 갑자에 가깝다` : f >= 0.45 ? ' 반' : f >= 0.2 ? ' 남짓' : ''}`;
};
// 내공의 방어: 몸에 기를 둘러 막는다(기를 두르는 단계부터), 호신강기(강기 단계부터). 내공이 두꺼울수록 단단하다
// 방어는 두 겹이다(2026-12-08 사용자: 내공을 뚫고 외공도 뚫는 것. 외공에 내공을 실어 몸을 더 튼튼하게 하는 것이 기본).
//  ① 몸에 실은 내력: 외공(몸)에 곱한다. 내력을 싣기만 해도 몸이 단단해지고, 기를 다룰수록 더하다
//  ② 몸 밖에 두른 기: 기를 둘러 막는 막, 강기 단계부터는 호신강기. 칼은 이 막을 먼저 뚫어야 몸에 닿는다
const INFUSE = [1, 1.15, 1.25, 1.35, 1.35, 1.5, 1.6];
const GUARD = [0, 0, 30, 40, 45, 90, 120];
const qk = k => clamp(k, 0.8, 1.2);
const infOf = (lv, k) => 1 + (INFUSE[Math.min(6, lv || 0)] - 1) * qk(k);
const guardOf = (lv, k) => GUARD[Math.min(6, lv || 0)] * qk(k);
GA.guard = P => { const lv = LIFE.QC ? LIFE.QC.lv(P) : 0, k = I().effQi(P) / Math.max(1, I().REQQI[P.realm] || 1); return { lv, v: guardOf(lv, k), inf: infOf(LIFE.QC && LIFE.QC.inLv ? LIFE.QC.inLv(P) : lv, k) }; };
const guardWord = lv => lv >= 5 ? '호신강기' : lv >= 2 ? '기를 둘러 막는다' : '';
// 쌓은 내공은 갑자로, 맑기는 말로(플레이어 글에 숫자 금지). 앞선 싸움에 내력을 써서 단전이 덜 찼으면 그것도 보인다(2026-12-17, src/engine/cultivation/qi.js QC.qiStart)
GA.axis2 = P => { const y = I().effQi(P), g = GA.guard(P), pur = P.pur || 0, q = LIFE.QC && LIFE.QC.qiStart ? LIFE.QC.qiStart(P) : 1;
  const clear = pur >= 90 ? '기운이 아주 맑다' : pur >= 70 ? '기운이 맑은 편이다' : pur >= 50 ? '기운이 조금 탁하다' : '기운이 탁하다';
  const low = q < 0.4 ? '단전이 허하다' : q < 0.85 ? '단전이 덜 찼다' : '';
  return { k: '내공', v: GA.gapja(y), s: low || guardWord(g.lv), tip: `${GA.gapja(y)}. ${clear}.${g.lv >= 5 ? ' 몸 둘레에 강기의 막을 세워 칼과 기를 막는다.' : g.lv >= 2 ? ' 몸에 내력을 둘러 날을 밀어낸다.' : ''}${low ? ' 앞선 싸움에 내력을 써서 단전이 아직 다 차지 않았다. 이달에 또 싸우면 덜 찬 채로 맞선다. 달이 바뀌면 운기조식으로 다시 찬다.' : ''}` }; };

// ---------- 외공 ----------
// 외공의 단계(2026-12-08 사용자: 한글 재질로, 단계를 더 잘게, 못한 단계도). 단단한 재질일수록 위이고 마지막 둘은 도검불침·금강불괴.
// 싸움의 뚫는 힘(GA.pen: 날의 힘 + 검기 + 강기)과 같은 사다리다. 단계 안은 초성·소성·대성. 설명은 화면에서 올려 보면 나온다
// 2026-12-08 사용자: 하위 다섯, 기본(평범한 몸), 상위 열. 단련된 뒤로는 「○○와 같은 몸」, 마지막 둘은 도검불침·금강불괴.
// 무협의 쓰임(소설나라 「무공의 경지」·「무협 용어」): 금강불괴 = 도검불침의 금강지체 + 수화불침의 불괴지체(독도 들지 않는다).
// 철포삼·금종조 같은 낮은 외공은 살갗만 굳혀 속(오장)을 지키지 못한다 — 내가중수법(내력으로 속을 치는 수)에 무너진다
const OG = [
  ['병든 몸', 0, '병들어 가벼운 주먹에도 크게 다친다'],
  ['허약한 몸', 18, '기력이 없어 조금만 맞아도 쓰러진다'],
  ['약골', 26, '뼈가 가늘어 넘어지기만 해도 다친다'],
  ['여린 몸', 33, '살이 여려 쉽게 멍들고 찢어진다'],
  ['무른 몸', 40, '단련한 적 없는 무른 살이다'],
  ['평범한 몸', 46, '보통 사람의 몸이다'],
  // 2026-12-08 사용자: 평범한 몸 위로는 말 그대로(근육이 붙은 → 근육질 → 단단한), 그다음 바위·무쇠·강철. '제법'은 빼기로
  ['근육이 붙은 몸', 56, '몸을 써 온 사람이다. 웬만한 주먹질은 버틴다'],
  ['근육질의 몸', 68, '두꺼운 근육이 맨주먹을 받아 낸다'],
  ['단단한 몸', 84, '굳은살과 다져진 살이 몽둥이질에도 뼈까지 울리지 않는다'],
  ['바위', 100, '둔기를 정면으로 받아도 버틴다'],
  ['무쇠', 120, '무딘 날은 살갗에서 미끄러지고, 잘 벼린 칼도 얕게만 든다'],
  ['강철', 150, '화살과 암기가 박히지 않고, 내리찍는 도끼도 살을 넘지 못한다'],
  ['도검불침', 185, '범상한 칼과 창이 들지 않는다. 검기도 쉽게 넘지 못한다'],
  ['금강불괴', 265, '칼도 불도 독도 들지 않는다. 무엇으로도 부서지지 않는다'],
];
const SUB = ['초성', '소성', '대성']; // 안에서만 쓴다(화면에는 보이지 않는다)
// 화면의 이름: 「바위와 같은 몸」. 도검불침·금강불괴는 그대로
const ogName = k => k >= OG.length - 2 || k <= 8 ? OG[k][0] : `${jo(OG[k][0], '과', '와')} 같은 몸`;
function ogStep(s) {
  const i = Math.max(0, OG.findIndex((x, k) => s >= x[1] && (k === OG.length - 1 || s < OG[k + 1][1])));
  if (i === OG.length - 1) return { i, w: ogName(i), say: OG[i][2] };
  const sub = Math.min(2, Math.max(0, Math.floor((s - OG[i][1]) / ((OG[i + 1][1] - OG[i][1]) / 3))));
  return { i, w: ogName(i), say: OG[i][2], sub, subw: SUB[sub] };
}
const HARD = 9; // 바위부터는 칼이 튕겨 나온다고 말할 만하다
const ogWord = s => ogStep(s).w;
const ogIdx = s => ogStep(s).i;
GA.OG = OG; GA.ogWord = ogWord;
// 외공의 바탕: 골강도·근막·장기 강도(세부 능력치) × 경지의 몸(배율의 0.35제곱) + 외공 무공의 성취. 금강불괴는 특성으로만
function ogArt(arts) { let b = 0; for (const a of arts) { const d = a.def || a; if (!(d.k === '외공' || (d.roles || [d.role]).includes('방어'))) continue; const gi = I().gIdx(d.g), s = a.def ? I().s12(a) : 9; b = Math.max(b, (gi + 1) * s * 3); } return b; }
GA.og = function (P) {
  const B = LIFE.BS, v = k => B ? B.v(P, k) : I().baseOf(P, '강골');
  let s = (v('골강도') + v('근막') + v('장기 강도')) / 3 * Math.pow(MULT()[P.realm], 0.35) + ogArt(P.arts.filter(a => !a.lock));
  if (I().hasTrait(P, '금강불괴')) s = Math.max(s, 270);
  return s;
};
GA.body = P => GA.og(P) * GA.guard(P).inf; // 실제로 막을 때의 몸(외공 × 실은 내력)
// 외공 단계는 몸만으로 매긴다(2026-12-08 사용자). 내력은 실제로 막을 때(onHit·soften)만 더한다
GA.axis3 = P => { const g = GA.guard(P), st = ogStep(GA.og(P)); return { k: '외공', v: st.w, s: '', tip: `${st.say}.${g.inf > 1.01 ? ' 싸울 때는 몸에 내력을 실어 이보다 단단하다.' : ''}` }; };

// ---------- 주력 무공 ----------
// 실전 숙련(a.prof, src/engine/cultivation/artgate.js): 싸움과 수련으로 몸에 붙은 정도. 숙련이 얕은 무공은 제 위력의 일부만 낸다
GA.profK = a => clamp(0.7 + Math.min(1, (a.prof || 0) / 12) * 0.3, 0.7, 1);
GA.profWord = a => { const p = a.prof || 0; return p < 2 ? '실전에서 거의 써 보지 않았다' : p < 6 ? '실전에서 몇 번 써 보았다' : p < 12 ? '손에 붙었다' : p < 25 ? '몸이 먼저 나간다' : '숨 쉬듯 펼친다'; };
GA.axis4 = P => { const m = I().mainArt(P); return m ? { k: '주력 무공', v: `「${m.def.n}」 ${I().sungTxt(m)}`, s: '', tip: `${m.def.g} ${m.def.k}. ${GA.profWord(m)}.` } : { k: '주력 무공', v: '없음', s: '', tip: '' }; };

// 주력이 바뀐 해: 정해 주지 않아도 손이 먼저 안다
GA.year = function (P) {
  const i = I(), m = i.mainArt(P); if (!m) return;
  if (P.mainN && P.mainN !== m.def.n && P.arts.some(a => a.def.n === P.mainN) && !P.useArt && P.age >= 16) {
    i.say(P, `어느새 「${P.mainN}」보다 「${m.def.n}」${jo(m.def.n, '이', '가').slice(-1)} 먼저 손에 붙었다. 이제 이것이 주력 무공이다.`, 'big');
    P.events.push(`${P.age}세에 주력 무공이 「${m.def.n}」${jo(m.def.n, '으로', '로').slice(m.def.n.length)} 바뀌었다`);
  }
  P.mainN = m.def.n;
};
GA.rows = P => [GA.axis1(P), GA.axis2(P), GA.axis3(P), GA.axis4(P)];
GA.tile = P => GA.axis1(P).v;
GA.html = function (P) {
  return `<div class="ga">${GA.rows(P).map(r => `<div class="ga-r"${r.tip ? ` data-tip="${esc(r.tip)}"` : ''}><span>${esc(r.k)}</span><b>${esc(r.v)}${r.s ? ` <small>${esc(r.s)}</small>` : ''}</b></div>`).join('')}</div>`;
};

// ---------- 상대 ----------
// 상대의 외공: 경지, 소속(소림·녹림 같은 외가), 결(강), 외공 무공. 사람마다 조금씩 다르다
const HARD_FAC = /shaolin|nokrim|bandit|beast|jingang|tiebu|kongtong/;
GA.npcOg = function (P, n) {
  if (n.og != null) return n.og;
  const i = I(), f = n.fid && G.FACTIONS ? G.FACTIONS.find(x => x.id === n.fid) : null;
  let s = 55 * Math.pow(MULT()[n.realm || 0], 0.35);
  if (f && (HARD_FAC.test(f.id) || f.lad === 'bandit' || /소림|금강|철|녹림/.test(f.n || ''))) s += 35;
  if (LIFE.npcStyle && !n.beast && LIFE.npcStyle(P, n) === '강') s += 15;
  if (n.beast) s += 30;
  if (n.arts && G.ARTS) s += ogArt(n.arts.map(x => G.ARTS.find(a => a.n === x)).filter(Boolean)) * 0.8;
  if (/산적|채주|도적|거한|역사|나한|무승|철/.test(n.role || '')) s += 20;
  s *= 0.85 + P.R() * 0.3;
  return (n.og = Math.round(s));
};
const npcQi = n => (I().REQQI[n.realm || 0] || 1) * clamp(n.qiK || 1, 0.5, 2.5);
// 대치에서 내가 느끼는 것: 내공은 기감으로 짐작(화경 이상이나 기감이 모자라면 느껴지지 않는다), 외공은 부딪혀 보기 전에는 모른다
// 겉으로 보이는 외공: 연육부터 몸에 드러난다. 세수를 넘으면 오히려 범인처럼 보인다
// 겉으로 보이는 외공(2026-12-08 사용자: 재질의 이름은 단단함의 비유일 뿐이다. 무겁거나 색이 나거나 차갑다고 쓰지 않는다).
// 무협의 외공 묘사는 몸(근육·굳은살·두들겨 다진 흔적), 자세와 숨, 칼자국 없는 살로 단련을 보인다. 높은 외공은 오히려 겉으로 드러나지 않는다
const OG_LOOK = [n => '얼굴빛이 누렇고 숨이 가쁘다. 몸이 성치 않아 보인다.', n => '어깨가 좁고 낯빛이 핼쑥하다.', n => '팔다리가 가늘다.', null, n => '살집이 물러 보인다.', null, null,
  n => '옷 위로도 단단히 뭉친 근육이 드러난다.',
  n => '어깨와 등이 두껍게 솟았다. 손마디와 손날에 굳은살이 두껍다.',
  n => '드러난 팔뚝에 힘줄이 굵게 섰다. 숨이 깊고 고르다.',
  n => '팔뚝과 정강이에 오래 두들겨 다진 흔적이 겹겹이 남았다.',
  n => '서 있는 자세가 땅에 박은 말뚝 같다. 숨을 쉴 때마다 몸통이 한 덩이로 움직인다.',
  n => '드러난 팔에 칼자국 하나 없다. 오래 칼밥을 먹은 몸인데도.',
  n => '평범한 몸이다. 그런데 어디를 쳐야 할지 보이지 않는다.'];
GA.sense = function (P, n) {
  if (n.beast || !n.realm) return '';
  const B = LIFE.BS, feel = B ? B.v(P, '기감') : 50, hide = (n.realm >= 7 || (n.realm === 6 && (n.stage || 0) >= 1)) && P.realm < n.realm; // 반박귀진(화경 완숙)부터 기척이 갈무리된다
  const can = !hide && feel * Math.pow(MULT()[P.realm], 0.3) >= 40 + n.realm * 8;
  n._qiFelt = can;
  const y = npcQi(n), out = [];
  if (hide) out.push('아무 기척이 없다. 그래서 더 섬뜩하다.');
  else if (can && y >= 1) out.push(y < 10 ? '기척이 얕다.' : y < 30 ? '단전에 제법 쌓은 기척이다.' : y < 60 ? '기척이 깊다. 반 갑자는 넘게 쌓았을 것이다.' : y < 120 ? `기척이 깊다. ${GA.gapja(y).replace(/ .*$/, '')} 갑자는 넘게 쌓았을 것이다.` : '가까이 서기만 해도 숨이 눌린다. 두 갑자를 넘는 내공이다.');
  const st = ogStep(GA.npcOg(P, n));
  if (n.guardKnown) out.push('전에 칼을 막아 낸 내력의 막을 두르는 자다.');
  else if (n.ogKnown) out.push(n.ogBounce ? '전에 칼이 박히지 않던 몸이다.' : '');
  else if (OG_LOOK[st.i] && check(P, st.i)) out.push(OG_LOOK[st.i](n));
  const t = out.filter(Boolean).join(' ');
  return t ? `<div class="sense">${t}</div>` : '';
};
// 겉으로 드러난 몸은 수읽기가 있으면 대개 본다
const check = (P, i) => P.R() < 0.5 + I().baseOf(P, '수읽기') / 200;
// 내 칼이 상대 몸에 닿았을 때: 뚫는 힘(절삭력·타격력 + 검기·검강) 대 상대의 외공
GA.pen = function (P) {
  const B = LIFE.BS, m = I().mainArt(P), blade = m && /검|도|창|조|편|암기/.test(m.def.k);
  const raw = B ? B.v(P, blade ? '절삭력' : '타격력') : 50;
  const lv = LIFE.QC ? LIFE.QC.lv(P) : 0;
  return raw * Math.pow(MULT()[P.realm], 0.35) + [0, 0, 20, 60, 60, 150, 220][Math.min(6, lv)] + (P.weapon || 0) * 10;
};
const BOUNCE = {
  blade: ['칼이 박히지 않았다. 살갗에 흰 줄 하나가 그어졌을 뿐이다.', '분명히 베었는데 쇳덩이를 친 것처럼 손이 저렸다. 저 몸은 보통 몸이 아니다.'],
  fist: ['주먹이 꽂혔는데 상대가 꿈쩍도 하지 않았다. 바위를 친 것 같다.', '갈비를 정통으로 쳤는데 되레 내 손목이 울렸다.'],
};
// 공격이 통했을 때 부른다: 기세 배율을 돌려준다(1이면 그대로)
GA.npcGuard = n => n.beast ? { lv: 0, v: 0, inf: 1 } : (lv => ({ lv, v: guardOf(lv, n.qiK || 1), inf: infOf(lv, n.qiK || 1) }))(LIFE.QC ? LIFE.QC.npcLv(n) : 0);
const QI_BLOCK = {
  wrap: ['내친 수가 살에 닿기 전에 무언가에 걸렸다. 몸에 내력을 두르고 있다.', '내리친 힘이 살갗 앞에서 미끄러졌다. 둘러 둔 내력이 날을 밀어냈다.'],
  gang: ['칼끝이 살 한 치 앞에서 멈췄다. 몸 둘레에 강기의 막이 서 있다.', '들어간 수가 보이지 않는 벽에 부딪혀 튕겼다. 호신강기다.'],
};
GA.onHit = function (P, n, bout, ans) {
  if (!bout) return 1;
  const inner = !!(ans && (ans.qi || ans.st === '발경')); // 내가중수: 내력으로 속을 친다. 굳힌 살갗을 지나간다
  const og = GA.npcOg(P, n), g = GA.npcGuard(n), body = og * g.inf * (inner ? 0.6 : 1);
  const pen = GA.pen(P), left = pen - g.v, gap = body - left; // 막을 뚫고 남은 힘으로 몸을 뚫는다
  const i = I(), m = i.mainArt(P), blade = m && /검|도|창|조|편|암기/.test(m.def.k);
  const stopped = left <= 0, bounce = stopped || gap > 25;
  if (!bout.ogSeen) {
    bout.ogSeen = 1;
    if (stopped) { n.guardKnown = 1; i.say(P, i.pk(P, QI_BLOCK[g.lv >= 5 ? 'gang' : 'wrap']), 'ng'); }
    else {
      const hard = ogStep(og).i >= HARD, qiBody = g.inf > 1.2;
      if (gap > 25) { n.ogKnown = 1; n.ogBounce = hard; i.say(P, (g.v > 0 ? (g.lv >= 5 ? '강기의 막을 찢고 들어갔다. 그런데 ' : '둘러 둔 내력을 뚫고 들어갔다. 그런데 ') : '') + (hard ? i.pk(P, BOUNCE[blade ? 'blade' : 'fist']) : blade ? '생각만큼 깊이 들어가지 않았다. 몸이 단단하다.' : '상대가 버텼다. 생각보다 단단한 몸이다.') + (qiBody ? ' 몸에 내력이 실려 있다.' : ''), hard ? 'ng' : 'muted'); }
      else if (hard) { n.ogKnown = 1; i.say(P, inner ? '단단한 살갗 위로 친 수였지만, 실린 내력이 살을 지나 속으로 파고들었다.' : `${g.v > 0 ? '두른 기를 뚫고, ' : ''}단단한 몸이었지만 ${blade ? '날이' : '힘이'} 먹혀 들었다.`, 'ok'); }
    }
  }
  return stopped ? 0.35 : gap > 25 ? clamp(1 - gap / 200, 0.35, 0.8) : 1;
};
// 내가 다칠 때: 둘러 둔 내력·호신강기가 큰 상처를 한 단계 덜어 준다(src/engine/life.js hurtMe)
GA.soften = function (P, lv, k) {
  if (lv < 2 || k !== '외상') return lv;
  const g = GA.guard(P), p = (g.lv >= 5 ? 0.25 : g.lv >= 2 ? 0.1 : 0) + (g.inf - 1) * 0.1; // 두른 기와 몸에 실은 내력
  if (p && P.R() < p) { I().say(P, g.lv >= 5 ? '호신강기가 날을 받아 냈다. 막이 깨지며 들어온 끝이 살을 얕게 갈랐을 뿐이다.' : g.lv >= 2 ? '몸에 두른 내력이 날을 밀어냈다. 깊이 들 칼이 얕게 스쳤다.' : '내력을 실은 살이 날을 붙잡았다. 깊이 들 칼이 얕게 스쳤다.', 'ok'); return lv - 1; }
  return lv;
};
// 내공을 못 느꼈는데 경지가 위인 상대: 첫 수에서 놀란다
GA.firstMove = function (P, n, bout, mv) {
  if (!bout || bout.saidHidden || n.beast || n._qiFelt !== false || (n.realm || 0) < P.realm + 2 || (mv && /허점|거리/.test(mv.k))) return '';
  bout.saidHidden = 1;
  return '내공이 느껴지지 않았는데, 움직임이 보이지 않았다. ';
};
})(typeof window !== 'undefined' ? window : globalThis);
