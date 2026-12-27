"""Write the image prompts for the ver 2 cast.

Outputs:
  assets/prompts-v2-cast.md    one section per character, every prompt complete
  assets/prompts-v2-cast.json  historical prompt records: [{id, chat, prompt}]

Ids are V2_<name>_<stage>; stage k = child (10-15), y = young (16-34),
m = middle (35-54), o = old (55+).
Usage: python scripts/generators/gen_v2_cast_prompts.py
"""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

HEAD = ('Generate an image. Single full-body standing character illustration for a wuxia life-simulation game. '
        'Square canvas, character centered, whole body visible head to feet with clear margin above the head, '
        'fully transparent PNG background with alpha channel, no ground shadow, no text. ')
# 개정 4 block (assets/prompts-sample.md) without its fixed face line. That line gave every
# character the same narrow face; each character below has its own face instead.
STYLE = ('Art style: modern Korean action webtoon (murim genre) digital coloring. Bold black ink lineart with strong '
         'line-weight variation, thick at contours and thin inside; large hard-edged solid black shadow shapes (spot blacks) '
         'under the hair, jaw, neck and inside sleeves; high-contrast two-step cel shading with sharp shadow edges, no soft '
         'airbrush; subtle cool rim light along one side of the body. Glossy eye highlights, messy hair strands. Muted '
         'desaturated clothing colors with crisp fold lines. Not chibi, not Western cartoon, not painterly, not photorealistic. ')
NAMED = ('This is a major named character of the story, drawn as a new original person (not a variant of a stock face), '
         'with the specific face, body and age described. Draw plain or harsh features as they are; do not beautify unless stated. '
         'No petals, no sparkles, no blush, no cute smile. ')
LEADER = 'This is a supreme leader: commanding presence, dynamic confident pose, a distinctive signature hairstyle. '
FOLLOW = ('Same person as the previous image in this chat: keep only the face shape, eye shape, hair color and identifying marks. '
          'Draw a new body and a completely new outfit that fit this age and position; do not reuse the previous clothes. ')

# faction looks
F = {
    'hwasan': 'Mount Hua sect look: dark plum-red and off-white robes, a small plum-blossom emblem, a straight sword.',
    'namgung': 'Namgung clan look: slate-blue and silver brocade, a lightning-pattern emblem, a straight sword.',
    'wudang': 'Wudang Taoist look: grey-blue Taoist robes, hair in a topknot with a wooden pin, a straight sword.',
    'shaolin': 'Shaolin monk look: shaved head with nine small incense-burn dots, grey robe, ochre-red kasaya for senior monks, prayer beads.',
    'emei': 'Emei Buddhist nun look: shaved head or close-cropped hair under a grey cap, grey and pale ochre nun robes, prayer beads.',
    'beggar': 'Beggars Sect look: patched layered rags, knotted cloth bags at the waist, bare or wrapped feet, a bamboo staff.',
    'paeng': 'Hebei Paeng clan look: dark brown and rust-red martial robes, leather bracers, a heavy broad saber.',
    'dang': 'Sichuan Dang clan look: dark green and black close robes, leather gloves, many small pouches and needle cases.',
    'jegal': 'Zhuge clan look: refined scholar robes in ink-blue and grey, a feather or folding fan, calm bearing.',
    'cult': ('Demonic cult look: black and deep blood-red clothing, dark iron, a red flame emblem; menacing, cold or zealous eyes, '
             'no friendly smile.'),
    'black': 'Black-path underworld look: rough dark browns, faded black and dull red, leather, iron, patched cloth.',
    'guard': ('Imperial Embroidered Uniform Guard look: Ming official robe embroidered with a flying-fish pattern, black gauze official hat, '
              'a curved embroidered-spring saber, leather boots.'),
    'army': 'Imperial army look: Ming lamellar armor over a red war robe, helmet tucked under the arm or worn, a bow or spear.',
    'ronin': 'Wandering swordsman look: worn travel clothes, a bamboo hat on the back, cloth-wrapped sword, straw sandals.',
    'ice': 'North Sea Ice Palace look: white and pale ice-blue furs and silk, silver ornaments, frost-pale skin.',
    'desert': 'Desert palace look: layered sand-colored robes, a wrapped head scarf, a curved scimitar, sun-darkened skin.',
    'jungle': 'Southern jungle palace look: dark skin, tattooed arms, animal-hide and woven clothing, bone and tooth ornaments, a spear.',
    'lama': 'Tibetan lama look: maroon and saffron monk robes, shaved head, prayer beads, a vajra or prayer wheel.',
    'liaodong': 'Liaodong Black Dragon Palace look: Jurchen fur hat, black and dark-green fur-trimmed coat, a long saber, a recurve bow.',
}

