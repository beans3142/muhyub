// 출신 확장(12단계 보강, 2026-11-30): 출신 종류를 절반 넘게 늘린다(705 → 1,060 안팎).
// 지역마다 나오는 생업 16가지(×16지역)와 한 번만 있는 출신 99가지. 필드는 data/origins.js와 같다.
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
  ['drumhouse', '굿판 장구잡이의 집', 2, 0, 0, '천민', 'mudang', false, ['무당', '떠돌이'], { hiddenblood: 1.2 }],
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
})(typeof window !== 'undefined' ? window : globalThis);
