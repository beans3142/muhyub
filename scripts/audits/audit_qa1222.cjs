// 2026-12-22 자동 삶 QA에서 기록 글로 잡히는 문제를 두 묶음의 생 기록에서 센다.
// 실행: node scripts/audits/audit_qa1222.cjs <생 기록 폴더> [다른 폴더 ...]
// 생 기록은 tests/qa/qa_auto_lives.cjs가 남긴 꼴이다. 같은 시드로 다시 돌린 기록과 회차 기록(artifacts/qa-auto/2026-12-22/lives)을 나란히 주면 전후를 비교할 수 있다.
// 글 기록에서 알 수 있는 것만 센다. 상태 칸이 없어 생기는 문제(거처, 식구의 생사, 몸의 부위)는 기록만으로는 다 잡지 못한다.
const fs = require('node:fs'), path = require('node:path');
const dirs = process.argv.slice(2);
if (!dirs.length) { console.error('생 기록 폴더를 주시오'); process.exit(1); }

// 플레이어가 보는 줄인가: 추적 줄과 머리 줄은 빼고, 「N월 [태그]」 머리는 떼어 낸다
const body = l => l.replace(/^\d+월 /, '').replace(/^\[(\w+)\] ?/, '').replace(/^\d+월 /, '');
const shown = l => !/^\[(trace|opts)\]/.test(l) && !/^== /.test(l) && !/^# /.test(l) && !/^(특성|가족)=/.test(l);
// 사용자가 괜찮다고 한 숫자: 「N성」 구결, 「N년 만에」 (2026-12-15)


