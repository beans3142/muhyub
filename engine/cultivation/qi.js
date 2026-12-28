// 기의 발현과 교전의 수(2026-12-07 사용자: 상승 무공 = 기를 내보내는 무공으로. 검기·강기를 싸움에 접목해 "강기로 막는다", "검을 맞댄다",
// 상대의 행동(맹렬히 몰아친다 등)과 그에 맞는 대응을 고정 선택지가 아니라 그때그때 나오게).
// ① 발현 단계(docs/phases/p1-combat.md 기 발현 표): 0 없음 · 1 기를 싣는다(일류) · 3 발출(절정 관문: 검기·도기·권풍·장풍) · 5 강기(초절정: 검강·호신강기) · 6 강기를 자유로이(화경 이상)
//    기를 몸 밖으로 「내보내는」 것은 상승 이상 무공만 할 수 있다. 하승 무공(일류 이하)만 익히면 절정이 되어도 기를 겉으로 쓰지 못한다.
// ② 발출 초식: 상승 이상 무공의 뒤쪽 초식은 기를 실어 내는 초식(f.q)이다. 발출(3) 전에는 형만 흉내 낼 뿐 펼치지 못한다.
// ③ 교전: 상대가 그 사람답게(경지·결·내공·짐승 여부) 수를 내고, 나는 내가 가진 것(발현 단계·보법·초식·내공·스탯)으로 대응한다.
//    두 단계 이상 높은 기는 낮은 쪽의 병기를 무시한다(검기는 강기를 못 뚫는다). 그 차이가 선택지의 승산과 문장에 그대로 드러난다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const QC = LIFE.QC = {};
const jo = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && !(a === '으로' && c % 28 === 8) ? a : b) /* ㄹ 받침 뒤는 「로」 */; };
const ga = w => jo(w, '이', '가'), ul = w => jo(w, '을', '를');
const ro = w => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && c % 28 !== 8 ? '으로' : '로'); };