# (key, ko header, sex, faction, leader?, identity, [(stage, age, year, situation_ko, description)])
C = [
 # ---------- full life ----------
 ('wisocheong', '위소청 (여 1493~1575, 화산 검존·15대 맹주)', 'woman', 'hwasan', False,
  'a long oval face, sharp upswept dark eyes, straight black brows, straight black hair, a thin pale scar along the left cheekbone',
  [('y', 24, 1517, '화산 삼대제자, 용봉지회 우승',
    'Lean and athletic, high ponytail with loose strands, fitted plum-red and off-white disciple robe, sword held low ready to draw, sharp confident gaze.'),
   ('m', 45, 1538, '15대 맹주이자 검존',
    'Tall and upright with a mature firmer build, hair in a high bun with one silver pin, a long off-white coat over a dark plum robe, a jade alliance-leader token at the waist, sword point resting on the ground, cool commanding expression.'),
   ('o', 75, 1568, '맹주에서 물러나 화산으로',
    'Thin and slightly bent but steady, long white hair tied low, a plain grey-white hermit robe, both hands on the pommel of a planted sword, a worn diary book tucked in the sash, quiet tired eyes.')]),
 ('namgunghyeon', '남궁현 (남 1494~1591, 남궁 가주·뇌존·16대 맹주)', 'man', 'namgung', False,
  'a square jaw, thick straight brows, proud narrow eyes, a strong straight nose, black hair',
  [('y', 23, 1517, '남궁세가 후계, 용봉지회 준우승',
    'Broad-shouldered young heir, hair half-up under a small silver crown piece, rich slate-blue brocade with silver trim, sword drawn at his side, proud tight-lipped look.'),
   ('m', 44, 1538, '남궁 가주, 뇌왕',
    'Heavier and powerful, short trimmed beard, the clan head\'s deep blue robe with silver thunder embroidery and a short cape, wide stance, sword raised across the body.'),
   ('o', 74, 1568, '16대 맹주',
    'Stout old man with a grey beard and grey topknot, the alliance leader\'s long dark blue robe, still proud chin, one hand on the sword hilt, the other behind his back.')]),
 ('guyangcheok', '구양척 (남 1500~1576, 혈랑문 문주·혈존)', 'man', 'black', False,
  'a gaunt wolfish face, narrow yellowish eyes, a notched left ear, wild black hair',
  [('y', 27, 1527, '혈랑문 고수, 장강 전선',
    'Wiry and fast, wild hair tied back roughly, a wolf-fur collar, blood-red sash over dark leather, twin curved sabers held low, hungry grin.'),
   ('m', 38, 1538, '혈랑문 문주, 혈존',
    'Hard-muscled, long wild mane tied with a red cord, a grey wolf-pelt mantle with the head over one shoulder, black and blood-red outfit, a heavy saber resting on the shoulder, predatory smile.'),
   ('o', 70, 1570, '늙은 혈존',
    'Lean and sinewy old man, wild grey mane, deep lines, a faded wolf-pelt cloak, sheathed saber in hand, still sharp dangerous eyes.')]),
 ('noecheonbung', '뇌천붕 (남 1498~1566, 흑수방 방주·패왕)', 'man', 'black', False,
  'a huge frame, a broad round face, bushy eyebrows, laugh lines, sides of the head shaved with a thick topknot',
  [('y', 29, 1527, '흑수방 고수, 장강 전선',
    'Huge young brawler, bare muscular arms, dark teal and black river-gang clothes, rope belt, a heavy iron glaive with an oar-shaped blade, loud grin.'),
   ('m', 40, 1538, '흑수방 방주, 패왕',
    'Massive, an open dark coat with wave embroidery over a bare chest, gold rings on the fingers, glaive planted beside him, laughing with head thrown back.'),
   ('o', 64, 1562, '장강을 쥔 사파 최대 세력',
    'Heavy old man with a grey topknot, a fur-lined dark coat, a sallow sick complexion, leaning on the glaive like a staff, still grand and laughing.')]),
 ('wongak', '원각 (남 1500~1588, 소림 방장)', 'man', 'shaolin', False,
  'a long face, heavy-lidded calm eyes, large earlobes, a thin mouth',
  [('y', 30, 1530, '동관에 가지 못하고 소림의 아이들을 지키는 젊은 승려',
    'Lean young monk in a plain grey robe, a wooden staff, standing protectively with one arm out, worried face.'),
   ('m', 50, 1550, '소림 방장, 화경',
    'Solid and composed, an ochre-red kasaya over grey, long prayer beads, a monk staff with rings, serene firm expression.'),
   ('o', 80, 1580, '늙은 방장',
    'Thin old monk with long white eyebrows, frail but straight, kasaya, beads in one hand, the other raised in a blessing.')]),
 ('hyeokcheongi', '혁천기 (남 1505~1571, 13대 교주)', 'man', 'cult', True,
  'a pale narrow face, cold silver-grey eyes, thin lips, black hair with one white streak',
  [('y', 26, 1531, '천산이 무너질 때 빠져나온 교주의 손자',
    'Torn and dirty black clothes, bandaged forearm, a cracked saber, hair loose and wild, cold hate in the eyes.'),
   ('m', 47, 1552, '13대 교주, 봉인을 푼다',
    'Tall, long black hair loose under a black iron crown, a black and blood-red leader robe with a flame emblem and a long cape, dark veins creeping over the hands, one hand raised commandingly.'),
   ('o', 64, 1569, '금지된 마공에 몸이 상한 교주',
    'Emaciated and hollow-cheeked, dark cracked veins on face and neck, thin white hair, the same leader regalia hanging loose on him, still terrifying stare.')]),
 ('hwangboyeol', '황보열 (남 1488~1571, 금의위 도지휘사·관존)', 'man', 'guard', False,
  'a square stern face, a scar across the chin, a thick moustache, deep-set eyes',
  [('y', 30, 1518, '금의위 지휘사',
    'Fit soldier build, red flying-fish robe, black gauze hat, embroidered-spring saber at the hip, hand on the hilt, alert stern stance.'),
   ('m', 50, 1538, '금의위 도지휘사, 관존',
    'Broad and powerful, a deep red python-embroidered robe of high rank with a gold belt, saber planted point-down, feet apart, military bearing.'),
   ('o', 77, 1565, '늙은 관존',
    'Grey moustache, still upright and broad, a plain dark official robe, saber held sheathed in front, hard calm eyes.')]),
 ('gongsoncheok', '공손척 (남 1490~1582, 사도련 군사·3대 련주)', 'man', 'black', False,
  'a long thin face, sly narrow eyes, a thin goatee, ink stains on the fingers; plain looks, do not beautify',
  [('y', 27, 1527, '도신의 젊은 책사',
    'Slim young scholar in a dark brown robe, a folding fan half open, an abacus at the belt, a sly half-smile.'),
   ('m', 50, 1540, '사도련 군사',
    'Still slim, a plain dark robe with a black sash, scroll under the arm, counting on his fingers, calculating look.'),
   ('o', 89, 1579, '남은 련을 넘기는 늙은 련주',
    'Frail old man with a white goatee, a heavy dark robe, leaning on a cane, a sealed scroll in the other hand, still sly eyes.')]),
 ('galmunyeong', '갈문영 (여 1530~1597, 혈사·14대 교주)', 'woman', 'cult', True,
  'large dark eyes, a small mole under the right eye, black hair, a soft voice look with cold eyes',
  [('k', 12, 1542, '혁천기의 어린 제자, 숨은 교',
    'Thin girl in black practice clothes with a red sash, a wooden sword, serious unsmiling face, too-quiet eyes. Children may look gentle.'),
   ('y', 30, 1560, '화경에 오른 교의 설계자',
    'Slender, long sleek hair tied with a red cord, a fitted black and red robe, a gentle smile that does not reach her cold eyes, a thin blade hidden in the sleeve.'),
   ('m', 41, 1571, '14대 교주',
    'Mature and poised, signature hairstyle: a high coiled bun pierced with bone pins, black and blood-red leader regalia with a flame emblem and long cape, one hand extended palm-up as if offering, soft smile, cold eyes.'),
   ('o', 60, 1590, '늙은 혈사',
    'Thin, grey streaks in the coiled hair, the leader regalia, a black staff topped with a red flame ornament, still a gentle smile and cold eyes.')]),
 ('unheoja', '운허자 (남 1565~1638, 무당 장문·18대 맹주·현왕)', 'man', 'wudang', False,
  'a long oval face, calm gentle eyes, thin eyebrows, black hair',
  [('k', 12, 1577, '무당 어린 제자',
    'Small boy in a grey-blue Taoist child robe, hair in a little topknot, a wooden sword held carefully, earnest face.'),
   ('y', 30, 1595, '무당 장문',
    'Lean, a thin moustache, grey-blue Taoist robe with a yin-yang emblem, a horsetail whisk in one hand, sword on the back, composed.'),
   ('m', 50, 1615, '18대 맹주',
    'A longer black beard, the alliance leader\'s cloak over Taoist robes, whisk and sword, calm steady stance.'),
   ('o', 70, 1635, '늙은 현왕',
    'Thin old Taoist with a long white beard, plain grey-blue robe, whisk resting on the arm, gentle tired smile.')]),
 ('maeunhak', '매운학 (남 1580~1662, 화산 장문·검존)', 'man', 'hwasan', False,
  'a plain honest face, straight brows, steady eyes, a small scar through the right eyebrow; plain looks, do not beautify',
  [('k', 13, 1593, '화산 어린 제자',
    'Sturdy boy in a small plum-red disciple robe, a wooden sword, scraped knees, determined face.'),
   ('y', 30, 1610, '화경에 오른 화산 오대제자',
    'Lean and plain, a fitted plum-red robe, sword drawn in a calm guard, quiet steady look.'),
   ('m', 43, 1623, '화산 장문, 검존',
    'Broader, short beard, the sect head\'s off-white robe with plum blossoms and a dark plum cloak, sword held point-forward, unshowy but firm.'),
   ('o', 55, 1635, '중년을 넘긴 검존',
    'Grey at the temples, a fuller beard, a plain plum robe, an old worn diary book at the sash, hand on the sword, calm.')]),
 ('yeonseojin', '연서진 (남 1572~1641, 금의위 도지휘사·관존)', 'man', 'guard', False,
  'a narrow intelligent face, sharp watchful eyes, thin lips',
  [('k', 12, 1584, '무당 속가에서 배우는 아이',
    'Thin boy in plain grey clothes, a practice sword, watchful eyes.'),
   ('y', 30, 1602, '형주 사건을 의심하는 금의위 무관',
    'Slim, red flying-fish robe, black gauze hat, saber at the hip, a folded report in one hand, suspicious look.'),
   ('m', 51, 1623, '금의위 도지휘사, 관존',
    'A neat moustache, a deep red python robe of high rank, saber drawn and held down, upright commanding stance.'),
   ('o', 60, 1632, '늙은 관존',
    'Grey moustache, lean, a dark official robe, saber sheathed, sharp eyes unchanged.')]),
 ('hyeoksoun', '혁소운 (여 1590~1660, 16대 교주)', 'woman', 'cult', True,
  'an oval pale face, large calm dark eyes, a thin straight nose, black hair',
  [('k', 12, 1602, '교의 아이',
    'Small girl in black clothes with a red sash, standing quietly, observing with wary eyes. Children may look gentle.'),
   ('y', 27, 1617, '막 16대 교주가 된 혁씨의 핏줄',
    'Slender, long hair tied back plainly, a black and red robe, a straight blade, cautious guarded face.'),
   ('m', 45, 1635, '교를 천산으로 돌린 교주',
    'Mature, signature hairstyle: long hair braided into a crown, restrained black and deep red leader regalia, hands folded in front, calm cold authority.')]),
 ('danmokhwi', '단목휘 (남 1568~1617, 15대 교주)', 'man', 'cult', True,
  'a gaunt long face, burning dark eyes, high cheekbones, long wild black hair',
  [('y', 29, 1597, '갈문영을 꺾고 15대 교주가 된다',
    'Tall and lean, wild long hair, a black robe with a blood-red inner layer, a long saber held out to the side, fanatical prophetic stare.'),
   ('m', 49, 1617, '북망산 결전',
    'Gaunt and burning, cracked dark-red veins over the face and arms, signature hairstyle: long hair streaming loose with a red band, tattered black-red leader regalia, both arms spread wide, zealous terrifying expression.')]),
 ('jegalyeon', '제갈연 (남 1545~1615, 17대 맹주)', 'man', 'jegal', False,
  'a thin calm face, narrow thoughtful eyes, a neat goatee later in life',
  [('y', 30, 1575, '제갈세가 후계',
    'Slim scholar-warrior, ink-blue robe, folding fan, sword at the hip, counting look.'),
   ('m', 45, 1590, '17대 맹주',
    'Neat goatee, the alliance leader\'s cloak over grey scholar robes, a feather fan in hand, calm calculating stance.'),
   ('o', 70, 1615, '형주 전투에 나선 늙은 맹주',
    'White goatee, light armor plates strapped over scholar robes, sword drawn, determined grim face.')]),
 ('seolbinghwa', '설빙화 (여 1478~1570, 북해빙궁 궁주)', 'woman', 'ice', True,
  'a sharp cold face, pale grey eyes, very long silver-white hair',
  [('y', 18, 1496, '숙부를 꺾고 궁주가 된다',
    'Slim young woman, white fur-trimmed silk, silver hair loose with a thin silver circlet, a straight ice-blue sword, cold steady gaze.'),
   ('m', 40, 1518, '얼음 궁 안쪽에서 버티는 궁주',
    'Mature and hard, signature hairstyle: silver hair in long twin braids bound with silver rings, heavy white fur mantle over ice-blue robes, sword drawn, defiant stance.'),
   ('o', 72, 1550, '늙은 궁주',
    'Thin and still upright, silver-white hair under a fur hood, plain white robes, sword held in front, cold and calm.')]),
 ('seomunho', '서문호 (남 1480~1575, 천마신교 태상호법)', 'man', 'cult', False,
  'a hawk nose, deep-set dark eyes, thin lips, black hair later white',
  [('y', 30, 1510, '교주의 막내 제자',
    'Lean and sharp, black and red martial robe, a straight sword, hair in a tight topknot, hard eyes.'),
   ('m', 50, 1530, '화경 극, 단천협 직전',
    'Powerful and composed, a black long coat with a red flame emblem, sword drawn, intense cold expression.'),
   ('o', 60, 1540, '단전이 깨져 말로만 가르치는 태상호법',
    'Gaunt, white hair, a heavy black robe, leaning on a cane, a pale broken body but piercing eyes, mouth half open as if pausing for breath.')]),
 ('takbaljeong', '탁발정 (남 1495~1572, 혈영대 부대주)', 'man', 'cult', False,
  'a rough broad face, a broken nose, a burn scar on the neck, short bristly hair',
  [('y', 30, 1525, '혈영대 부대주',
    'Heavy and muscular, black and blood-red assassin-squad armor, a heavy saber, grim menacing face.'),
   ('m', 36, 1531, '천산에서 아이들을 업고 빠져나온다',
    'Battered, torn black clothes, a small child tied on his back with cloth, saber in hand, exhausted but fierce eyes.'),
   ('o', 60, 1555, '숨은 교에서 아이들을 기르는 노무사',
    'Grey bristly hair, still thick-armed, plain black clothes with a red sash, a wooden practice sword in hand, gruff face with a soft look in the eyes.')]),
 ('jinmuryang', '검신 진무량 (남 1421~1530, 화산 태상장로)', 'man', 'hwasan', True,
  'a lean long face, deep calm eyes, very long white eyebrows, a long white beard',
  [('o', 79, 1500, '현경의 검신',
    'Tall and lean old master, signature hairstyle: white hair in a high topknot with a plum-wood pin, a simple off-white robe with a dark plum outer robe, a sheathed sword held in front, still and unmoving presence.')]),
 ('dokgomu', '도신 독고무 (남 1424~1530, 사도련주)', 'man', 'black', True,
  'a broad weathered face, a merchant\'s smiling eyes that never smile, a short grey beard',
  [('o', 81, 1505, '현경의 도신, 사도련주',
    'Broad-shouldered old man, signature hairstyle: grey hair swept back loose to the shoulders, a rich dark brown coat with gold trim open over black clothes, a massive broad saber over one shoulder, smiling like a merchant naming a price.')]),
 ('hyeokmujin', '마신 혁무진 (남 1428~1530, 11대 교주)', 'man', 'cult', True,
  'a long severe face, dark red-brown eyes, a sharp grey beard, black hair streaked with grey',
  [('o', 72, 1500, '현경의 마신',
    'Tall and imposing old leader, signature hairstyle: long grey-streaked hair under a tall black iron crown, black and blood-red regalia with a great flame emblem and long cape, hands clasped behind the back, calm overwhelming presence.')]),
 ('seokjin', '석진 (남 1440~1530, 개방 장로 출신 13대 맹주)', 'man', 'beggar', False,
  'a round weathered face, a crooked joking grin, a big nose, iron-calloused palms; plain looks, do not beautify',
  [('m', 50, 1490, '13대 맹주',
    'Stocky, the alliance leader\'s cloak thrown over patched beggar rags, a bamboo staff, joking grin, iron-hard hands.'),
   ('o', 80, 1520, '늙은 맹주',
    'Short and wiry old man, white stubble, patched rags under a faded leader cloak, staff, tired joking eyes.')]),
 ('hyegong', '혜공 (남 1445~1530, 소림 방장)', 'man', 'shaolin', False,
  'a gentle round face, small kind eyes, a soft chin',
  [('m', 45, 1490, '소림 방장',
    'Calm middle-aged monk, ochre-red kasaya over grey, long prayer beads, palms together.'),
   ('o', 75, 1520, '결정을 미루는 늙은 방장',
    'Old monk with white brows, slightly stooped, kasaya, beads in hand, troubled eyes.')]),
 ('namgungwi', '남궁위 (남 1450~1533, 남궁 가주·천뢰검)', 'man', 'namgung', False,
  'a long proud face, a hooked nose, cold narrow eyes',
  [('m', 40, 1490, '남궁 가주',
    'Tall and stiff, neat black beard, a formal slate-blue clan head robe with silver thunder embroidery, sword at the hip, haughty.'),
   ('o', 70, 1520, '늙은 남궁 가주',
    'Grey beard, still tall and formal, rich robes, a hand on the sword, cold ambition in the eyes.')]),
 # ---------- one picture (middle age) ----------
 ('hahuwonpyeong', '하후원평 (남 1475~1530, 광명좌사)', 'man', 'cult', False, 'a coarse square face, a broken tooth, wild short hair, a scar across the nose',
  [('m', 45, 1520, '침공의 선봉', 'Heavily muscled, black and red armored robe, a long halberd, shouting aggressive pose.')]),
 ('widam', '위담 (남 1478~1545, 사도련 2대 련주)', 'man', 'black', False, 'a thin anxious face, darting eyes, a short beard',
  [('m', 52, 1530, '스승을 흉내 내는 련주', 'Medium build, a dark brown coat copying his master\'s style but plainer, a broad saber on the shoulder, a forced merchant smile.')]),
 ('gopal', '고팔 (남 1468~1538, 개방 방주·임시 맹주)', 'man', 'beggar', False, 'a blunt square face, a flat nose, thick eyebrows; plain looks, do not beautify',
  [('m', 54, 1522, '개방 방주', 'Thickset, patched rags, a green jade staff of the sect head, blunt stern face.')]),
 ('arslan', '아르슬란 (남 1480~1550, 대막 열사궁 궁주)', 'man', 'desert', False, 'a hawk face, a thick black beard, kohl-lined eyes',
  [('m', 50, 1530, '열사궁 궁주', 'Tall, layered sand robes with a red sash, a scimitar, gold coins sewn on the headwrap, haggling half-smile.')]),
 ('paengcheonho', '팽천호 (남 1470~1552, 팽가 태상가주·도존)', 'man', 'paeng', False, 'a lion face, a thick grey beard, fierce eyes',
  [('m', 68, 1538, '한 팔의 도존', 'Huge old warrior missing the left arm (empty sleeve tied), rust-red robe, a giant broad saber held one-handed, roaring stance.')]),
 ('hyegwang', '혜광 (남 1472~1558, 소림 태상장로·불존)', 'man', 'shaolin', False, 'a stern square face, thick black brows turning grey, a jutting jaw',
  [('m', 66, 1538, '불존', 'Big and solid old monk, ochre-red kasaya, an iron staff, firm stance, stern protective look.')]),
 ('cheongunja', '청운자 (남 1474~1556, 무당 태상장로·현왕)', 'man', 'wudang', False, 'a mild narrow face, a long grey beard, sleepy eyes',
  [('m', 64, 1538, '현왕', 'Slender old Taoist, grey-blue robes, a whisk, sword on the back, relaxed flowing stance.')]),
 ('dangso', '당소 (남 1476~1555, 당가 태상가주·독왕)', 'man', 'dang', False, 'a pale pockmarked face, thin lips, half-closed eyes',
  [('m', 62, 1538, '독왕', 'Thin old man, dark green robes, black gloves, needles between the fingers, faint sneer.')]),
 ('hongno', '홍노 (남 1480~1560, 개방 장로·걸왕)', 'man', 'beggar', False, 'a lean sun-darkened face, a wide grin with missing teeth; plain looks, do not beautify',
  [('m', 58, 1538, '걸왕', 'Wiry old beggar, patched rags, a gourd of wine at the hip, a bamboo staff over the shoulders, running pose.')]),
 ('jeonggak', '정각사태 (여 1478~1560, 아미 태상장로·선왕)', 'woman', 'emei', False, 'a stern long face, thin lips, sharp eyes',
  [('m', 60, 1538, '선왕', 'Upright old nun, grey robes, a fly-whisk and a sword, severe composed face.')]),
 ('jongripae', '종리패 (남 1495~1570, 철혈방 방주·철왕)', 'man', 'black', False, 'a heavy jaw, a shaved head, iron-grey stubble',
  [('m', 43, 1538, '철왕', 'Massive, iron armor plates over black leather, iron gauntlets, fists clenched, grim.')]),
 ('akmun', '악문 (남 1498~1575, 금군 총교두·궁왕)', 'man', 'army', False, 'a lean weathered face, a short beard, keen eyes',
  [('m', 40, 1538, '궁왕', 'Fit soldier, lamellar armor, a great recurve bow drawn halfway, quiver at the hip.')]),
 ('wijigang', '위지강 (남 1496~1570, 금의위 지휘동지·창왕)', 'man', 'guard', False, 'a long horse face, thick eyebrows, a black moustache',
  [('m', 42, 1538, '창왕', 'Tall, flying-fish robe, a long spear held diagonally instead of a saber, stern.')]),
 ('janggak', '장각 (남 1490~1565, 낭인·낭왕)', 'man', 'ronin', False, 'an unshaven tired face, a scar on the lip, shaggy hair; plain looks, do not beautify',
  [('m', 48, 1538, '낭왕', 'Lanky wanderer, worn grey travel clothes, bamboo hat on the back, sword slung lazily over the shoulder, indifferent look.')]),
 ('baekriun', '백리운 (남 1520~1600, 낭인·검왕)', 'man', 'ronin', False, 'a clean sharp face, cool eyes, long hair tied low',
  [('m', 35, 1555, '검왕', 'Slim, white-grey travel robe, bamboo hat in hand, sword at the hip, cool calm stance.')]),
 ('paengmuyeol', '팽무열 (남 1508~1580, 팽가 가주·도존)', 'man', 'paeng', False, 'his father\'s lion face, a black beard, fierce eyes',
  [('m', 50, 1558, '도존', 'Broad and heavy, rust-red clan head robe, a broad saber held in both hands overhead, fierce.')]),
 ('mongtai', '몽타이 (여 1550~1620, 남만 야수궁 궁주)', 'woman', 'jungle', True, 'a strong dark-skinned face, tribal facial tattoo lines, intense eyes',
  [('m', 42, 1592, '야수궁 궁주', 'Muscular, signature hairstyle: thick braids woven with feathers and teeth, leopard-hide mantle, a long spear, a tamed big cat implied by a claw necklace, fierce.')]),
 ('wananchul', '완안철 (남 1560~1611, 요동 흑룡궁 궁주)', 'man', 'liaodong', False, 'a broad flat face, a shaved forehead with a long queue, a black moustache',
  [('m', 47, 1607, '흑룡궁 궁주', 'Powerful horseman build, black fur coat, a long saber, recurve bow on the back, proud.')]),
 ('dawa', '다와 라마 (남 1570~1632, 포달랍궁 대호법·밀왕)', 'man', 'lama', False, 'a round calm face, a shaved head, deep wise eyes',
  [('m', 41, 1611, '밀왕', 'Solid monk, maroon and saffron robes, a vajra in one hand, prayer beads, serene.')]),
 ('paengjinak', '팽진악 (남 1578~1648, 팽가 태상가주·도존)', 'man', 'paeng', False, 'a scarred square face, short grey beard, heavy brows',
  [('m', 45, 1623, '도존', 'Broad, rust-red robe, a broad saber resting on the shoulder, battle-worn calm.')]),
 ('jigwang', '지광 (남 1570~1645, 소림 태상장로·불존)', 'man', 'shaolin', False, 'a lean ascetic face, sunken eyes, prominent cheekbones',
  [('m', 53, 1623, '불존', 'Lean muscular monk, kasaya, a staff, one hand in a mudra, still and strong.')]),
 ('noejin', '뇌진 (남 1578~1645, 흑수방 방주·혈존)', 'man', 'black', False, 'his grandfather\'s broad face, a scar from brow to cheek, a shaved head',
  [('m', 45, 1623, '혈존', 'Huge, dark teal river-gang coat, the iron oar-glaive, bare scarred forearms, grim.')]),
 ('namgungjin', '남궁진 (남 1575~1650, 남궁 태상가주·뇌왕)', 'man', 'namgung', False, 'the Namgung square jaw, a neat beard, calm eyes',
  [('m', 48, 1623, '뇌왕', 'Tall, slate-blue robe with silver thunder embroidery, sword drawn, poised.')]),
 ('dangyeon', '당연 (여 1580~1652, 당가 태상장로·화왕)', 'woman', 'dang', False, 'a narrow elegant face, a beauty mark, sharp eyes; mature beauty with no glamour effects',
  [('m', 43, 1623, '화왕', 'Slender, dark green robe embroidered with poisonous flowers, black gloves, a small vial between the fingers, faint knowing smile.')]),
 ('sogeol', '소걸 (남 1585~1655, 개방 장로·걸왕)', 'man', 'beggar', False, 'a wide face, a flat nose, a stubbly grin; plain looks, do not beautify',
  [('m', 38, 1623, '걸왕', 'Stocky, patched rags, bare iron-calloused hands raised in a palm strike, bamboo staff on the back.')]),
 ('hyein', '혜인사태 (여 1582~1650, 아미 태상장로·호왕)', 'woman', 'emei', False, 'a square firm face, thick brows, strong jaw',
  [('m', 41, 1623, '호왕', 'Muscular nun, grey robes with sleeves tied back, fists up in a tiger-fist stance.')]),
 ('jongrihyeok', '종리혁 (남 1580~1640, 철혈방 방주·철왕)', 'man', 'black', False, 'a heavy jaw, cropped hair, cold eyes',
  [('m', 43, 1623, '철왕', 'Heavy, iron plates over black leather, an iron mace, arms crossed.')]),
 ('guyangyeon', '구양연 (여 1586~1645, 혈랑문 문주·패왕)', 'woman', 'black', False, 'her grandfather\'s wolfish narrow eyes, a sharp chin, wild dark hair',
  [('m', 37, 1623, '패왕', 'Lean and fierce, a wolf-fur collar, blood-red sash, twin curved sabers, savage grin.')]),
 ('akjin', '악진 (남 1585~1660, 금군 총교두·궁왕)', 'man', 'army', False, 'a lean face, a trimmed beard, focused eyes',
  [('m', 38, 1623, '궁왕', 'Armored, recurve bow in hand, arrow nocked, steady.')]),
 ('hatae', '하태 (남 1582~1648, 금의위 지휘동지·창왕)', 'man', 'guard', False, 'a broad blunt face, a thick moustache, steady eyes; plain looks, do not beautify',
  [('m', 41, 1623, '창왕', 'Stocky, flying-fish robe, a long spear planted upright, loyal stern look.')]),
 ('muho', '무호 (남 1588~, 낭인·낭왕)', 'man', 'ronin', False, 'a gaunt bearded face, a long scar across the forehead, tired eyes',
  [('m', 35, 1623, '낭왕', 'Lean wanderer in battle-worn travel clothes, a notched sword, bamboo hat hanging at the back, alone and calm.')]),
 ('sindogyeom', '신도겸 (남 1465~1531, 천마신교 총군사)', 'man', 'cult', False, 'a narrow pale face, a long thin black beard, cunning eyes',
  [('m', 54, 1519, '구천마뇌', 'Thin strategist, black and dark red scholar robe, a black feather fan, a map scroll, calculating smile.')]),
 ('jegalyong', '제갈용 (남 1445~1530, 제갈 가주·무림맹 총군사)', 'man', 'jegal', False, 'a long thin face, a long grey beard, wise tired eyes',
  [('m', 54, 1499, '무림맹 총군사', 'Tall thin scholar, ink-blue robe, a feather fan, a sword at the hip, thoughtful stance.')]),
]

