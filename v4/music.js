// 곡 선택은 화면에 있는 상태만 읽는다. 생애 상태·난수는 바꾸지 않는다.
(G => { 'use strict';
const V4 = G.V4 = G.V4 || {}, M = V4.music = {};
M.tracks = Object.freeze({
  '01_title': { label: "첫 화면", src: 'art/audio/bgm/01_title.ogg' },
  '02_new_life': { label: "새 인생 시작", src: 'art/audio/bgm/02_new_life.ogg' },
  '03_ending': { label: "결말", src: 'art/audio/bgm/03_ending.ogg' },
  '04_death': { label: "죽음", src: 'art/audio/bgm/04_death.ogg' },
  '05_village_day': { label: "작은 마을 낮", src: 'art/audio/bgm/05_village_day.ogg' },
  '06_market_day': { label: "큰 저잣거리 낮", src: 'art/audio/bgm/06_market_day.ogg' },
  '07_town_night': { label: "고을의 밤", src: 'art/audio/bgm/07_town_night.ogg' },
  '08_town_grim': { label: "흉흉한 고을", src: 'art/audio/bgm/08_town_grim.ogg' },
  '09_inn': { label: "객잔", src: 'art/audio/bgm/09_inn.ogg' },
  '10_gibang': { label: "기방", src: 'art/audio/bgm/10_gibang.ogg' },
  '11_yamen': { label: "관아와 옥", src: 'art/audio/bgm/11_yamen.ogg' },
  '12_home': { label: "우리 집", src: 'art/audio/bgm/12_home.ogg' },
  '13_sky_lanterns': { label: "정월 하늘등 밤", src: 'art/audio/bgm/13_sky_lanterns.ogg' },
  '14_water_lanterns': { label: "칠월 물등 밤", src: 'art/audio/bgm/14_water_lanterns.ogg' },
  '15_feast': { label: "잔치·혼례", src: 'art/audio/bgm/15_feast.ogg' },
  '16_rain': { label: "비", src: 'art/audio/bgm/16_rain.ogg' },
  '17_snow': { label: "눈", src: 'art/audio/bgm/17_snow.ogg' },
  '18_mountain_road': { label: "산길", src: 'art/audio/bgm/18_mountain_road.ogg' },
  '19_forest': { label: "숲", src: 'art/audio/bgm/19_forest.ogg' },
  '20_river': { label: "강과 나루", src: 'art/audio/bgm/20_river.ogg' },
  '21_sea': { label: "바다", src: 'art/audio/bgm/21_sea.ogg' },
  '22_desert': { label: "사막", src: 'art/audio/bgm/22_desert.ogg' },
  '23_steppe': { label: "초원·고원", src: 'art/audio/bgm/23_steppe.ogg' },
  '24_cave': { label: "동굴과 무덤", src: 'art/audio/bgm/24_cave.ogg' },
  '25_shaolin': { label: "소림", src: 'art/audio/bgm/25_shaolin.ogg' },
  '26_wudang': { label: "무당", src: 'art/audio/bgm/26_wudang.ogg' },
  '27_huashan': { label: "화산", src: 'art/audio/bgm/27_huashan.ogg' },
  '28_emei': { label: "아미", src: 'art/audio/bgm/28_emei.ogg' },
  '29_tang': { label: "사천당가", src: 'art/audio/bgm/29_tang.ogg' },
  '30_noble_clan': { label: "남궁세가와 명문 세가", src: 'art/audio/bgm/30_noble_clan.ogg' },
  '31_beggars': { label: "개방", src: 'art/audio/bgm/31_beggars.ogg' },
  '32_alliance': { label: "무림맹", src: 'art/audio/bgm/32_alliance.ogg' },
  '33_frontier_sword': { label: "변방 검문", src: 'art/audio/bgm/33_frontier_sword.ogg' },
  '34_sect_common': { label: "그 밖의 문파 공용", src: 'art/audio/bgm/34_sect_common.ogg' },
  '35_sado': { label: "사도련", src: 'art/audio/bgm/35_sado.ogg' },
  '36_bandits': { label: "녹림 산채", src: 'art/audio/bgm/36_bandits.ogg' },
  '37_river_pirates': { label: "장강 수로채", src: 'art/audio/bgm/37_river_pirates.ogg' },
  '38_underworld': { label: "하오문·흑점", src: 'art/audio/bgm/38_underworld.ogg' },
  '39_assassins': { label: "살수", src: 'art/audio/bgm/39_assassins.ogg' },
  '40_demonic_cult': { label: "천마신교", src: 'art/audio/bgm/40_demonic_cult.ogg' },
  '41_ice_palace': { label: "북해빙궁", src: 'art/audio/bgm/41_ice_palace.ogg' },
  '42_potala': { label: "포달랍궁", src: 'art/audio/bgm/42_potala.ogg' },
  '43_beast_palace': { label: "남만 야수궁", src: 'art/audio/bgm/43_beast_palace.ogg' },
  '44_sun_palace': { label: "대막 열사궁", src: 'art/audio/bgm/44_sun_palace.ogg' },
  '45_black_dragon': { label: "요동 흑룡궁", src: 'art/audio/bgm/45_black_dragon.ogg' },
  '46_romance': { label: "인연", src: 'art/audio/bgm/46_romance.ogg' },
  '47_farewell': { label: "이별·장례", src: 'art/audio/bgm/47_farewell.ogg' },
  '48_intrigue': { label: "음모", src: 'art/audio/bgm/48_intrigue.ogg' },
  '49_chase': { label: "쫓김", src: 'art/audio/bgm/49_chase.ogg' },
  '50_training': { label: "수련", src: 'art/audio/bgm/50_training.ogg' },
  '51_enlightenment': { label: "깨달음", src: 'art/audio/bgm/51_enlightenment.ogg' },
  '52_vengeance': { label: "원한", src: 'art/audio/bgm/52_vengeance.ogg' },
  '53_brawl': { label: "시비·잡졸", src: 'art/audio/bgm/53_brawl.ogg' },
  '54_duel': { label: "일대일 대결", src: 'art/audio/bgm/54_duel.ogg' },
  '55_tournament': { label: "비무 대회", src: 'art/audio/bgm/55_tournament.ogg' },
  '56_death_match': { label: "원수와 생사결", src: 'art/audio/bgm/56_death_match.ogg' },
  '57_demon_boss': { label: "마교 고수", src: 'art/audio/bgm/57_demon_boss.ogg' },
  '58_supreme_master': { label: "절대고수", src: 'art/audio/bgm/58_supreme_master.ogg' },
  '59_beast': { label: "짐승·영물", src: 'art/audio/bgm/59_beast.ogg' },
  '60_raid': { label: "산채 습격", src: 'art/audio/bgm/60_raid.ogg' },
  '61_war_eve': { label: "출정 전야", src: 'art/audio/bgm/61_war_eve.ogg' },
  '62_great_war': { label: "큰 전투", src: 'art/audio/bgm/62_great_war.ogg' },
  '63_losing_battle': { label: "밀리는 싸움", src: 'art/audio/bgm/63_losing_battle.ogg' },
  '64_final_battle': { label: "마지막 결전", src: 'art/audio/bgm/64_final_battle.ogg' },
  '65_aftermath': { label: "전쟁이 지나간 자리", src: 'art/audio/bgm/65_aftermath.ogg' },
});
const faction = f => {
  if (!f) return '';
  const id = f.id || '', n = f.n || '';
  const exact = {shaolin:'25_shaolin',wudang:'26_wudang',huashan:'27_huashan',emei:'28_emei',tang:'29_tang',gaibang:'31_beggars',beggars:'31_beggars',wulin:'32_alliance',murim:'32_alliance',kunlun:'33_frontier_sword',kongtong:'33_frontier_sword'};
  if (exact[id]) return exact[id];
  for (const [re,key] of [[/소림/,'25_shaolin'],[/무당/,'26_wudang'],[/화산/,'27_huashan'],[/아미/,'28_emei'],[/당가|당문/,'29_tang'],[/개방/,'31_beggars'],[/무림맹/,'32_alliance'],[/곤륜|공동|설산|기련/,'33_frontier_sword'],[/빙궁/,'41_ice_palace'],[/포달랍|포달라/,'42_potala'],[/야수궁/,'43_beast_palace'],[/열사궁|태양궁/,'44_sun_palace'],[/흑룡궁/,'45_black_dragon'],[/하오문|흑점/,'38_underworld'],[/살막|살수|은자회|암룡회/,'39_assassins'],[/천마|마교|천마신교|광명성교|혈교/,'40_demonic_cult'],[/사도련/,'35_sado'],[/수로|수채|십팔채|해사방/,'37_river_pirates'],[/녹림|산채|마적/,'36_bandits']]) if(re.test(n)) return key;
  if (f.lad === 'clan') return '30_noble_clan';
  if (f.lad === 'bandit') return '36_bandits';
  if (f.t === '마') return '40_demonic_cult';
  if (f.t === '관') return '11_yamen';
  if (f.t === '사' || f.t === '암') return '35_sado';
  return '34_sect_common';
};
M.faction = faction;
// text는 현재 표시 중인 사건/싸움의 글만 받는다. 과거 기록이나 선택지의 가정은 읽지 않는다.
M.select = s => {
  const t=s.text || '', title=s.title || '', b=s.combat;
  if(s.screen==='end') return '03_ending';
  if(s.screen==='life' && s.alive===false) return '04_death';
  if(s.screen==='intro') return '01_title';
  if(b){
    if(/마지막 결전|최후의 결전|천하의 운명/.test(t))return '64_final_battle';
    if(/패주|밀리는 싸움|성문이 무너|퇴각/.test(t))return '63_losing_battle';
    if(b.battle || /전쟁|공성|전장|대군|군세/.test(t))return '62_great_war';
    if(b.beast || /짐승|영물|맹수/.test(t))return '59_beast';
    if(/산채.*습격|산채.*토벌/.test(t))return '60_raid';
    if(b.realm>=6)return '58_supreme_master';
    if(b.demonic && b.realm>=3)return '57_demon_boss';
    if(/비무대회|비무 대회|무림대회|용봉/.test(t))return '55_tournament';
    if(b.lethal && (b.enemy || /원수|생사결|복수/.test(t)))return '56_death_match';
    if(b.mob || /시비|잡졸|불량배|왈패/.test(t))return '53_brawl';
    return '54_duel';
  }
  if(s.chase)return '49_chase';
  if(s.event){
    if(/패주|퇴각/.test(title))return '63_losing_battle';
    if(/결전/.test(title))return '64_final_battle';
    if(/진 앞의 겨룸|방어전/.test(title))return '62_great_war';
    if(/출정 준비|행군|척후/.test(title))return '61_war_eve';
    if(/논공|전후 수습/.test(title))return '65_aftermath';
    for(const [re,k] of [[/혼례|혼인식|잔치|연회/,'15_feast'],[/장례|문상|발인|이별|영결/,'47_farewell'],[/깨달음|돌파|경지에 올|반박귀진/,'51_enlightenment'],[/출정|출병|전야/,'61_war_eve'],[/전쟁이 끝|전란이 지나|폐허|전쟁의 상흔/,'65_aftermath'],[/음모|밀서|내통|첩자|배후/,'48_intrigue'],[/원한|복수|원수/,'52_vengeance'],[/연정|고백|혼약|사랑/,'46_romance'],[/수련|운기|폐관|가르침/,'50_training'],[/태어났|출생|새 인생/,'02_new_life']])if(re.test(t))return k;
  }
  if(s.inside){
    if(s.home)return '12_home';
    if(/객잔|여관|주루|주막|찻집/.test(s.inside))return '09_inn';
    if(/기루|기방|악방/.test(s.inside))return '10_gibang';
    if(/관아|감옥|옥$|포청/.test(s.inside))return '11_yamen';
  }
  if(s.faction)return faction(s.faction);
  if(s.inside)return s.night?'07_town_night':s.large?'06_market_day':'05_village_day';
  if(s.festival==='하늘등')return '13_sky_lanterns';
  if(s.festival==='물등')return '14_water_lanterns';
  if(s.weather==='비')return '16_rain';
  if(s.weather==='눈')return '17_snow';
  const land=s.terrain||'';
  if(/동굴|무덤|석굴|지하/.test(land))return '24_cave';
  if(/바다|해안|섬/.test(land))return '21_sea';
  if(/사막|모래|오아시스/.test(land))return '22_desert';
  if(/초원|고원/.test(land))return '23_steppe';
  if(s.road){
    if(/강|나루|물|호수|수향/.test(land)||s.boat)return '20_river';
    if(/숲|삼림|밀림/.test(land))return '19_forest';
    return '18_mountain_road';
  }
  if(/숲|삼림|밀림/.test(land))return '19_forest';
  if(/산|협곡/.test(land))return '18_mountain_road';
  if(/나루|물|강|호수/.test(s.placeType||''))return '20_river';
  if(s.grim)return '08_town_grim';
  if(s.night)return '07_town_night';
  if(s.newLife)return '02_new_life';
  return s.large?'06_market_day':'05_village_day';
};
})(typeof window !== 'undefined' ? window : globalThis);
