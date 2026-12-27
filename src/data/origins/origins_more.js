// 출신 확장(12단계 보강, 2026-11-30): 출신 종류를 절반 넘게 늘린다(705 → 1,060 안팎).
// 지역마다 나오는 생업 16가지(×16지역)와 한 번만 있는 출신 99가지. 필드는 src/data/origins/origins.js와 같다.
// tag는 사건 가중치(엔진 tplWeight)와 숙명 fit에, saga는 숙명 배율에 쓰인다. birthFx.traits는 태생 특성 이름.
(function (G) {
const REG = ['하북', '하남', '산동', '산서', '섬서', '감숙', '사천', '호북', '호남', '강북', '강남', '안휘', '복건', '광동', '운남', '요동'];
// [id, 이름, 생업, 재산, 성향, 신분, tag, 숙명 배율]
const REGIONAL = [
  ['slashfarm', '화전민의 집', 'farm', 0, 0, '양민', ['산'], { hometown: 1.5 }],
  ['postrider', '역참 역졸의 집', 'military', 0, 0, '양민', ['떠돌이'], { escortFrame: 1.3 }],
  ['mill', '물방앗간 집', 'farm', 1, 0, '양민', [], {}],
  ['beekeeper', '벌치기 집', 'herb', 0, 0, '양민', ['산'], { doctor: 1.3 }],
  ['papermaker', '한지 뜨는 집', 'craft', 1, 0, '양민', [], { legacy: 1.3 }],
  ['inkmaker', '먹 만드는 집', 'craft', 1, 0, '양민', [], { legacy: 1.3 }],
  ['bamboo', '대나무 세공하는 집', 'craft', 0, 0, '양민', [], {}],
  ['strawshoe', '짚신 삼는 집', 'craft', 0, 0, '양민', [], { slave: 1.2 }],
  ['nightsoil', '똥지게꾼의 집', 'farm', 0, 0, '천민', ['떠돌이'], { slave: 1.5, hometown: 1.3 }],
  ['watercarrier', '물장수의 집', 'merchant', 0, 0, '양민', [], { merchant: 1.3 }],
  ['tiler', '기와장이 집', 'craft', 1, 0, '양민', [], {}],
  ['donkey', '나귀 몰이꾼의 집', 'merchant', 0, 0, '양민', ['떠돌이'], { escortFrame: 1.2 }],
  ['dyke', '둑 쌓는 인부의 집', 'farm', 0, 0, '양민', ['물'], { hometown: 1.4 }],
  ['dogbreeder', '사냥개 기르는 집', 'hunter', 0, 0, '양민', ['산'], {}],
  ['lacquer', '칠기 장인의 집', 'craft', 2, 0, '양민', [], { merchant: 1.2 }],
  ['tofu', '절 아랫마을 두부집', 'cook', 0, 3, '양민', ['불가'], { masterFoe: 1.2 }],
];
// [id, 이름, 가중치, 재산, 성향, 신분, 생업 또는 null, 무가 여부, tag, 숙명 배율, 소속(join) 또는 null]
const SINGLE = [
  // 불가·도가·민간 신앙
  ['nunnery', '암자 비구니가 거둔 아이', 2, 0, 5, '양민', null, false, ['불가', '고아'], { hiddenblood: 2 }],
  ['taoistcook', '도관 부엌데기의 아이', 2, 0, 3, '양민', 'cook', false, ['도가'], { masterFoe: 1.5 }],
  ['shrinekeeper', '산신당지기의 집', 2, 0, 0, '양민', 'mudang', false, ['산', '무당'], { hiddenblood: 1.5 }],
  ['fakepriest', '가짜 도사의 집', 2, 0, -8, '양민', 'fangshi', false, ['사술', '떠돌이'], { demonSpy: 1.3 }],
  ['talismanboy', '부적 파는 노도사에게 맡겨진 아이', 1.5, 0, 0, '양민', 'fangshi', false, ['도가', '고아'], { masterFoe: 1.5 }],
  ['drumhouse', '제단 장구잡이의 집', 2, 0, 0, '천민', 'mudang', false, ['무당', '떠돌이'], { hiddenblood: 1.2 }],
  ['astroclerk', '흠천감 말단 관원의 집', 1.5, 2, 5, '양민', 'fangshi', false, ['관부'], { legacy: 1.3 }],
  ['burntalchemy', '단약을 굽다 집을 태운 방사의 집', 1.5, 0, 0, '양민', 'fangshi', false, ['몰락'], { legacy: 1.5 }],
  ['templebell', '종지기 노승이 키운 아이', 1.5, 0, 5, '양민', null, false, ['불가', '고아'], { masterFoe: 2 }],
  ['incense', '향 만드는 집', 2, 1, 0, '양민', 'craft', false, ['불가'], {}],
  // 무가·무림 언저리
  ['dojoteacher', '시골 무관 사범의 집', 3, 1, 0, '양민', null, true, ['무관'], { rival: 2, brokenDantian: 1.5 }],
  ['retiredhead', '은퇴한 표두의 집', 2, 2, 0, '양민', null, true, ['표국', '은거'], { escortFrame: 3 }],
  ['fallenblade', '몰락한 검객의 외동', 2, 0, 0, '양민', null, true, ['몰락', '낭인'], { bloodfeud: 2, rival: 1.5 }],
  ['tinysect', '이름 없는 문파 장문인의 막내', 2, 1, 5, '양민', null, true, ['무관'], { brokenDantian: 2, bloodfeud: 1.5 }],
  ['exassassin', '손 씻은 살수의 숨겨진 아이', 1, 1, -10, '양민', null, true, ['살수', '비밀'], { hiddenblood: 3, demonSpy: 1.5 }],
  ['duelbook', '비무 도박판 주인의 집', 2, 3, -10, '양민', 'merchant', false, ['흑도', '도둑'], { rival: 2, merchant: 1.5 }],
  ['sparring', '무관 허드레꾼의 아이', 3, 0, 0, '양민', null, false, ['무관'], { rival: 1.8 }],
  ['weaponrack', '병기점 수리공의 집', 2, 1, 0, '양민', 'smith', false, [], { legacy: 1.3 }],
  ['woundhealer', '무림인을 꿰매 주는 돌팔이 집', 2, 1, 0, '양민', 'doctor', false, ['의가'], { doctor: 2 }],
  ['ronintavern', '낭인 객잔 안주인의 아이', 2, 1, -3, '양민', 'cook', false, ['객잔', '낭인'], { brotherhood: 2 }],
  ['duelwidow', '비무에서 죽은 무인의 유복자', 2, 0, 0, '양민', null, true, ['복수', '멸문'], { bloodfeud: 4 }],
  ['swordgrave', '검총(劍塚) 무덤지기의 집', 1, 0, 0, '양민', null, false, ['무덤', '은거'], { legacy: 3 }],
  ['hermitboy', '산속 기인의 심부름꾼', 1, 0, 0, '양민', null, false, ['은거', '산'], { masterFoe: 2.5, legacy: 1.5 }],
  ['escortcook', '표국 부엌의 아이', 3, 0, 0, '양민', 'cook', false, ['표국'], { escortFrame: 2.5 }],
  // 관부·사족
  ['magistrateson', '현령의 서자', 2, 3, 0, '사(士)', 'scholar', false, ['사생아', '관'], { hiddenblood: 2, betrothal: 1.5 }],
  ['clerkhouse', '아전의 집', 3, 2, -3, '양민', 'scholar', false, ['관'], { hometown: 1.3 }],
  ['failedscholar', '과거에 번번이 떨어진 선비의 집', 3, 0, 3, '사(士)', 'scholar', false, ['몰락'], { legacy: 1.5 }],
  ['imperialguard', '금군 하급 무관의 집', 2, 1, 0, '관원', 'military', true, ['관'], { rival: 1.3 }],
  ['bordercaptain', '변경 수비대장의 집', 2, 2, 0, '관원', 'military', true, ['변방', '관'], { hometown: 1.5, rival: 1.3 }],
  ['executioner', '관아 망나니의 집', 1.5, 1, -5, '천민', 'military', false, ['관'], { slave: 1.5 }],
  ['coroner', '검시 오작의 집', 1.5, 0, 0, '천민', 'doctor', false, ['관', '무덤'], { doctor: 1.5 }],
  ['granary', '관청 곳간지기의 집', 2, 1, -3, '양민', 'scholar', false, ['관'], { merchant: 1.3 }],
  ['exiledgeneral', '쫓겨난 장수의 집', 1.5, 1, 5, '양민', 'military', true, ['몰락', '변방'], { bloodfeud: 1.5, hiddenblood: 1.5 }],
  ['tutorhouse', '세가 가정교사의 집', 2, 1, 3, '사(士)', 'scholar', false, ['세가'], { betrothal: 2 }],
  // 상인·장인
  ['silkclerk', '비단 상단 서기의 집', 2, 2, 0, '양민', 'merchant', false, ['상인'], { merchant: 2 }],
  ['teahorse', '차마고도 마방의 집', 2, 1, 0, '양민', 'merchant', false, ['떠돌이', '새외'], { merchant: 2, escortFrame: 1.5 }],
  ['grainship', '조운선 선주의 집', 2, 3, 0, '양민', 'merchant', false, ['물', '상인'], { merchant: 2 }],
  ['saltsmuggle', '소금 밀매꾼의 집', 2, 1, -10, '양민', 'merchant', false, ['염방', '흑도'], { banditChild: 1.5, merchant: 1.5 }],
  ['moneyclerk', '전장(錢莊) 점원의 집', 2, 2, 0, '양민', 'merchant', false, ['상인'], { merchant: 2 }],
  ['appraiser', '경매장 감정사의 집', 1.5, 3, 0, '양민', 'merchant', false, ['상인', '흑점'], { legacy: 2 }],
  ['antique', '골동품 가게 집', 2, 2, -3, '양민', 'merchant', false, ['상인'], { legacy: 2 }],
  ['herbwholesale', '약재 도매상의 집', 2, 3, 0, '양민', 'merchant', false, ['약초', '상인'], { doctor: 1.5, merchant: 1.5 }],
  ['brewery', '술도가 머슴의 아이', 2, 0, 0, '양민', 'cook', false, [], {}],
  ['bowyer', '활 만드는 장인의 집', 2, 1, 0, '양민', 'craft', false, [], { rival: 1.2 }],
  ['jade', '옥 깎는 장인의 집', 2, 2, 0, '양민', 'craft', false, [], { legacy: 1.5 }],
  ['locksmith', '자물쇠 장인의 집', 2, 1, -3, '양민', 'craft', false, ['기관', '도둑'], { legacy: 1.5 }],
  ['lantern', '등롱 만드는 집', 2, 0, 0, '양민', 'craft', false, [], {}],
  ['shipwright', '배 만드는 목수의 집', 2, 1, 0, '양민', 'craft', false, ['물'], {}],
  ['pearl', '남해 진주 캐는 집', 2, 0, 0, '양민', 'fisher', false, ['물'], { merchant: 1.3 }],
  ['ricewine', '쌀 도정하는 집', 2, 1, 0, '양민', 'farm', false, [], {}],
  // 떠돌이·광대·하층
  ['blindmusician', '눈먼 퉁소 악사의 아이', 2, 0, 0, '천민', 'artist', false, ['떠돌이'], { hiddenblood: 1.3 }],
  ['puppeteer', '인형극패의 아이', 2, 0, 0, '천민', 'troupe', false, ['떠돌이'], { brotherhood: 1.5 }],
  ['ropewalker', '줄타기패에서 자란 아이', 2, 0, 0, '천민', 'troupe', false, ['떠돌이'], { rival: 1.3 }],
  ['conartist', '사기꾼 패거리의 아이', 2, 0, -15, '천민', 'thief', false, ['도둑', '흑도'], { banditChild: 1.5, demonSpy: 1.2 }],
  ['pickboss', '소매치기 두목의 양자', 2, 0, -12, '천민', 'thief', false, ['도둑', '고아'], { banditChild: 2 }],
  ['tombrobber', '도굴꾼의 집', 1.5, 1, -12, '천민', 'thief', false, ['무덤', '흑도'], { legacy: 3 }],
  ['horsethief', '말 도둑의 집', 1.5, 0, -10, '천민', 'thief', false, ['마적', '도둑'], { banditChild: 2 }],
  ['ferrywidow', '나루 과부의 아이', 2, 0, 0, '양민', 'fisher', false, ['물'], { hiddenblood: 1.5 }],
  ['washerwoman', '빨래품 파는 과부의 아이', 3, 0, 0, '양민', null, false, [], { hometown: 1.5 }],
  ['concubine', '첩의 자식', 3, 2, 0, '양민', null, false, ['사생아'], { hiddenblood: 2.5, betrothal: 1.5 }],
  ['debtgambler', '노름빚에 쫓기는 집', 3, 0, -5, '양민', null, false, ['빚', '도둑'], { slave: 2, merchant: 1.3 }],
  ['captivemother', '산적에게 붙잡혀 간 어미가 낳은 아이', 1.5, 0, -5, '천민', null, false, ['산적', '사생아'], { banditChild: 3, hiddenblood: 2 }],
  ['leper', '문둥이 마을에서 태어난 아이', 1, 0, 0, '천민', null, false, ['떠돌이'], { doctor: 2, slave: 1.5 }],
  ['exilecamp', '유배지에서 태어난 아이', 1.5, 0, 0, '천민', null, false, ['죄인', '변방'], { hiddenblood: 2, bloodfeud: 1.5 }],
  ['prisonborn', '옥에서 태어난 아이', 1, 0, -3, '천민', null, false, ['죄인'], { slave: 2, hiddenblood: 1.5 }],
  ['beggarking', '거지 왕초가 거둔 아이', 2, 0, -3, '천민', null, false, ['거지', '고아'], { brotherhood: 2 }],
  ['gravedigger2', '공동묘지 옆 움막의 아이', 1.5, 0, 0, '천민', null, false, ['무덤', '떠돌이'], { legacy: 1.5 }],
  ['falconer', '매 부리는 집', 1.5, 1, 0, '양민', 'hunter', false, ['산', '새외'], {}],
  ['snakecatcher', '뱀 잡는 땅꾼의 집', 2, 0, 0, '양민', 'herb', false, ['독', '산'], { doctor: 1.5 }],
  ['ratcatcher', '쥐잡이의 아이', 1.5, 0, 0, '천민', null, false, ['떠돌이'], {}],
  ['bathhouse', '목욕탕 때밀이의 집', 1.5, 0, 0, '천민', null, false, ['객잔'], {}],
  ['flowerboat', '꽃배 뱃사공의 아이', 1.5, 0, -3, '천민', 'artist', false, ['기루', '물'], { betrothal: 1.3 }],
  ['matchmaker', '중매쟁이 노파의 손주', 2, 0, 0, '양민', null, false, [], { betrothal: 2 }],
  ['midwifehelp', '산파 일을 돕던 집', 2, 0, 3, '양민', 'doctor', false, [], { doctor: 1.5 }],
  ['letterwriter', '장터 대서방(代書房)의 집', 2, 0, 0, '양민', 'scholar', false, [], { legacy: 1.3 }],
  // 변방·이민족
  ['miao', '묘족 마을', 2, 0, 0, '양민', 'herb', false, ['독', '새외'], { doctor: 1.5, demonSpy: 1.2 }],
  ['yi', '이족 산마을', 2, 0, 0, '양민', 'hunter', false, ['산', '새외'], { hometown: 1.5 }],
  ['huimerchant', '회족 상인의 집', 2, 2, 0, '양민', 'merchant', false, ['서역', '상인'], { merchant: 2 }],
  ['jurchen', '여진 사냥꾼의 집', 2, 0, 0, '양민', 'hunter', false, ['새외', '변방'], { rival: 1.3 }],
  ['tibetcaravan', '장족 대상의 아이', 1.5, 1, 0, '양민', 'merchant', false, ['새외', '불가'], { escortFrame: 1.5 }],
  ['koreanmerchant', '조선 홍삼 상인의 집', 1.5, 2, 0, '양민', 'merchant', false, ['새외', '상인'], { merchant: 1.8 }],
  ['wakouhalf', '왜구 포로가 낳은 아이', 1, 0, -5, '천민', null, false, ['새외', '사생아'], { hiddenblood: 2.5 }],
  ['persianhalf', '서역 상인의 혼혈 아이', 1, 2, 0, '양민', 'merchant', false, ['서역'], { hiddenblood: 2 }],
  ['oasis', '하서 회랑 오아시스 마을', 2, 0, 0, '양민', 'farm', false, ['새외', '변방'], { hometown: 1.5 }],
  ['salttea', '운남 차밭 일꾼의 집', 2, 0, 0, '양민', 'farm', false, [], { merchant: 1.3 }],
  ['brinewell', '사천 소금우물 일꾼의 집', 2, 0, 0, '양민', 'farm', false, ['염방'], { slave: 1.3 }],
  ['steppeslave', '초원에 끌려갔다 돌아온 집', 1, 0, 0, '양민', null, false, ['새외', '노비'], { slave: 2, bloodfeud: 1.5 }],
  ['frontierinn', '관문 앞 객잔의 아이', 2, 1, 0, '양민', 'cook', false, ['객잔', '변방'], { escortFrame: 1.5, brotherhood: 1.3 }],
  // 흑도·사도 언저리
  ['blackmarket', '흑점 심부름꾼의 아이', 2, 0, -10, '천민', 'thief', false, ['흑점', '흑도'], { demonSpy: 1.5, legacy: 1.3 }],
  ['loanshark', '고리대 수금꾼의 집', 2, 1, -12, '양민', 'merchant', false, ['흑도', '빚'], { merchant: 1.5 }],
  ['brothelguard', '기루 문지기의 아이', 2, 0, -5, '천민', null, true, ['기루', '흑도'], { brotherhood: 1.5 }],
  ['cultfamily', '사교 신도 집안', 1.5, 0, -15, '양민', null, false, ['사술', '마교'], { demonSpy: 3 }, null],
  ['poisonhouse', '독초 재배하는 집', 1.5, 1, -8, '양민', 'herb', false, ['독'], { doctor: 2, demonSpy: 1.3 }],
  ['riverwatch', '수로채 망꾼의 집', 2, 0, -8, '천민', 'fisher', false, ['수적', '물'], { banditChild: 2.5 }],
  ['banditcook', '산채 밥짓는 여인의 아이', 1.5, 0, -5, '천민', 'cook', false, ['산적'], { banditChild: 3 }],
  ['informant', '관아 끄나풀의 집', 2, 0, -5, '양민', null, false, ['하오', '관'], { demonSpy: 1.5, escortFrame: 1.2 }],
  // 몰락·사연
  ['burnedhouse', '불에 탄 큰집의 마지막 아이', 1.5, 0, 0, '양민', null, false, ['멸문', '몰락'], { bloodfeud: 3 }],
  ['swappedbaby', '산실에서 바뀐 아이', 1, 1, 0, '양민', null, false, ['사생아', '비밀'], { hiddenblood: 4 }],
  ['vowchild', '절에 바치기로 약속된 아이', 1.5, 0, 5, '양민', null, false, ['불가'], { masterFoe: 1.5, hiddenblood: 1.3 }],
  ['plaguesurvivor', '역병에 마을이 쓸려 간 뒤 살아남은 아이', 1.5, 0, 0, '양민', null, false, ['고아'], { doctor: 2.5, hometown: 1.5 }],
  ['floodorphan', '홍수에 떠내려온 아이', 1.5, 0, 0, '양민', null, false, ['물', '고아'], { hiddenblood: 2 }],
  ['divorced', '쫓겨난 며느리의 아이', 2, 0, 0, '양민', null, false, ['몰락'], { betrothal: 1.5, hometown: 1.3 }],
  ['twohouses', '두 집 살림하던 상인의 아이', 2, 2, -3, '양민', 'merchant', false, ['사생아', '상인'], { hiddenblood: 1.5, merchant: 1.5 }],
];
const out = [];
for (const [id, n, career, wealth, align, status, tag, saga] of REGIONAL)
  for (const r of REG) out.push({ id: `${id}_${r}`, n: `${r} ${n}`, w: 0.3, wealth, align, status, career, region: r, tag, saga });
for (const [id, n, w, wealth, align, status, career, martial, tag, saga, join] of SINGLE) {
  const o = { id: `om_${id}`, n, w, wealth, align, status, tag, saga };
  if (career) o.career = career; if (martial) o.martial = true; if (join) o.join = join;
  out.push(o);
}
G.ORIGINS_MORE = out;
for (const o of out) if (G.ORIGINS && !G.ORIGINS.some(x => x.id === o.id)) G.ORIGINS.push(o);
// ---------- 고급 태생·세력 출신 세분화(2026-12-07 사용자: 출신을 더 잘게, 교주의 자식·가주의 손주 같은 고급 태생과 이야기의 큰 출생처를 넣고, 어느 한 세력에 몰리지 않게) ----------
// 세력마다 직위 사다리(lad)에 맞춰 높은 자리의 혈육과 세력 안 생업 집안을 더한다. rank 1 이상이면 명문의 자제(src/engine/cultivation/talent.js isHeir)로 영약·후계 다툼 사건을 받는다.
// [이름 꼬리, 상대 가중치, 재산, 직책 단(null이면 소속만), 무가, 숙명 배율, tag, 조건(세력) , 생업]
const TOP = { nokrim: '총채주', river: '총채주', dongting18: '총채주', sado: '련주', mazei: '대두령', kuangfeng: '사주', haisha: '방주', dongying: '두령', dongyingro: '두령',
  merchants: '상단주', smithunion: '방주', qingbang: '방주', heidian: '흑점주', gaibang: '방주', escortunion: '총국주', league: '맹주', jinyiwei: '지휘사', jinjun: '통령', liushan: '총포두' };
const celibate = f => (f.rules || []).includes('혼인 금지');
const top = (f, d) => TOP[f.id] || d;
const HIGH = {
  sect: [
    ['장문인의 손주', 0.12, 4, 1, 1, { rival: 1.8, betrothal: 1.3 }, null, f => !celibate(f)],
    ['장문인의 속가 조카', 0.15, 3, 1, 1, { rival: 1.5 }, null, f => celibate(f)],
    ['태상장로의 손주', 0.12, 3, 1, 1, { legacy: 1.6 }, null, f => !celibate(f)],
    ['전대 장문인의 유복자', 0.05, 2, 1, 1, { masterFoe: 2, bloodfeud: 1.6 }, ['비밀'], f => !celibate(f)],
    ['문파 총관(집사)의 집', 0.5, 2, 0, 0, { legacy: 1.2 }],
    ['문파 의방 의원의 집', 0.4, 2, null, 0, { doctor: 1.6 }, ['의가'], null, 'doctor'],
    ['문파 병기고 장인의 집', 0.4, 1, null, 0, {}, null, null, 'smith'],
  ],
  clan: [
    ['가주의 맏손주', 0.12, 5, 1, 1, { rival: 2, betrothal: 1.5 }],
    ['가주의 막내 자식', 0.15, 5, 1, 1, { betrothal: 1.6 }],
    ['소가주의 자식', 0.15, 5, 1, 1, { rival: 1.6 }],
    ['원로의 손주', 0.3, 4, 1, 1, { legacy: 1.3 }],
    ['총관의 집', 0.5, 3, 0, 0, { merchant: 1.3 }],
    ['무사대주의 집', 0.5, 2, 0, 1, { brotherhood: 1.3 }],
    ['몰락한 방계의 마지막 자식', 0.3, 1, 0, 1, { bloodfeud: 1.4, hometown: 1.2 }, ['몰락']],
  ],
  league: [
    ['맹주의 자식', 0.05, 5, 2, 1, { rival: 2, betrothal: 1.5, demonSpy: 1.3 }],
    ['군사의 자식', 0.1, 4, 1, 0, { legacy: 1.3 }],
    ['대주의 집', 0.4, 3, 0, 1, {}],
  ],
  demon: [
    ['교주의 자식', 0.05, 5, 2, 1, { rival: 2, hiddenblood: 1.5 }, null, f => f.id !== 'demon'],
    ['부교주의 자식', 0.08, 5, 2, 1, { rival: 1.6 }],
    ['호법의 자식', 0.2, 4, 1, 1, { brotherhood: 1.3 }],
    ['신단에 바쳐져 길러진 아이', 0.6, 0, 0, 1, { slave: 1.6 }, ['고아']],
    ['의방(독방) 약사의 집', 0.4, 2, null, 0, { doctor: 1.5 }, ['독'], null, 'doctor'],
  ],
  bandit: [
    [f => `${top(f, '채주')}의 자식`, 0.08, 4, 2, 1, { banditChild: 2, rival: 1.5 }],
    ['부채주의 자식', 0.15, 3, 1, 1, { banditChild: 1.8 }],
    ['군사(책사)의 아이', 0.25, 2, 0, 0, { banditChild: 1.5 }],
    ['끌려와 자란 아이', 0.5, 0, 0, 1, { banditChild: 2.5, hiddenblood: 1.3 }, ['고아']],
  ],
  info: [
    [f => `${top(f, '문주')}의 자식`, 0.06, 4, 2, 0, { legacy: 1.3, demonSpy: 1.3 }],
    ['장로의 손주', 0.15, 3, 1, 0, {}],
    ['분타주의 집', 0.4, 2, 0, 0, {}],
  ],
  assassin: [
    ['막주의 혈육', 0.04, 3, 2, 1, { hiddenblood: 1.8 }, ['비밀']],
    ['살주의 자식', 0.12, 2, 1, 1, {}],
    ['살막에 팔려 온 아이', 0.5, 0, 0, 1, { slave: 1.8 }, ['고아', '살수']],
  ],
  shadow: [
    ['수뇌의 숨겨진 혈육', 0.05, 4, 2, 1, { hiddenblood: 2 }, ['비밀']],
    ['간부의 자식', 0.25, 3, 1, 1, {}],
    ['대대로 비밀 신도인 집', 0.6, 1, 0, 0, { demonSpy: 1.5 }, ['비밀']],
  ],
  guard: [
    [f => `${top(f, '지휘사')}의 자식`, 0.08, 4, 1, 1, { rival: 1.3 }, ['관']],
    ['천호의 자식', 0.3, 3, 0, 1, {}, ['관']],
    ['제독 태감의 양자', 0.06, 4, 1, 1, { demonSpy: 1.3 }, ['관'], f => ['dongchang', 'xichang'].includes(f.id)],
  ],
  beggar: [
    [f => `${top(f, '방주')}가 거둔 아이`, 0.06, 0, 1, 1, { brotherhood: 2 }, ['거지', '고아']],
    ['팔결 장로의 자식', 0.2, 0, 1, 1, { brotherhood: 1.5 }, ['거지']],
  ],
  escort: [
    ['총표두의 자식', 0.4, 3, 1, 1, { escortFrame: 1.8 }, ['표국']],
  ],
};
const T_ALIGN = { 정: 10, 중: 0, 관: 0, 사: -15, 마: -40, 암: -25 };
const HIGHER = [];
for (const f of G.FACTIONS || []) {
  const list = HIGH[f.lad]; if (!list) continue;
  const scale = Math.min(1.2, Math.sqrt((f.size || 100) / 1000)) * 0.45;
  list.forEach(([suf, w0, wealth, rank, martial, saga, tag, cond, career], i) => {
    if (cond && !cond(f)) return;
    const n = `${f.n} ${typeof suf === 'function' ? suf(f) : suf}`;
    const o = { id: `oh_${f.id}_${i}`, n, w: +(w0 * scale).toFixed(3), wealth, align: T_ALIGN[f.t] || 0, status: f.lad === 'guard' && rank !== null ? '관원' : '양민', join: [f.id], f: f.id, saga: saga || {} };
    if (rank !== null && rank !== undefined) o.rank = rank;
    if (martial) o.martial = 1;
    if (tag) o.tag = tag;
    if (career) o.career = career;
    HIGHER.push(o);
  });
}
// 이야기의 큰 출생처: 한 생의 줄거리를 끌고 갈 태생(숨은 핏줄·멸문·전대 고수의 유산·정마의 혼혈). 대개 본인은 모른다
// [id, 이름, 가중치, 재산, 성향, 신분, 생업, 무가, tag, 숙명 배율, 소속]
const STORY = [
  ['peerlessgrand', '전대 천하제일인의 손주', 0.15, 2, 10, '양민', null, true, ['비밀', '은거'], { legacy: 3, rival: 1.5 }],
  ['leaguehidden', '무림맹주의 숨겨진 자식', 0.1, 1, 5, '양민', null, false, ['사생아', '비밀'], { hiddenblood: 4, demonSpy: 1.3 }],
  ['jeongma', '정파 장문인과 마교 성녀 사이에서 난 아이', 0.08, 1, 0, '양민', null, true, ['사생아', '비밀', '마교'], { hiddenblood: 4, demonSpy: 2 }],
  ['lostdemon', '마교 교주가 잃어버린 아이', 0.06, 0, 0, '양민', null, false, ['비밀', '마교'], { hiddenblood: 5, demonSpy: 1.5 }],
  ['olddemonblood', '전대 천마의 숨겨진 핏줄', 0.04, 0, -10, '양민', null, false, ['비밀', '마교'], { hiddenblood: 4, legacy: 2 }],
  ['outlawchild', '무림 공적으로 몰려 죽은 고수의 자식', 0.3, 0, 5, '양민', null, true, ['복수', '비밀'], { bloodfeud: 3, masterFoe: 1.5 }],
  ['lastclan', '멸문한 명문세가의 마지막 직계', 0.25, 0, 10, '양민', null, true, ['멸문', '복수', '몰락'], { bloodfeud: 4, legacy: 1.5 }],
  ['betrayedhead', '배신으로 무너진 문파 장문인의 유복자', 0.15, 0, 10, '양민', null, true, ['멸문', '복수'], { bloodfeud: 3, masterFoe: 2 }],
  ['palacehidden', '황실 비빈이 궁 밖에서 몰래 낳은 아이', 0.06, 1, 0, '양민', null, false, ['비밀', '관', '사생아'], { hiddenblood: 4 }],
  ['richestheir', '천하제일 상단주의 외동', 0.12, 5, 0, '양민', 'merchant', false, ['상인'], { merchant: 3, betrothal: 1.5 }],
  ['lateborn', '은퇴한 천하오대고수의 늦둥이', 0.12, 2, 10, '양민', null, true, ['은거'], { legacy: 2.5, rival: 1.5 }],
  ['demonheadkid', '정파에 죽은 마두의 자식', 0.25, 0, -15, '양민', null, true, ['복수', '마교'], { bloodfeud: 3, demonSpy: 1.5 }],
  ['herobastard', '이름난 대협의 혼외자', 0.25, 1, 5, '양민', null, false, ['사생아'], { hiddenblood: 3 }],
  ['bloodchosen', '혈교 잔당이 점찍은 아이', 0.06, 0, -5, '양민', null, false, ['혈교', '비밀'], { demonSpy: 2, hiddenblood: 1.5 }],
  ['betrothedfall', '명문과 정혼 약조가 걸린 몰락 세가의 자식', 0.35, 1, 5, '양민', null, true, ['몰락'], { betrothal: 3 }],
  ['divinedocgrand', '천하제일 명의의 손주', 0.12, 3, 10, '양민', 'doctor', false, ['의가'], { doctor: 3 }],
  ['greatthief', '전설적인 대도(大盜)의 자식', 0.15, 1, -10, '양민', 'thief', true, ['도둑', '비밀'], { legacy: 2, banditChild: 1.5 }],
  ['assassinmother', '살수였던 어미가 숨어 낳은 아이', 0.2, 0, 0, '양민', null, false, ['살수', '비밀'], { hiddenblood: 2.5 }],
  ['archivist', '무림 비사를 기록하는 사관 집안', 0.15, 2, 5, '사(士)', 'scholar', false, ['비밀'], { legacy: 2 }],
  ['swornorphan', '의형제 맹세를 한 고수가 대신 기른 벗의 아이', 0.2, 1, 5, '양민', null, true, ['고아'], { brotherhood: 2.5, bloodfeud: 1.5 }],
  ['enemyhostage', '적 세력에 볼모로 보내진 명문의 아이', 0.08, 2, 0, '양민', null, true, ['비밀'], { hostage: 3, hiddenblood: 1.3 }],
];
for (const [id, n, w, wealth, align, status, career, martial, tag, saga, join] of STORY) {
  const o = { id: `os_${id}`, n, w, wealth, align, status, tag, saga };
  if (career) o.career = career; if (martial) o.martial = 1; if (join) o.join = join;
  HIGHER.push(o);
}
G.ORIGINS_HIGH = HIGHER;
if (G.ORIGINS) for (const o of HIGHER) if (!G.ORIGINS.some(x => x.id === o.id)) G.ORIGINS.push(o);

// ---------- 세력 출신 균형 ----------
// 성향(정·사·마·중·관·암)마다 출생 몫을 정하고, 같은 성향 안에서는 세력 규모를 0.6제곱으로 눌러 큰 문파가 혼자 몰아가지 않게 한다.
// 한 세력은 전체의 0.7%를 넘지 않는다. 세력 출신 안의 비율(속가·하인·직계 …)은 그대로 둔다. 무소속 출신 몫은 손대지 않는다.
const SHARE = { 정: 0.09, 사: 0.05, 마: 0.04, 중: 0.035, 관: 0.018, 암: 0.013 }, CAP = 0.007;
function balance(list) {
  const facOf = o => o.f || (o.join && o.join[0]);
  const fd = id => (G.FACTIONS || []).find(f => f.id === id);
  let free = 0; const byF = {};
  for (const o of list) { const d = facOf(o) && fd(facOf(o)); if (!d) { free += o.w; continue; } (byF[d.id] = byF[d.id] || { d, w: 0 }).w += o.w; }
  const total = free / (1 - Object.values(SHARE).reduce((a, b) => a + b, 0));
  const mul = {};
  for (const [t, sh] of Object.entries(SHARE)) {
    const fs = Object.values(byF).filter(x => x.d.t === t); if (!fs.length) continue;
    const rel = fs.map(x => Math.pow(x.w, 0.6)), rs = rel.reduce((a, b) => a + b, 0);
    fs.forEach((x, i) => { const want = Math.min(CAP * total, sh * total * rel[i] / rs); mul[x.d.id] = want / x.w; });
  }
  for (const o of list) { const id = facOf(o); if (mul[id]) o.w = +(o.w * mul[id]).toFixed(4); }
}
if (G.ORIGINS && G.FACTIONS) balance(G.ORIGINS);
})(typeof window !== 'undefined' ? window : globalThis);