// K11·K01 검사가 쓰는 표(src/engine/body·life의 갈래와 같게)
const partKey = p => /팔|어깨|손/.test(p || '') ? '팔' : /다리|무릎|발|정강이|종아리|허벅지/.test(p || '') ? '다리' : /얼굴|이마|뺨/.test(p || '') ? '얼굴' : '몸통';
const FEEL = [[/칼을 쥘 때 욱신|무얼 쥘 때 욱신|병기를 휘두르면 손끝|팔에 힘을 주면 손끝|팔을 들어 올리는 것조차/, '팔'], [/걸을 때 절뚝|경공을 펼치면 발이|혼자서는 서지도/, '다리'], [/숨을 깊이 쉬면 결린다|기를 끌어올리면 다친 자리가|돌아눕는 것조차/, '몸통'], [/얼굴이 부어|얼굴에 붕대|얼굴을 알아보기/, '얼굴']];
const TORSO = /(등|옆구리|갈비|배|가슴|허리)(?:에|을|를|이|가)?[^.!?"]{0,14}(칼이 박|칼을 맞|칼에 찔|베였|찔렸|찔려|화살이 박|화살을 맞|꿰뚫|창이 박|창에 찔)/;
const MAIM_TXT = [['외팔', /(?:내가|나는|나도) [^."]{0,12}(?:두 손을|두 손으로|양손으로|두 팔을)/], ['절름발이', /(?:산|계단|고개|언덕)(?:을|를) 뛰어올랐|나란히 산을 뛰어|단숨에 올랐다/], ['외다리', /뛰어올랐|달려갔다|단숨에 올랐다/], ['애꾸눈', /(?:내가|나는) [^."]{0,12}두 눈(?:을|으로)/]];
const HEAVY_PICK = /원정|앞장|선봉|출정|출전|토벌|쳐들어|산채 문|접수처|용봉지회|비무|도전한다|겨룬다|맞붙|칼을 뽑(?!지 않)|먼 길|길을 떠난다|따라나선다|추격한다|뒤쫓는다/;
const BONE_T = ['무골', '통뼈', '철골', '금강지체', '천무지체', '패왕지체', '검골지체', '마왕지체', '수행지체'];
const WIT_T = ['똑똑함', '오성 비범', '천재', '오성 천재', '일문지십', '천무지체'];

const CHECKS = {
  '숫자 노출': (L, ctx) => L.filter(x => shown(x.l) && x.i > 3).map(x => body(x.l)).filter(t => /\d/.test(t)),
  '시스템 말·판정 사유': (L) => L.filter(x => shown(x.l)).map(x => body(x.l)).filter(t => !/심판|판정한다|판정했다|판정은 판정|판정에 스미|판정이 공정|판정 좀/.test(t) && /면역력|\((?:하품|중품|상품|극품)\)|\([^)]{0,8}(?:이|가) 모자라서\)|판정|능력치/.test(t)),
  '노랫기척(소리 치환)': (L) => L.map(x => body(x.l)).filter(t => /(?:노랫|빗|뱃|종|물|웃음|울음|북|피리|바람|말|쇳|박수)기척/.test(t)),
  '타고난 흠을 새 부상처럼': (L) => {
    // 「다친 몸」 갈림목에 든 흠이 그 앞의 기록에 한 번도 나오지 않았으면 다친 일 없이 타고난 것이다
    const out = [];
    L.forEach((x, k) => { const m = /^\[ask\].*「다친 몸」 「([^」]+)」\. 예전처럼/.exec(x.l); if (!m) return;
      if (!L.slice(4, k).some(y => y.l.includes(m[1]))) out.push(body(x.l)); });
    return out;
  },
  '「의롭게」가 고른 잔인한 길': (L, ctx) => ctx.style !== '의롭게' ? [] : L.filter(x => /^\[opts\] /.test(x.l) && !/고를 수 있던 길/.test(x.l)).map(x => (x.l.match(/▸([^·]+)/) || [])[1] || '').filter(t => /끌고 간|노역에|팔아넘|숨통|목을 벤|매질|협박/.test(t) && !/비기게 끌고|앞으로 끌고|관아로 끌고|관아에 끌고|관선을 끌고|배를 끌고/.test(t)), // 비무를 비기게 끄는 것, 어른·관아에 넘기는 것은 잔인한 길이 아니다
  '「사람을 베지 않는 무인」과 살인': (L) => { const has = L.findIndex(x => /「사람을 베지 않는 무인」/.test(x.l)); if (has < 0) return []; return L.slice(has).map(x => body(x.l)).filter(t => /숨통을 끊|청부를 마쳤|목을 베었|베어 죽였|원수를 베었/.test(t)); },
  '원한을 내려놓은 뒤 복수귀': (L) => { const let_ = L.findIndex(x => /^(?:\d+월 )?\[(pick|act)\].*원한을 내려놓/.test(x.l)); if (let_ < 0) return []; return L.slice(let_).map(x => body(x.l)).filter(t => /「복수귀」/.test(t) && /얻었|붙었|원수만 생각/.test(t)); },
  '엔딩 「가장 오래 함께한 사람」이 피붙이': (L) => L.map(x => body(x.l)).filter(t => /가장 오래 함께한 사람.*(?:형제자매|아버지|어머니|아들|딸)로/.test(t)),

  // ── K11 몸 상태 기록(2026-12-25 더함) ──
  // 상처 줄의 자리와 아픈 곳이 다른 갈래(손목 상처에 「숨을 깊이 쉬면 결린다」)
  '상처 자리와 아픈 곳이 어긋남': (L) => L.map(x => body(x.l)).filter(t => { const m = /^(\S+?)에 (?:깊은 )?상처를 입었다/.exec(t); if (!m) return false; const k = partKey(m[1]); const f = FEEL.find(([re]) => re.test(t)); return f && f[1] !== k; }),
  // 장면 글은 등·옆구리를 찔렸다는데 몸 기록은 병으로 적음(06d 「등에 칼이 박혔지만」 → 「몸져누웠다」)
  '찔린 상처를 병으로 적음': (L) => L.filter((x, k) => /^(?:\d+월 )?\[ng\] (?:몸져누웠다|크게 앓았다|사경을 헤맸다)/.test(x.l) && L.slice(Math.max(0, k - 2), k).some(y => TORSO.test(body(y.l)))).map(x => body(x.l)),
  // 영구 흠을 얻은 뒤 결과 글이 멀쩡한 몸을 씀(07d 외팔 「내가 두 손을 내보였다」, 10c 절름발이 「산을 뛰어올랐는데」)
  '영구 흠을 결과 글이 잊음': (L, ctx) => { const out = []; for (const [n, re] of MAIM_TXT) { const born = (ctx.traits0 || '').split('·').includes(n) && !L.slice(4).some(x => x.l.includes(`「${n}」`)); const at = born ? 4 : L.findIndex((x, i) => i > 3 && x.l.includes(`「${n}」`)); if (at < 0) continue; L.slice(at + 1).filter(x => shown(x.l) && !/^\[opts\]/.test(x.l)).map(x => body(x.l)).forEach(t => { if (re.test(t)) out.push(t); }); } return out; },
  // 회복·출혈 특성을 지녔는데 상처 줄 어디에도 그 몸이 드러나지 않음(09c 빠른 회복, 11b 피가 잘 멎지 않음): 그런 생의 상처 줄 가운데 특성 글이 붙은 줄이 하나도 없으면 상처 줄 수를 센다
  '회복·출혈 특성이 상처 글에 없음': (L, ctx) => { const tr = (ctx.traits0 || '').split('·').filter(n => /^(빠른 회복|피가 잘 멎지 않음)$/.test(n)); if (!tr.length) return []; const w = L.map(x => body(x.l)).filter(t => /에 (?:깊은 )?상처를 입었다|상처가 남았다/.test(t)); if (!w.length || w.some(t => /빨리 아|아무는 게 남보다|딱지가 남보다|피가 좀처럼 멎지|피가 잘 멎지 않는/.test(t))) return []; return w; },
  // 주화입마로 내공을 잃거나 단전이 깨진 뒤 그 일이 글에서 사라짐: 잃은 일이 그 뒤 한 번도 말해지지 않으면 센다
  '주화입마·깨진 단전이 상태로 안 남음': (L) => { const at = L.findIndex(x => /^(?:\d+월 )?\[ng\] .*(?:내공의 절반을 잃었다|단전 한가운데서 부딪쳐 터졌다|단전을 깨뜨렸다)/.test(x.l)); if (at < 0) return []; const after = L.slice(at + 1).map(x => body(x.l)); if (after.some(t => /되찾았다|흩어진 기운|깨진 단전|단전이 깨진|잃은 내공|경지도 그날로 무너졌다/.test(t)) || /경지도 그날로 무너졌다|몇 해는 걸리겠다/.test(L[at].l)) return []; return [body(L[at].l)]; },
  // 배가 부른 달(다섯 달째부터)에 원정·싸움·대회 길을 고름
  '만삭에 원정·싸움을 고름': (L) => { const out = []; let carry = null; if (L.some(x => /사내아이로 태어났다/.test(x.l))) return out; /* 사내 생의 아이 소식은 아내 쪽 일이다 */ L.forEach(x => { const t = body(x.l);
      if (/경하드립니다\. 석 달이 채 안 되었습니다|이번에는 몸이 먼저 알았다/.test(t)) carry = { heavy: false };
      if (/진통이 왔다|아이가 먼저 나오려|배 속의 아이를 잃었다|(?:딸|아들)이었다\. 이름은|아이를 낳았다/.test(t)) carry = null; // 낳은 글이 진통 말 없이 올 때도 만삭은 끝난다
      if (carry && carry.heavy && /^\[opts\] /.test(x.l) && !/고를 수 있던 길/.test(x.l)) { const p = (x.l.match(/▸([^·]+)/) || [])[1] || ''; if (HEAVY_PICK.test(p)) out.push(p); }
      if (carry && /배가 무거워 먼 길은|배가 눈에 띄게 불렀다|배가 불러 오자/.test(t)) carry.heavy = true; });
    return out; },
  // ── K01 재능을 평하는 장면이 거꾸로 판정함 ──
  '재능을 거꾸로 평함': (L, ctx) => { const tr = (ctx.traits0 || '').split('·'), bone = tr.some(n => BONE_T.includes(n)), wit = tr.some(n => WIT_T.includes(n)); return L.map(x => body(x.l)).filter(t => (bone && /네 뼈로는 고생만|뼈는 평범하다|뼈가 아직 덜 여물|중턱에서 다리가 풀려 주저앉았다/.test(t)) || (wit && /남보다 늦다고 조급해하지|세 번을 보고도 손발이 따로|몇 번을 다시 해도 감이 오지 않았다/.test(t))); },
  // ── K01 단계로 더한 특성이 해 끝 줄·얻은 줄 말고는 글에 안 나옴(6절 「없음」) ──
  '더한 특성이 글에 안 보임': (L, ctx) => { const add = (ctx.added || '').split('·').filter(n => n && n !== '없음'); if (!add.length) return []; const t = L.filter(x => shown(x.l) && !/^\[(opts|ask)\]/.test(x.l)).map(x => body(x.l)).filter(t => !/깊어졌다|극에 달했다|을 얻었다|를 얻었다|타고났다|있다는 것을 그때 알았다|드러났다/.test(t) && !/^\d{4}년, /.test(t)); return add.every(n => !t.some(l => l.includes(`「${n}」`))) ? [add.join('·')] : []; },
};

