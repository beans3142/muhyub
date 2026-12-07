// 무위의 세 축(2026-12-07 사용자): 전투력을 숫자 하나로 보이지 않는다.
//   기량(화경 전) → 깨달음(화경부터): 경지의 말로 「일류 상위 수준」
//   내공: 갑자로(한 갑자 = 예순 해)
//   외공: 몸의 단련 단계(연피·연육·연근·연골·세수, 각 초성·소성·대성, 그리고 금강불괴). 경지의 말은 붙이지 않는다
//   주력 무공: 가장 센 무공 하나(위력 × 실전 숙련)
// 상대의 외공은 부딪혀 보기 전에는 모른다(칼이 박히지 않는다 — 외공이 심상치 않다). 내공은 기감으로 짐작하지만, 숨긴 고수는 느껴지지 않는다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const GA = LIFE.GA = {};
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const jo = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 ? a : b); };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const MULT = () => LIFE.MULT || [1, 1, 1.5, 2, 3, 5, 8, 15, 30];

// ---------- 기량 / 깨달음 ----------
// 기량 = 경지 기준 × 경지 숙련 × 무학 × 묘리 × 경지 밖의 힘. 내공·몸은 뺀다(그건 따로 보인다). 그 값이 경지 사다리의 어디쯤인가
const POS = t => t < 0.34 ? '초입' : t < 0.67 ? '완숙' : '극';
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
  if (P.realm >= 6) {
    const m = i.mainArt(P), h = i.heartArt(P), via = PATH[(m || h || { def: {} }).def.k] || '마음';
    // 반박귀진은 작품마다 화경·현경으로 갈린다(나무위키 「반박귀진」은 화경, 『묵향』은 현경). 여기서는 화경 완숙에 둔다.
    // 화경에 드는 해의 삼화취정·환골탈태, 현경 완숙의 반로환동은 engine/life.js REALM_TRAITS와 맞춘다
    const d = ({
      6: ['삼화취정 오기조원. 세 꽃이 정수리에 모이고 다섯 기운이 근원으로 돌아갔다', '반박귀진. 쌓은 것이 모두 안으로 갈무리되어 겉으로는 범인과 다르지 않다', '기와 몸과 뜻 사이의 틈이 사라졌다. 현경의 문턱이 보인다'],
      7: ['천인합일. 천지의 기운이 숨을 따라 드나든다', '반로환동. 몸이 거꾸로 젊어진다', '초식의 형식을 버렸다. 손이 가는 곳이 곧 초식이다'],
      8: ['생사의 벽 너머를 보았다', '생사의 벽 너머를 보았다', '생사의 벽 너머를 보았다'],
    }[P.realm] || [''])[P.stage] || '';
    return { k: '깨달음', v: `${R[P.realm]} ${LIFE.STAGES[P.stage]}`, sub: `${jo(via, "으로", "로")} 들어섰다. ${d}.` };
  }
  const s = GA.skill(P);
  if (P.realm === 0 && !P.arts.length) return { k: '기량', v: '무공을 모른다', sub: '' };
  return { k: '기량', v: `${R[s.r]} ${POS(s.t)} 수준`, sub: s.r > P.realm ? '경지보다 손이 앞서 있다' : s.r < P.realm ? '경지에 손이 아직 못 미친다' : '' };
};

// ---------- 내공: 갑자 ----------
const NUM = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
GA.gapja = function (y) {
  if (!(y >= 1)) return '내공이라 할 것이 없다';
  if (y < 25) return `${Math.round(y)}년 내공`;
  const g = y / 60, w = Math.floor(g + 1e-9), f = g - w;
  const n = x => x <= 10 ? NUM[x] : String(x);
  if (w === 0) return f >= 0.75 ? '한 갑자에 조금 못 미친다' : f >= 0.55 ? '반 갑자 남짓' : '반 갑자';
  return `${n(w)} 갑자${f >= 0.75 ? ` — ${n(w + 1)} 갑자에 가깝다` : f >= 0.45 ? ' 반' : f >= 0.2 ? ' 남짓' : ''}`;
};
GA.axis2 = P => { const y = I().effQi(P); return { k: '내공', v: GA.gapja(y), sub: `${Math.round(y)}년을 쌓았다. 정순도는 ${Math.round(P.pur || 0)}%.` }; };

