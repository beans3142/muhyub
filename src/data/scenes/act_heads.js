// 화면에 보이는 제목(2026-12-25 대개편 3-1). 갈래 이름(「동료의 빚」「소문」)은 엔진이 되풀이를 세고 자료를 찾는 열쇠로 그대로 두고,
// 화면과 기록에는 판마다 그 판의 본문에서 온 제목을 보인다. 바꿔 다는 곳은 src/engine/events/director.js DIR.show 한 곳이다.
//  ACT_HEADS[사건 id][판 id] = 제목 | c => 제목  (src/engine/events/act.js가 읽는다. {n} 같은 자리말을 쓸 수 있다. 판 자료에 head를 직접 적어도 된다)
//  ASK_HEADS[갈래 이름]     = (q, P, J) => 제목 | null  (엔진이 직접 묻는 물음. null이면 갈래 이름 그대로)
// 쓰는 법: 두 낱말에서 다섯 낱말. 본문 첫머리의 물건·사람·자리에서 짓는다. 줄거리를 미리 말하지 않는다. 숫자를 쓰지 않는다.
(function (G) {
'use strict';
G.ACT_HEADS = {
  // ---------- 후진 양성과 주고받기(src/data/scenes/act_mentor.js·act_teach.js·act_giving.js) ----------
  mt_guide: { foot: '옷자락에 닿지 않는 공격', breath: '갑자기 느려진 손', eyes: '두 번 통한 헛손질', form: '나무랄 데 없는 자세', fear: '담에 닿은 등', rush: '쉬지 않고 덤비는 {n}' },
  mt_again: { come: '다시 찾아온 {n}', dawn: '새벽 {yard}의 {n}' },
  mt_miss: { ask: '문을 닫고 앉은 {n}', night: '밤마다 나는 소리' },
  mt_pill: { fit: '간직해 둔 {pill}', strong: '향만 맡아도 어지러운 약', hurt: '욱신거리는 밤의 약함', old: '귀퉁이가 닳은 약봉지' },
  mt_first: { quick: '숨어서 흉내 낸 첫 동작', slow: '해가 진 뒤에 남은 제자' },
  mt_leave: { letter: '아랫고을 표국의 편지', home: '고향에서 온 심부름꾼', night: '고갯마루에 앉은 제자' },
  mt_heir: { two: '{a|과와} {b}', blood: '자식과 제자', only: '하나뿐인 이름' },
  mt_left: { pack: '보따리를 멘 {n}', duel: '저녁상 앞에서 일어선 {n}', side: '날마다 산 술' },
  mt_next: { hard: '새벽에 늦은 아이', soft: '창고 돈에 댄 손' },
  gv_give: { top: '창고 깊은 데 있던 함', arm: '{n} 앞에 놓은 병기', land: '이름을 적을 빈자리', money: '묵직한 돈주머니', pill: '{n} 앞에 연 약함', art: '{n}에게 해 보인 무공' },
  gv_use: { seed: '글씨 없는 간판', dice: '기둥에 묶인 {n}' },
  // ---------- 벗·동료·스승(src/data/scenes/act_bond.js) ----------
  bd_debt: { pawn: '저울에 오른 은팔찌', horse: '다릿목에서 쓰러진 말', surety: '문 앞에 걸린 솥', sale: '멍석 위의 살림살이', twice: '거위 알로 갚는 빚', attic: '다락에서 우는 쥐', fist: '쫓기는 돈놀이꾼' },
  bd_hurt: { door: '문짝에 실려 온 사람', swap: '붉게 젖은 답장', well: '분홍빛 두레박 물', again: '메고 온 쪽과 메인 쪽', smile: '문에 기대선 {n}', three: '왼손으로 뜨는 밥', purse: '전대부터 찾는 손', sorry: '비 오는 밤의 문틈' },
  bd_foe: { tablet: '무릎 위의 위패', sleeve: '빈 소매를 잡은 아이' },
  bd_ill: { cough: '약방의 외상장', chase: '담에 부딪힌 약사발' },
  bd_drink: { cups: '잔 셋, 사람 둘', song: '거위에게 쫓기던 날', scold: '주막 기둥과 싸운 스승', cost: '흙 묻은 술독', quiet: '엎어 둔 스승의 잔' },
  bd_credit: { belt: '가죽 허리띠의 임자', tiger: '국자를 든 이야기꾼', sleep: '방문 앞의 발소리', ledger: '먹이 마른 이름', shout: '버팀목을 댄 사람' },
  bd_seat: { bell: '새벽 종에 남은 두 이름', night: '바닥에 놓인 등롱', lot: '주먹에 쥔 젓가락', erase: '침 묻혀 지우는 이름', both: '맞잡은 종채' },
  bd_senior: { master: c => ['발목을 치는 지팡이', '또 멈춘 지팡이 소리', '검버섯 핀 손등'][Math.min(2, c.mem.length)], sib: c => ['목을 뺀 아이들', '어깨를 누르는 손가락', '멈춰 세운 내 차례'][Math.min(2, c.mem.length)] },
  bd_meet: { seat: '평상 끝의 자리', errand: '같은 날 온 두 부탁' },
  // ---------- 집과 피붙이(src/data/scenes/act_kin.js) ----------
  kin_sick: { chestnut: '매듭이 다른 밤 자루', hearth: '식은 아궁이', beans: '굴러떨어진 콩' },
  kin_death: { rope: '삼베 끈을 두른 아이', seat: '검은 줄이 그어진 겉봉', pair: '먼저 닿은 신 한 켤레' },
  kin_trial: { steward: '상 위의 곳간 열쇠', stone: '밤사이 걸어온 경계석' },
  kin_leave: { gate: '벽에 붙은 말미 이름', shoes: '작아진 새 신' },
  love_inlaw: { jar: '장독을 닦는 아침', ring: '패물전에 놓인 가락지' },
  // ---------- 정인과 식구(src/data/scenes/act_love.js) ----------
  love_road: { well: '벌써 찬 물통', ferry: '막배의 옆자리', mimic: '내 걸음을 흉내 내는 사람', block: '길 한복판의 {n}', wood: '문 앞에 쌓인 장작', count: '세어 둔 마주침', bill: '{n|이가} 내민 셈' },
  love_gift: { word: '떡집 앞에서 들은 말', cake: '콩을 뺀 떡' },
  love_moon: { lantern: '불 켜지 않은 등', snow: '팔이 하나뿐인 눈사람', beard: '수염 긴 노인이 앉은 자리', loud: '숨어 만나는 까닭', stool: '걸상을 메고 온 {n}', star: '이름을 틀린 별', wish: '갖고 싶은 것 말하기' },
  love_token: { post: '장승 옆의 보따리', sack: '이상하게 무거운 짐', horse: '말 앞을 막은 사람', route: '갈 길을 그린 종이' },
  home_back: { guest: '손님이라 부르는 아이', bolt: '바뀐 빗장' },
  home_row: { roof: '천장 밑의 대야', fish: '짜게 절인 생선', stone: '세 번째 숫돌', dish: '하루에 하나씩 주는 반찬', pillow: '날아온 베개', coin: '쌀독 밑의 빈자리', mime: '이웃들 앞의 흉내' },
  kid_grand: { near: '강보에 싸인 이름', far: '먹으로 찍은 작은 손' },
  kid_fever: { fever: '금세 마르는 수건', spots: '얼굴에 핀 꽃' },
  kid_match: { meet: '밥을 잘 먹는 사람', steps: '대문 밖의 발소리', roof: '사흘째 기와를 가는 손', alone: '맨바닥에 꿇은 손님' },
  old_face: { noodle: '국숫집의 맞은편 자리', bridge: '외나무다리 한가운데' },
  // ---------- 마음(src/data/scenes/act_heart.js) ----------
  love_row: { bandage: '받아 놓은 더운물', soup: '하얗게 굳은 국', pack: '풀려 있는 짐', poster: '다리미로 편 얼굴', plate: '날아온 그릇', list: '어긴 약속을 적은 종이', quiet: '웃지 않는 {n}' },
  love_night: { moon: '이불 밑에 넣은 칼', rain: '비에 꺼지는 등' },
  love_near: { wound: '자꾸 풀리는 매듭', offer: '모래 같은 밥', fever: '이마에 댄 이마', lamp: '어귀에 선 등불', prank: '장난을 그친 하루', fight: '나 대신 싸우고 온 {n}', mend: '저절로 고쳐진 물건', letter: '빨간 줄이 그어진 글', price: '팔아 버린 아끼던 것' },
  love_tempt: { old: '약방에서 마주친 {n}', rain: '비에 갇힌 객잔', feast: '또 옆자리에 앉은 사람' },
  love_found: { sleeve: '젖지 않은 쪽지', door: '돌아온 부채' },
  love_doubt: { glue: '손끝에 마른 풀', pin: '못 보던 물건' },
  love_bar: { gate: '풀지 않은 예물 매듭', field: '둑이 터진 논', roof: '담 밖에 쌓인 기와', cough: '빗장에 닿은 손' },
  love_carry: { first: '내 칼과 내 배', again: '볕에 널린 요' },
  love_bairn: { first: '배 위에 얹은 손', again: '하나 더 놓인 그릇' },
  // ---------- 사문과 수하(src/data/scenes/act_gate.js) ----------
  sib_errand: { name: '우리 옷을 입은 사내들', letter: '자루째 쌓인 서신' },
  sib_favor: { called: '저녁마다 켜지는 등불', passed: '연무장에 혼자 남은 밤' },
  men_pay: { pot: '물소리가 나는 죽', shoes: '마당에 늘어선 헌 신', bowl: '임자 없는 밥그릇' },
  // ---------- 혼약(src/data/scenes/act_vow.js) ----------
  vow_uxin: { wood: '자로 잰 듯한 장작', gift: '책 한 상자와 칼 한 자루' },
  vow_match: { river: '강에서 묶은 끈', coin: '이가 맞는 은전', debt: '빚 문서와 혼서', house: '집안 도장이 찍힌 글' },
  vow_cold: { line: '꺼진 건넌방 구들', knock: '벽 너머의 박자', door: '무를 널어 둔 문짝', line2: '방 앞에서 멈추는 걸음' },
  // ---------- 길동무(src/data/scenes/act_road.js) ----------
  trip_fork: { child: '두레박에 든 신 한 짝', rope: '큰 나무에 묶인 사내', cart: '뒤집힌 옹기 수레' },
  trip_broke: { purse: '엽전 다섯 닢과 단추', thief: '끈만 남은 전대' },
  trip_past: { debt: '상 위의 노름패', school: '뒤집어 맨 허리띠', fire: '얼굴에 들이댄 등불' },
  trip_saved: { dart: '목덜미의 바늘', fever: '겹겹이 덮인 겉옷', lost: '멀어지던 {n}의 등' },
  trip_name: { mine: '이야기꾼이 빼놓은 이름', theirs: '거저 싸 준 떡' },
  trip_duo: { foot: '밟힌 발등', back: '맞댄 등', name: '이름 없는 초식', more: '바둑판 위의 두 사람' },
  trip_flaw: { wine: '옆 상에 올라선 {n}', quick: '끊어진 삿갓 끈', fear: '이 부딪치는 소리', dream: '머리맡에 선 사람' },
  trip_over: { theirs: '거꾸로 밀려온 개울물', mine: '느리게 보인 칼' },
  trip_stay: { post: '이정표에 기댄 {n}', room: '남긴 저녁밥', cook: '맛없는 국', grave: '이름 없는 무덤', offer: '선금으로 받은 은자', winter: '산막에서 보낸 열흘' },
  trip_again: { plain: '사흘째 기다린 손님', hall: '조금 기운 현판', foe: '처음 보는 깃발', maim: '왼손으로 먹는 국수', home: '파 한 단과 아이 신' },
  road_ear: { bounty: '넘치게 부은 잔', ambush: '시키지 않은 이불', deal: '안주 접시 밑의 종이', danger: '맨발로 온 {n}' },
  // ---------- 고향·사형제·쫓기는 길(src/data/scenes/act_circle.js) ----------
  home_again: { bowl: '한 벌 더 놓인 수저', fence: '못을 입에 문 등', kid: '문을 연 낯선 아이', door: '붉어진 대문', fever: '등 뒤에 감춘 약사발' },
  old_friend: { name: '어릴 적 별명', debt: '손바닥의 흙구슬' },
  scout_hall: { line: '담 밑에서 지켜보던 {n}', spar: '연무장에서 던져 준 목검' },
  scout_elder: { tea: '{n}의 처소로 불려 간 날', gate: '누가 나를 맡을지 다툰 자리' },
  dae_win: { call: '사흘째 저녁의 부름', altar: '향로 앞의 영패' },
  dae_lose: { yard: '조사전 앞에서 불린 이름', table: '임명식 전날 들은 말' },
  dae_fault: { wine: '신을 손에 든 {n}', hurt: '끝이 갈라진 목검', book: '네모나게 부푼 품' },
  dae_teach: { step: '무릎에 덧댄 헝겊', small: '대숲에서 혼자 하는 초식' },
  dae_ask: { land: '방을 맴도는 {n}', boys: '목이 쉰 대제자', guest: '소매 밑의 부은 손목' },
  group_meet: { inn: '하나 남은 객잔 상', bridge: '한 사람 너비의 다리' },
  run_order: { post: '관문에 붙은 내 이름', inn: '밥그릇 밑의 종이쪽', ferry: '그림과 맞추는 얼굴들', friend: '골라 닫힌 문' },
  run_wanted: { nose: '코를 크게 그린 방', land: '한 번도 없던 생선', kid: '연이 될 종이' },
  run_hunt: { inn: '맞은편에 앉은 {n}', lane: '짖지 않는 개', night: '하나 많은 발소리', boat: '노를 놓은 사공' },
  old_drink: { jar: '삽을 들고 온 {n}', tea: '주막에서 시킨 차', silk: '국에 빠진 비단 소매', boat: '배가 끊긴 나루', feast: '남의 잔치 끝자리', scar: '서로 못 보던 흉터', roof: '지붕 위의 술병', letter: '첫 줄에서 막힌 서신' },
  sorry_come: { coat: '두드리지 않는 문', gate: '등을 떠미는 노부인', sword: '새벽에 내민 새 목검', coin: '상 위에 쌓은 은자', knee: '땅에 닿은 한쪽 무릎', elder: '방문 앞에서 까는 귤', kin: '옮겨 담은 고기', rain: '젖지 않은 책', dog: '문 앞을 지나는 네 번째 걸음' },
  // ---------- 앙금(src/data/scenes/act_grudge.js) ----------
  px_grudge: { shoe: '신기료장수 앞의 맨발', ferry: '막배의 마지막 자리', tofu: '두부 한 모를 든 골목', table: '뒤집힌 국밥 상', price: '이미 치른 찻값', paid: '마루에 걸터앉은 {n}', day: '비질해 둔 방앗간 마당', pears: '비탈을 굴러가는 배', letter: '접힌 자리가 해진 서신', stage: '나와 이름이 비슷한 악인', wait: '칼집에 걸린 칼', fumble: '손바닥에 적어 온 말', well: '우물에 비친 두 얼굴' },
  // ---------- 어린 날과 수련(src/data/scenes/act_clan.js·act_life.js·act_org.js·evl/sapa.js) ----------
  st_clan_feast: { split: '두 갈래로 나뉜 상', warm: '두 상을 오간 고기' },
  lf_first_fight: { top: '물에 던져진 팽이', sib: '빼앗긴 엿가락', mock: '집안을 두고 하는 말', girl: '집어 든 막대기', test: '내기에 건 물지게' },
  lf_village_master: { watch: '비에 갇힌 사랑방 손님', food: '보자기에 싼 주먹밥', copy: '헛간 뒤의 흉내', strong: '양손에 든 물동이', parent: '문간을 막은 {dad}' },
  sb_og_formation: { late: '반 박자 늦은 걸음', lead: '갓 들어온 다섯 아이', again: '다시 선 왼쪽 자리' },
  sb_og_hurt_peer: { ankle: '바닥에 주저앉은 {peer}', mine: '무거웠던 내 손', hide: '소매로 가린 손목' },
  sb_og_elder_eye: { dawn: '내일 새벽, 혼자', flaw: '손등을 친 칼등', side: '따로 차린 술상', again: '몇 해 만의 부름' },
  sp_tribute_short: { brush: '장부에 튄 피', usual: '올해도 놓인 궤짝' },
  // ---------- 엔진이 부르는 장면(src/data/scenes/act_deep.js 등) ----------
  px_comp: { pot: '솥뚜껑이 나온 보따리', lots: '제일 짧은 지푸라기', map: '이가 많은 객잔', stone: '이정표에 걸터앉은 {n}', behind: '물 한가운데서 멈춘 사람', again: '문 앞에 나온 신', ledger: '날마다 적은 공책' },
  px_compask: { smoke: '연기 없는 굴뚝', sib: '붉은 댕기와 푸른 댕기', debt: '오래 묵은 쌀 한 섬' },
  px_spare: { teeth: '부러진 이 하나', letter: '바람에 펴진 종이', proud: '부은 눈으로 보는 {n}', men: '한 걸음 물러난 무리', crowd: '멈춘 엿가위', foe: '오지 않는 비', water: '풀리지 않는 물주머니', beg: '신발 코를 붙든 손', quiet: '다시 들리는 새소리', x1: '눈을 뜬 채 누운 {n}', x2: '땅을 짚은 {n}', x3: '{n|이가} 중얼거린 이름', x4: '먼지 속에 앉은 {n}', k_mask: '대답 없는 복면', k_vial: '꽉 다문 입' },
  px_rumor: { cow: '고삐만 든 소 장수', scale: '부채만 한 비늘', bow: '활을 분지르는 사냥꾼', hoof: '한 토막에 한 푼인 이야기', map: '기름때 묻은 가죽 조각', digger: '밤마다 삽을 닦는 손님', elder: '늙은 사공의 옛이야기', stele: '처마에 널린 탁본', orphan: '표지 없는 책 한 권', burnt: '나들이 간다는 칼잡이들', light: '밤마다 솟는 푸른 빛', smith: '숫돌을 엎은 노인', goat: '멱살을 잡은 약초꾼들', granny: '의원 집 앞의 할머니', poster: '세 장이 다 다른 얼굴', barber: '손을 떠는 이발사', well: '우물에 뜬 돈 꾸러미', b1: '어제보다 커진 이야기', b2: '배를 기다리는 사람들', b3: '낮아진 옆 상의 목소리', b4: '늦게 온 편지 심부름꾼', b5: '칼 찬 사람이 반인 장날' },
  px_elixir: { warm: '손바닥 위의 환약', door: '방 앞에 선 {r}', soup: '한 점 더 오른 고기', knock: '문 긁는 소리', lamp: '등을 들고 온 {r}', box: '우물가에 내려놓은 함' },
  px_master: { light: '두 번 지나친 등불', roof: '기와 사이로 나온 얼굴', chess: '혼자 두는 바둑', medicine: '사발을 내민 사부', snow: '한 자리에만 깊은 발자국', old: '텃밭에서 허리를 편 스승', old2: '문을 연 새 제자', craft: '낮에 해 놓은 일', boss: '술병과 장부' },
  px_favor: { house: '방문을 닫고 하는 말', nephew: '비뚤게 쓴 갓', thug: '반쯤 닫힌 덧문', deed: '문서가 두 장인 땅', herb: '문지방에 선 채 하는 말', teacher: '내 손을 보는 아이' },
  px_crew: { cart: '삐걱거리는 헌 수레', salt: '갈대밭에 든 배 두 척', roof: '꺼지지 않는 아래 방의 불', scarf: '세 겹으로 감은 천', wheel: '소리가 나는 상자', banner: '깃대만 남은 아침', wall: '담에서 떨어진 그림자', rumor: '끝이 다른 두 소문', hill: '무덤 앞에 누운 노인' },
  px_confess: { wall: '담에 기댄 빈 병 둘', coin: '녹이 슨 동전 꾸러미', name: '엎어 놓은 술잔' },
  px_visit: { well: '두레박을 건지는 장대', letter: '두부 만드는 할머니', gate: '갈라진 두 길', bowl: '이 빠진 그릇', slow: '초식 하나에 세 해', second: '안주가 오지 않는 자리', rainy: '잔에 튀는 빗물', song: '날아든 남의 잔', table: '하나 더 놓인 밥그릇', roofg: '가지를 늘어뜨린 감나무', hair: '바늘귀를 비켜 가는 실', roofh: '지붕과 소', fence: '한 뼘 물려 쌓은 담' },
  px_force: { share: '네 토막 난 고기', blade: '횃불이 가득한 마당', book: '찢겨 나간 장부 한 장', gate: '밀리지 않는 대문', seed: '볍씨 한 자루', line: '빈 수레로 온 {a}', half: '종이에 그은 줄', three: '바구니에 든 이', toll: '밤사이 생긴 울타리' },
  px_offer: { offer: c => (c.spot != null ? ['국수에 손대지 않는 사람', '비 그친 다릿목 정자', '내 손을 보는 {who}', '배에 타지 않은 {who}', '길을 비키지 않는 {who}'] : ['{who|이가} 꺼낸 이야기', '먼저 치른 밥값', '앞 고을부터 따라온 {who}', '도중에 끊긴 말'])[c.spot != null ? c.spot : c.come || 0] },
  px_repay: { teacher: '{m|이라}는 이름' },
  px_threat: { come: c => ({ blood: '아우의 값을 물으러 온 {ld}', money: '손가락을 펴 보인 {ld}', test: '나를 훑어보는 {ld}' })[c.mo] || '문 앞에 선 {fac} 사람들' },
  px_trial: { gate: '{fac}에서 온 소식' },
  // 벽마다 제 글이 있다(src/engine/life.js BRK_WALL·BODY_WALL): 넘으려는 경지로 고른다
  px_wall: { wall: c => (c.a.bodyW ? { 1: '늦는 손과 늦는 발', 2: '어깨에서 끊기는 힘', 3: '초식과 초식 사이' } : { 1: '맴도는 한 줄기', 2: '등줄기의 막힌 혈', 3: '반 박자 늦은 기운', 4: '병기 끝에서 흩어지는 기운', 5: '저절로 나가는 기운', 6: '서로 밀어내는 세 단전', 7: '안과 밖의 경계', 8: '한 걸음 앞의 경계' })[(c.P.realm || 0) + 1] },
};
// ---------- 엔진이 직접 묻는 물음 ----------
const txt = q => String(q.text || '').replace(/<[^>]+>/g, '');
const W = f => (q, P, J) => { const n = (q.who || q.npc || q.gdFoe || {}).name; return n ? f(n, J, q) : null; }; // 상대의 이름으로
const T = (re, f) => (q, P, J) => { const m = txt(q).match(re); return m ? f(m[1], J, q) : null; };    // 본문에 나온 말로
const S = w => () => w;
const turn = (...l) => W((n, J) => { let h = 0; for (const ch of n) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return l[h % l.length](n, J); }); // 상대마다 다른 꼴로. 한 싸움 안에서는 그대로다
const DONO = [[/일격을 위해 기운을 모으는/, '느리게 보이는 일격'], [/목젖 한 치/, '소리를 잃은 순간'], [/장력이 가슴/, '맑아진 머릿속'], [/피가 눈으로/, '실처럼 가는 궤적']];
const GRUDGE = [[/꼭 닮은 뒷모습/, '인파 속의 닮은 뒷모습'], [/같은 목소리/, '나루에서 들린 목소리'], [/같은 차림/, '골목 끝의 낯익은 차림'], [/들먹이며/, '옆자리에서 들린 이름'], [/깃발을 단 수레/, '길을 비키라는 수레'], [/안주 삼는다/, '금이 간 찻잔']];
G.ASK_HEADS = {
  // 싸움: 상대와 자리로
  싸움: turn((n, J) => `${J(n, '과와')} 맞서다`, n => `길을 막은 ${n}`, (n, J) => `${J(n, '과와')} 마주 선 자리`), 결단: W(n => `${n} 앞에서 다지는 마음`), 난전: W((n, J) => `${J(n, '이가')} 이끄는 무리`),
  비무: W((n, J) => `${J(n, '과와')} 나누는 한 수`), 겨룸: W((n, J) => `${J(n, '과와')} 겨루는 자리`), '마지막 한 수': W(n => `${n}에게 남은 한 수`),
  '찾아온 칼': W(n => `칼을 들고 온 ${n}`), 원수: W(n => `원수 ${n}`), '원수와 마주 서다': W((n, J) => `다시 마주 선 ${n}`), '길목의 원수': W(n => `길목에 선 ${n}`), '다친 틈을 노린 자': W(n => `다친 틈을 노린 ${n}`),
  '현상금 사냥꾼': W(n => `현상금을 쫓는 ${n}`), '살려 보낸 자의 설욕': W(n => `돌아온 ${n}`), 추살대: W(n => `뒤를 따라붙은 ${n}`), '등 돌린 사람': W(n => `등 돌린 ${n}`), '되찾으러 온 칼': W(n => `되찾으러 온 ${n}`),
  '자리를 건 결투': W((n, J) => `${J(n, '과와')} 자리를 걸다`), '자리를 건 비무': W((n, J) => `${J(n, '과와')} 자리를 걸다`), '약속한 겨룸': W((n, J) => `${J(n, '과와')} 약속한 날`), '· 무공을 거두러 온 사람': T(/사람이 왔다\. (\S+?)[이가] 길을 막고/, n => `길을 막은 ${n}`),
  '산적의 습격': W(n => `말 위에서 외치는 ${n}`), '충성의 맹세': W(n => `무릎을 꿇은 ${n}`), 돈오: q => (DONO.find(x => x[0].test(txt(q))) || [])[1] || null,
  // 마음과 사람
  고백: (q, P, J) => { const n = (q.who || {}).name; return n ? [`${n}에게 하지 못한 말`, `${n} 앞에서 마른 입`, `${n}에게 건넬 한마디`][P.year % 3] : null; }, 청혼: (q, P, J) => { const n = (q.who || {}).name; return n ? [`${J(n, '과와')} 백년가약`, `${J(n, '과와')} 함께 살 날`, `${n}에게 꺼낼 혼인 이야기`][P.year % 3] : null; }, '눈에 들어온 사람': W(n => `자꾸 눈길이 가는 ${n}`), '찾아온 속마음': W(n => `길을 돌아서 온 ${n}`),
  '술자리의 손길': W(n => `${n}의 옆자리`), 앙갚음: W(n => `${n}의 앙갚음`), 몰락: W((n, J) => `${J(n, '이가')} 손댄 장부`), '돈을 빌리러 온 벗': W(n => `분 냄새가 나는 ${n}`), 빚: W(n => `빚쟁이에게 쫓기는 ${n}`), 텃세: W(n => `${n}의 텃세`), 신고식: W((n, J) => `${J(n, '이가')} 말하는 신고식`),
  '벗의 청': W(n => `벗 ${n}의 청`), '벗의 일': W(n => `벗의 일로 만난 ${n}`), '은인에게 안부': T(/^(\S+?)\. .*(?:만났다|처음)/, n => `${n}에게 전하는 안부`), '어른의 심부름': W((n, J) => `${J(n, '이가')} 맡긴 심부름`), '단골 객잔': W(n => `목소리를 낮춘 ${n}`),
  '제자의 하산': W(n => `한 사람 몫을 하는 ${n}`), '제자의 첫 초식': W(n => `${n}에게 줄 첫 초식`), '거둔 사람의 속내': W(n => `술자리 끝의 ${n}`), '참지 못하다': q => (GRUDGE.find(x => x[0].test(txt(q))) || [])[1] || null,
  // 소속의 일
  '교류 비무': T(/상대는 \S+?의 ([^.\s]+)\./, (n, J) => `${J(n, '과와')} 겨룰 비무대`), 사절: T(/^(\S+?)에 사절이/, (n, J) => `${J(n, '으로')} 가는 사절`), '손님 맞기': T(/^(\S+?)에서 손님이/, n => `${n}에서 온 손님`),
  상단: S('상단을 따라 나선 길'), 약방: S('장터에 내놓은 약재'), 전장: S('빚을 받으러 가는 길'), '무관 수강료': S('기초를 배우는 아이들'), '속가 기부': S('속가 집안의 자제'),
  강자존: W(n => `${n}의 자리`), '강자존: 도전받다': W((n, J) => `${J(n, '이가')} 부른 내 이름`), '강자존: 먼저 먹는 자': S('반만 온 겨울 보급'), '강자존: 빼앗기는 구결': S('마공 구결 한 장'), '강자존: 끌려온 사람들': S('지난번보다 긴 밧줄'), '대주 시험': W(n => `대주 ${n}의 띠`),
  // 세상과 살림
  무림대회: T(/^(?:\S+에서 이번 )?\S+ (\S+?)(?:에서 (?:세 해|또)| 무림대회에)/, n => `${n}에 선 비무대`), '벽 앞에서': T(/^(\S+?)에 오른 지/, n => `${n}에 머문 세월`), '간직한 영약': T(/「([^」]+)」/, n => `싸 두었던 「${n}」`), '중급 영약': T(/「([^」]+)」/, n => `「${n}」의 맑은 기운`), '실전이 고친 무공': T(/「([^」]+)」/, n => `책과 다른 「${n}」`),
  '큰 장사의 제안': q => { const m = txt(q).match(/"([^".]{2,14}?)입니다\./); return m ? m[1] : (q.who || {}).name ? `답을 기다리는 ${q.who.name}` : null; },
  돌림병: S('문을 걸어 잠근 집들'), '마을의 큰불': S('연기 너머의 외침'), 물난리: S('터진 둑'),
};
})(typeof window !== 'undefined' ? window : globalThis);