SN = {'k': '소년·소녀', 'y': '청년', 'm': '중년', 'o': '노년'}


def prompt(sex, fac, leader, ident, age, desc, follow):
    s = HEAD + STYLE + NAMED + (LEADER if leader else '') + (FOLLOW if follow else '')
    s += f'Character (a {sex}), age {age}: {ident}. {desc} {F[fac]}'
    return s


def main():
    queue, md = [], []
    md.append('\n## 사용 범위\n\n기존 인물 설계와 초상 프롬프트의 기록이다. 2026-12-13 사용자 지시에 따라 이미지 생성·자동 생성 큐·외부 모델 실행을 하지 않는다. 채택 이미지의 반입 및 메타데이터 점검은 기존 그림만 대상으로 한다.\n')
    md.append('`docs/design/world/v2-lives.md`의 인물을 그리는 ChatGPT 문구다. `python scripts/generators/gen_v2_cast_prompts.py`가 이 파일과 대기열 '
              '`assets/prompts-v2-cast.json`을 함께 만든다. 고칠 때는 스크립트를 고치고 다시 돌린다.\n')
    md.append('## 규칙\n')
    md.append('- 그림체는 `assets/prompts-sample.md`의 개정 4 블록이다. 개정 4의 고정 얼굴 문장(뾰족한 턱, 8등신)은 뺐다. '
              '그 문장을 넣으면 모든 얼굴이 같아져서, 인물마다 얼굴을 따로 적는다.\n'
              '- 배경은 투명이다. 모든 문구가 스타일 블록 전체를 반복한다.\n'
              '- 나이 버전은 얼굴형, 눈, 머리색, 흉터만 잇고 몸과 옷을 그 나이의 처지에 맞게 새로 적는다. '
              '같은 채팅에서 앞 단계 바로 뒤에 그린다.\n'
              '- 교주, 맹주, 련주, 궁주, 삼신은 역동적인 자세와 고유한 머리 모양을 준다. 꽃잎, 반짝이, 홍조, 귀여운 미소는 쓰지 않는다.\n'
              '- 마교 어른은 섬뜩하게, 아이는 순해도 된다.\n')
    md.append('## 단계표와 어긋난 곳\n')
    md.append('인수인계의 단계표를 생몰 연도와 플레이 기간(1490~1639)에 맞춰 고쳤다.\n\n'
              '- 제갈연은 1615년 일흔에 죽어 노년이 있다. 노년 한 장을 더했다.\n'
              '- 혁소운은 1639년에 마흔아홉이라 노년이 플레이 기간 밖이다. 노년을 뺐다.\n'
              '- 석진(1490년 50세), 혜공(45세), 남궁위(40세)는 1490년에 아직 중년이다. 중년과 노년 두 장으로 했다.\n')
    total = 0
    sections = {'full': [], 'one': []}
    for key, ko, sex, fac, leader, ident, stages in C:
        lines = [f'### {ko}\n', f'- 정체성: {ident}\n']
        for n, (st, age, year, sit, desc) in enumerate(stages):
            pid = f'V2_{key}_{st}'
            p = prompt(sex, fac, leader, ident, age, desc, n > 0)
            queue.append({'id': pid, 'chat': key, 'prompt': p})
            lines.append(f'- {SN[st]} {age}세 ({year}, {sit}) `{pid}`\n\n```\n{p}\n```\n')
            total += 1
        sections['full' if len(stages) > 1 or key in ('jinmuryang', 'dokgomu', 'hyeokmujin') else 'one'].append(''.join(lines))
    md.append(f'\n인물 {len(C)}명, 그림 {total}장이다.\n')
    md.append('\n## 여러 나이로 그리는 인물\n\n' + '\n'.join(sections['full']))
    md.append('\n## 한 장만 그리는 인물\n\n중년 한 장을 먼저 그린다. 노년이 필요해지면 같은 꼴로 단계를 더한다.\n\n' + '\n'.join(sections['one']))
    md.append('\n## 이미지 세션에 넘길 메모\n\n'
              '- 생성은 ChatGPT로만 한다. Gemini 같은 다른 생성기는 쓰지 않는다.\n'
              '- 무인 실행: ChatGPT 채팅 탭에서 `scripts/legacy/chatgpt_queue.js`를 실행하고 `assets/prompts-v2-cast.json`을 고른다. '
              '문구를 차례로 보내고 그림을 `<id>.png`로 내려받는다. 진행은 탭의 localStorage에 남아 다시 실행하면 이어서 한다.\n'
              '- Codex CLI로는 `scripts/legacy/codex_gen.py`를 쓸 수 있다. 사용량 한도에 자주 걸린다.\n'
              '- 사용자에게 손으로 내려받게 하지 않는다. 내려받은 그림은 하나씩 눈으로 본 뒤 가져온다.\n'
              '- 가져온 뒤 키를 다시 잰다(`ART_H`). 등록은 `assets/INDEX.md`와 `assets/roster_named.json`의 기존 꼴을 따른다.\n')
    open(os.path.join(ROOT, 'assets', 'prompts-v2-cast.md'), 'w', encoding='utf-8', newline='').write('\n'.join(md))
    json.dump(queue, open(os.path.join(ROOT, 'assets', 'prompts-v2-cast.json'), 'w', encoding='utf-8', newline=''), ensure_ascii=False, indent=1)
    print(len(C), 'characters,', total, 'prompts')


if __name__ == '__main__':
    main()