// ---------- 외공 ----------
// 외공의 단계(2026-12-07 사용자: 네 글자로): 살갗에서 살·힘줄·뼈·골수를 지나 칼이 들지 않는 몸까지. 마지막 금강불괴 말고는 저마다 초성·소성·대성
//  범부지체(凡夫之體)  단련하지 않은 몸
//  피후육견(皮厚肉堅)  살갗이 두껍고 살이 단단하다
//  피여철갑(皮如鐵甲)  살갗이 쇠 갑옷 같다
//  근여철삭(筋如鐵索)  힘줄이 쇠사슬 같다
//  골여철주(骨如鐵柱)  뼈가 쇠기둥 같다
//  동피철골(銅皮鐵骨)  구리 살갗에 쇠 뼈. 외가 고수를 부르는 말
//  벌모세수(伐毛洗髓)  털을 베고 골수를 씻는다. 몸이 안에서부터 새로 난다
//  도검불침(刀劍不侵)  칼과 창이 들지 않는다
//  금광호체(金光護體)  금빛이 몸을 지킨다. 기를 두른 날도 살을 넘지 못한다
//  금강불괴(金剛不壞)  부서지지 않는 몸. 끝
const OG = [['피후육견', 60], ['피여철갑', 75], ['근여철삭', 90], ['골여철주', 108], ['동피철골', 128], ['벌모세수', 150], ['도검불침', 178], ['금광호체', 215], ['금강불괴', 265]];
const SUB = ['초성', '소성', '대성'];
function ogStep(s) {
  if (s < OG[0][1]) return { i: -1, sub: 0, w: '범부지체' };
  const i = OG.findIndex((x, k) => s >= x[1] && (k === OG.length - 1 || s < OG[k + 1][1]));
  if (i === OG.length - 1) return { i, sub: 2, w: '금강불괴' };
  const sub = Math.min(2, Math.floor((s - OG[i][1]) / ((OG[i + 1][1] - OG[i][1]) / 3)));
  return { i, sub, w: `${OG[i][0]} ${SUB[sub]}` };
}
const ogWord = s => ogStep(s).w;
const ogIdx = s => ogStep(s).i;
GA.OG = OG; GA.ogWord = ogWord;
// 외공의 바탕: 골강도·근막·장기 강도(세부 능력치) × 경지의 몸(배율의 0.35제곱) + 외공 무공의 성취. 금강불괴는 특성으로만
function ogArt(arts) { let b = 0; for (const a of arts) { const d = a.def || a; if (!(d.k === '외공' || (d.roles || [d.role]).includes('방어'))) continue; const gi = I().gIdx(d.g), s = a.def ? I().s12(a) : 9; b = Math.max(b, (gi + 1) * s * 3); } return b; }
GA.og = function (P) {
  const B = LIFE.BD, v = k => B ? B.v(P, k) : I().baseOf(P, '강골');
  let s = (v('골강도') + v('근막') + v('장기 강도')) / 3 * Math.pow(MULT()[P.realm], 0.35) + ogArt(P.arts.filter(a => !a.lock));
  if (I().hasTrait(P, '금강불괴')) s = Math.max(s, 270);
  return s;
};
const OG_SAY = ['살갗이 두껍고 살이 단단하다', '살갗이 쇠 갑옷 같아 범상한 칼날은 미끄러진다', '힘줄이 쇠사슬처럼 질기다', '뼈가 쇠기둥처럼 굳었다', '구리 살갗에 쇠 뼈다', '골수까지 씻어 내어 몸이 안에서부터 새로 났다', '칼과 창이 들지 않는다', '기를 두른 날도 살을 넘지 못한다', '부서지지 않는다'];
GA.axis3 = P => { const st = ogStep(GA.og(P)); return { k: '외공', v: st.w, sub: st.i < 0 ? '몸을 따로 단련한 적이 없다.' : OG_SAY[st.i] + '.' }; };

