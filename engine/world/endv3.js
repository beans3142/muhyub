// v3 엔딩(설계 9장): 생의 마지막 상태를 네 축으로 읽어 호와 문단을 짓는다.
//   자리: 이름 없음 / 한 고을·한 업의 이름 / 한 세력의 기둥 / 천하의 이름
//   행적: 협 / 중 / 사 / 마 (진영이 아니라 한 일에서 읽는다: 협행·약탈·청부·도륙·광증·성향)
//   소속의 끝: 끝까지 지킴 / 매이지 않거나 바르게 떠남 / 쫓김(배신·파문·배교·공적) / 세우거나 꺾음
//   곁: 이어 갈 사람이 남음(제자·자식·배우자) / 홀로 감
// 문단은 세 조각을 잇는다: 자리×행적(열여섯) + 소속의 끝×행적(열여섯) + 곁×자리(여덟). 네 축 조합 백스물여덟마다 다른 문단이 된다.
// 경지(화경·현경·생사경·등선)와 드문 결말(천하일통 등)은 축이 아니라 덮개다. 옛 엔딩 이름(LIFE.ending, 252개)은 덮개나 부제로 이어진다(END3.fromOld).
// 죽음은 마지막 줄이다. 회상 화면(큰일 서너 장면, 사람들의 뒷이야기, 업적 도장)과 공유 카드의 글도 여기서 만든다. 숫자는 쓰지 않는다.
(function (G) {
const LIFE = G.LIFE;
const E3 = LIFE.END3 = {};
const I = () => LIFE._in;
const J = (a, b) => LIFE.josa(a, b);
E3.SEATS = ['이름 없음', '한 고을·한 업의 이름', '한 세력의 기둥', '천하의 이름'];
E3.DEEDS = ['협', '중', '사', '마'];
E3.ENDS = ['끝까지 지킴', '바르게 떠남', '쫓김', '세우거나 꺾음'];
E3.SIDES = ['남은 사람이 있음', '홀로 감'];

// ---------- 축 읽기 ----------
function rankRatio(P) {
  const m = P.member; if (!m) return 0;
  const f = LIFE.facDef(m.fid), lad = f && I().ladderOf ? I().ladderOf(f) : null;
  return lad && lad.length > 1 ? (m.rank || 0) / (lad.length - 1) : 0;
}
function careerTop(P) { let t = -1; for (const c of G.CAREERS || []) { const v = P.flags['rung_' + c.id]; if (v != null && v > t) t = v; } return t; }
E3.seat = function (P) {
  const F = P.fameMax || 0, B = P.infamyMax || 0, lead = P.flags.leader && LIFE.facDef(P.flags.leader), men = (P.force ? P.force.men || 0 : 0) + (P.men || 0), ct = careerTop(P);
  if (P.flags.unified || P.flags.tianxiaWin || P.peak >= 7 || F >= 5e5 || B >= 5e5 || (lead && (lead.prestige || 0) >= 3)) return 3;
  if (lead || rankRatio(P) >= 0.6 || men >= 100 || ct >= 4 || F >= 5e4 || B >= 5e4 || P.peak >= 6) return 2;
  if (F >= 1000 || B >= 1000 || ct >= 2 || (P.member && (P.member.rank || 0) >= 2) || P.peak >= 3 || men >= 10) return 1;
  return 0;
};
E3.deed = function (P) {
  const d = P.deeds || {}, al = P.align || 0;
  const good = (d.협행 || 0) * 2 + (P.ach && P.ach.has('대협') ? 4 : 0) + (P.flags.daehyup ? 4 : 0);
  const bad = (d.약탈 || 0) * 2 + (d.청부 || 0) * 2 + (d.도둑질 || 0) + (d.비무살인 || 0) * 2 + (P.flags.turncoat != null ? 3 : 0);
  const mad = (d.도륙 || 0) * 3 + (P.flags.gwangma ? 6 : 0) + (P.flags.bloodYear && al < -30 ? 3 : 0);
  if (mad >= 6 || (al <= -60 && (P.infamyMax || 0) >= 5e4)) return 3;
  if (bad >= 4 || al <= -25 || ((P.infamyMax || 0) > (P.fameMax || 0) * 2 && (P.infamyMax || 0) >= 1000)) return 2;
  if (good >= 4 || al >= 35 || (al >= 15 && good >= 2)) return 0;
  return 1;
};
E3.endOf = function (P) {
  const fl = P.flags, H = fl.heat || {};
  if (P.force || fl.unified || fl.founded || (P.created || []).length && P.force) return 3;
  if (fl.gongjeok || (fl.apostate && P.year - fl.apostate.y < 20) || (fl.turncoat != null && P.year - fl.turncoat < 20) || Object.values(H).some(h => h && h.lv >= 3)) return 2;
  if (P.member && !['객경', '고용'].includes(P.member.kind)) return 0;
  // 죽는 해에 소속이 비워지는 길(전사·처형)이 있다. 지난해까지 몸담았고 떠난 기록이 없으면 끝까지 지킨 것이다
  const last = fl.memLast, left = (P.v3log || []).some(x => x.k === 'leave' && x.fid === last);
  if (last != null && !left && LIFE.facDef(last)) { P._exFac = P._exFac || last; return 0; }
  return 1;
};
E3.sideOf = function (P) {
  const l = (P.bonds || []).filter(b => b.alive !== false && !b.gone && (b.rels || []).some(r => ['제자', '자식', '배우자'].includes(r)));
  return l.length ? 0 : 1;
};

// ---------- 문단 조각 ----------
// {fac} 마지막 소속, {seat} 그 자리, {art} 손에 익은 무공
const S1 = [
  [ // 이름 없음
    ['이름 없는 의인', '세상은 이 사람의 이름을 적지 않았다. 다만 이 사람이 지나간 길목마다 한 번쯤 도움을 받은 이가 있었다.'],
    ['평범한 사람', '크게 이름을 얻지도, 크게 미움을 사지도 않았다. 강호의 바람이 지나가는 자리에서 제 몫의 날들을 살았다.'],
    ['뒷골목의 그림자', '이름은 남지 않았지만, 뒷골목에서 이 사람에게 빼앗기거나 맞은 이들은 그 얼굴을 기억했다.'],
    ['이름 없는 광인', '이름보다 핏자국이 먼저 남았다. 그 길을 지난 사람들은 무엇이 지나갔는지 끝내 알지 못했다.'],
  ],
  [ // 한 고을·한 업의 이름
    ['고을의 협객', '한 고을에서는 억울한 일이 생기면 이 사람을 먼저 찾았다. 큰 강호는 몰라도 그 고을은 이 사람을 알았다.'],
    ['한 업의 이름', '한 고을, 한 업에서 이름이 통했다. 큰 무림의 일보다 제 자리의 일을 끝까지 해냈다.'],
    ['악명 높은 흑도', '그 고을 사람들은 이 사람의 이름을 낮은 목소리로만 불렀다. 장사꾼들은 이 사람이 오는 날 문을 일찍 닫았다.'],
    ['고을을 떨게 한 마인', '한 고을이 이 사람의 이름에 떨었다. 아이들은 그 이름을 겁주는 말로 배웠다.'],
  ],
  [ // 한 세력의 기둥
    ['의로운 기둥', '{fac}의 기둥이었다. 자리를 지키되 자리로 사람을 누르지 않았다. 아랫사람들이 그 이름을 내세워 버텼다.'],
    ['한 세력의 기둥', '{fac}의 기둥이었다. 그 집의 일이 이 사람의 손을 거쳐 굴러갔다.'],
    ['흑도의 거두', '{fac}의 기둥이었다. 그 이름 아래에서 많은 것이 빼앗기고 많은 것이 거래되었다.'],
    ['마도의 거두', '{fac}의 기둥이었다. 이 사람이 움직이면 피가 먼저 흘렀다.'],
  ],
  [ // 천하의 이름
    ['천하의 대협', '천하가 그 이름을 알았다. 정파의 어른들도, 저잣거리 아이들도 이 사람의 이야기를 했다.'],
    ['천하가 아는 이름', '천하가 그 이름을 알았다. 좋다는 말과 무섭다는 말이 늘 함께 따라다녔다.'],
    ['천하의 효웅', '천하가 그 이름을 알았다. 미워하는 사람이 많았으나 무시하는 사람은 없었다.'],
    ['천하의 대마두', '천하가 그 이름을 두려워했다. 정파의 명숙들이 모일 때마다 이 사람을 어떻게 막을지 의논했다.'],
  ],
];
const S2 = [
  [ // 끝까지 지킴
    '마지막 날까지 {fac}에 몸담았다. 떠나라는 말에도, 떠나고 싶은 날에도 남았다.',
    '마지막 날까지 {fac}의 사람으로 살았다. 그 집이 기울 때도 오를 때도 자리를 지켰다.',
    '마지막 날까지 {fac}에 있었다. 그 집의 더러운 일까지 제 손으로 받아 냈다.',
    '마지막 날까지 {fac}에 있었다. 그 집의 이름은 이 사람의 피로 더 검어졌다.',
  ],
  [ // 매이지 않거나 바르게 떠남
    '어느 문에도 오래 매이지 않았다. 매이지 않았기에 부르는 곳이면 어디든 갔다.',
    '어느 문에도 오래 매이지 않았다. 갈 때는 인사를 하고 갔다.',
    '어느 문에도 오래 매이지 않았다. 이익이 다하면 미련 없이 등을 돌렸다.',
    '어느 문에도 오래 매이지 않았다. 매어 둘 수 있는 사람이 아니었다.',
  ],
  [ // 쫓김
    '옛 집에서 쫓기는 몸이 되었다. 그래도 지키겠다던 것을 버리지 않았다.',
    '옛 집에서 쫓기는 몸이 되었다. 쫓기는 날들이 남은 생의 절반이었다.',
    '옛 집을 배반하고 쫓기는 몸이 되었다. 뒤를 돌아볼 때마다 칼이 있었다.',
    '옛 집을 버리고 쫓기는 몸이 되었다. 쫓는 자들이 오히려 더 많이 죽었다.',
  ],
  [ // 세우거나 꺾음
    '제 손으로 무리를 세웠다. 갈 곳 없는 이들이 그 깃발 아래 모였다.',
    '제 손으로 무리를 세웠다. 그 무리가 이 사람의 이름보다 오래 남을지는 아무도 몰랐다.',
    '제 손으로 무리를 세웠다. 남의 것을 꺾어 제 것으로 만들었다.',
    '제 손으로 무리를 세웠다. 그 깃발이 오르는 곳마다 다른 깃발이 내려갔다.',
  ],
];
const S3 = [
  [ // 남은 사람이 있음: 자리 낮음 / 높음
    '그래도 곁에 남은 사람이 있었다. {heir} 그 이름을 이어 갔다.',
    '뒤를 이을 사람이 남았다. {heir} 그 자리와 이름을 받아 갔다.',
  ],
  [ // 홀로 감
    '곁에 남은 사람은 없었다. 혼자 와서 혼자 갔다.',
    '이름은 컸으나 곁에 남은 사람은 없었다. 그 자리는 남이 차지했다.',
  ],
];
// 죽음의 마지막 줄
const DEATH = [
  [/ascend/, '마지막에는 몸에 담기지 않는 기운이 하늘로 돌아갔다. 앉았던 자리에 옷 한 벌만 남았다.'],
  [/qi/, '마지막에는 제 안의 기운을 이기지 못했다. 주화입마였다.'],
  [/poison/, '마지막에는 독이 왔다. 누가 넣었는지는 오래 말이 엇갈렸다.'],
  [/war/, '마지막에는 전장에 있었다. 깃발과 함께 쓰러졌다.'],
  [/combat|duel/, '마지막에는 칼 앞에 섰다. 생사결이었다.'],
  [/exec/, '마지막에는 형장에 섰다.'],
  [/hunger|starv/, '마지막에는 굶주림이 칼보다 먼저 왔다.'],
  [/sick|ill|vein/, '마지막에는 병이 칼보다 먼저 왔다.'], // 병사에 굶주림을 함께 붙이지 않는다(원장 L-A466)
  [/age|old|^$/, '마지막에는 늙어 잠들 듯 갔다.'],
];
E3.deathLine = function (P) {
  const k = P.causeKind || '', c = P.cause || '';
  if (/처형|참수|사약|목이 베/.test(c)) return '마지막에는 형장에 섰다.';
  if (/덧나|도져|아물지/.test(c)) return '마지막에는 아물지 못한 상처가 덧났다. 칼은 이미 오래전에 지나간 뒤였다.'; // 상처가 덧나 죽은 생에 「생사결이었다」가 붙던 것(2026-12-24 고유선 기록)
  for (const [re, t] of DEATH) if (re.test(k)) return t;
  return '마지막에는 늙어 잠들 듯 갔다.';
};
// 덮개(경지·드문 결말). 옛 엔딩 이름 가운데 경지·천하 결말은 이 덮개로 살아남는다
E3.cover = function (P) {
  const fl = P.flags;
  if (fl.unified === '무림일통') return { k: 'rare', n: '무림일통', t: '무림을 하나로 묶었다.' };
  if (fl.unified === '천하패업') return { k: 'rare', n: '천하패업', t: '천하를 발아래 두었다.' };
  if (P.causeKind === 'ascend' || (P.peak >= 7 && P.enl >= 5 && P.age >= 90 && P.causeKind === 'age')) return { k: 'realm', n: '우화등선', t: '사람의 몸으로 갈 수 있는 끝까지 갔다.' };
  if (P.peak >= 8) return { k: 'realm', n: '생사경', t: '생과 사의 경계를 넘었다.' };
  if (fl.tianxiaWin && P.peak >= 7) return { k: 'rare', n: '천하제일인', t: '천하제일을 다투어 이겼다.' };
  if (P.peak >= 7) return { k: 'realm', n: '현경', t: '천하에 손꼽히는 경지에 닿았다.' };
  if (fl.talma) return { k: 'rare', n: '탈마', t: '마기의 고삐를 잡았다.' };
  if (P.peak >= 6) return { k: 'realm', n: '화경', t: '화경에 들었다.' };
  return null;
};
// 옛 엔딩 이름 → 새 체계에서의 자리(덮개·부제). 옛 기록은 그대로 두고, 새 화면에는 부제로 이어 붙인다
E3.MAP = [
  [/^(생사경|현경의 경지|화경의 고수|우화등선|무명의 절대고수)$/, 'cover'],
  [/^(무림일통의 맹주|천하를 발아래 둔 자|천하제일 전설|천하제일인|탈마)/, 'cover'],
  [/의 (장문인|가주|무림맹주|천마|녹림왕|개방 방주|하오문주|살막주|지휘사|국주|흑막의 수뇌|수장)$/, 'seat'],
  [/^(마도천하|무림지존|개파조사|세력의 주인|작은 세력의 주인|수하를 거느린 자|장로|일대종사)$/, 'seat'],
  [/(고수|무사|경지)$/, 'realm'],
  [/^(명진강호|명동일방|대협|협객|가면을 쓴 대협|가면이 벗겨진 자|대마두|흉명원양|광마|무림공적|복수귀)/, 'deed'],
  [/(우승자|명검의 주인|무공의 창시자|무공을 지은 자|보물 사냥꾼|천하를 누빈 자|은거기인|백세 장수)$/, 'feat'],
  [/^(주화입마|요절|비명횡사|의로 쓰러진 칼)$/, 'death'],
  [/(산적|표사의 일생|강호의 낭인|문파의 제자|범부의 일생|의 일생)$/, 'life'],
  [/./, 'career'],
];
E3.fromOld = function (name) { for (const [re, k] of E3.MAP) if (re.test(name || '')) return k; return 'career'; };

// ---------- 회상: 큰일 서너 장면 ----------
const BIG = [
  [/죽였|베었|숨통|목숨을 거두/, 9], [/스승.*(세상을 떠|죽|잃)|사부.*(세상을 떠|죽)/, 9], [/혼례|혼인|아내로|남편으로|백년해로/, 8],
  [/전쟁|대전|단천협/, 8], [/원수/, 8], [/파문|배교|배신|도망쳐|떠났다|하산/, 7], [/입문|제자가 되었|에 들었다|입방|입교|행동대원/, 7],
  [/장문인|방주|가주|교주|맹주|당주|장로|채주|국주|두목이 되/, 8], [/화경|현경|생사경|초절정|절정에 올랐|등선/, 7],
  [/우승|천하제일/, 6], [/세웠다|개파|창안/, 7], [/기연|비급/, 5], [/올랐다/, 3],
];
E3.scenes = function (P, n = 4) {
  const ev = (P.events || []).map((t, i) => { const m = String(t).match(/^(\d+)세(?:에|,)?\s*(.*)$/); return m ? { age: +m[1], t: m[2], i } : null; }).filter(Boolean);
  for (const e of ev) { e.w = 0; for (const [re, w] of BIG) if (re.test(e.t)) e.w = Math.max(e.w, w); if (/「[^」]+」(을|를)? ?(얻었|깊어졌)/.test(e.t)) e.w = Math.min(e.w, 1); }
  const pick = ev.filter(e => e.w >= 3).sort((a, b) => b.w - a.w || a.i - b.i);
  const out = [], seen = new Set();
  for (const e of pick) { const key = e.t.replace(/[^가-힣]/g, '').slice(0, 8); if (seen.has(key)) continue; seen.add(key); out.push(e); if (out.length >= n) break; }
  return out.sort((a, b) => a.i - b.i).map(e => ({ age: e.age, t: LIFE.numFix(`${LIFE.ageWord(e.age)}에 ${e.t.replace(/[.。]$/, '')}.`) }));
};

// ---------- 사람들의 뒷이야기 ----------
// 성미를 모르는 사람(옛 기록·이야기 속 인물)은 이름으로 고르게 나눈다. 모두 「중용」으로 몰리지 않게
const NATS = ['강직', '인선', '중용', '반골', '유아'];
const nat = n => LIFE.BOARD ? LIFE.BOARD.nature(n) : NATS[[...String((n && n.name) || '')].reduce((x, c) => x + c.charCodeAt(0), 0) % 5];
const bat = w => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; };
const EPI = {
  스승: {
    a: { 강직: '{n}은 내가 간 뒤에도 산문 앞 연무장에 섰다. 제자들 앞에서 내 이름은 꺼내지 않았지만, 내가 쓰던 목검은 버리지 않았다.', 인선: '{n}은 내 소식을 듣고 오래 말이 없었다고 한다. 그해 겨울, 내 몫의 제사상을 손수 차렸다.', 중용: '{n}은 내가 남긴 것들을 조용히 정리했다. 쓸 만한 것은 어린 제자들에게 나눠 주었다.', 반골: '{n}은 "먼저 가는 놈이 어디 있느냐"고 술잔을 던졌다고 한다. 그리고 그 술잔을 다시 주워 들었다.', 유아: '{n}은 사람들 앞에서 내가 제 가르침을 받은 사람이라고 오래 자랑했다.' },
    d: '{n}은 나보다 먼저 갔다. 그 가르침은 내 손에 남아 끝까지 함께했다.',
  },
  '옛 스승': { a: { _: '{n}과는 끝내 다시 마주 앉지 못했다. 내 부고를 들은 날, {n}은 문을 닫고 아무도 들이지 않았다고 한다.' }, d: '{n}과는 화해하지 못한 채 서로 다른 길에서 먼저 그가 갔다.' },
  배우자: {
    a: { 강직: '{n}은 나를 보내고도 집을 지켰다. 문간에 걸린 내 칼을 끝내 내리지 않았다.', 인선: '{n}은 나를 보낸 뒤 내가 돌보던 이웃들을 대신 챙겼다.', 중용: '{n}은 남은 살림을 추슬러 아이들을 길렀다. 내 이야기는 아이들이 묻기 전까지 하지 않았다.', 반골: '{n}은 장례 날 울지 않았다. 그날 밤 혼자 내 옷을 끌어안고 울었다.', 유아: '{n}은 내 이름이 걸린 집을 더 크게 꾸몄다. 손님이 오면 내 이야기부터 꺼냈다.' },
    d: '{n}은 나보다 먼저 갔다. 나는 그 무덤 곁에 묻어 달라고 했다.',
  },
  원수: {
    a: { 강직: '{n}은 내 부고를 듣고 칼을 내려놓았다. "끝을 못 봤군." 그 말뿐이었다.', 인선: '{n}은 내 부고를 듣고 향 하나를 피웠다고 한다. 원한도 사람이 살아 있을 때 일이었다.', 중용: '{n}은 내 부고를 듣고 장부에서 내 이름을 지웠다. 그것으로 끝이었다.', 반골: '{n}은 내 부고를 듣고 크게 웃었다. 웃음이 길어지다 끝내 술상을 엎었다.', 유아: '{n}은 내가 제 앞에서 무릎을 꿇었다고 떠들고 다녔다. 믿는 사람은 많지 않았다.' },
    d: '{n}과의 원한은 그가 먼저 땅에 묻히며 끝났다.',
  },
  의형제: {
    a: { 강직: '{n}은 해마다 내 무덤에 술을 부었다. 내 원수의 이름은 그 뒤로 강호에서 들리지 않았다.', 인선: '{n}은 내가 돌보던 이들을 제 식구처럼 거두었다.', 중용: '{n}은 내 몫으로 남은 빚과 은혜를 하나씩 갚고 다녔다.', 반골: '{n}은 장례에 오지 않았다. 대신 석 달 뒤, 내 무덤 앞에 빈 술병 하나가 놓여 있었다.', 유아: '{n}은 술자리마다 나와 함께한 날들을 부풀려 이야기했다. 들을수록 나는 더 대단한 사람이 되었다.' },
    d: '{n}은 나보다 먼저 갔다. 맺을 때 한 약속대로, 가는 날을 같이하지는 못했다.',
  },
  제자: {
    a: { 강직: '{n}은 내 무공을 그대로 지켜 가르쳤다. 한 초식도 바꾸지 않았다.', 인선: '{n}은 내 무공보다 내 말을 더 오래 기억했다. 어린 제자들에게 그 말을 먼저 가르쳤다.', 중용: '{n}은 내 무공을 다듬어 제 것으로 만들었다.', 반골: '{n}은 내 무공을 뒤집어 새 길을 냈다. 그것이 나를 넘는 방식이었다.', 유아: '{n}은 내 이름을 걸고 문하를 넓혔다.' },
    d: '{n}은 나보다 먼저 갔다. 가르친 사람이 제자를 묻는 일만큼 무거운 것은 없었다.',
  },
  자식: {
    a: { 강직: '{n}은 내 집과 이름을 지켰다.', 인선: '{n}은 내가 못다 한 일들을 조금씩 이어 갔다.', 중용: '{n}은 제 길을 갔다. 내 길과 같지 않았지만 그것으로 되었다.', 반골: '{n}은 내 이름을 등에 지지 않겠다고 했다. 그래도 내 칼은 가져갔다.', 유아: '{n}은 내 이름을 앞세워 제 자리를 넓혔다.' },
    d: '{n}은 나보다 먼저 갔다.',
  },
};
const EPI_ORDER = ['스승', '배우자', '원수', '의형제', '제자', '자식', '옛 스승'];
E3.epilogue = function (P, n = 5) {
  const out = [], used = new Set();
  for (const rel of EPI_ORDER) {
    const l = (P.bonds || []).filter(b => (b.rels || []).includes(rel) && !b.legend && b.name && !used.has(b))
      .sort((a, b) => (b.alive !== false) - (a.alive !== false) || (b.bond || 0) * (rel === '원수' ? -1 : 1) - (a.bond || 0) * (rel === '원수' ? -1 : 1) || (a.since ?? 0) - (b.since ?? 0));
    const b = l[0]; if (!b) continue; used.add(b);
    const T = EPI[rel], alive = b.alive !== false && !b.gone;
    let t = alive ? (T.a[nat(b)] || T.a._ || Object.values(T.a)[0]) : T.d;
    t = t.replace(/\{n\}([은는이가과와을를])?/g, (m, p) => p ? J(b.name, { 은: '은는', 는: '은는', 이: '이가', 가: '이가', 과: '과와', 와: '과와', 을: '을를', 를: '을를' }[p]) : b.name);
    out.push({ rel, name: b.name, t: LIFE.numFix(t), alive });
    if (out.length >= n) break;
  }
  return out;
};
// 업적 도장: 숫자 없는 이름만
E3.stamps = P => [...(P.ach || [])].filter(a => !/[0-9]/.test(a));

// ---------- 한데 모으기 ----------
function fill(P, s, heir) {
  const m = P.member && LIFE.facDef(P.member.fid), lf = P.flags.leader && LIFE.facDef(P.flags.leader), ex = !m && (P._exFac || P.flags.memLast) && LIFE.facDef(P._exFac || P.flags.memLast);
  const fac = (lf || m || ex || {}).n || '제 집';
  return s.replace(/\{fac\}([은는이가과와을를에])?/g, (x, p) => p ? (p === '에' ? fac + '에' : J(fac, { 은: '은는', 는: '은는', 이: '이가', 가: '이가', 과: '과와', 와: '과와', 을: '을를', 를: '을를' }[p])) : fac)
    .replace(/\{heir\}/g, heir ? `${heir.rel === '자식' ? '자식' : heir.rel === '배우자' ? '짝' : '제자'} ${J(heir.name, '이가')}` : '남은 이들이');
}
E3.make = function (P, old) {
  const ax = { seat: E3.seat(P), deed: E3.deed(P), end: E3.endOf(P), side: E3.sideOf(P) };
  const heir = (P.bonds || []).filter(b => b.alive !== false && !b.gone && (b.rels || []).some(r => ['제자', '자식', '배우자'].includes(r)))
    .sort((a, b) => ((b.rels.includes('자식') || b.rels.includes('제자')) - (a.rels.includes('자식') || a.rels.includes('제자'))) || (b.realm || 0) - (a.realm || 0))[0];
  const h = heir ? { name: heir.name, rel: heir.rels.includes('자식') ? '자식' : heir.rels.includes('제자') ? '제자' : '배우자' } : null;
  let [title, p1] = S1[ax.seat][ax.deed];
  { const lf = (P.flags.leader && LIFE.facDef(P.flags.leader)) || (P.member && LIFE.facDef(P.member.fid)) || ((P._exFac || P.flags.memLast) && LIFE.facDef(P._exFac || P.flags.memLast)); if (lf && lf.t === '마') { title = title.replace('흑도', '마도'); p1 = p1.replace('흑도', '마도'); }
    // 산채·수채 사람에게 「뒷골목」은 맞지 않는다(2026-12-24 고유선 기록: 수적 처녀가 「뒷골목의 그림자」)
    if (lf && lf.lad === 'bandit' && title === '뒷골목의 그림자') { const water = /수로|수채|해사|수적|십팔채|강/.test(lf.n || '') || /water|river|pier/.test(lf.kind || ''); title = water ? '물길의 그림자' : '산길의 그림자'; p1 = water ? '이름은 남지 않았지만, 그 물길을 오가던 뱃사람들은 이 사람의 얼굴을 기억했다.' : '이름은 남지 않았지만, 그 고갯길을 넘던 장사꾼들은 이 사람의 얼굴을 기억했다.'; } } // 마교 사람은 흑도가 아니라 마도다
  // 뒤를 이을 사람이 없어도 부모·스승·연인·벗이 살아 있으면 「혼자 와서 혼자 갔다」고 쓰지 않는다(2026-12-24 고유선·방소 기록)
  let s3 = S3[ax.side][ax.seat >= 2 ? 1 : 0];
  if (ax.side === 1) {
    const CLOSE = ['어머니', '아버지', '스승', '연인', '의형제', '형제자매', '벗', '오랜 벗'];
    const rk = x => { const k = CLOSE.findIndex(r => (x.rels || []).includes(r)); return k < 0 ? 99 : k; };
    const near = (P.bonds || []).filter(b => b.alive !== false && !b.gone && ((b.rels || []).some(r => CLOSE.includes(r)) || (b.bond || 0) >= 60))
      .sort((a, b) => rk(a) - rk(b))[0];
    if (near) { const rel = LIFE.relLabel ? String(LIFE.relLabel(P, near) || '').split(/[·,]/)[0] : ''; s3 = `뒤를 이을 사람은 남기지 못했다. 그래도 ${rel ? rel + ' ' : ''}${J(near.name, '이가')} 그 소식을 듣고 오래 말이 없었다.`; }
  }
  const para = [p1, S2[ax.end][ax.deed], s3].map(s => fill(P, s, h)).join(' ');
  const cover = E3.cover(P), death = E3.deathLine(P);
  const oldK = old && old.name ? E3.fromOld(old.name) : null;
  const sub = old && old.name && !['life', 'death'].includes(oldK) && !(cover && oldK === 'cover') ? old.name : null;
  return {
    axes: ax, key: `${ax.seat}${ax.deed}${ax.end}${ax.side}`,
    title: cover ? `${cover.n}, ${title}` : title, base: title, sub, cover,
    para: LIFE.numFix((cover ? cover.t + ' ' : '') + para), death,
    scenes: E3.scenes(P), people: E3.epilogue(P), stamps: E3.stamps(P),
  };
};
// 공유 카드의 회상 세 줄: 가장 무거운 장면 둘과 사람 하나
E3.cardLines = function (P, v) {
  v = v || P.end3 || E3.make(P, P.end);
  const l = v.scenes.slice().sort((a, b) => 0).slice(0, 2).map(x => x.t);
  if (v.people[0]) l.push(v.people[0].t);
  while (l.length < 3 && v.scenes[l.length]) l.push(v.scenes[l.length].t);
  return l.slice(0, 3);
};
E3.fightLine = function (P) {
  const f = P.bigFight; if (!f) return null;
  const R = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'];
  const win = /승/.test(f.stage) && f.stage !== '무승부', wild = !f.org && /(원숭이|호랑이|늑대|곰|멧돼지|뱀|이무기|독수리|산양|표범|여우|거북|지네|거미)$/.test(f.name) /* 짐승을 「일류 무인 흰 원숭이」라 하지 않는다 */, rw = wild ? '' : f.realm >= 4 ? `${R[Math.min(8, f.realm)]} 고수` : f.realm >= 1 ? `${R[f.realm]} 무인` : '무공 없는 사람', who = `${f.org ? f.org + '의 ' : ''}${rw} ${f.name}`.trim();
  const res = f.stage === '대승' ? '크게 이겼다' : f.stage === '신승' ? '간신히 이겼다' : win ? '이겼다' : /동귀어진/.test(f.stage) ? '함께 쓰러졌다' : f.stage === '무승부' ? '승부를 가리지 못했다' : '졌다';
  const body = win ? `${J(who, '과와')} ${f.spar ? '겨뤄' : '목숨을 걸고 싸워'} ${res}` : `${who}와의 ${f.spar ? '겨룸' : '목숨을 건 싸움'}${/함께/.test(res) ? ' 끝에' : '에서'} ${res}`.replace(/([가-힣])와의/, (m, c) => (c.charCodeAt(0) - 0xac00) % 28 ? c + '과의' : m); // 「싸워 졌다」는 말이 안 된다
  return LIFE.numFix(`${LIFE.ageWord(f.age)}, ${body}.${f.art ? ` 그날 쓴 무공은 「${f.art}」${bat(f.art) ? '이었다' : '였다'}.` : ''}`);
};
})(typeof window !== 'undefined' ? window : globalThis);