// ---------- 발현 단계 ----------
const TOOL = {
  검: ['검', '검기', '검강', '칼'], 도: ['도', '도기', '도강', '칼'], 창: ['창', '창기', '창강', '창'], 봉: ['봉', '봉기', '봉강', '봉'], 편: ['편', '편기', '편강', '채찍'],
  권: ['권', '권풍', '권강', '주먹'], 장: ['장', '장풍', '장강', '손바닥'], 지: ['지', '지풍', '지강', '손끝'], 조: ['조', '조기', '조강', '손톱'], 퇴: ['퇴', '퇴풍', '각강', '발'], 각: ['퇴', '퇴풍', '각강', '발'],
};
const toolOfK = k => TOOL[Object.keys(TOOL).find(x => String(k || '').includes(x))] || ['권', '권풍', '권강', '주먹'];
QC.tool = toolOfK;
// 싸움 글의 병기 낱말(2026-12-09 사용자: 소림 제자인데 「칼」만 나온다). 내 것은 주무공의 갈래, 상대 것은 foeTool
QC.myW = P => { const m = I().mainArt(P); return m ? toolOfK(m.def.k)[3] : '주먹'; };
QC.foeW = (P, n) => (n && n.beast) ? '발톱' : toolOfK(foeTool(P, n))[3];
// 경지가 허락하는 단계
const realmLv = r => r >= 6 ? 6 : r >= 5 ? 5 : r >= 4 ? 3 : r >= 3 ? 1 : 0;
// 내 발현 단계: 경지 × 주무공 등급(상승 미만이면 2에서 멈춘다)
QC.lv = function (P) {
  if(LIFE.FOUNDATION&&!LIFE.FOUNDATION.hasDan(P))return 0;
  const i = I(), m = i.mainArt(P), rl = realmLv(P.realm);
  // 기를 겉으로 쓰는 법은 상승 무공에만 담겨 있다(docs/design/systems/v2-realms.md 2절, 2026-12-26). 하승 무공만 익힌 사람의 기는 몸 안에서 힘과 버티는 힘을 받칠 뿐이다
  return m && i.gIdx(m.def.g) >= 3 ? rl : 0;
};
QC.inLv = P => Math.max(QC.lv(P), LIFE.FOUNDATION && !LIFE.FOUNDATION.hasDan(P) ? 0 : Math.min(realmLv(P.realm), 2)); // 몸 안에서 힘을 받치는 기. 무공의 등급을 가리지 않는다
QC.npcLv = n => n.beast ? 0 : realmLv(n.realm || 0);
const LV_N = ['없음', '기를 싣는다', '기를 두른다(검기상인)', '기 발출', '기 발출', '강기', '강기 자재'];
QC.lvName = (P, lv) => { const t = toolOfK(I().mainArt(P) && I().mainArt(P).def.k); return lv >= 5 ? `${t[2]}·호신강기` : lv >= 3 ? t[1] : lv === 2 ? `${t[1]}상인(날에 두름)` : lv === 1 ? '기를 싣는다' : '없음'; };
QC.LV_N = LV_N;
// 실제 익힌 발현이 강기에 닿은 경우에만 상위 운용의 이치를 안내한다.
QC.attainments = function(P) {
  if (QC.lv(P) < 5) return [];
  const r=P.realm, s=P.stage || 0, sword=toolOfK(I().mainArt(P)?.def.k)[0]==='검';
  const out=[];
  if(r>5 || r===5&&s>=2) out.push(sword?'탄검강':'강기의 원거리 발출');
  if(r>=6) out.push('격공섭물');
  if(r>6 || r===6&&s>=1) out.push('진기로 사람을 들어 올린다');
  if(r>6 || r===6&&s>=2) out.push('이기 — 병기를 띄워 날린다');
  if(r>=7) out.push(sword?'이기어검':'이기로 병기를 움직인다', '자연의 기운을 순환시킨다');
  if(r>7 || r===7&&s>=1) out.push(sword?'이기어검강':'이기로 움직이는 병기에 강기를 싣는다');
  if(r>7 || r===7&&s>=2) out.push(sword?'이기어탄검강':'이기의 강기를 날린다', '이기유형');
  if(r>=8) out.push(sword?'무형검':'무형의 강기');
  if(r===8&&s>=1) out.push('역량의 일원화');
  return out;
};
// 상대의 병기(짐승이 아니면): 역할로 짐작하고 한 번 정하면 그대로
function foeTool(P, n) {
  if (n.qtool) return n.qtool;
  const r = n.role || '';
  // 소속이 있으면 그 문파가 주로 쓰는 병기(소림은 권·봉, 화산은 검). 2026-12-09 사용자: 소림인데 다 칼이라는 것도 어색하다
  { const f = n.fid && I().facDef ? I().facDef(n.fid) : null, k = f && f.style && f.style.kinds;
    if (k) { const ws = Object.keys(k).filter(w => TOOL[w] && k[w] > 0); if (ws.length) { let x = ([...String(n.name || '')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 1000) / 1000; /* 이름으로 정한다(난수를 쓰지 않는다) */ for (const w of ws.sort((a, b) => k[b] - k[a])) { x -= k[w] / ws.reduce((t, v) => t + k[v], 0); if (x < 0) return n.qtool = w; } return n.qtool = ws[0]; } } }
  return n.qtool = /권|소림|승|개방|거지/.test(r) ? '권' : /장|무당|아미/.test(r) ? '장' : /창|군|장수/.test(r) ? '창' : /도|산적|녹림|수적|흑도/.test(r) ? '도' : I().pk(P, ['검', '검', '도', '장', '권']);
}

QC.foeKind = foeTool; // 손으로 겨루는 판도 같은 병기를 쓴다(v2/combat/engine/bout.js)

// ---------- 발출 초식 ----------
// forms.js의 초식 목록에 덧붙인다: 상승 이상 무공의 뒤쪽 절반(절초 포함)은 기를 내보내는 초식
QC.markForms = function (def, list) {
  const gi = I().gIdx(def.g);
  if (gi < 3 || !list.length) return list;
  const from = Math.floor(list.length / 2);
  list.forEach((f, k) => { if (k >= from) f.q = 1; });
  return list;
};
// 이 사람이 지금 이 초식을 펼칠 수 있는가
QC.canForm = (P, f) => !f.q || QC.lv(P) >= 3;
QC.formTail = (P, a, f) => { if (!f.q) return ''; const t = toolOfK(a.def.k); return QC.lv(P) >= 5 ? ` — ${t[2]}` : QC.lv(P) >= 3 ? ` — ${t[1]}` : ' — 기 발출 이후'; };

// ---------- 상대의 수 ----------
// 상대가 이번 합에 내는 수. 결(쾌·강·유·변), 경지(기 발출·강기), 기세(m)에 따라 달라진다
const MOVES = {
  몰아침: { w: { 쾌: 3, 강: 2, 변: 1, 유: 0.5 }, txt: (n, t) => `${jo(n.name, '이', '가')} 숨 쉴 틈 없이 몰아쳤다. ${ga(t[3])} 연달아 쏟아진다.` },
  내려침: { w: { 강: 3, 쾌: 0.7, 변: 0.7, 유: 0.5 }, txt: (n, t) => `${jo(n.name, '이', '가')} ${ul(t[3])} 높이 들어 온 힘으로 내리쳤다.` },
  허초: { w: { 변: 3, 쾌: 1, 유: 1, 강: 0.4 }, txt: (n, t) => `${jo(n.name, '의', '의')} ${/끝$/.test(t[3]) ? t[3] : t[3] + '끝'}이 왼쪽을 노리는 듯하더니 흐릿하게 갈라졌다. 어느 것이 진짜인지 모르겠다.` },
  거리: { w: { 유: 3, 변: 1, 쾌: 0.5, 강: 0.5 }, txt: n => `${jo(n.name, '이', '가')} 한 발 물러나 거리를 벌렸다. 내가 먼저 들어오기를 기다리는 눈치다.` },
  맞댐: { w: { 강: 1.5, 유: 1, 쾌: 0.5, 변: 0.5 }, txt: (n, t) => `${jo(n.name, '이', '가')} ${ul(t[3])} 내 ${'{my}'}에 바짝 맞댄 채 내력을 밀어 넣었다. 힘겨루기다.` },
  발출: { w: { 쾌: 1.5, 강: 1.5, 변: 1.5, 유: 1.5 }, min: 3, txt: (n, t) => `${jo(n.name, '의', '의')} ${t[3]}에서 ${ga(t[1])} 뻗어 나왔다. 서너 걸음 밖에서 허공을 가르며 날아든다.` },
  강기: { w: { 강: 2.5, 쾌: 2, 변: 2, 유: 2 }, min: 5, txt: (n, t) => `${jo(n.name, '의', '의')} ${t[3]}에 눈에 보이는 빛이 굳었다. ${ul(t[2])} 두르고 정면으로 짓쳐 든다.` },
  팔노림: { w: { 강: 0.15, 쾌: 0.2, 변: 0.15, 유: 0.1 }, txt: (n, t) => `${jo(n.name, '의', '의')} ${ga(t[3])} 낮게 파고들어 내 오른팔 힘줄을 노렸다. 죽이려는 수가 아니라 팔을 끊으려는 수다.` },
  암기: { w: { 변: 1, 쾌: 1, 강: 0, 유: 0.3 }, role: /살수|자객|암살|사파|당가|흑도|복면/, txt: n => `${jo(n.name, '이', '가')} 소매를 털었다. 바늘 같은 것이 여러 줄기로 날아들었다.` },
};
const BEAST = {
  덮침: n => `${jo(n.name, '이', '가')} 몸을 낮췄다가 단숨에 덮쳐 왔다.`,
  물어뜯음: n => `${jo(n.name, '이', '가')} 아가리를 벌리고 목을 노렸다.`,
  후려침: n => `${jo(n.name, '이', '가')} 몸을 틀며 앞발로 후려쳤다.`,
};
// ---------- 읽기와 허점(2026-12-07 사용자: 오성·무재가 뛰어나면 버티다 상대의 허점을 찾고, 상대도 일부러 허점을 보여 준다) ----------
// 눈(eye): 오성이 가장 크고, 근골(무재의 바탕)·수읽기·실전이 거든다. 보통 1, 빼어난 무재는 2를 넘는다
QC.eye = function (P) {
  const i = I(), a = P.apt || {};
  return Math.max(0.3, 1 + ((a.오성 ?? 50) - 50) / 30 + ((a.근골 ?? 50) - 50) / 80 + (i.baseOf(P, '수읽기') - 50) / 100 + Math.min(1, (P.real || 0) / 200) + (LIFE.BS ? LIFE.BS.eyeAdd(P) : 0));
};
// ---------- 체력·내력과 싸움의 길(2026-12-07 사용자: 체력·내공으로 단기결전·장기전, 팔을 끊는 수, 허초를 거듭 넣는 상대, 특정 초식을 쓰는 상대) ----------
// 한 싸움 안의 숨(sta)과 내력(qi)은 100에서 줄어든다. 수마다 드는 몫이 다르고(몰아치기·강기는 크다), 버티는 힘(체력·지속, 내공의 두께)이 클수록 덜 준다.
// 숨이 바닥나면 판정이 무거워지고, 상대의 숨이 먼저 바닥나면 진짜 빈틈이 잦아진다. 합이 이어질수록 숨의 차이가 기세로 넘어간다
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// ---------- 싸움 사이에 이어지는 내력(2026-12-17 사용자: 내공은 그릇과 쌓은 양, 싸움에서 닳는 내력이 따로 있다) ----------
// 판마다 내력이 가득 찬 채 시작하던 것을 바꾼다. 앞선 싸움에서 쓴 만큼 덜 찬 채 다음 판에 들어선다.
//  · 같은 달 안의 연전·추격: 숨을 돌린 만큼(남은 몫의 삼 할 남짓)만 되찾는다. 내상이 있으면 그 절반
//  · 한 달이 지나면 운기조식으로 다 되찾는다
// 기록은 P.qiLeft = { v: 남은 몫(0~1), y, m }. 단전이 없는 사람(범인·폐인)은 쓰지 않는다
const QI_BACK = 0.35;
QC.qiStart = function (P) {
  const q = P && P.qiLeft; if (!q || !(q.v < 1)) return 1;
  const gap = (P.year - q.y) * 12 + ((P.month || 0) - (q.m || 0)); if (gap !== 0) return 1;
  const inner = (P.wounds || []).some(w => w.k === '내상' && w.left > 0);
  return Math.min(1, Math.max(0.05, q.v + (1 - q.v) * QI_BACK * (inner ? 0.5 : 1)));
};
QC.qiSpend = function (P, left) {
  if (!P || !(P.realm >= 1) || (LIFE.FOUNDATION && !LIFE.FOUNDATION.hasDan(P))) { if (P) delete P.qiLeft; return; }
  P.qiLeft = { v: Math.max(0, Math.min(1, left)), y: P.year, m: P.month || 0 };
};
// 굴림으로 정한 싸움이 쓴 내력: 쉽게 이길수록 덜, 밀릴수록·목숨을 걸수록 더 쓴다
QC.qiRollSpend = (stage, opts) => ({ 대승: 0.15, 승: 0.3, 신승: 0.55, 패: 0.6, 대패: 0.75 }[stage] || 0.4) * (opts && opts.spar ? 0.5 : opts && opts.lethal ? 1.2 : 1);
// 판에 들어설 때 한 줄: 앞선 싸움에 내력을 많이 써서 허하다
QC.qiNote = s => s >= 0.7 ? '' : s >= 0.4 ? '앞선 싸움에 내력을 적잖이 썼다. 단전이 아직 다 차지 않았다.' : '앞선 싸움에 내력을 거의 다 썼다. 단전이 허하다.';
QC.bout = function (P, n, opts) {
  const b = { read: 0, turn: 0, habit: null, seen: 0, sta: 100, qi: 100, fsta: 100, fqi: 100, plan: null, feint: 0, foeArm: false, myArm: (P && P.wounds || []).some(w => w.left > 0 && w.lv >= 2 && /팔|어깨/.test(w.part || '')), said: {} }; // 이미 팔을 다쳐 들어온 판은 처음부터 팔이 성치 않다
  if (!P || !n) return Object.assign(b, { mEnd: 1, qEnd: 1, fEnd: 1, fqEnd: 1 });
  const i = I(), sty = LIFE.npcStyle && !n.beast ? LIFE.npcStyle(P, n) : '강';
  // 절정 무인의 바탕값(체력 60·지속 55 안팎, engine/cultivation/forms.js NORM)을 1로 본다
  b.mEnd = clamp((i.baseOf(P, '체력') / 0.6 + i.baseOf(P, '지속') / 0.55) / 200, 0.4, 2.2);
  b.qEnd = clamp(i.effQi(P) / Math.max(1, i.REQQI[P.realm] || 1), 0.4, 2.2); b.qi = Math.round(100 * QC.qiStart(P)); // 앞선 싸움에서 쓴 내력은 다 차지 않은 채 들어선다
  if (LIFE.BS) { b.mEnd *= LIFE.BS.endMul(P); b.qEnd *= LIFE.BS.qiMul(P); b.fsta -= LIFE.BS.dread(P); } // 세부 능력치: 지구력·폐활량·내력 순환, 살기
  b.fEnd = clamp(1 + ((n.realm || 0) - P.realm) * 0.15 + (sty === '유' ? 0.1 : sty === '강' ? -0.05 : 0) + (P.R() - 0.5) * 0.3 + (n.beast ? 0.2 : 0), 0.5, 2);
  b.fqEnd = clamp(1 + ((n.realm || 0) - P.realm) * 0.2 + (P.R() - 0.5) * 0.3, 0.4, 2.2);
  // 상대의 싸움 버릇: 변초 쓰는 자는 허초를 거듭 넣고, 손속이 독한 자는 팔을 노리고, 사문이 있는 자는 제 무공의 초식을 쓴다
  if (!n.beast) {
    let def = null;
    try { def = (n.arts && n.arts[0] && G.ARTS.find(a => a.n === n.arts[0])) || (n.fid && i.factionArt ? i.factionArt(P, n.fid, Math.min(5, Math.max(0, (n.realm || 1) - 1)), '공격') : null); } catch (e) { def = null; }
    const fl = def && LIFE.FM ? LIFE.FM.forms(def) : [];
    if (fl.length) { b.fart = def; b.fforms = fl; const key = Object.keys(TOOL).find(x => String(def.k || '').includes(x)); if (key) n.qtool = key; }
    b.fPlan = sty === '변' && P.R() < 0.6 ? '허초' : (/사|마/.test(n.t || '') || /살수|자객|마두|흉적|추살/.test(n.role || '')) && P.R() < 0.4 ? '단근' : fl.length && P.R() < 0.7 ? '초식' : null;
  }
  return b;
};
const BREATH = v => v > 70 ? '고르다' : v > 40 ? '거칠어졌다' : v > 15 ? '턱에 찼다' : '바닥났다';
QC.status = b => b ? `<div class="sense">내 숨 ${BREATH(b.sta)} · 내력 ${b.qi > 80 ? '넉넉하다' : b.qi > 50 ? '절반 넘게 남았다' : b.qi > 20 ? '바닥이 보인다' : '거의 말랐다'}${b.myArm ? ' · 오른팔이 저리다' : ''} — 상대의 숨 ${BREATH(b.fsta)}${b.foeArm ? ' · 상대는 한 팔을 늘어뜨렸다' : ''}</div>` : '';
// 합이 넘어갈 때: 숨의 차이가 기세로 넘어가고, 바닥난 쪽을 한 번 알린다
QC.tick = function (P, n, b) {
  if (!b) return 0;
  const i = I();
  if (b.sta <= 35 && !b.said.me) { b.said.me = 1; i.say(P, '숨이 턱까지 찼다. 팔이 무거워지기 시작했다.', 'muted'); }
  if (b.fsta <= 35 && !b.said.foe) { b.said.foe = 1; i.say(P, `${jo(n.name, '의', '의')} 숨소리가 거칠어졌다. ${n.beast ? '움직임이 굼떠졌다.' : '칼끝이 조금씩 처진다.'}`, 'ok'); }
  return (b.sta - b.fsta) / (b.plan === '장기' ? 110 : 260);
};
// 대치에서 고르는 싸움의 길
QC.planOpts = function (P, n, b) {
  if (!b || n.beast) return [];
  const longer = b.mEnd * 0.6 + b.qEnd * 0.4 > b.fEnd * 0.6 + b.fqEnd * 0.4;
  return [['단기결전으로 몰아붙인다', b.qEnd >= 0.9 ? '내력을 한꺼번에 쏟으면 처음 몇 합은 내 것이다. 길어지면 바닥난다' : '내력이 넉넉지 않다. 쏟고 나면 버틸 것이 없을 것 같다', 'fore'], ['힘을 아끼며 장기전으로 끈다', longer ? '오래 끌면 상대가 먼저 지칠 것 같다' : '오래 끌면 내가 먼저 지칠 것 같다', 'fore']];
};
QC.planDo = function (P, n, b, kind) {
  const i = I();
  if (kind === '장기') { b.plan = '장기'; i.say(P, '서두르지 않기로 했다. 숨을 길게 고르고 상대가 먼저 지치기를 기다린다.', 'act'); return 0; }
  b.plan = '단기'; b.burst = 2; b.qi -= 35 / b.qEnd; b.sta -= 15 / b.mEnd;
  const r = i.check(P, '발경', 50, (b.qEnd - 1) * 15);
  i.say(P, r.ok ? `단전의 기운을 한꺼번에 끌어올려 첫 합부터 몰아붙였다. ${jo(n.name, '이', '가')} 세 걸음을 밀려났다.` : '기운을 쏟아부었지만 상대가 물러서지 않았다. 아낀 것 없이 쓴 내력이 아깝다.', r.ok ? 'ok' : 'ng');
  return r.ok ? 1.1 : -0.1;
};
const HABIT = ['찌르기 전에 왼 어깨가 먼저 내려간다', '크게 휘두른 뒤에는 반 박자 숨을 고른다', '물러설 때 늘 오른발이 먼저 빠진다', '세 번째 수 뒤에 칼끝이 위로 들린다', '허초를 낼 때 눈이 먼저 그쪽으로 간다', '막을 때 팔꿈치가 몸에서 떨어진다'];
const OPEN = [n => `${jo(n.name, '의', '의')} 칼끝이 한 박자 늦게 돌아왔다. 왼쪽 옆구리가 비었다.`, n => `${jo(n.name, '이', '가')} 숨을 몰아쉬며 자세가 반쯤 무너졌다. 가슴께가 열렸다.`, n => `${jo(n.name, '이', '가')} 크게 휘두른 뒤 등을 반쯤 보였다.`];
QC.foeMove = function (P, n, m, bout) {
  const i = I();
  // 허점: 진짜 빈틈일 수도, 일부러 보인 미끼일 수도 있다. 꾀 많은 결(변·유)·경지가 위인 상대일수록 미끼가 많고, 밀리는 상대는 진짜 빈틈을 보인다
  if (!n.beast && bout && P.R() < 0.2 + Math.min(0.15, bout.turn * 0.05) + (bout.fsta < 30 ? 0.2 : 0)) {
    const sty = LIFE.npcStyle ? LIFE.npcStyle(P, n) : '강';
    const bait = bout.fsta >= 30 && P.R() < Math.max(0.1, Math.min(0.8, (/변|유/.test(sty) ? 0.55 : 0.35) + ((n.realm || 0) - P.realm) * 0.1 - (m > 0.5 ? 0.25 : 0))); // 지친 상대의 빈틈은 진짜다
    bout.fsta -= 8 / bout.fEnd;
    const sense = P.R() < Math.min(0.9, (QC.eye(P) - 0.6) * 0.3 + bout.read * 0.15);
    const t = toolOfK(foeTool(P, n));
    return { k: '허점', t, nl: QC.npcLv(n), bait, sensed: sense, txt: i.pk(P, OPEN)(n) + (sense ? (bait ? ' 그런데 그 어깨에 힘이 빠지지 않았다. 일부러 보인 틈 같다.' : ' 숨이 진짜로 흐트러졌다. 거짓 틈이 아니다.') : '') };
  }
  if (n.beast) { const k = i.pk(P, Object.keys(BEAST)); if (bout) bout.fsta -= 20 / bout.fEnd; return { k, beast: 1, txt: BEAST[k](n) }; }
  const sty = LIFE.npcStyle ? LIFE.npcStyle(P, n) : '강', nl = QC.npcLv(n), t = toolOfK(foeTool(P, n));
  const c = [];
  for (const [k, d] of Object.entries(MOVES)) {
    if (d.min && nl < d.min) continue;
    if (d.role && !d.role.test(n.role || '')) continue;
    let w = d.w[sty] || 0.5;
    if (k === '몰아침' && m < 0) w *= 1.6; // 내가 밀리면 몰아친다
    if (k === '거리' && m > 0.5) w *= 1.5; // 상대가 밀리면 거리를 둔다
    if ((k === '발출' || k === '강기') && nl > QC.lv(P)) w *= 1.8; // 내가 못 하는 것을 쓴다
    if (bout) {
      if (bout.fPlan === '허초' && k === '허초') w *= 3;
      if (bout.fPlan === '단근' && k === '팔노림' && !bout.myArm) w = 2.5;
      if ((k === '발출' || k === '강기' || k === '맞댐') && bout.fqi < 25) w *= 0.15; // 내력이 바닥나면 기를 못 쓴다
      if ((k === '몰아침' || k === '내려침') && bout.fsta < 25) w *= 0.4; // 숨이 차면 몰아치지 못한다
    }
    c.push([k, w]);
  }
  const tot = c.reduce((a, x) => a + x[1], 0); let r = P.R() * tot, k = c[0][0];
  for (const [kk, w] of c) { r -= w; if (r <= 0) { k = kk; break; } }
  const my = toolOfK(i.mainArt(P) && i.mainArt(P).def.k)[3];
  let txt = MOVES[k].txt(n, t).replace('{my}', my), form = null;
  if (bout) {
    const COST = { 몰아침: [28, 0], 내려침: [24, 0], 허초: [14, 0], 거리: [8, 0], 맞댐: [20, 12], 발출: [12, 15], 강기: [16, 25], 암기: [10, 0], 팔노림: [18, 0] }[k] || [14, 0];
    bout.fsta -= COST[0] / bout.fEnd; bout.fqi -= COST[1] / bout.fqEnd;
    if (k === '허초') { bout.feint++; if (bout.feint >= 2) txt = `또 허초다. 벌써 ${bout.feint}번째다. ` + txt; }
    // 제 무공의 초식 이름을 걸고 낸다
    if (bout.fforms && k !== '거리' && P.R() < (bout.fPlan === '초식' ? 0.6 : 0.25)) {
      const want = k === '허초' ? ['변'] : k === '강기' || k === '내려침' ? ['살', '공'] : ['공', '변'];
      const l = bout.fforms.filter(f => want.includes(f.t)); form = l.length ? l[Math.floor(P.R() * l.length)] : null;
      if (form) txt = `「${form.n}」! ${jo(n.name, '이', '가')} 「${bout.fart.n}」의 ${form.title.replace(/ .*/, '')}을 펼쳤다. ` + txt;
    }
  }
  return { k, t, nl, txt, form };
};

// ---------- 나의 대응 ----------
// 대응: [이름, 미리보기, 판정 스탯, 기본 난이도, 성공 기세, 실패 기세, 성공 문장, 실패 문장, 다칠 확률]
QC.answers = function (P, n, mv, bout) {
  const i = I(), lv = QC.lv(P), nl = mv.nl || 0, me = toolOfK(i.mainArt(P) && i.mainArt(P).def.k), hasStep = !!(i.mainArt && P.arts.some(a => !a.lock && (a.def.roles || [a.def.role]).includes('경신') && i.s12(a) >= 3));
  const gap = nl - lv; // 상대 기가 몇 단계 위인가
  const A = [];
  const add = (n0, tip, st, dc, up, dn, ok, ng, hurt, q) => A.push({ n: n0, tip, st, dc, up, dn, ok, ng, hurt: hurt || 0, qi: q || 0 });
  const F = n.name;
  if (mv.beast) {
    add('옆으로 비켜 빈 옆구리를 친다', '짐승은 방향을 바꾸기 어렵다', '반응', 50, 0.6, -0.4, `몸을 반 바퀴 돌려 비켰다. 지나가는 ${jo(F, '의', '의')} 옆구리에 ${ga(me[3])} 박혔다.`, `한 박자 늦었다. ${jo(F, '의', '의')} 무게에 밀려 나뒹굴었다.`, 0.25);
    add('정면에서 받아 낸다', '버티면 크게 다치지는 않겠지만 힘이 든다', '근력', 55, 0.3, -0.3, `두 발로 땅을 버티고 받아 냈다. ${jo(F, '이', '가')} 주춤 물러섰다.`, `받아 내긴 했지만 팔이 저려 왔다.`, 0.1);
    if (lv >= 3) add(`${ro(me[1])} 거리를 둔 채 벤다`, '다가오기 전에 끝낼 수 있다', '정교', 45, 0.8, -0.2, `${ga(me[1])} 허공을 갈라 ${jo(F, '의', '의')} 앞발을 끊었다.`, `${ga(me[1])} 털가죽을 스치기만 했다.`, 0);
    return A;
  }
  const dcG = 50 + Math.max(0, gap) * 8 - Math.max(0, -gap) * 4 + (mv.form ? 3 : 0);
  switch (mv.k) {
    case '팔노림':
      add('팔을 거두며 흘린다', '힘줄만 지키면 된다', '유연', dcG, 0.3, -0.4, `팔을 몸 쪽으로 당기며 비껴 흘렸다. ${ga(mv.t[3])} 소매만 가르고 지나갔다.`, `거두는 팔이 반 박자 늦었다.`, 0); A[A.length - 1].arm = 1;
      add(`${ro(me[3])} 손목을 쳐 막는다`, '들어오는 손목을 먼저 치면 수가 끊긴다', '정교', dcG + 3, 0.5, -0.4, `들어오는 손목을 먼저 쳤다. ${jo(F, '이', '가')} 손을 거두었다.`, `손목을 노렸지만 빗나갔다.`, 0); A[A.length - 1].arm = 1;
      if (!bout || !bout.foeArm) { add('되레 상대의 팔을 노린다', '같은 수로 갚는다. 빗나가면 내 팔이 위험하다', '반응', dcG + 8, 1.0, -0.6, `팔을 내주는 척 비틀어 ${jo(F, '의', '의')} 팔꿈치 안쪽을 그었다. ${jo(F, '의', '의')} 팔이 축 늘어졌다.`, `되받으려다 내 팔이 먼저 열렸다.`, 0); A[A.length - 1].arm = 1; A[A.length - 1].armWin = 1; }
      break;
    case '허점':
      A.push({ n: '빈틈을 찌른다', tip: mv.sensed && mv.bait ? '일부러 보인 틈 같다' : '들어가면 크게 기운다', kind: 'stab', keep: 1 });
      if (mv.sensed && mv.bait) A.push({ n: '미끼를 무는 척 되받아친다', tip: '노리는 칼이 오는 자리를 안다', kind: 'counter', keep: 1 });
      else A.push({ n: '미끼인지 살핀다', tip: '서두르면 다칠 것 같다. 대신 틈이 닫힐 수 있다', kind: 'probe', keep: 1 });
      return A;
    case '몰아침':
      add('물러서며 흘려 낸다', '버티기만 하면 크게 무너지지는 않겠다. 다만 기세는 내준다', '유연', dcG - 5, 0.2, -0.3, `반 걸음씩 물러서며 ${ro(me[3])} 하나하나 흘렸다. ${jo(F, '의', '의')} 연환이 끝나 갈 즈음 숨소리가 거칠어졌다.`, `흘리다 놓친 한 수가 어깨를 스쳤다.`, 0.2);
      add(`맞받아 ${ul(me[3])} 맞댄다`, '힘과 내력이 받쳐 주면 연환을 끊을 수 있다', '근력', dcG + 5, 0.7, -0.6, `물러서지 않고 정면에서 맞댔다. 쇳소리가 울리고 ${jo(F, '의', '의')} 연환이 끊겼다.`, `맞댄 손목이 꺾였다. 연환이 그대로 밀고 들어왔다.`, 0.35);
      add('이어지는 공격의 틈을 노려 역습한다', '수와 수 사이의 틈이 보이면 단번에 뒤집힌다', '반응', dcG + 8, 0.9, -0.5, `셋째 수와 넷째 수 사이, 숨을 고르는 찰나에 파고들었다.`, `이음매를 노렸지만 틈은 없었다. 오히려 품을 내줬다.`, 0.3);
      if (hasStep) add('보법으로 옆으로 빠진다', '정면을 내주지 않고 측면을 잡는다', '순발', dcG - 5, 0.5, -0.2, `발이 저절로 비스듬한 자리를 밟았다. ${jo(F, '의', '의')} 연환이 빈자리를 두들겼다.`, `발이 한 박자 엉켰다.`, 0.1);
      break;
    case '내려침':
      add(`${ul(me[3])} 맞대어 받는다`, '힘이 밀리지 않으면 받은 자리에서 반격할 수 있다', '근력', dcG + 3, 0.5, -0.5, `${ul(me[3])} 비스듬히 세워 받았다. 무게가 미끄러져 흘렀다.`, `받은 ${ga(me[3])} 짓눌려 무릎이 꺾였다.`, 0.3);
      add('비켜서며 흘린다', '크게 휘두른 뒤에는 틈이 생긴다', '유연', dcG - 3, 0.6, -0.3, `한 치를 비켜섰다. 내리친 힘이 땅을 쳤고 ${jo(F, '의', '의')} 등이 열렸다.`, `비켜섰지만 끝자락이 옷을 찢었다.`, 0.2);
      add('같이 내리쳐 정면으로 부딪친다', '내력이 앞서면 상대의 병기가 튕긴다', '발경', dcG + 10, 1.0, -0.8, `마주 내리쳤다. 두 힘이 부딪치고 ${jo(F, '의', '의')} 손아귀가 찢어졌다.`, `맞부딪친 힘에 팔이 울리고 뒤로 밀려났다.`, 0.4);
      break;
    case '허초':
      add('속지 않고 진짜 공격이 나올 때까지 기다린다', '허초에 속지 않으면 실초가 보인다', '수읽기', dcG - 6, 0.5, -0.4, `흔들리는 끝을 보지 않고 어깨를 보았다. 실초가 나오는 자리에 내 ${ga(me[3])} 먼저 가 있었다.`, `기다린 실초가 생각과 다른 데서 나왔다.`, 0.25);
      if (bout && bout.feint >= 2) { add('또 같은 속임수를 쓰는 순간 먼저 친다', `벌써 ${bout.feint}번째다. 장단이 읽힌다`, '수읽기', dcG - 8 - bout.feint * 3, 0.9, -0.3, `세 박자째에 실초가 온다는 것을 이제 안다. 갈라지는 끝을 무시하고 셋째 박자에 ${ul(me[3])} 놓았다. ${jo(F, '의', '의')} 실초가 내 ${me[3]}에 걸렸다.`, `장단을 바꿨다. 읽었다고 생각한 순간 다른 박자로 들어왔다.`, 0.2); A[A.length - 1].keep = 1; }
      add('속임수 뒤의 진짜 공격이 오기 전에 베어 버린다', '빠르기만 하면 허초가 실초가 되기 전에 끝난다', '순발', dcG, 0.7, -0.5, `허초가 갈라지기 전에 한가운데를 베었다. ${jo(F, '의', '의')} 초식이 통째로 끊겼다.`, `허초를 쫓다 진짜 칼을 놓쳤다.`, 0.3);
      break;
    case '거리':
      add('단숨에 파고든다', '거리를 없애면 상대의 이점이 사라진다', '순발', dcG + 3, 0.6, -0.4, `발끝으로 땅을 차고 단숨에 품으로 들어갔다.`, `파고드는 길목에 ${jo(F, '의', '의')} ${ga(mv.t[3])} 기다리고 있었다.`, 0.25);
      add('나도 자리를 지키며 기다린다', '서두르지 않으면 지지 않는다. 대신 이기지도 않는다', '정신력', 40, 0.15, -0.1, `서로 한 걸음씩 원을 그렸다. 먼저 조급해진 쪽은 ${F}${jo(F, '이', '가') === F + '이' ? '이었다' : '였다'}.`, `기다리는 사이 숨이 먼저 흐트러졌다.`, 0);
      break;
    case '맞댐':
      add('내력으로 맞선다', '내공이 앞서면 상대가 먼저 튕겨 나간다', '정신력', 50, 0.8, -0.7, `단전의 기운을 ${me[3]} 끝까지 밀어 넣었다. ${jo(F, '이', '가')} 먼저 손을 뗐다.`, `밀려드는 내력에 가슴이 막혔다. 입안에 비린 맛이 돌았다.`, 0.3, 'qi');
      add('힘을 빼고 흘려 비낀다', '힘겨루기에 응하지 않으면 상대가 앞으로 쏠린다', '유연', dcG, 0.5, -0.3, `맞댄 힘을 갑자기 빼며 비꼈다. ${jo(F, '이', '가')} 제 힘에 앞으로 쏠렸다.`, `빼는 순간이 늦어 그대로 밀렸다.`, 0.15);
      break;
    case '발출':
      add('몸을 틀어 피한다', '거리가 있으니 보고 피할 수 있다', '반응', 48 + gap * 4, 0.3, -0.4, `${ga(mv.t[1])} 옷자락 한 치 옆을 지나 뒤의 나무를 갈랐다.`, `피했지만 ${ga(mv.t[1])} 팔을 스쳤다. 살이 갈라졌다.`, 0.35);
      add(`${ro(me[3])} 쳐낸다`, lv >= 3 ? '기를 두른 병기면 쳐낼 수 있다' : '기를 두르지 않은 병기로는 위험하다', '근력', lv >= 3 ? 50 : 65, 0.4, -0.6, `${ro(me[3])} ${ul(mv.t[1])} 쳐냈다. 손이 저렸지만 버텼다.`, lv >= 3 ? `쳐냈지만 남은 기운이 팔을 타고 올라왔다.` : `맨 ${ro(me[3])} 받은 ${ga(mv.t[1])} 그대로 파고들었다.`, lv >= 3 ? 0.2 : 0.5);
      add('품으로 파고들어 거리를 없앤다', '발출은 가까우면 쓰기 어렵다', '순발', dcG + 5, 0.8, -0.6, `${ul(mv.t[1])} 흘려보내며 두 걸음을 줄였다. 이제 ${jo(F, '이', '가')} 기를 모을 틈이 없다.`, `파고드는 사이 두 번째 ${ga(mv.t[1])} 정면으로 날아왔다.`, 0.4);
      break;
    case '강기':
      add('정면은 피하고 흘린다', '강기와 맞부딪치면 병기째 부서진다', '유연', 52 + Math.max(0, gap) * 6, 0.2, -0.5, `강기가 스친 자리의 땅이 패였다. 정면을 내주지 않고 옆으로 흘렸다.`, `비켰지만 강기의 끝이 옆구리를 긁고 지나갔다.`, 0.45);
      add('강기가 끊기는 순간을 노린다', '강기는 오래 두르지 못한다. 숨을 바꾸는 찰나가 있다', '수읽기', 58 + Math.max(0, gap) * 4, 1.0, -0.7, `${jo(F, '이', '가')} 숨을 바꾸는 찰나, 빛이 흐려졌다. 그 틈으로 ${ul(me[3])} 넣었다.`, `기다린 틈은 오지 않았다. 강기가 그대로 짓쳐 들었다.`, 0.5);
      if (lv < 5) add(`${ul(me[3])} 맞대어 막는다`, '강기 앞에서 범병은 버티지 못한다', '근력', 75, 0.3, -1.0, `내력을 끝까지 쥐어짜 간신히 받아 냈다.`, `맞댄 ${ga(me[3])} 강기에 닿자마자 부러져 나갔다.`, 0.6, 'break');
      break;
    case '암기':
      add('몸을 굴려 피한다', '빠르면 피한다', '반응', dcG, 0.2, -0.4, `땅을 구르자 암기가 머리 위로 지나갔다.`, `두어 개가 허벅지에 박혔다.`, 0.4);
      add(`${ro(me[3])} 쳐낸다`, '눈이 따라가면 다 쳐낼 수 있다', '정교', dcG + 5, 0.5, -0.4, `${ga(me[3])} 원을 그리자 쇳소리와 함께 암기가 흩어졌다.`, `몇 개를 놓쳤다. 어깨가 따끔했다.`, 0.35);
      break;
  }
  // 내가 가진 기로 대응한다: 상대의 수가 무엇이든, 발현 단계가 되면 쓸 수 있는 수가 생긴다
  if (lv >= 5) {
    if (/몰아침|내려침|강기|발출|암기/.test(mv.k)) add('호신강기로 막는다', gap >= 1 ? '상대의 기가 위라 다 막지는 못한다' : '강기의 벽이면 이 수는 닿지 않는다', '정신력', 45 + gap * 10, 0.7, -0.6, `몸 둘레에 기의 막이 섰다. ${jo(F, '의', '의')} 수가 막에 부딪혀 튕겨 나갔다.`, `막이 섰지만 얇았다. 뚫고 들어온 기운에 가슴이 울렸다.`, 0.3, 'qi');
    add(`${ul(me[2])} 두르고 정면으로 벤다`, gap >= 1 ? '상대의 기가 한 수 위다' : nl <= lv - 2 ? '상대의 병기째 끊어 낼 수 있다' : '같은 강기끼리 맞부딪친다', '발경', 48 + gap * 10, nl <= lv - 2 ? 1.3 : 1.0, -0.8, nl <= lv - 2 ? `${ga(me[2])} ${jo(F, '의', '의')} ${ul(mv.t[3])} 그대로 끊고 지나갔다.` : `강기와 강기가 부딪쳐 빛이 터졌다. 먼저 물러선 것은 ${F}였다.`, `강기가 맞부딪쳐 터졌다. 내 쪽이 먼저 흐트러졌다.`, 0.35, 'qi');
  } else if (lv >= 3 && !/발출|강기/.test(mv.k)) {
    add(`${ul(me[1])} 날려 끊는다`, nl >= 5 ? '강기를 두른 상대에게는 닿지 않는다' : '거리를 두고 먼저 벨 수 있다', '정교', nl >= 5 ? 70 : 48 + gap * 6, nl >= 5 ? 0.3 : 0.8, -0.5, `${ga(me[1])} 허공을 갈라 ${jo(F, '의', '의')} 수를 도중에 끊었다.`, nl >= 5 ? `${ga(me[1])} 강기의 막에 부딪혀 흩어졌다.` : `${ga(me[1])} 빗나갔다. 기운만 빠졌다.`, 0.15, 'qi');
  } else if (lv === 2 && /몰아침|내려침|맞댐/.test(mv.k)) {
    add(`날에 ${ul(me[1])} 둘러 맞선다`, '기를 두른 날이면 범병은 베어진다', '근력', dcG, 0.6, -0.4, `${me[3]}에 희미한 기가 감돌았다. 맞부딪친 ${jo(F, '의', '의')} ${mv.t[3]}에 이가 빠졌다.`, `기를 두르는 데 한 박자가 걸렸다.`, 0.25, 'qi');
  }
  // 상대의 팔을 노린다: 목숨 대신 싸울 힘을 끊는다(내가 기세를 쥐고 있을 때)
  if (bout && !bout.foeArm && !mv.beast && P._duelM >= -0.3) A.push({ n: '상대의 팔을 노린다', tip: '목숨 대신 싸울 힘을 끊는다. 빗나가면 품이 열린다', kind: 'arm', keep: 1, dc: dcG + 6 });
  // 내력이 모자라면 기의 수는 흩어진다
  if (bout) for (const x of A) if (x.qi && bout.qi < (lv >= 5 ? 22 : 14)) x.tip = '내력이 바닥이다. 기가 제대로 서지 않을 것 같다';
  // 버티며 읽는다: 늘 고를 수 있다. 오성·무재가 좋을수록 버릇이 빨리 보인다
  add('버티며 상대를 읽는다', bout && bout.read >= 1 ? '버릇이 거의 보일 것 같다' : '서두르지 않고 버릇을 읽는다. 기세는 크게 얻지 못한다', '수읽기', 40, 0.1, -0.2, `서두르지 않고 받아 넘기며 ${jo(F, '의', '의')} 어깨와 발을 보았다.`, `받아 넘기는 사이 몇 번 아찔했다.`, 0.1);
  A[A.length - 1].hold = 1; A[A.length - 1].keep = 1;
  if (bout && bout.habit) A.push({ n: '읽어 둔 버릇을 찌른다', tip: `${F}: ${bout.habit}`, kind: 'read', keep: 1 });
  if (LIFE.BS) for (const x of A) { const t = LIFE.BS.ansNote(P, mv, x); if (t) x.tip = (x.tip ? x.tip + ' — ' : '') + t; } // 몸이 말해 주는 것
  return A;
};

// 허점·읽기 쪽 대응의 풀이
function special(P, n, mv, ans, bout) {
  const i = I(), eye = QC.eye(P), F = n.name, me = toolOfK(i.mainArt(P) && i.mainArt(P).def.k);
  const say = (t, c) => i.say(P, t, c);
  if (ans.kind === 'stab') {
    if (!mv.bait) { const r = i.check(P, '순발', 45, (P.real || 0) / 60); say(r.ok ? `열린 자리로 ${ga(me[3])} 들어갔다. ${jo(F, '이', '가')} 비틀거렸다.` : '찔렀지만 한 뼘 모자랐다. 틈은 금세 닫혔다.', r.ok ? 'big' : 'muted'); return r.ok ? 1.0 : -0.1; }
    const r = i.check(P, '수읽기', 70 - eye * 8 - bout.read * 5);
    if (r.ok) { say(`찌르려던 손을 마지막에 거두었다. 기다리던 ${jo(F, '의', '의')} 칼이 허공을 지나갔다. 미끼였다.`, 'ok'); bout.read += 0.5; return 0.3; }
    say(`미끼였다. 빈 옆구리로 뛰어든 순간 ${jo(F, '의', '의')} ${ga(mv.t[3])} 기다리고 있었다.`, 'ng'); if (P.R() < 0.4) i.hurtMe(P, 1, { kind: '외상', why: `${F}의 미끼를 물어` }); return -1.0;
  }
  if (ans.kind === 'probe') {
    const r = i.check(P, '수읽기', 52 - eye * 6 - bout.read * 4);
    if (!r.ok) { say('살피는 사이 틈이 닫혔다. 아무것도 얻지 못했다.', 'muted'); return 0; }
    bout.read += 0.6;
    if (mv.bait) { say(`어깨에 힘이 빠지지 않았다 — 미끼다. 그 자리를 비워 둔 채 반대쪽으로 들어갔다. ${jo(F, '이', '가')} 제 함정에 발이 묶였다.`, 'big'); return 1.1; }
    say('진짜 빈틈이었다. 반 박자 늦었지만 끝이 스쳤다.', 'ok'); return 0.5;
  }
  if (ans.kind === 'counter') { const r = i.check(P, '반응', 45, eye * 3); say(r.ok ? `미끼를 무는 척 몸을 던졌다가 반 치 앞에서 꺾었다. 노리고 들어온 ${jo(F, '의', '의')} 칼 옆으로 내 ${ga(me[3])} 먼저 닿았다.` : `되받아치려 했지만 ${jo(F, '이', '가')} 한 수 더 감춰 두고 있었다.`, r.ok ? 'big' : 'ng'); return r.ok ? 1.3 : -0.5; }
  if (ans.kind === 'arm') {
    const r = i.check(P, '정교', ans.dc || 56, eye * 2 + (bout.fsta < 35 ? 6 : 0)); bout.sta -= 20 / bout.mEnd;
    const blade = /검|도|창|조|편/.test(me[0]);
    if (r.ok) { bout.foeArm = true; n.maimed = '팔'; say(blade ? `칼끝을 낮춰 ${jo(F, '의', '의')} 팔꿈치 안쪽 힘줄을 그었다. ${ga(mv.t[3])} 땅에 떨어질 듯 흔들렸다. 한쪽 팔이 축 늘어졌다.` : `${jo(F, '의', '의')} 팔꿈치를 잡아 꺾었다. 뼈가 어긋나는 소리가 났다.`, 'big'); return 0.9; }
    say(`팔을 노린 수가 빗나갔다. 내 품이 반쯤 열렸다.`, 'ng'); return -0.4;
  }
  if (ans.kind === 'read') {
    const r = i.check(P, '반응', 50 - bout.read * 5, eye * 3); const h = bout.habit; bout.habit = null; bout.read = 0;
    say(r.ok ? `${F}의 버릇 — ${h}. 그 순간을 기다렸다가 먼저 들어갔다. ${jo(F, '의', '의')} 눈이 커졌다.` : `버릇을 노렸지만 ${jo(F, '이', '가')} 눈치채고 흐름을 바꿨다.`, r.ok ? 'big' : 'ng');
    return r.ok ? 1.3 : -0.3;
  }
  return null;
}
// 받아 내는 쪽의 대응(흘리기·피하기·막기·버티기)은 읽기를 쌓는다. 쌓이면 버릇 하나가 드러난다
function readGain(P, n, ans, ok, bout) {
  if (!bout) return;
  const defensive = ans.hold || /흘|피한|피하|기다|막는|막는다|받는다|비켜|버티|지키|받아/.test(ans.n);
  if (!defensive) return;
  bout.read += (ok ? 1 : 0.5) * QC.eye(P) * (ans.hold ? 1 : 0.5);
  if (!bout.habit && bout.read >= 2) {
    bout.habit = I().pk(P, HABIT); bout.seen++;
    I().say(P, `몇 합을 받아 넘기는 사이 ${jo(n.name, '의', '의')} 버릇 하나가 눈에 들어왔다 — ${bout.habit}.`, 'ok');
  }
}

// 대응을 풀이한다: 기세 변화를 돌려준다. 'qi'는 내공이, 'break'는 병기 손상이 걸린다
QC.resolve = function (P, n, mv, ans, bout) {
  const i = I();
  if (bout) bout.turn++;
  if (ans.kind) { const b0 = bout || QC.bout(); const v = special(P, n, mv, ans, b0); if (LIFE.BS) LIFE.BS.afterAns(P, mv, ans, v > 0, b0); if (ans.kind !== 'arm') b0.sta -= 18 / (b0.mEnd || 1); return v; }
  let bonus = 0;
  if (ans.qi) { const ratio = i.effQi(P) / Math.max(1, (i.REQQI[n.realm || 0] || 1) * 1.15); bonus += Math.max(-15, Math.min(15, (ratio - 1) * 20)); }
  if (bout) {
    const qc = ans.qi ? (QC.lv(P) >= 5 ? 22 : 14) : ans.n === '내력으로 맞선다' ? 12 : 0, sc = (ans.hold ? 13 : ans.qi ? 17 : 22) * (bout.plan === '장기' ? 0.7 : 1);
    if (qc && bout.qi < qc) { bonus -= 15; i.say(P, '내력이 바닥나 기가 제대로 서지 않았다.', 'muted'); }
    bout.qi -= qc / bout.qEnd; bout.sta -= sc / bout.mEnd;
    bonus -= (bout.sta < 15 ? 12 : bout.sta < 35 ? 6 : 0) * (1 - (LIFE.BS ? LIFE.BS.grit(P) : 0)); // 투지·통증 내성이 덜어 준다
    bonus += (bout.fsta < 30 ? 6 : 0) + (bout.foeArm ? 8 : 0) - (bout.myArm ? 6 : 0);
    if (bout.burst > 0) { bout.burst--; bonus += 10; } // 단기결전: 쏟아부은 내력이 처음 두 합을 민다
  }
  if (LIFE.gapMod) bonus += LIFE.gapMod(P, n, 6); // 경지 차이: 한 경지 위의 수는 받기 어렵고, 아래의 수는 쉽다(기의 단계 차이(dcG)와 따로)
  bonus += (P.real || 0) / 60 + 6; // 받아칠 길을 고른 것 자체가 반은 읽은 것이다(무작위로 골라도 기세가 버티기와 비슷하게)
  if (LIFE.BS) bonus += LIFE.BS.ansMod(P, mv, ans); // 그 수에 쓰이는 세부 능력치(악력·균형감·동체시력…)
  const r = i.check(P, ans.st, ans.dc, bonus);
  if (LIFE.BS) LIFE.BS.afterAns(P, mv, ans, r.ok, bout);
  i.say(P, r.ok ? ans.ok : ans.ng, r.ok ? (ans.up >= 1 ? 'big' : 'ok') : 'ng');
  if (!r.ok && ans.hurt && P.R() < ans.hurt) i.hurtMe(P, 1, { kind: ans.qi ? '내상' : '외상', why: `${n.name}의 수를 받다가` });
  if (!r.ok && ans.qi === 'break') { if ((P.weapon || 0) >= 1 && P.weapon < 3 && P.R() < 0.3) { P.weapon--; i.say(P, '아끼던 병기에 금이 갔다. 예전 같지 않을 것이다.', 'ng'); } }
  if (bout && ans.armWin && r.ok) { bout.foeArm = true; n.maimed = '팔'; }
  if (bout && ans.arm && !r.ok && !bout.myArm) {
    bout.myArm = true;
    if (P.R() < 0.45) i.hurtMe(P, 2, { kind: '외상', part: (P.traits || []).some(t => t.n === '왼손잡이') ? '왼팔' : '오른팔', maim: true, merciless: /사|마/.test(n.t || ''), why: `${jo(n.name, '이', '가')} 팔 힘줄을 노려` });
    else i.say(P, '오른팔 힘줄이 끊어질 뻔했다. 팔이 저려 칼끝이 떨린다.', 'ng');
  }
  readGain(P, n, ans, r.ok, bout);
  return r.ok ? ans.up * (r.crit ? 1.4 : 1) : ans.dn * 0.7;
};

// 장면 밖 자동 싸움·마지막 한 수의 발현 문장
QC.flavor = function (P, n) {
  const lv = QC.lv(P), t = toolOfK(I().mainArt(P) && I().mainArt(P).def.k), nl = QC.npcLv(n);
  if (lv >= 5 && nl < 5) return `${ga(t[2])} 번뜩이자 ${jo(n.name, '의', '의')} 병기가 버티지 못했다.`;
  if (lv >= 3 && nl < 3) return `${ga(t[1])} 서너 걸음 밖에서 ${jo(n.name, '을', '를')} 갈랐다.`;
  return '';
};
// 기세로 마지막 한 수를 받는 선택지
QC.finalOpts = function (P, n) {
  const lv = QC.lv(P), nl = QC.npcLv(n), t = toolOfK(I().mainArt(P) && I().mainArt(P).def.k), C = [];
  if (lv >= 5) C.push([`${t[2]}에 모든 내력을 싣는다`, nl >= lv ? '같은 강기끼리, 내력이 갈라 준다' : '강기 앞에서 버틸 병기는 없다', 'fore', 'gang']);
  else if (lv >= 3) C.push([`${ul(t[1])} 한 줄기로 모아 날린다`, nl >= 5 ? '강기를 두른 상대에게는 막힐 것 같다' : '거리를 두고 끝낼 수 있다', 'fore', 'gi']);
  if (lv >= 5 && nl >= 3) C.push(['호신강기로 받고 되친다', '받아 내면 빈틈이 크다', 'fore', 'shield']);
  return C;
};
QC.finalDo = function (P, n, kind) {
  const i = I(), lv = QC.lv(P), nl = QC.npcLv(n), t = toolOfK(i.mainArt(P) && i.mainArt(P).def.k);
  const ratio = i.effQi(P) / Math.max(1, (i.REQQI[n.realm || 0] || 1) * 1.15), gap = nl - lv;
  const r = i.check(P, kind === 'shield' ? '정신력' : '발경', 52 + gap * 10, Math.max(-15, Math.min(15, (ratio - 1) * 20)));
  const L = {
    gang: [`${ga(t[2])} 한 자 넘게 뻗었다. ${jo(n.name, '의', '의')} 막음이 병기째 갈라졌다.`, `${ga(t[2])} 끝까지 뻗지 못하고 흩어졌다. 내력이 바닥을 드러냈다.`],
    gi: [`모은 ${ga(t[1])} 한 줄기로 날아가 ${jo(n.name, '의', '의')} 가슴께를 갈랐다.`, `${ga(t[1])} ${nl >= 5 ? '강기의 막에 부딪혀 흩어졌다' : '빗나가 뒤의 바위만 쪼갰다'}.`],
    shield: [`${jo(n.name, '의', '의')} 마지막 일격이 호신강기에 막혀 튕겼다. 그 반동으로 열린 품에 한 수를 넣었다.`, `호신강기가 깨지며 일격이 그대로 들어왔다.`],
  }[kind];
  i.say(P, r.ok ? L[0] : L[1], r.ok ? 'big' : 'ng');
  if (!r.ok && P.R() < 0.4) i.hurtMe(P, 1, { kind: '내상', why: `${I().J(n.name, '과와')} 기운을 맞부딪치다` }); // 이름 뒤 조사는 받침을 따른다(원장 L-A185)
  return r.ok ? (kind === 'gang' ? 1.5 : 1.3) : -1.0;
};

// 무공 화면 한 줄
QC.html = function (P) {
  const lv = QC.lv(P), m = I().mainArt(P), rl = realmLv(P.realm);
  const note = m && I().gIdx(m.def.g) < 3 && rl >= 3 ? ` <span class="mut">(주무공이 ${m.def.g}이라 기를 몸 밖으로 내보내지 못한다. 상승 이상 무공이어야 발출한다)</span>` : '';
  return `<div class="fm-r"><b>기의 발현</b> ${lv ? QC.lvName(P, lv) : '아직 없다'}${note}</div>${QC.attainments(P).length ? '<div class="fm-r"><b>경지의 이치</b> '+QC.attainments(P).join(' · ')+'</div>' : ''}`;
};
})(typeof window !== 'undefined' ? window : globalThis);