// K04·K09·K17: 문구를 그해 실제 거처·식구 상태와 맞댄다. 상태는 qa_auto_lives.cjs가 해마다 남기는 `[trace] 상태=` 줄이다(2026-12-25)
// 줄마다 { l, st(그해 상태), left(그때까지 난 고을을 떠난 적), prev(지난해 고을) }를 붙여 준다
const withState = L => { let st = null, prev = null, left = false, year = null, yEnd = null; return L.map(x => {
  const y = /^== \d+세 \((\d+)\)/.exec(x.l); if (y) year = +y[1];
  // 「상태=」는 그해 끝, 「상태@=」는 갈림길을 묻던 때의 상태다. 지난해 고을(prev)은 해 끝 상태로만 넘긴다
  const m = /^\[trace\] 상태(@?)=(.*)$/.exec(x.l);
  if (m) { if (!m[1]) prev = yEnd ? yEnd.place : null; try { st = JSON.parse(m[2]); st.year = year; } catch (e) { st = null; } if (!m[1]) yEnd = st; if (st && st.birth && st.place !== st.birth) left = true; }
  return { ...x, st, left, prev, yEnd }; }); };
const KIN_REL = ['아버지', '어머니', '형제자매', '배우자', '자식'];
// 나와 한 고을에 사는 산 식구. 배우자·자식은 집 칸(home)이 옛 고을로 남는 일이 많아 떨어져 산다는 표시(apart)만 본다
const together = st => (st && st.kin || []).filter(k => k.alive && !k.cap && !k.apart && KIN_REL.includes(k.r) && (['배우자', '자식'].includes(k.r) ? (k.st ? k.st === '한집' : true) : (k.home == null || k.home === st.place)));
const parentAlive = (st, r) => (st && st.kin || []).some(k => k.r === r && k.alive);
const ask1 = x => /^\[ask\]/.test(x.l) || (shown(x.l) && !/\[opts\] 고를 수 있던 길|\[pick\]/.test(x.l));
const optLine = x => /^\[opts\]/.test(x.l);
const KIN_STATE = {
  'K04 고향 판정이 고을을 안 봄': (L) => withState(L).filter(x => x.st && shown(x.l) && ((/고향에서 세 해를 다시 살았다/.test(x.l) && x.st.place !== x.st.birth) || (/고향을 떠난 지 열다섯 해/.test(x.l) && x.st.place === x.st.birth))).map(x => body(x.l)),
  'K04 떠난 적 없는데 귀향 문구': (L) => withState(L).filter(x => x.st && ask1(x) && !x.left && /고향 마을은 많이 변해|오랜만에 고향|몇 해 만에 (?:고향|집)|고향 땅을 다시 밟|알아보지 못하는 고향|수십 년 만에 (?:고향|돌아)|고향에 돌아오니|고향 집 문을 다시/.test(x.l)).map(x => body(x.l)),
  'K04 한곳에 사는데 떠돌이 문구': (L) => withState(L).filter(x => x.st && ask1(x) && (x.st.jail || x.st.cap || (!x.left && x.prev === x.st.place)) && /혼자 다니는 꼴|발 닿는 대로 걸었다|객잔에서 객잔으로 옮겨 다녔다|봇짐 하나로 한 해를 떠돌았다|이해에는 강호를 떠돌았다|한 해를 길 위에서 보냈다/.test(x.l)).map(x => body(x.l)),
  // 한 해 끝에 붙는 살림 줄이라 그해 끝 상태(yEnd)와 맞댄다
  'K09 함께 사는 식구가 있는데 없다고 함': (L) => withState(L).filter(x => x.yEnd && shown(x.l) && /곁에 함께 사는 식구는 없었다|기다리는 식구 없이/.test(x.l) && together(x.yEnd).length).map(x => body(x.l)),
  'K09 함께 사는 식구 없이 식구를 전제': (L) => withState(L).filter(x => x.st && (optLine(x) || ask1(x)) && /식구를 데리고|가족을 데리고|식구부터 숨긴|식구들 얼굴을 하나하나|식구와 벗 곁에서|식구들을 깨워/.test(x.l) && !together(x.st).length).map(x => body(x.l)),
  'K09 남은 부모가 사는 집에 「빈 안방」': (L) => withState(L).filter(x => x.st && /^\[ask\].*「빈 안방」/.test(x.l) && (() => { const dead = /(아버지|어머니) /.exec(x.l.split('」')[1] || ''); const other = dead && (dead[1] === '아버지' ? '어머니' : '아버지'); const d = dead && x.st.kin.find(k => k.r === dead[1]); return other && x.st.kin.some(k => k.r === other && k.alive && !k.cap && !k.apart && (!d || k.home === d.home)); })()).map(x => body(x.l)),
  'K09 형제가 없는데 「형제들이 해마다」': (L) => withState(L).filter(x => x.st && shown(x.l) && /형제들이 해마다 한자리에/.test(x.l) && x.st.kin.filter(k => k.r === '형제자매' && k.alive).length < 2).map(x => body(x.l)),
  'K17 산 부모에게 무덤·기일·꿈': (L) => withState(L).filter(x => x.st && ask1(x) && (() => { const t = x.l.replace(/^\[ask\] \d+월 /, ''); const hit = (re, r) => re.test(t) && (r === '부모' ? parentAlive(x.st, '아버지') && parentAlive(x.st, '어머니') : parentAlive(x.st, r));
    // 남의 부모(「제 어머니」「그의 아버지」「네 아버지」)는 빼고, 어른이 나를 두고 하는 「네 아비」「네 어미」는 센다
    return hit(/「부모의 무덤」|(?<![제그저네] ?)부모님?의? ?(?:무덤|산소|기일)/, '부모') || hit(/네 아비 ?(?:무덤|산소|기일|가? ?꿈에)|(?<![제그저네의] ?)(?:아버지|아버님)의? ?(?:무덤|산소|기일)|(?<![제그저네의] ?)아버지가 꿈에/, '아버지') || hit(/네 어미 ?(?:무덤|산소|기일|가? ?꿈에)|(?<![제그저네의] ?)(?:어머니|어머님|엄마)의? ?(?:무덤|산소|기일)|엄마는 꿈에도|(?<![제그저네의] ?)어머니가 꿈에/, '어머니'); })() && /무덤|산소|기일|꿈에/.test(x.l)).map(x => body(x.l)),
  'K17 첫 기일 전에 「해마다」': (L) => withState(L).filter(x => x.st && ask1(x) && /해마다[^.。]{0,30}(?:기일|무덤|오시더이다)|(?:기일|무덤)[^.。]{0,30}해마다/.test(x.l) && (x.st.kin || []).filter(k => !k.alive && k.died != null && ['아버지', '어머니'].includes(k.r)).every(k => k.died >= (x.st.year || 0) - 1) && (x.st.kin || []).some(k => !k.alive && ['아버지', '어머니'].includes(k.r))).map(x => body(x.l)),
  'K17 산 짝을 「먼저 보냈다」': (L) => withState(L).filter(x => x.st && shown(x.l) && /짝을 먼저 보냈다|짝을 잃었다/.test(x.l) && (x.st.kin || []).some(k => k.r === '배우자' && k.alive)).map(x => body(x.l)),
};
Object.assign(CHECKS, KIN_STATE);