// ---------- 주력 무공 ----------
// 실전 숙련(a.prof, engine/artgate.js): 싸움과 수련으로 몸에 붙은 정도. 숙련이 얕은 무공은 제 위력의 일부만 낸다
GA.profK = a => clamp(0.7 + Math.min(1, (a.prof || 0) / 12) * 0.3, 0.7, 1);
GA.profWord = a => { const p = a.prof || 0; return p < 2 ? '실전에서 거의 써 보지 않았다' : p < 6 ? '실전에서 몇 번 써 보았다' : p < 12 ? '손에 붙었다' : p < 25 ? '몸이 먼저 나간다' : '숨 쉬듯 펼친다'; };
GA.axis4 = P => { const m = I().mainArt(P); return m ? { k: '주력 무공', v: `「${m.def.n}」 ${I().sungTxt(m)}`, sub: `${m.def.g} ${m.def.k}. ${GA.profWord(m)}.` } : { k: '주력 무공', v: '없음', sub: '' }; };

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
  return `<div class="ga">${GA.rows(P).map(r => `<div class="ga-r"><span>${esc(r.k)}</span><b>${esc(r.v)}</b>${r.sub ? `<small>${esc(r.sub)}</small>` : ''}</div>`).join('')}</div>`;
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
const OG_LOOK = [null, n => '살갗이 검붉고 거칠다. 쇠를 두드린 것 같다.', n => '목과 팔에 힘줄이 밧줄처럼 불거졌다.', n => '뼈대가 굵다. 서 있는 것만으로 바위 같다.', n => '구릿빛 살갗 아래로 쇠기둥 같은 뼈대가 비친다.', n => '몸은 오히려 가늘다. 그런데 살빛이 옥처럼 맑다.', n => '드러난 팔에 칼자국 하나 없다. 오래 칼밥을 먹은 몸인데도.', n => '살갗에 희미한 금빛이 돈다.', n => '평범한 몸이다. 그런데 바람이 그 몸 앞에서 갈라진다.'];
GA.sense = function (P, n) {
  if (n.beast || !n.realm) return '';
  const B = LIFE.BD, feel = B ? B.v(P, '기감') : 50, hide = (n.realm >= 7 || (n.realm === 6 && (n.stage || 0) >= 1)) && P.realm < n.realm; // 반박귀진(화경 완숙)부터 기척이 갈무리된다
  const can = !hide && feel * Math.pow(MULT()[P.realm], 0.3) >= 40 + n.realm * 8;
  n._qiFelt = can;
  const y = npcQi(n), out = [];
  if (hide) out.push('아무 기척이 없다. 그래서 더 섬뜩하다.');
  else if (can && y >= 1) out.push(y < 10 ? '기척이 얕다.' : y < 30 ? '단전에 제법 쌓은 기척이다.' : y < 60 ? '기척이 깊다. 반 갑자는 넘게 쌓았을 것이다.' : y < 120 ? `기척이 깊다. ${GA.gapja(y).replace(/ .*$/, '')} 갑자는 넘게 쌓았을 것이다.` : '가까이 서기만 해도 숨이 눌린다. 두 갑자를 넘는 내공이다.');
  const st = ogStep(GA.npcOg(P, n));
  if (n.ogKnown) out.push(n.ogBounce ? '전에 칼이 박히지 않던 몸이다.' : '');
  else if (st.i >= 1 && OG_LOOK[st.i] && check(P, st.i)) out.push(OG_LOOK[st.i](n));
  const t = out.filter(Boolean).join(' ');
  return t ? `<div class="sense">${t}</div>` : '';
};
// 겉으로 드러난 몸은 수읽기가 있으면 대개 본다
const check = (P, i) => P.R() < 0.5 + I().baseOf(P, '수읽기') / 200;
// 내 칼이 상대 몸에 닿았을 때: 뚫는 힘(절삭력·타격력 + 검기·검강) 대 상대의 외공
GA.pen = function (P) {
  const B = LIFE.BD, m = I().mainArt(P), blade = m && /검|도|창|조|편|암기/.test(m.def.k);
  const raw = B ? B.v(P, blade ? '절삭력' : '타격력') : 50;
  const lv = LIFE.QC ? LIFE.QC.lv(P) : 0;
  return raw * Math.pow(MULT()[P.realm], 0.35) + [0, 0, 20, 60, 60, 150, 220][Math.min(6, lv)] + (P.weapon || 0) * 10;
};
const BOUNCE = {
  blade: ['칼이 박히지 않았다. 살갗에 흰 줄 하나가 그어졌을 뿐이다.', '분명히 베었는데 쇳덩이를 친 것처럼 손이 저렸다. 저 몸은 보통 몸이 아니다.'],
  fist: ['주먹이 꽂혔는데 상대가 꿈쩍도 하지 않았다. 바위를 친 것 같다.', '갈비를 정통으로 쳤는데 되레 내 손목이 울렸다.'],
};
// 공격이 통했을 때 부른다: 기세 배율을 돌려준다(1이면 그대로)
GA.onHit = function (P, n, bout) {
  if (!bout) return 1;
  const og = GA.npcOg(P, n), pen = GA.pen(P), gap = og - pen;
  const i = I(), m = i.mainArt(P), blade = m && /검|도|창|조|편|암기/.test(m.def.k);
  if (!bout.ogSeen) {
    bout.ogSeen = 1;
    const hard = ogIdx(og) >= 2;
    if (gap > 25) { n.ogKnown = 1; n.ogBounce = hard; i.say(P, hard ? `${i.pk(P, BOUNCE[blade ? 'blade' : 'fist'])} ${ogWord(og)}에 이른 외공이다.` : blade ? '베었는데 생각만큼 깊이 들어가지 않았다. 몸이 단단하다.' : '제대로 들어갔는데 상대가 버텼다. 생각보다 단단한 몸이다.', hard ? 'ng' : 'muted'); }
    else if (hard) { n.ogKnown = 1; i.say(P, `단단한 몸이었지만 ${blade ? '날이' : '힘이'} 먹혀 들었다.`, 'ok'); }
  }
  return gap > 25 ? clamp(1 - gap / 200, 0.35, 0.8) : 1;
};
// 내공을 못 느꼈는데 경지가 위인 상대: 첫 수에서 놀란다
GA.firstMove = function (P, n, bout, mv) {
  if (!bout || bout.saidHidden || n.beast || n._qiFelt !== false || (n.realm || 0) < P.realm + 2 || (mv && /허점|거리/.test(mv.k))) return '';
  bout.saidHidden = 1;
  return '내공이 느껴지지 않았는데, 움직임이 보이지 않았다. ';
};
})(typeof window !== 'undefined' ? window : globalThis);