const tot = {};
for (const dir of dirs) {
  const res = {}, ex = {};
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/), L = raw.map((l, i) => ({ l, i }));
    const ctx = { style: ((raw[0] || '').match(/성향 (\S+)/) || [])[1], traits0: ((raw[2] || '').match(/^특성=(.*)/) || [])[1], added: ((raw[0] || '').match(/더한 특성 (.+?) · 성향/) || [])[1] };
    for (const [k, fn] of Object.entries(CHECKS)) {
      const hits = fn(L, ctx); if (!hits.length) continue;
      res[k] = res[k] || { lives: 0, lines: 0 }; res[k].lives++; res[k].lines += hits.length;
      (ex[k] = ex[k] || []).push(...(process.env.ALL ? hits : hits.slice(0, 1)).map(h => `${f.slice(0, 3)} ${h.slice(0, process.env.ALL ? 260 : 110)}`));
    }
  }
  tot[dir] = { res, ex };
}
for (const k of Object.keys(CHECKS)) {
  console.log(`## ${k}`);
  for (const dir of dirs) { const r = tot[dir].res[k] || { lives: 0, lines: 0 }; console.log(`  ${path.basename(path.dirname(dir))}/${path.basename(dir)}: ${r.lives}생 ${r.lines}줄`); for (const e of (tot[dir].ex[k] || []).slice(0, process.env.ALL ? 99 : 3)) console.log('    · ' + e); }
}
