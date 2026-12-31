"""한 사람을 어린아이·청소년·청년·중년·노년 다섯 장으로 뽑는 주문 목록.

한 그림 안에 다섯 나이를 나란히 그리게 한다. 얼굴과 그림체가 한 번에 정해져 나중에 이어 붙일 일이 없다.
  python tools/assets/age_sets.py                목록과 장수
  python tools/assets/age_sets.py hall_m1        그 사람의 주문문
  python tools/assets/age_sets.py grow 폴더 A13 D01   성장이 없는 기존 인물의 주문문을 폴더에 쓴다
  python tools/assets/age_sets.py --check        목록 검사
"""
import collections, json, os, re, sys, zlib

STAGES = [('어린아이', 8, 5.5), ('청소년', 14, 6.5), ('청년', 25, 7.5), ('중년', 45, 7.5), ('노년', 66, 7)]
STYLE = ("Art style: modern Korean action webtoon (murim genre) digital coloring. Bold black ink lineart with strong line-weight variation, thick at contours and thin inside; "
         "large hard-edged solid black shadow shapes (spot blacks) under the hair, jaw, neck and inside sleeves; high-contrast two-step cel shading with sharp shadow edges, no soft airbrush; "
         "subtle cool rim light along one side of the body. Messy hair strands. Muted desaturated colors with crisp fold lines. Not chibi, not Western cartoon, not painterly, not photorealistic. ")
KEY = ("IMPORTANT two-color rule for recoloring later: every robe, tunic, vest and coat (sleeves and skirts too) is one flat medium steel-blue (#4A78A8) with only darker and lighter shades of it; "
       "the sash, belt cloth, wrist wraps and trousers are one flat medium green (#4AA85A) with only darker and lighter shades of it. No other cloth colors, no patterns, no emblem. Leather dark brown-grey, boots dark grey. ")
PLAIN = "Clothes in quiet undyed browns, greys and faded indigo; clean, mended at most once, no rags unless stated, no fine patterns. "

# 갈래: 이름, 부류, 키 색인가, 나이마다의 옷과 처지 다섯
LINES = {
    'hall': ('짧은 연무복', 'sect', 1, ["short-sleeved cropped training jacket, bare forearms, trousers tied at the shin, cloth shoes", "short-sleeved cropped training jacket with cloth forearm wraps, loose trousers tied at the shin",
             "hip-length wrapped training jacket with sleeves rolled to the elbow, cloth forearm wraps, wide sash, trousers tied at the shin", "thigh-length jacket with elbow sleeves over a long-sleeved underlayer, broad sash, cloth forearm wraps",
             "loose knee-length master's jacket over trousers, broad sash"]),
    'blade': ('긴 도포', 'sect', 1, ["small knee-length crossed-collar robe, cloth sash", "knee-length crossed-collar robe with narrow sleeves, cloth sash",
              "long split-skirt robe with narrow sleeves, wrist wraps, cloth sash", "long robe with an open outer coat, cloth sash", "full-length wide-sleeved elder's robe with an outer coat, cloth sash"]),
    'gang': ('거친 겹옷', 'sect', 1, ["slightly oversized jacket with rolled sleeves, cloth sash, cloth shoes", "sleeveless wrapped jacket over a short-sleeved shirt, cloth sash, wrist wraps",
             "belted wrapped jacket closed high at the chest, sleeves rolled to the elbow, sash with long hanging ends, wrist wraps", "heavy knee-length coat worn open over a wrapped jacket, wide sash", "long coat draped over the shoulders over a wrapped robe, wide sash"]),
    'clan': ('깃 높은 장포', 'clan', 1, ["neat high-collared child's coat, slim sash", "high-collared fitted coat with side slits, slim sash",
             "high-collared fitted knee-length coat with side slits, slim sash, wrist wraps", "long high-collared coat with a short shoulder cape, slim sash", "floor-length high-collared coat with a plain mantle, slim sash"]),
    'civ': ('평민', 'civ', 0, ["short hemp jacket and trousers, straw shoes", "plain hemp jacket, trousers or a simple skirt, carrying a bundle", "plain belted jacket with rolled sleeves, everyday town clothes",
            "layered plain jacket and apron, a cloth purse at the belt", "padded long jacket, a plain wooden cane"]),
    'farm': ('농부', 'farm', 0, ["bare-shin hemp clothes, straw hat hanging on the back", "hemp work clothes, a small sickle at the belt", "hemp work clothes with rolled trousers, a hoe on the shoulder",
             "patched work jacket, towel around the neck, a hoe held upright", "padded hemp vest, straw hat on the back, leaning on an old hoe"]),
    'inn': ('객잔', 'inn', 0, ["small apron over a short jacket, holding an empty tray", "apron and headcloth, a towel on the shoulder", "apron and headcloth, carrying a wine jug", "innkeeper's long vest, an abacus under the arm", "padded innkeeper's vest, a bunch of keys at the belt"]),
    'merchant': ('장사꾼', 'merchant', 0, ["short jacket, a small basket on the arm", "short jacket, a carrying frame on the back", "belted travelling jacket, a shoulder pole with two covered baskets", "neat long vest, an account book in hand", "long padded coat, an account book under the arm"]),
    'craft': ('장인', 'craft', 0, ["short jacket with a tool pouch too big for the child", "work apron, sleeves tied back", "work apron, sleeves tied back with a cord, tools at the belt", "thick work apron, tool roll in one hand", "work apron over a padded jacket, tool roll under the arm"]),
    'smith': ('대장장이', 'smith', 0, ["short jacket, holding tongs with both hands", "leather apron over bare-armed jacket, soot on the hands", "heavy leather apron, bare strong arms, a hammer hanging in one hand", "heavy leather apron, arm guards, a hammer on the shoulder", "leather apron over a padded jacket, a small hammer at the belt"]),
    'hunt': ('사냥꾼', 'hunt', 0, ["short jacket with a fur collar, a small sling", "fur vest, a short bow", "fur vest, leather bracers, bow and quiver", "fur vest with a hunting knife, bow in hand", "fur-lined coat, an unstrung bow used as a cane"]),
    'fish': ('어촌 사람', 'fish', 0, ["short hemp clothes, bare feet, a small net", "hemp clothes with rolled trousers, bare feet, a fishing basket", "hemp jacket with tied-back sleeves, straw sandals, a net over the shoulder", "straw rain cape pushed back, a fishing basket", "padded hemp jacket, a small basket, leaning on a boat pole"]),
    'tao': ('도사', 'tao', 1, ["small crossed-collar novice robe, a bamboo broom", "knee-length novice robe, hair in one topknot with a wooden pin", "long Taoist robe with wide sleeves, topknot with a wooden pin, a straight sword on the back", "long Taoist robe with an outer coat, a horsetail whisk", "full wide-sleeved Taoist robe, small crown pin, a horsetail whisk"]),
    'troupe': ('광대패', 'troupe', 0, ["bright patched jacket, juggling balls", "fitted tumbling clothes, a hoop on the shoulder", "fitted tumbling clothes with a bright sash, two juggling sticks", "troupe leader's vest over tumbling clothes, a small gong", "padded troupe jacket, a small drum under the arm"]),
    'beggar': ('거지', 'beggar', 0, ["ragged layered clothes, bare feet, a chipped bowl", "ragged jacket tied with rope, bare feet, a stick", "ragged jacket tied with rope, straw sandals, a bowl at the belt", "ragged long coat, a gourd at the belt, a stick", "ragged padded coat, a gourd, leaning on a stick"]),
}
# 사람: 이름표, 생김새 등급, 평생 가는 얼굴, 몸집, 버릇
P = [
    ('hall_m1', '여느', "broad face, flat nose, thick straight eyebrows, small calm eyes, a cleft chin", "stocky", "patient"),
    ('hall_m2', '못생김', "long horse-like face, big ears, crooked nose, wide-set eyes", "tall and bony", "cheerful"),
    ('hall_m3', '고움', "square jaw, straight nose, clear narrow eyes, a small scar on the chin", "broad-shouldered", "stern"),
    ('hall_f1', '여느', "round face, full eyebrows, short nose, freckles", "sturdy but womanly", "bold"),
    ('hall_f2', '여느', "long face, single-lidded narrow eyes, thin lips, a mole under the right eye", "lean", "quiet"),
    ('hall_f3', '고움', "wide forehead, bright round eyes, slightly turned-up nose", "small and quick", "eager"),
    ('blade_m1', '고움', "narrow face, long straight eyebrows, calm single-lidded eyes, thin nose", "slim", "reserved"),
    ('blade_m2', '여느', "round cheeks, soft nose, drooping eyebrows, a mole on the left cheek", "average, slightly plump", "worried"),
    ('blade_m3', '못생김', "sunken cheeks, hooked nose, bulging eyes, uneven teeth", "thin", "suspicious"),
    ('blade_f1', '여느', "broad cheekbones with a soft jaw, level eyebrows, wide mouth, steady eyes", "tall", "strict"),
    ('blade_f2', '고움', "oval face, long eyes, high nose bridge, a tiny scar through one eyebrow", "slender", "cool"),
    ('blade_f3', '여느', "small face, big front teeth, round nose, sleepy eyes", "short", "absent-minded"),
    ('gang_m1', '못생김', "heavy brow, broken nose, thick lips, small eyes", "big and heavy", "blunt"),
    ('gang_m2', '여느', "sharp triangular face, slanted eyes, pointed chin, a nick in the left ear", "wiry", "sly"),
    ('gang_m3', '여느', "wide flat face, gap between the front teeth, bushy eyebrows", "barrel-chested", "loud"),
    ('gang_f1', '여느', "straight strong nose, arched full eyebrows, wide mouth, a thin scar on the right cheek", "athletic, womanly", "fearless"),
    ('gang_f2', '못생김', "narrow-set eyes, long nose, small pointed chin", "thin", "sharp-tongued"),
    ('gang_f3', '고움', "cat-like eyes, small straight nose, a crooked half smile", "lean", "teasing"),
    ('clan_m1', '고움', "refined long face, straight nose, level eyes", "upright and slim", "proud"),
    ('clan_m2', '여느', "full cheeks, heavy eyelids, small mouth", "soft and heavy", "lazy"),
    ('clan_m3', '여느', "high cheekbones, deep-set eyes, thick beard line from adulthood on", "broad", "dutiful"),
    ('clan_f1', '고움', "heart-shaped face, clear almond eyes, small firm mouth", "graceful", "composed"),
    ('clan_f2', '여느', "long oval face, straight eyebrows, flat cheeks", "tall", "severe"),
    ('clan_f3', '여느', "round face, dimples, short eyebrows", "small", "kind"),
    ('civ_m1', '여느', "plain round face, thin eyebrows, flat nose", "average", "mild"),
    ('civ_m2', '여느', "long jaw, large nose, tired eyes", "thin", "tired"),
    ('civ_m3', '못생김', "pockmarked cheeks, thick lips, one eye smaller than the other", "short and wide", "good-natured"),
    ('civ_m4', '고움', "even features, thick dark eyebrows, honest eyes", "fit", "earnest"),
    ('civ_f1', '여느', "broad face, soft nose, crescent eyes", "sturdy", "warm"),
    ('civ_f2', '여느', "thin face, sharp nose, close-set eyes", "thin", "fretful"),
    ('civ_f3', '못생김', "wide nose, large mouth, uneven eyebrows", "stout", "talkative"),
    ('civ_f4', '고움', "oval face, gentle eyes, a mole beside the mouth", "average", "shy"),
    ('farm_m1', '여느', "square sun-tanned face, deep smile lines early, thick neck", "strong", "steady"),
    ('farm_m2', '못생김', "narrow head, big ears, missing front tooth from adulthood on", "gaunt", "stubborn"),
    ('farm_m3', '여느', "round sun-tanned face, snub nose, heavy eyebrows", "short and solid", "jolly"),
    ('farm_f1', '여느', "sun-tanned wide face, straight eyebrows, chapped lips", "strong", "plain-spoken"),
    ('inn_m1', '여느', "egg-shaped face, small moustache from adulthood on, lively eyes", "plump", "chatty"),
    ('inn_f1', '여느', "round chin, sharp eyes, raised left eyebrow", "stout", "shrewd"),
    ('merchant_m1', '여느', "long nose, thin smile, narrow eyes", "slim", "calculating"),
    ('merchant_f1', '여느', "square chin, big eyes, wide forehead", "average", "brisk"),
    ('craft_f1', '여느', "narrow face, squinting careful eyes, thin eyebrows", "thin", "careful"),
    ('smith_f1', '여느', "wide jaw, flat nose, a burn mark on the left forearm from adulthood on", "powerful", "gruff"),
    ('hunt_m1', '여느', "weathered narrow face, hawk nose, pale scar across the nose bridge", "lean", "silent"),
    ('hunt_f1', '여느', "high cheekbones, slanted eyes, wind-burned cheeks", "lean", "watchful"),
    ('fish_f1', '여느', "sun-tanned round face, wide-set eyes, broad smile", "sturdy", "loud"),
    ('tao_m1', '여느', "thin long face, sparse eyebrows, mild eyes", "thin", "serene"),
    ('troupe_m1', '못생김', "very long chin, big mouth, lively round eyes", "short and springy", "playful"),
    ('beggar_f1', '못생김', "hollow cheeks, large nose, tangled eyebrows", "bony", "wary"),
]
GRADE = {'고움': "a naturally good-looking face, still ordinary, not a star", '여느': "an everyday unglamorous face, neither handsome nor ugly", '못생김': "a clearly homely, irregular face, drawn with dignity, not a caricature"}
KID = ["round baby cheeks, short legs, thin arms", "longer limbs, thin neck, cheeks half gone, not yet an adult's shoulders"]


# 사람마다 머리와 자세를 다르게 정해 준다. 적어 주지 않으면 누구나 같은 머리와 같은 자세로 나온다.
HAIR = {
    'f': [["two short braids", "one long braid over the shoulder", "hair in a long loose braid down the back", "braided crown bun", "white braid coiled at the nape"],
          ["bobbed child's hair with straight bangs", "shoulder-length hair tied low", "long straight hair tied low at the back, bangs", "loose low ponytail with grey streaks", "thin white low ponytail"],
          ["single topknot with a ribbon", "high ponytail", "high ponytail with side locks", "tight high bun without loose strands", "small high white bun"],
          ["two low pigtails", "half-up hair with a ribbon", "half-up hair with a loop bun and a wooden pin", "side-swept low bun", "white side-swept bun"],
          ["twin buns", "two looped braids", "double loop buns with long back hair", "wide coiled bun with a wooden pin", "loose white bun with a cloth headband"],
          ["messy short hair with a headband", "messy ponytail with a cloth headband", "wavy long hair tied halfway down", "wavy hair wrapped in a plain head cloth", "white hair under a plain head cloth"]],
    'm': [["shaggy bowl-cut hair", "short messy ponytail", "low ponytail, neat hairline", "neat topknot with grey temples, short beard", "white topknot, long thin beard"],
          ["small topknot", "topknot with loose bangs", "high ponytail", "high ponytail with grey streaks, moustache", "thin white ponytail, moustache"],
          ["two tiny side buns", "low ponytail with a headband", "half-up long hair", "slicked-back tied hair, clean-shaven", "balding forehead, white hair tied back, clean-shaven"],
          ["short spiky child's hair", "spiky half-tied hair", "short rough tied hair with a cloth headband", "rough tied hair, full dark beard", "full white beard, white tied hair"],
          ["neat parted child's hair", "neatly combed tied hair", "tight topknot with a cloth wrap", "tight topknot, goatee", "tight white topknot, white goatee"],
          ["curly messy hair", "curly hair tied loosely", "curly hair tied in a low bun", "receding curly hair tied back, thick sideburns", "thin curly white hair, bushy white eyebrows"]]}
POSE = [["hands clasped in front", "arms straight at the sides, shoulders tense", "one hand on the hip, other arm relaxed", "arms folded across the chest", "hands folded inside the sleeves"],
        ["fists clenched at the sides", "one hand gripping the other elbow", "arms folded across the chest", "hands behind the back", "one hand stroking the chin"],
        ["one hand holding the edge of the sash", "hands behind the back", "arms relaxed, weight on one leg", "one hand resting on the sash", "hands clasped behind the back"],
        ["small fist-and-palm salute", "thumbs tucked in the sash", "rolling up one sleeve", "hands on the hips", "one open palm raised as if explaining"],
        ["arms at the sides, chin up", "fist-and-palm salute", "hands behind the back, chest open", "one arm bent in front of the belly, the other behind the back", "hands folded low in front"],
        ["hands behind the back", "arms folded, trying to look grown-up", "fist-and-palm salute", "arms hanging loose, tired shoulders", "rubbing one shoulder"]]


def own(pid, sex):
    """머리는 같은 성별 안에서, 자세는 갈래마다 어긋나게 고른다."""
    n = [p[0] for p in P if p[0].split('_')[1][0] == sex].index(pid)
    return HAIR[sex][n % 6], POSE[(n * 5 + n // 6 + (3 if sex == 'm' else 0)) % 6]


def prompt(p, hair=None, pose=None):
    pid, grade, face, build, mood = p
    line, sex = pid.split('_')[0], pid.split('_')[1][0]
    name, _, keyed, wear = LINES[line]
    man, g = ('man', 'male') if sex == 'm' else ('woman', 'female')
    adult = 'full adult build, no baby fat, ' + ('long clear jaw, cheekbones, thick neck, light stubble' if sex == 'm' else 'longer face with cheekbones and a soft jaw, slim neck, adult hips and waist')
    mark = [KID[0], KID[1], adult, ("thicker waist and neck, " if sex == 'm' else "fuller waist and hips, softer cheeks, ") + "lines beside the mouth and between the brows, heavier eyelids, first grey hair",
            "white hair, thinner arms, stooped shoulders, deep wrinkles, sagging eyelids and cheeks"]
    rows = ' '.join(f"({i + 1}) age {a}: {m}; about {h} heads tall; hair: {hr}; pose: {ps}; wearing {w}." for i, ((_, a, h), m, w, hr, ps) in enumerate(zip(STAGES, mark, wear, *((hair, pose) if hair else own(pid, sex)))))
    return ("The attached sheet shows four of our existing characters. Match its line weight, black shadow shapes, cel shading and color flatness exactly, as if the same artist drew this; do not copy its faces, poses or people. Generate one wide landscape image. Draw the SAME " + man + " five times, at five ages, standing side by side in one row from youngest on the left to oldest on the right. "
            "Full body from head to feet for each, nothing cropped, feet on one common ground line, wide empty gaps so that no hair, cloth or weapon touches the next figure. "
            "Relative heights are true to age. Plain flat #FF00FF background, no shadow on the ground, no text, no numbers, no frames. " + STYLE +
            f"This is an ordinary background character ({g}), {GRADE[grade]}. No makeup, no glossy eyes. Ancient Chinese wuxia setting, no Japanese, Western or modern items. Modest clothing, chest covered. "
            f"Permanent features that must be recognizable at every age: {face}. Build: {build}. Temperament: {mood}. "
            "Growing up must change the bones and the body, not only the hair color: if two neighbouring figures could be swapped, the drawing is wrong. The 14 year old and the 25 year old must not look alike: the first is still a child in the face, the second is a grown adult with a longer face. Follow the hair and the pose written for each age; five different expressions that fit the temperament; do not repeat one face. "
            "Every figure stands upright with both feet flat on the ground, no crouching or bending over, arms never hiding the face. FRONT VIEW: every figure faces the viewer straight on, chest and both shoulders toward the viewer, face frontal with both eyes, both cheeks and both sides of the hair equally visible, eyes looking at the viewer. At most a very slight tilt of the head. No profile, no three-quarter face, no looking up or away. Belts are tied cloth or plain leather with a knot, never a metal buckle. " + ("NO WEAPONS AND NO PROPS: no sword, sabre, staff, club, cane, scabbard, tassel, scroll, fan, jewel or badge anywhere, neither held nor worn, even though the attached sheet shows some. Hands are empty: at the sides, behind the back, folded in front, on the hip or saluting, as each pose says. The clothes must suit any martial sect: no sign of one particular school, no religious items, no shaved head. " if keyed else "")
            + ("MOST IMPORTANT: at every age a viewer must see at one glance that this is a girl, then a woman, never a boy or a man. The 8 and 14 year olds are drawn as plain children with a childlike body: only the soft face, longer lashes and a girl's hairstyle show that she is a girl. The three adults have a slim neck, soft jaw, softer brows, longer lashes drawn as one dark line, fuller lips, narrow sloping shoulders and an ordinary grown woman's figure with a visible waist under fully closed modest clothes. Even when she is strong or fierce she is a strong woman, not a man. " if sex == 'f' else "") +
            f"The five figures: {rows} " + (KEY if keyed else PLAIN)).strip()


# 이미 있는 사람의 빠진 나이 채우기. 그 사람 그림을 붙이고, 그 나이 자리(at)는 그 그림을 그대로 옮겨 그리게 한다.
# id: (옷 갈래와 성별, 등급, 얼굴에서 평생 가는 것, 체격, 사람됨과 버릇, at, 다섯 나이의 투지 어린 자세와 표정)
# 무인이므로 투지가 보여야 하고, 사람마다 성격과 버릇이 달라야 한다(2026-12-31 사용자). 자세와 표정은 그 사람됨에서 나오게 적는다.
OLD = {
    'K_sect_g3m': ('blade_m', '여느', "long narrow face, heavy flat black eyebrows, small tired dark eyes, big protruding ears, freckles on both cheeks, long neck, straight downturned mouth", "tall and lanky",
                   "never says he is tired; looks sleepy until a fight starts, stubborn as a post", 2,
                   ["feet planted, small fists clenched at the sides, stubborn pout", "wrapping one wrist tight, jaw set", "as in the attached picture, fists closed, stare hardened", "one fist pressed into the other palm, a flat unimpressed stare", "one hand behind the back, the other open palm forward, one heavy eyebrow raised"]),
    'K_sect_g3m_2': ('hall_m', '여느', "round full face, eyes that close into slits when he smiles, short flat nose, wide mouth, thick neck", "chubby and strong",
                     "laughs first and hits hard after; always scratching the back of his head", 2,
                     ["belly out, both fists up in a playful guard, huge grin with a missing tooth", "scratching the back of the head with one hand, other fist raised, grin", "as in the attached picture without the sword, broad fearless laugh", "slapping his own belly with one hand, other fist on the hip, roaring laugh", "round old man with both sleeves pushed up, fists on the hips, laughing eyes but solid stance"]),
    'K_sect_g3m_4': ('blade_m', '못생김', "high round forehead, thin receding hairline, very big round staring eyes, crooked front teeth, big ears", "thin and small",
                     "scared of everything and still never steps back; sweats before every bout", 2,
                     ["both fists held up too high in front of the chest, wide frightened eyes, teeth clenched, feet not moving back", "knees slightly bent in a guard, sweat drop, teeth clenched", "as in the attached picture without the sword, both fists raised in guard, trembling but glaring", "steady open-hand guard, big eyes now sharp, nervous half grin", "tiny wiry old man in a perfect relaxed open-hand guard, huge sharp eyes, crooked-tooth grin"]),
    'K_sect_g3f': ('hall_f', '여느', "round wide face, small sharp dark eyes, thick short eyebrows, small flat nose, one thin braid at the neck", "short and solid",
                   "says little, remembers every loss, trains until dark", 1,
                   ["chin down, glaring up, fists clenched, scraped knuckles wrapped in cloth", "as in the attached picture without the sword, fists closed, sullen fierce stare", "feet wide, one fist forward at chest height, level burning stare", "arms folded, feet wide, one corner of the mouth raised", "broad small old woman, fists on the hips, sharp small eyes, daring smile"]),
    'K_sect_g2f_2': ('hall_f', '여느', "tanned round face, thick straight eyebrows, short nose with a small nick, short spiky black hair tied in a stub", "sturdy, broad for a woman",
                     "hot-headed older sister of the hall, first to step in front of others", 2,
                     ["one fist raised high, shouting, plaster on the nose", "rolling up one sleeve, challenging grin", "as in the attached picture, fist pressed into palm, unafraid stare", "cracking her knuckles in front of the chest, confident grin, short hair with grey streaks", "short white spiky tied hair, one fist raised, laughing challenge, straight back"]),
    'K_sect_g3f_2': ('blade_f', '여느', "long oval face, bright narrow eyes, big laughing mouth, high ponytail with messy ends", "lean and quick",
                     "loves sparring more than food, teases her opponent, cannot stand still", 2,
                     ["bouncing on her toes, one fist forward, open-mouthed laugh", "one open hand held out palm up in a challenge, other hand on the hip, teasing grin", "as in the attached picture, one hand on the hip, loud fearless laugh", "tightening a wrist wrap, sly smile, ponytail with grey streaks", "lean old woman with a white ponytail, both fists up in a light playful guard, wide laugh"]),
    'K_sect_g3m_3': ('hall_m', '여느', "dark tanned skin, square head, very short cropped black hair with a tiny topknot, thick neck, flat broad nose, calm heavy-lidded eyes", "massive shoulders and arms",
                     "a gentle giant who never raises his voice; carries water for everyone, moves only when he must", 2,
                     ["big for his age, arms held a little away from the body, serious round face, fists closed", "flexing one forearm and looking at the viewer, shy pride", "as in the attached picture without the sword, fists closed, immovable", "arms folded over a huge chest, calm half smile", "wide old man still like a wall, one open palm raised to say stop, kind eyes"]),
    'K_sect_g3m_6': ('blade_m', '고움', "clean oval face, bright eyes, straight nose, easy smile, small topknot with loose bangs", "well-proportioned",
                     "sure he will win, keeps promises, a bit vain about his footwork", 2,
                     ["one thumb pointing at himself, confident grin", "one fist on the hip, other hand held out open, palm up", "as in the attached picture without the sword, one hand on the hip, confident smile", "one open palm forward in an invitation to spar, calm confident smile", "handsome old man, one hand behind the back, other hand inviting, bright eyes"]),
    'K_sect_g3m_7': ('blade_m', '여느', "sharp triangular face, burning amber-brown eyes, slanted eyebrows, high ponytail with long side locks", "lean and muscular",
                     "furious drive, fell once in front of everyone and never forgot it", 2,
                     ["fists clenched, scowling, small bruise on the cheek", "one fist gripped in the other hand, glaring", "as in the attached picture without the sword, fists closed, burning glare", "feet wide, one fist drawn back at the waist, cold focused glare", "gaunt old man with a white ponytail, one fist at the waist, eyes still burning"]),
    'K_sect_g2m': ('hall_m', '여느', "square tanned face, thick straight eyebrows, broad nose, firm wide mouth, short topknot", "heavy-boned and solid",
                   "the one everybody leans on; slow to speak, first to the gate", 2,
                   ["sturdy boy, arms folded, chin up", "fist pressed into the palm, serious", "as in the attached picture without the sword, one fist closed at the side, steady stare", "hands on the hips, wide stance, steady stare", "broad old man, fist pressed into the palm, warm steady stare"]),
    'K_sect_g2m_4': ('hall_m', '여느', "wide tanned face, narrow laughing eyes, thick eyebrows, big jaw, broad grin", "wrestler's build",
                     "loves a good opponent more than winning; cracks his knuckles while talking", 2,
                     ["cracking tiny knuckles, gap-toothed grin", "one sleeve pushed up, showing an arm muscle, grin", "as in the attached picture, cracking his knuckles, broad grin", "fist pressed into the palm, hearty grin, beard along the jaw", "big-bellied old man cracking his knuckles, delighted grin"]),
    'K_sect_g2m_6': ('blade_m', '고움', "even friendly face, brown hair in a high topknot, warm eyes, straight eyebrows", "fit",
                     "polite and stubborn, reads his opponent before moving", 2,
                     ["arms folded like a grown-up, clever smile", "chin in hand, sizing up the viewer, other fist ready", "as in the attached picture, arms folded, sure smile", "one hand on the sash, other hand open and ready, knowing smile", "arms folded inside wide sleeves, knowing smile, straight back"]),
    'K_sect_g2f': ('blade_f', '여느', "long narrow face, level cold eyes, thin eyebrows, small tight mouth, neat bun with a cloth tie", "tall and lean",
                   "strict with herself first; counts breaths before a fight", 2,
                   ["standing very straight, small fists at the waist, serious", "two fists at the waist in a training stance, stern", "as in the attached picture without the sword, one open palm at the waist, cold focus", "one palm forward at chest height, the other at the waist, stern", "thin upright old woman, one palm forward, unblinking stare"]),
    'K_sect_g2f_4': ('blade_f', '고움', "oval face, long clear eyes with raised corners, small smile, very long black high ponytail", "slender and strong",
                     "proud, hates being pitied, always takes the harder task", 2,
                     ["chin up, one hand on the hip, proud smile", "tying the ponytail tight with both hands behind the head, daring look", "as in the attached picture without the sword, one hand on the hip, proud look", "arms folded, chin up, proud half smile, ponytail with grey streaks", "elegant old woman with a long white ponytail, one hand on the hip, proud bright eyes"]),
    'K_sect_g2f_n1': ('hall_f', '여느', "freckled tanned face, wide toothy grin, thick eyebrows, wavy brown ponytail", "athletic",
                      "talks with her hands, laughs at bruises, picks fights with bigger people", 2,
                      ["both fists on the hips, freckles, missing front tooth, grin", "one fist punching into the open palm, toothy grin", "as in the attached picture, one hand on the hip, toothy grin", "rolling one shoulder with a hand on it, crooked grin, wavy ponytail with grey streaks", "freckled old woman, fist punching into the palm, toothy grin"]),
    # 교류전에는 같은 또래 스무 명이 한 화면에 선다(2026-12-31 사용자). 젊은 얼굴이 새로 생기도록 중년과 어린아이 그림부터 채운다.
    'K_sect_g1m': ('blade_m', '여느', "gaunt long face, sunken cheeks, deep-set hard eyes, thick angry eyebrows, moustache only from middle age", "lean and bony",
                   "hates losing to himself most; never praises anyone, keeps every promise", 3,
                   ["skinny boy, arms folded, scowling", "one fist pressed into the palm, hungry stare", "clean-shaven, fists at the waist, hard stare", "as in the attached picture, arms folded", "hands behind the back, chin up, eyes like a hawk"]),
    'K_sect_g1m_2': ('hall_m', '여느', "broad face, bushy black eyebrows, big laughing mouth, wide nose; full black beard only from middle age", "barrel-chested",
                     "the loudest voice in the hall; hugs the opponent after knocking him down", 3,
                     ["both fists raised high, shouting with joy", "chest out, one fist thumping the chest, big laugh", "clean-shaven with stubble, fists on the hips, roaring laugh", "as in the attached picture without the sword, fists on the hips", "huge white beard, fists on the hips, roaring laugh"]),
    'K_sect_g1m_4': ('hall_m', '여느', "tanned square face, thick eyebrows, very white wide smile, spiky short tied hair", "big muscular shoulders",
                     "sunny and tireless, runs up the mountain twice every morning", 2,
                     ["flexing both thin arms, wide smile", "fist thrown forward toward the viewer at chest height, wide smile", "as in the attached picture without the sword, fists closed, wide smile", "arms folded, wide smile with deep smile lines", "sleeves rolled up on still strong arms, fists on the hips, wide smile"]),
    'K_sect_g1f': ('blade_f', '여느', "round-cheeked oval face, straight firm eyebrows, tired kind eyes, small firm mouth, low bun", "sturdy",
                   "the one who bandages everyone and then spars with them again", 3,
                   ["pushing up both sleeves, determined", "tying a wrist wrap with her teeth and one hand, focused", "one hand on the hip, other fist closed, steady look", "as in the attached picture without the sword, one hand on the hip", "both hands open in a soft guard, warm sharp eyes"]),
    'K_sect_g1f_2': ('hall_f', '여느', "wide lively face, thick eyebrows, narrow shining eyes, big talking mouth, messy bun", "strong",
                     "shouts corrections across the yard; her students copy her laugh", 3,
                     ["hands cupped around a shouting mouth", "one fist raised, shouting a battle cry", "fist punching into the open palm, bold grin", "one hand on the hip, other open palm raised, mouth open calling out", "both fists on the hips, laughing out loud, messy white bun"]),
    'K_sect_g1f_4': ('blade_f', '고움', "sharp heart-shaped face, cold slanted eyes, thin straight eyebrows, very long black high ponytail", "tall and lithe",
                     "speaks last and strikes first; dislikes noise", 2,
                     ["arms folded, cold unimpressed look", "tightening one wrist wrap, sideways glance kept toward the viewer, cold", "as in the attached picture without the sword, arms folded, cold stare", "one hand resting on the sash, other fist closed, cold stare", "hands behind the back, long white ponytail, cold clear stare"]),
    'K_sect_dgm': ('clan_m', '여느', "round full face, small neat moustache only from middle age, double chin, narrow clever eyes, tidy topknot", "fat and heavy",
                   "polite until insulted; moves shockingly fast for his size", 3,
                   ["round boy, fists closed, puffed cheeks, determined", "open-hand guard, light on his feet, clever smile", "clean-shaven, one palm forward, clever narrow eyes", "as in the attached picture without the sword and without the chest patch", "round old man, one palm forward, narrow smiling eyes"]),
    'K_sect_dgm_2': ('clan_m', '고움', "straight-lined square face, clear level eyes, straight nose, neat topknot with a pin", "tall and square-shouldered",
                     "keeps the rules even when nobody looks; blushes when praised", 2,
                     ["standing at attention, chest out, very serious", "correct fist-and-palm salute, serious eyes", "as in the attached picture without the sword and without the chest patch", "one hand behind the back, other fist at the waist, level stare, short beard", "straight-backed old man, fist-and-palm salute, calm stare"]),
    'K_sect_dgf_2': ('clan_f', '고움', "fine oval face, raised confident eyebrows, clear eyes, tidy high bun with a pin", "slender",
                     "sharp tongue, sharper footwork; keeps score of every bout", 2,
                     ["one hand on the hip, clever smirk", "arms folded, one eyebrow raised", "as in the attached picture without the sword and without the chest patch, one hand on the hip", "one open palm held forward, sure half smile", "one hand on the hip, one eyebrow raised, sly smile"]),
    'K_sect_km_4': ('hall_m', '못생김', "wild shaggy black hair, thick eyebrows, wide gap-toothed mouth, small round eyes, flat nose", "wiry",
                    "never stops moving, steals dumplings, fearless of anyone bigger", 0,
                    ["as in the attached picture without the wooden sword, both fists raised, gap-toothed laugh", "cracking his knuckles, gap-toothed grin", "one fist raised at shoulder height, wild grin, stubble", "sleeves torn short, fist into the palm, wild grin, rough beard", "wild white hair, both fists up, gap-toothed laugh"]),
    'K_sect_kf': ('hall_f', '여느', "round freckled face, grumpy small eyes, thick short eyebrows, pressed-up lips, two short messy pigtails", "stocky",
                  "sulks, refuses help, and always comes back for one more round", 0,
                  ["as in the attached picture but face turned to the viewer, fists clenched, grumpy pout", "fists at the waist, grumpy glare", "fist into the palm, grumpy fearless glare", "arms folded, feet wide, grumpy look with one corner of the mouth up", "fists on the hips, grumpy glare, two short white pigtails"]),
    'K_sect_g1m_3': ('hall_m', '못생김', "blunt heavy face, broad flat nose, thick lips, big ears, hairline that starts high; bald top and grey moustache only in old age", "short, thick and heavy",
                     "grumbles all day, yet is first through every dangerous door", 4,
                     ["stout boy with a high forehead, fists on the hips, lower lip out", "rolling one shoulder, stubborn frown, high forehead", "fists closed at the waist, stubborn frown, thinning topknot", "arms folded, stubborn frown, half bald, black moustache", "as in the attached picture without the sword, fists closed"]),
    'K_sect_g1f_n4': ('blade_f', '고움', "long elegant face, playful half-closed eyes, thin arched eyebrows, half smile, one very long black braid over the shoulder", "tall and supple",
                      "teases her opponents until they lose their temper, then wins", 2,
                      ["holding her braid in one hand, cheeky half smile", "one hand open in guard, teasing half smile", "as in the attached picture without the sword, one hand on the hip", "arms folded, knowing half smile, long braid with grey streaks", "one open palm forward, long white braid, amused half smile"]),
    'K_sect_dgf': ('clan_f', '여느', "square strong jaw, heavy-lidded stern eyes, flat straight eyebrows, wide firm mouth, high bun with a pin", "broad-shouldered",
                   "runs the training yard like a drum; never repeats an order", 3,
                   ["fists closed at the sides, stern stare", "tightening a wrist wrap, stern stare", "one fist in the open palm, stern stare", "as in the attached picture without the sword and without the chest patch", "hands behind the back, chin up, stern stare"]),
    'K_sect_dgf_3': ('clan_f', '여느', "long bony face, high cheekbones, sharp narrow eyes, hooked nose, thin lips, low loose bun", "tall and bony",
                     "sees every mistake; the pupils fear her silence more than her palm", 3,
                     ["thin girl, arms folded, narrow suspicious eyes", "one open hand held low in guard, narrow sharp eyes", "one hand on the sash, other fist closed, narrow sharp eyes", "as in the attached picture without the sword and without the chest patch", "one open palm raised, narrow sharp eyes, thin smile"]),
    'K_sect_dgm_3': ('clan_m', '못생김', "big square head, bulging eyes, large bulbous nose, wide mouth, high forehead; bald top and thick grey moustache only in old age", "stocky with a big belly",
                     "quick to rage and quick to forgive, always hungry", 4,
                     ["stout boy, fists up, bulging angry eyes", "stamping one foot, fists closed, bulging eyes", "fists on the hips, bulging fierce eyes, big nose", "arms folded over the belly, thinning hair, black moustache", "as in the attached picture without the sword and without the chest patch"]),
    'K_sect_dgm_5': ('clan_m', '여느', "scar crossing the forehead from young adulthood on, thick slanting eyebrows, deep-set eyes, strong nose, wild topknot; drooping moustache only from middle age", "lean and hard",
                     "came back alive from three wars and still trains before dawn", 4,
                     ["wild-haired boy without any scar, fists up, fierce eyes", "no scar yet, one palm forward, fierce eyes", "fresh scar on the forehead, fists closed, fierce eyes", "scarred forehead, arms folded, black drooping moustache", "as in the attached picture without the sword and without the chest patch"]),
    'K_sect_g2m_2': ('blade_m', '못생김', "long crooked face, one eyebrow higher than the other, hollow cheeks, crooked teeth, long nose, unruly topknot", "stooped and thin with long arms",
                     "sly, fights dirty, but never sells out a fellow disciple", 2,
                     ["thin boy, hands on the hips, crooked grin", "rubbing his palms together, sly crooked grin", "as in the attached picture without the sword but face turned to the viewer, sly crooked grin", "one open hand held out, sly crooked grin, thin beard", "hands behind the back, crooked grin with missing tooth"]),
    'K_sect_g2m_3': ('blade_m', '여느', "very long horse-like face, long straight nose, droopy half-closed eyes, thin eyebrows, blue ribbon at the topknot", "tall and lanky",
                     "looks half asleep until the first blow lands", 2,
                     ["lanky boy, arms folded, one sleepy eye open wide", "one open hand lazily raised in guard, sharp glint in sleepy eyes", "as in the attached picture without the sword, both fists closed", "one hand behind the back, other palm forward, sleepy sharp eyes", "both hands behind the back, sleepy knowing eyes"]),
    'K_sect_g2m_7': ('blade_m', '여느', "narrow fox-like face, thin slit eyes, sharp chin, thin sneering mouth, loose wild half-tied black hair", "wiry",
                     "proud of coming from nothing; smiles most when he is cornered", 2,
                     ["wild-haired boy, chin up, thin defiant smile", "one fist wiped across the chin, thin defiant smile", "as in the attached picture without the sword but face turned to the viewer", "arms folded, thin smile, short chin beard", "one open palm low, long white wild hair, thin smile"]),
    'K_sect_g2m_n1': ('hall_m', '여느', "round red-cheeked face, eyes squeezed shut by laughter, wide mouth, short nose, messy short tied hair", "huge and fat",
                      "eats for five, laughs when hit, cries at weddings", 2,
                      ["round boy slapping his own belly, laughing", "both fists up, laughing", "as in the attached picture without the sword, fists on the hips, laughing", "one fist thumping the chest, laughing, short beard", "both hands on the big belly, laughing"]),
    'K_sect_g2f_3': ('blade_f', '고움', "calm egg-shaped face, long cool eyes, straight nose, small closed mouth, neat low bun with loose strands", "slender and upright",
                     "remembers every move she has ever seen and never boasts", 2,
                     ["hands folded in front, steady cool gaze", "one open palm forward, steady cool gaze", "as in the attached picture without the sword, arms folded, face to the viewer", "one hand behind the back, other fist at the waist, cool gaze", "both hands behind the back, cool clear gaze"]),
    'K_sect_g3f_3': ('blade_f', '여느', "thin pale face, downturned worried eyebrows, large dark eyes, two round hair buns", "thin",
                     "shakes before every fight and has never once run away", 1,
                     ["both fists held up close to the chest, frightened but staring straight ahead", "as in the attached picture without the sword, fists held to the chest, frightened but steady eyes", "one trembling open palm forward, worried eyebrows, burning eyes", "fists at the waist, worried eyebrows, steady burning eyes", "both palms in a soft guard, worried eyebrows, brave calm eyes, two white buns"]),
    'K_sect_g3f_4': ('hall_f', '고움', "bright round face, big sparkling eyes, thin eyebrows, open smile, long wavy brown-black high ponytail", "light and springy",
                     "makes friends with everyone she beats", 1,
                     ["one fist raised, bright open smile", "as in the attached picture without the sword, fists closed in front, bright smile", "fist-and-palm salute, bright confident smile", "one hand on the hip, other fist raised, warm bright smile", "both hands on the hips, bright smile, long white ponytail"]),
    'K_sect_g3f_5': ('hall_f', '고움', "small heart-shaped face, round mischievous eyes, small open mouth, two round buns with green ribbons", "small and quick",
                     "plays tricks on the elders and trains hardest when nobody looks", 1,
                     ["hands behind the back, mischievous grin", "as in the attached picture without the sword, hands on the hips", "light open-hand guard, mischievous grin", "arms folded, mischievous grin, two buns with grey streaks", "one hand on the hip, winking, two white buns"]),
    'K_sect_g3f_6': ('blade_f', '고움', "soft sad-looking oval face, gentle downturned eyes, thin eyebrows, one thick side braid over the shoulder", "slender",
                     "soft voice and iron wrists; gets angry only for others", 1,
                     ["small fists closed at the sides, gentle eyes set hard", "as in the attached picture without the sword, one hand tightening the other wrist wrap, eyes lifted to the viewer", "one open palm forward, gentle eyes set hard", "one hand on the braid, other fist closed, calm firm eyes", "both open palms in a soft guard, thick white side braid, calm firm eyes"]),
    'K_sect_g3f_n1': ('hall_f', '여느', "round cheeks, thick angry little eyebrows, stubborn mouth, two messy buns with green ribbons", "small and sturdy",
                      "challenges anyone who calls her small", 1,
                      ["chin up, both fists raised, angry little frown", "as in the attached picture without the sword, one fist raised", "fists at the waist, stubborn fierce stare", "one fist in the open palm, stubborn grin", "fists on the hips, stubborn fierce stare, two white buns"]),
    'K_sect_g3m_5': ('blade_m', '여느', "hollow-cheeked face, heavy dark rings under narrow eyes, long fringe falling on one side, thin lips", "thin and bony",
                     "trains alone at night; speaks three words a day, all of them honest", 2,
                     ["thin boy with dark-ringed eyes, one fist raised to the chin", "one hand gripping the other wrist, piercing stare", "as in the attached picture without the sword, one fist raised at chest height, piercing stare", "arms hanging ready, fists closed, piercing stare, thin beard", "one palm forward, piercing stare, thin white hair"]),
    'K_sect_g3m_8': ('blade_m', '고움', "fine sharp face, long cold eyes, thin straight eyebrows, long loose half-tied black hair", "slim and upright",
                     "arrogant because he works harder than everyone and knows it", 1,
                     ["arms folded, chin up, cold eyes", "as in the attached picture without the sword but face turned to the viewer, fists closed", "one hand behind the back, other open palm forward, cold proud eyes", "arms folded, cold proud eyes, short neat beard", "hands behind the back, long white hair, cold proud eyes"]),
}


# 무기별 한 벌(2026-12-31 사용자: 무기를 들어도 되고, 이름을 무기별로 다르게 저장한다). 파일 이름은 `<사람>_<무기>_<나이 자리>`다.
# 무기: (한글 이름, 무기 설명, 자세 두 벌). 자세만 여기서 정하고 표정은 그 사람의 성격에서 나온다.
WEAPONS = {
    'sword': ('검', "one plain straight Chinese double-edged sword (jian) with a simple dark wooden grip, small steel guard and dark wooden scabbard", [
        ["holding a small wooden practice sword upright in one fist, other fist closed", "sheathed sword held at the side in one hand, other hand closed on its grip", "sword drawn and held low, blade pointing down and close to the leg, other hand closed at the waist", "sheathed sword at the hip, one hand resting firmly on its grip", "sheathed sword held upright in front, both hands on the grip, tip of the scabbard on the ground"],
        ["small wooden practice sword resting on one shoulder, other fist on the hip", "sword drawn, held upright close in front of the shoulder", "sheathed sword at the hip, arms folded", "sword drawn and held low, blade pointing down and close to the leg", "sheathed sword held behind the back in one hand, other hand in a fist at the waist"]]),
    'saber': ('도', "one plain broad curved Chinese single-edged sabre (dao) with a simple dark grip and round steel guard", [
        ["holding a small wooden practice sabre with both hands, upright", "sabre resting flat on one shoulder, other fist on the hip", "sabre held low in one hand, broad blade pointing down and close to the leg, other fist closed", "sabre resting on one shoulder, other hand on the sash", "sabre standing point down in front, both hands on the grip"]]),
    'spear': ('창', "one long plain Chinese spear, dark wooden shaft taller than the person, leaf-shaped steel head, no tassel", [
        ["holding a short plain wooden pole upright with both hands", "spear standing upright beside the body in one hand, other fist closed", "spear held upright close to the body with both hands, steel head above the head", "spear standing upright beside the body in one hand, other hand on the hip", "spear standing upright beside the body in one hand, other hand behind the back"]]),
    'staff': ('봉', "one plain round dark wooden fighting staff as tall as the person", [
        ["holding a short wooden staff upright with both hands", "staff resting behind the neck close to the body and steeply upright, one hand on it", "staff standing upright beside the body in one hand, other open palm forward", "staff standing upright beside the body, other fist on the hip", "both hands on the top of the upright staff in front"]]),
    'kick': ('각', "no weapon at all; shins and ankles are wrapped tightly with green cloth over light cloth shoes instead of boots", [
        ["hands on the hips, one knee lifted high to the front", "fists up in guard, one heel lifted, light on the feet", "one knee lifted high to the front with the foot tucked, fists in guard, perfect balance", "arms folded, standing wide on strong legs, one heel lifted", "hands behind the back, one knee lifted to the front, perfect calm balance"]]),
}


def prompt_weapon(oid, weapon, variant=0):
    """같은 사람을 정한 무기를 든 모습으로. 맨손(권)은 prompt_old다."""
    _, desc, poses = WEAPONS[weapon]
    t = prompt_old(oid, poses[variant % len(poses)])
    if weapon == 'kick':
        rule = "NO WEAPONS AND NO PROPS. This person fights with the legs: " + desc + ". Hands are only closed fists or fully open palms, never a single raised finger. Exactly five fingers. "
        t = t.replace("Every figure stands upright with both feet flat on the ground, no crouching or bending over", "The body stays upright; a lifted knee stays within the width of the shoulders; no crouching or bending over")
    else:
        rule = ("THE WEAPON: every figure carries the same kind of weapon and nothing else: " + desc + ". If the attached picture shows another weapon, replace it. The child carries the small wooden practice version named in the pose. "
                "The weapon stays upright or close to the body, never sticks out sideways, never crosses the face, and never touches the next figure. It is dark wood and plain grey steel, never blue, green or pink. Hands grip it naturally with five fingers each; a free hand is a closed fist or an open palm, never a single raised finger. No other props, no tassel, no wooden tag, no badge. ")
    a, b = t.index('NO WEAPONS AND NO PROPS'), t.index('The clothes must suit any martial sect')
    t = t[:a] + rule + t[b:]
    return t.replace('only the weapon is removed. ', 'only the weapon and the pose follow the rules below. ').replace('Draw THIS SAME PERSON at five ages.', 'Draw THIS SAME PERSON at five ages. Leave a clear strip of empty magenta between every two figures, sleeves included.', 1)


def prompt_old(oid, poses=None):
    kind, grade, face, build, mood, at, act = OLD[oid]
    act = poses or act
    sex = kind[-1]
    hair = ["exactly as in the attached picture" if i == at else "the same hairstyle and hairline as in the attached picture, " + w for i, w in enumerate(
        ["shorter and simpler, as on a small child", "a little shorter and messier", "full and strong", "with grey streaks" + (", stubble, short moustache or beard" if sex == 'm' else ""), "white and thinner"])]
    t = prompt((kind + '1', grade, face, build, mood), hair, act)
    head = t[:t.index('Generate one wide landscape image.')]
    n = ['first', 'second', 'third', 'fourth', 'fifth'][at]
    return t.replace(head, f"The attached picture is an existing character of ours. Draw THIS SAME PERSON at five ages. The {n} figure (age {STAGES[at][1]}) must be this very person as drawn in the attached picture: same face, same eyes and eyebrows, same hair, same skin tone, same body proportions, same robe; only the weapon is removed. "
                     "The other four are the same person younger and older: keep the eye shape, eyebrow shape, nose, mouth, ears, face marks and skin tone, and change the skull, cheeks, body and clothes with age. The 45 year old must look clearly twenty years older than the 25 year old: heavier lids, deep lines from nose to mouth, sagging jaw line, thicker body. "
                     "FIGHTING SPIRIT: all five are trained martial artists. Eyes are alive and focused, back straight, feet planted wide, weight low, hands ready; nobody looks limp, bored or sad. The spirit fits the age: a child who refuses to lose, a hungry trainee, a fighter in full strength, a hardened veteran, an old master at ease. "
                     "HAIR BY AGE, even when the attached picture is an old person: the 8, 14 and 25 year olds have pure black hair with a full young hairline, smooth skin, no grey, no wrinkles, no scars from later life and no beard; the 45 year old has mostly black hair with a few grey streaks; only the 66 year old is white-haired, and any baldness is far more advanced at 66 than at 45. "
                     "PERSONALITY: this is one particular human being, not a type. Let the temperament and habit below show in the eyes, the mouth, the shoulders and the hands of every figure, with small lived-in details such as calloused taped knuckles, a cowlick or a crooked grin. "
                     "Match the attached picture's line weight, black shadow shapes, cel shading and flat colors exactly. ").replace('the attached sheet shows some', 'the attached picture shows one').replace('Hands are empty: at the sides, behind the back, folded in front, on the hip or saluting, as each pose says.', 'Hands are empty and do what each pose says. Hands are only closed fists or fully open palms: never a single raised finger, never a pointing or beckoning finger, no rude gesture. Exactly five fingers.').replace('Every figure stands upright', 'Wrist wraps are always the same green as the sash, never skin-colored or white. Every figure stands upright')


# 직책(2026-12-31 사용자: 순찰대, 외유 장로, 교두 같은 직책도 넣되 모두 똑같이 만들지 말고, 인물마다 갈 수 있는 길이 다르게 한다).
# 자리는 docs/design/world/v2-org-charts.md의 기관과 부대에 있는 것만 쓴다. (한글 이름, 있는 곳, 차림과 소지품, 자세)
POSTS = {
    'gate': ('산문지기', '모든 문파', "short thick work jacket, trousers tied at the shin, a ring of big old iron keys at the sash, a long plain wooden bar", "holding the wooden bar upright, planted like a post, sizing up the visitor"),
    'patrol': ('순찰대', '계율전 순찰, 순산대, 성 순찰조', "short jacket under a plain dark brown leather vest, leather forearm guards, trousers tucked into tall boots, a small unlit round plain paper lantern hanging from the sash", "alert, one hand near the hip, other fist closed, scanning straight ahead"),
    'squad': ('검단원·조장', '검단, 도단, 권단', "fitted knee-length fighting robe with sleeves bound tight by wrist wraps, broad sash, tall boots", "weapon ready in the lowered hand, weight forward, sharp eyes"),
    'captain': ('대주', '검단의 대, 무사단', "knee-length fighting coat with plain leather shoulder guards, broad sash, wrist wraps, tall boots", "one hand on the hip, other fist closed at the chest, giving a short command"),
    'master': ('단주·당주', '단과 당의 머리', "long split coat with wide shoulders over a fighting robe, broad sash with long ends", "arms folded, feet wide, measuring stare"),
    'trainer': ('교두', '연무전, 태극전, 무당', "sleeves rolled and tied up above the elbows, sturdy hip-length training jacket, broad sash, trousers tied at the shin", "holding a plain wooden practice stick upright, other fist on the hip, calling out an order"),
    'law': ('집법', '계율전, 계율당, 집법당', "severe floor-length coat closed to a high collar, narrow sleeves, wide flat sash, hair tied tightly", "standing perfectly straight, one hand behind the back, other hand holding a short dark flat wooden rod against the chest"),
    'books': ('장경각 서고지기', '장경각, 지당', "long narrow-sleeved robe with cloth sleeve covers, a small oil lamp at the sash", "a stack of thread-bound books held against the chest with one arm, other hand raised open to stop someone"),
    'medic': ('의약당', '의약당, 약왕원', "knee-length robe with a plain cream apron, sleeves tied back by a cord, a wooden medicine box on a shoulder strap", "one hand on the box strap, other hand holding a rolled bandage, tired steady eyes"),
    'pills': ('단약방', '단약방, 단방', "short soot-stained jacket with sleeves rolled up, a thick plain cream apron, a cloth tied round the forehead", "holding a small clay medicine pot by both handles, squinting from the smoke"),
    'envoy': ('외무당 사절', '외무전, 외무당, 외당', "neat floor-length formal robe with medium sleeves and a sleeveless outer coat, slim sash", "holding a closed plain letter case in one hand, other hand open and polite, eyes that miss nothing"),
    'escort': ('상단 호위', '상단 호위대, 선단 호위대', "travel-worn short coat, a rolled blanket across the back, leather forearm guards, a waterskin at the sash, dusty boots", "one thumb in the sash, other hand resting on the weapon, watching the road"),
    'courier': ('전령', '군사부, 총타, 변경당', "light short jacket, close leg wraps, thin shoes, a flat message tube tied diagonally across the chest", "one hand gripping the strap of the tube, body light on the feet, out of breath but grinning or grim"),
    'guide': ('산길잡이', '설산당, 변경당, 서경대', "thick padded coat with a plain grey fur collar, wrapped legs, a coil of rope on the shoulder", "a long rough walking pole held upright, face hardened by wind, eyes narrowed at the distance"),
    'stores': ('곳간지기', '운수전, 전곡당, 내당', "plain long vest over a work robe, sleeves pushed up, a wooden counting frame at the sash", "one hand holding an account book, other hand on the hip, doubtful look"),
    'smith': ('병기고 장인', '병기고, 암기당, 도방', "heavy dark leather apron over a sleeveless jacket, bare strong forearms, thick gloves tucked in the sash", "a short hammer resting in one hand, other fist on the hip, proud look"),
    'planner': ('군사', '군사부, 지당, 진법당', "long wide-sleeved scholar's robe with an outer coat, a rolled map under one arm", "one hand touching the chin, half smile, calculating eyes"),
    'roamer': ('외유 장로', '모든 문파', "worn travelling cloak over a knee-length robe, a wide straw hat hanging on the back by a cord, a small cloth bundle across the chest, a brown gourd at the sash, dusty boots", "leaning lightly on a rough walking staff, relaxed knowing smile, still dangerous"),
    'elder': ('장로', '장로원', "dignified floor-length robe with very wide sleeves under a long sleeveless outer coat, broad sash, simple hairpin", "hands joined inside the front of the sleeves at the waist, calm heavy authority"),
    'hermit': ('은거 고수', '후산', "simple patched knee-length robe with sleeves rolled up, straw sandals, hair half loose", "a bundle of firewood under one arm, other hand scratching the neck, eyes far too sharp for a woodcutter"),
    'grand': ('태상장로', '태상장로, 원로회', "heavy layered floor-length robe with an open mantle, long sleeves, simple high hairpin", "both hands resting on the top of a plain straight cane, chin level, a gaze that silences a room"),
}
# 인물마다의 길: 무기, 그리고 (자리, 나이) 다섯. 성격과 버릇에서 끌어냈고 같은 길은 하나도 없다. 앞의 여섯은 시험으로 다섯 자리를 똑같이 뽑았고, 여기 적힌 자리만 쓴다.
PATHS = {
    'K_sect_g1m': ('sword', [('patrol', 27), ('law', 48), ('elder', 66)]), 'K_sect_g1m_4': ('saber', [('patrol', 27), ('trainer', 42)]),
    'K_sect_g3m_5': ('sword', [('patrol', 27), ('roamer', 62)]), 'K_sect_g2m_3': ('spear', [('trainer', 42), ('elder', 66)]),
    'K_sect_g1f': ('fist', [('trainer', 42), ('roamer', 62)]), 'K_sect_g2f': ('sword', [('law', 48), ('elder', 66)]),
    'K_sect_g3m': ('sword', [('gate', 22), ('patrol', 30), ('gate', 45), ('stores', 54), ('hermit', 68)]),
    'K_sect_g3m_2': ('fist', [('stores', 24), ('pills', 33), ('stores', 45), ('trainer', 52), ('elder', 67)]),
    'K_sect_g3m_4': ('sword', [('courier', 20), ('books', 30), ('planner', 44), ('books', 58), ('elder', 68)]),
    'K_sect_g2m_4': ('fist', [('squad', 25), ('captain', 35), ('trainer', 46), ('master', 54), ('roamer', 65)]),
    'K_sect_g3m_3': ('staff', [('gate', 22), ('smith', 32), ('captain', 42), ('smith', 55), ('hermit', 68)]),
    'K_sect_g3m_8': ('sword', [('squad', 22), ('captain', 31), ('master', 44), ('elder', 58), ('grand', 72)]),
    'K_sect_g2m_7': ('sword', [('courier', 20), ('escort', 28), ('guide', 40), ('captain', 50), ('roamer', 66)]),
    'K_sect_g3f': ('fist', [('squad', 22), ('guide', 32), ('trainer', 45), ('law', 55), ('grand', 72)]),
    'K_sect_g3f_2': ('fist', [('courier', 20), ('escort', 29), ('envoy', 41), ('trainer', 52), ('roamer', 66)]),
    'K_sect_g3f_3': ('sword', [('medic', 21), ('medic', 34), ('pills', 46), ('books', 57), ('elder', 67)]),
    'K_sect_g3f_4': ('spear', [('escort', 22), ('envoy', 32), ('master', 45), ('envoy', 56), ('elder', 66)]),
    'K_sect_g2f_2': ('fist', [('patrol', 24), ('captain', 34), ('smith', 45), ('gate', 56), ('hermit', 70)]),
    'K_sect_g2f_3': ('sword', [('books', 23), ('squad', 30), ('planner', 43), ('law', 55), ('grand', 72)]),
    'K_sect_g2f_4': ('sword', [('squad', 23), ('captain', 32), ('master', 43), ('guide', 54), ('hermit', 69)]),
}


def prompt_role(oid, weapon=None):
    """이미 뽑은 다섯 나이 그림을 붙이고, 그 사람의 길(PATHS)에 있는 자리를 차례로 그리게 한다."""
    kind, grade, face, build, mood, _, _ = OLD[oid]
    w, path = PATHS[oid]
    weapon = weapon or w
    man = 'woman' if kind[-1] == 'f' else 'man'
    old = prompt_old(oid)
    view = old[old.index('FRONT VIEW:'):old.index('NO WEAPONS AND NO PROPS')]
    fighters = [str(i + 1) for i, (k, _) in enumerate(path) if k in ('patrol', 'squad', 'captain', 'escort')]
    arm = 'This person fights bare-handed and carries no weapon, only the things named for each figure.' if weapon == 'fist' or not fighters else f"Only figure {' and '.join(fighters)} carries a weapon: {WEAPONS[weapon][1]}; a long weapon stands upright beside the body, a short one is sheathed at the hip or lowered in one hand."
    like = lambda a: 'third' if a < 38 else 'fourth' if a < 58 else 'fifth'
    rows = ' '.join(f"({i + 1}) age {a}, face like the {like(a)} figure of the attached sheet: wearing {POSTS[k][2]}; pose: {POSTS[k][3]}." for i, (k, a) in enumerate(path))
    return (f"The attached sheet shows ONE existing character of ours at the ages 8, 14, 25, 45 and 66. Draw this SAME {man} again as an adult, {len(path)} times, in the posts this one person held during a life in a martial sect. Keep the face, eye shape, eyebrows, nose, mouth, ears, skin tone, hairstyle and body build of the attached sheet. "
            "The post must be readable from the clothes and the things carried alone. Do not copy the clothes and poses of the attached sheet. Match its line weight, black shadow shapes, cel shading and flat colors exactly. "
            "Generate one wide landscape image. The figures stand side by side in one row in the order given. Full body from head to feet for each, nothing cropped, feet on one common ground line. Leave a clear strip of empty magenta between every two figures, sleeves, cloaks and carried things included. Plain flat #FF00FF background, no shadow on the ground, no text, no numbers, no frames. " + STYLE +
            f"This is {GRADE[grade]}. Ancient Chinese wuxia setting, no Japanese, Western or modern items. Modest closed clothing. Permanent features: {face}. Build: {build}. Temperament: {mood}. "
            "Trained martial artist at every age: living, focused eyes and firm feet; every figure has a different expression that fits both the temperament and the post. Hair is pure black until 38, black with grey streaks until 58, white after 64. " + view + arm +
            " Hands are natural with five fingers each: a grip, a closed fist or an open palm, never a single raised finger. No badge, no emblem, no letters, no religious items, no shaved head; the clothes must suit any martial sect. " +
            ("At every age one glance must show that this is a woman: slim neck, soft jaw, longer lashes drawn as one dark line, narrow sloping shoulders and a visible waist under closed modest clothes. " if man == 'woman' else "") +
            f"The figures: {rows} " + KEY.replace('Leather dark brown-grey', 'Every cloak and outer coat is the same steel-blue; aprons are plain cream. Straw, wood, paper and leather keep their own dull natural color. Leather dark brown-grey')).strip()


# 동네 사람(2026-12-31 사용자: 평민도 같이 뽑는다). 있는 그림을 붙이고 빠진 나이를 채운다. 무인이 아니므로 투지 대신 살림과 버릇이 보이게 한다.
# id: (성별, 등급, 얼굴, 체격, 버릇, at, 하는 일, 다섯 나이의 차림과 자세). at 자리는 붙인 그림을 정면으로 옮긴다.
FOLK = {
    'B01_s2': ('m', '여느', "tanned oval face, honest droopy eyes, thick straight eyebrows, short spiky hair", "lean and wiry", "works before sunrise, dozes off standing up", 2, '농부',
               ["short jacket, bare feet, both arms around a big pumpkin", "rolled trousers, a small sickle in the sash, wiping the forehead", "the hoe on the shoulder", "work jacket with a towel round the neck, hoe held upright, proud tired smile", "padded vest, straw hat on the back, both hands on an old hoe"]),
    'B02_n1': ('f', '여느', "round sunny face, big laughing mouth, thick eyebrows, headcloth", "sturdy", "sings while working, knows everyone's business", 2, '농가 아낙',
               ["short jacket, holding a hen almost as big as her", "headcloth, a sheaf of rice under one arm", "the sheaf of rice in both arms", "headcloth, a wide winnowing basket on the hip, talking", "padded jacket, headcloth over white hair, a small basket of beans"]),
    'Z_farm_3': ('m', '여느', "long worried face, drooping eyebrows, thin moustache when grown, hollow cheeks", "thin", "apologises first, never cheats", 3, '소작농',
                 ["oversized patched jacket, clutching a straw hat to the chest", "carrying a bundle of straw on the back", "work clothes, a carrying frame with sacks", "straw hat held in front with both hands", "padded patched jacket, bent a little, both hands on a stick"]),
    'Z_farm_5': ('f', '여느', "broad square face, small stern eyes, flat nose, firm mouth", "stout and strong", "scolds loudly and feeds everybody", 3, '동네 아주머니',
                 ["chubby girl, a wooden ladle raised", "apron, carrying a full water jar on the hip", "apron, sleeves rolled, kneading bowl under one arm", "both hands resting on the apron", "padded jacket, one fist on the hip, a steamer basket in the other arm"]),
    'A20': ('m', '여느', "round soft face, smiling closed eyes, small moustache when grown, double chin", "fat", "counts everything twice, gives children sweets", 3, '구멍가게 주인',
            ["chubby boy hiding a steamed bun behind the back", "shop apron, a stack of small boxes in both arms", "shop apron, a counting frame under one arm, eager smile", "the counting frame in hand, other hand on the belly", "padded long vest, white moustache, a small paper bag of sweets held out"]),
    'A23': ('f', '여느', "wide cheerful face, big open laugh, round nose, loose bun", "stout", "laughs before she finishes the joke", 3, '국밥집 주모',
            ["short jacket, licking a big wooden spoon", "apron, two bowls held high", "apron, a towel on the shoulder, a tray of bowls", "the ladle raised, other hand on the hip", "padded jacket and apron, a small ladle, warm laugh"]),
    'A14_n1': ('m', '고움', "bright square face, strong eyebrows, wide easy smile, headband", "broad-shouldered", "cannot say no when asked for help", 2, '심부름꾼',
               ["running errands with a letter in hand", "a small sack on the shoulder", "the sack on the shoulder, other hand on the hip", "belted jacket, a coil of rope on the shoulder, easy smile", "long vest, a bundle on the back, hand raised in greeting"]),
    'A17': ('f', '고움', "gentle oval face, soft half-moon eyes, small mouth, loose low bun", "slender", "remembers every kindness, quietly stubborn", 2, '마을 처녀',
            ["short skirt and jacket, a small bunch of wild flowers", "plain skirt, a sewing basket held in front", "a cloth bundle held in front with both hands", "skirt and apron, a folded blanket over one arm", "padded jacket and long skirt, prayer-like folded hands, soft smile"]),
    'A01_n1': ('m', '여느', "round face, wide bright eyes, gap-toothed grin, tuft of hair sticking up", "small and quick", "always hungry, always first to hear news", 0, '동네 아이',
               ["a rice ball in both hands", "patched jacket, a slingshot tucked in the sash, arms folded", "a peddler's box on straps, calling out with a grin", "a peddler's long vest, two bundles, weathered grin", "white tuft of hair, padded vest, a rice ball in one hand, gap-toothed grin"]),
    'A04_n1': ('f', '여느', "small round face, large quiet eyes, faint freckles, short pigtails", "thin", "watches first and speaks later", 0, '나물 캐는 아이',
               ["a small basket of greens in both hands", "short pigtails, a larger basket on the back, a small hoe", "a flat basket of herbs on the hip, calm smile", "headcloth, a market scale in one hand, a basket on the arm", "white thin hair in a low bun, a basket of greens held in front, kind quiet eyes"]),
    'Z_porter_2': ('m', '여느', "lined square face, short beard when grown, heavy eyelids, head wrap", "thick shoulders", "saves words and coins for his daughters", 3, '짐꾼',
                   ["a small sack hugged with both arms", "thin boy with a carrying frame too big for him", "bare forearms, a huge sack on the shoulder", "a coil of rope in one hand", "stooped shoulders, carrying frame used as a leaning post, white beard"]),
    'B13_s2': ('m', '여느', "round flushed face, sleepy small eyes, thick lips, headcloth", "fat and strong", "tastes everything twice, shy with girls", 2, '숙수',
               ["chubby boy with a radish in both hands", "headcloth and apron, carrying a stack of bowls", "a kitchen cleaver lowered in one hand, towel on the shoulder", "thick apron, a big wok held at the side", "padded vest and apron, a long wooden spoon like a cane, content smile"]),
    'Z_craft_2': ('m', '여느', "long plain face, receding hairline, patient narrow eyes, small chin", "average", "measures everything with his hand", 3, '목수',
                  ["a wooden toy horse in both hands", "work apron, a plank under one arm", "work apron, a saw at the side", "a small wooden bowl held in one hand", "bald crown, padded jacket and apron, a carved duck in one hand"]),
    'B11_n1': ('m', '고움', "slim smart face, lively eyes, thin smile, soft cloth cap", "slim", "bargains for sport", 2, '젊은 장사꾼',
               ["a string of coins held up proudly", "cloth cap, a tray of needles and thread on straps", "the account book and counting frame", "neat long coat, thin moustache, account book under the arm", "padded coat, white goatee, counting frame in hand, sly smile"]),
    'E03_n2': ('f', '여느', "pointed lively face, laughing eyes, long eyebrows, high bun", "slim", "cannot keep a secret", 2, '매파',
               ["whispering behind one hand", "a bundle of ribbons in one hand", "a rolled letter and red thread, one hand open", "a basket on the arm, one hand open mid-story", "padded jacket, white high bun, a rolled letter, delighted grin"]),
    'G12': ('f', '고움', "clear oval face, calm eyes, straight nose, headcloth", "healthy and upright", "never wastes a grain", 2, '젊은 아낙',
            ["hugging a cabbage", "a water jar on the hip", "a basket of greens, other hand on the hip", "headcloth and apron, a folded cloth over the arm", "padded jacket, headcloth over white hair, a basket of greens"]),
    'A16': ('f', '여느', "sharp tanned face, fierce eyebrows, thin lips, ragged high ponytail", "bony and strong", "proud, pays every debt", 2, '물장수',
            ["a small bucket held with both hands", "one big bucket at the side, chin up", "a shoulder pole with two covered buckets held close to the body", "patched jacket, a rope on the shoulder, arms folded", "white ragged ponytail, padded patched jacket, a small bucket, chin up"]),
    'A13_n1': ('m', '고움', "tanned bright face, white teeth, thick eyebrows, headband, messy hair", "athletic", "swims better than he walks", 2, '어부',
               ["wet hair, a fish hugged in both arms", "a fishing basket on the back", "a net on the shoulder, a basket of fish", "headband, a net on the shoulder, crow's feet", "straw hat on the back, a short bamboo rod held upright, toothy grin"]),
    'Z_fish_3': ('f', '여느', "tanned round face, dimples, broad smile, headcloth", "strong arms", "sells the last fish cheaper", 3, '어촌 아낙',
                 ["bare feet, a big seashell in both hands", "headcloth, a basket of clams", "sleeves tied back, a flat basket of fish on the hip", "mending a net held in front", "headcloth over white hair, a small net over one arm, dimpled smile"]),
    'A07_n1': ('m', '못생김', "round shaven-looking short hair, flat nose, squeezed laughing eyes, big ears", "stocky", "eats anywhere, sleeps anywhere", 1, '머슴',
               ["short cropped hair, a corn cob in hand", "a bowl of rice in one hand, straw hat on the back", "short hair, a bundle of firewood on a frame, big laugh", "short greying hair, an axe lowered in one hand, sweat towel", "short white hair, padded jacket, a bowl in hand, squeezed laughing eyes"]),
    'A22': ('f', '여느', "thin tired face, deep-set eyes, high cheekbones, headcloth", "thin", "worries for everyone but herself", 3, '빨래하는 아낙',
            ["a folded cloth hugged to the chest", "headcloth, a wash basket on the hip", "headcloth, sleeves rolled, a wash paddle in one hand", "a pile of laundry in both arms", "white hair under a headcloth, a folded blanket in both arms, relieved smile"]),
    'B07_s2': ('m', '여느', "long cheerful face, squinting eyes, big front teeth, headband", "long-limbed", "talks to plants", 2, '약초꾼',
               ["a big mushroom held up with both hands", "a small basket on the back, dirt on the cheeks", "a full herb basket on the back, a small pick", "headband, a bundle of roots in one hand, pick in the other", "white hair, headband, a herb basket on the back, a long root held up, squinting smile"]),
    'Z_smith_3': ('f', '여느', "strong square jaw, bold eyebrows, confident grin, headband and tied hair", "muscular", "argues with the iron", 3, '대장간 여인',
                  ["soot on the nose, tongs held with both hands", "leather apron, a bucket of charcoal", "leather apron, bare forearms, a hammer on the shoulder", "tongs in one hand, other fist on the hip", "leather apron over a padded jacket, a small hammer, proud grin"]),
    'E01_s3': ('m', '여느', "broad tanned face, short black beard when grown, thick eyebrows, serious mouth", "solid", "settles quarrels by listening", 3, '이장',
               ["holding a writing brush the wrong way", "a rolled paper in the sash, a hoe in hand", "belted jacket, a closed book under the arm", "black wide-brimmed hat, a book under the arm", "black wide-brimmed hat, white beard, long coat, a book held in front"]),
}


FOLK_KEY = "IMPORTANT two-color rule for recoloring later, even if the attached picture has other colors: the main garment (jacket, robe, vest, skirt) is one flat medium steel-blue (#4A78A8) with only darker and lighter shades of it; the sash, headcloth, hair ribbon and trousers are one flat medium green (#4AA85A) with only darker and lighter shades of it. Aprons and towels are plain cream. Tools, straw, baskets, food, leather and shoes keep their own dull natural colors, never blue or green. No patterns. "


# 원본이 키 색 그림이 아니면 색을 바꿀 수 있게 만들지 않고 원본 색을 그대로 쓴다(2026-12-31 사용자).
OWN_COLOR = "COLORS: keep the exact clothing colors of the attached picture in all five figures: the same cloth, sash, headcloth and shoe colors, muted and flat. Do not recolor anything to blue or green unless the attached picture has it. "


def prompt_folk(oid):
    sex, grade, face, build, mood, at, job, act = FOLK[oid]
    man = 'man' if sex == 'm' else 'woman'
    n = ['first', 'second', 'third', 'fourth', 'fifth'][at]
    hair = ["black, simple child's cut", "black, a little messy", "pure black, full", "black with a few grey streaks", "white and thinner"]
    body = [KID[0], KID[1], "full adult build, no baby fat", "heavier lids, lines from nose to mouth, thicker body, clearly twenty years older than the third figure", "deep wrinkles, sagging cheeks, slightly stooped, shorter than before"]
    rows = ' '.join(f"({i + 1}) age {a}: {b}; about {h} heads tall; hair {hr}; {'as in the attached picture but facing the viewer: ' if i == at else ''}{x}." for i, ((_, a, h), b, hr, x) in enumerate(zip(STAGES, body, hair, act)))
    old = prompt_old('K_sect_g3m')
    view = old[old.index('FRONT VIEW:'):old.index('NO WEAPONS AND NO PROPS')]
    return (f"The attached picture is an existing character of ours, an ordinary village {man}. Draw THIS SAME PERSON at five ages in one row, youngest on the left, oldest on the right. The {n} figure must be this very person as drawn: same face, eyes, eyebrows, nose, mouth, skin tone, hairstyle and clothes. "
            "The other four are the same person younger and older: the features stay, but the skull, cheeks, body and clothes change with age. If two neighbouring figures could be swapped, the drawing is wrong. The 14 year old still has a child's face; the 25 year old is a grown adult. "
            "Match the attached picture's line weight, black shadow shapes, cel shading and flat colors exactly. Generate one wide landscape image. Full body from head to feet for each, nothing cropped, feet on one common ground line. Leave a clear strip of empty magenta between every two figures, carried things included. "
            "Plain flat #FF00FF background, no shadow on the ground, no text, no numbers, no frames. " + STYLE +
            f"This is {GRADE[grade]}, a common person of an old Chinese town who works for a living, not a fighter and not a star. No weapons. Ancient Chinese setting, no Japanese, Western or modern items. Modest closed clothing. Permanent features: {face}. Build: {build}. Temperament and habit: {mood}. "
            "PERSONALITY: one particular human being with small lived-in details (a mended elbow, flour on a sleeve, a crooked tooth); five different natural expressions. " + view +
            "Hands are natural with five fingers each, never a single raised finger. " +
            ("At every age one glance must show that this is a girl and then a woman: soft face, longer lashes drawn as one dark line, slim neck, a visible waist under closed modest clothes. " if sex == 'f' else "") +
            f"The five figures: {rows} " + FOLK_KEY).strip()


# 성장이 없는 기존 인물(2026-12-31 사용자: 새 사람 말고 기존 그림 가운데 다른 나이가 없는 사람부터). 얼굴 설명은 붙인 그림에 맡기고, 나이·성별·생업은 art/portrait_meta.js에서 읽는다.
MARTIAL = {'sect', 'clan', 'tao', 'escort', 'mart', 'black', 'demon', 'shadow', 'gang', 'foreign'}
STANCE = ["feet apart, chin up", "weight on one leg, relaxed shoulders", "a small step forward", "one hand on the hip", "arms folded or hands busy with the tool", "head tilted a little, curious", "shoulders square, solid as a gate"]
QUIRK = ["quick to laugh", "stubborn", "shy but observant", "proud of small things", "always a little tired", "talkative", "kind and slow", "short-tempered but fair", "thrifty and careful", "dreamy", "fearless", "worried about everyone"]
TOUCH = ["a mended elbow", "a crooked front tooth", "one sleeve rolled higher than the other", "a cloth pouch at the sash", "a loose lock of hair that never stays down", "slightly uneven eyebrows", "a small mole beside the mouth", "big ears", "wind-tanned cheeks", "a cord bracelet"]


def meta():
    s = open(os.path.join(os.path.dirname(__file__), '../../art/portrait_meta.js'), encoding='utf8').read()
    i = s.index('PORTRAIT_META')
    return json.JSONDecoder().raw_decode(s[s.index('{', i):])[0]


def keyed(oid):
    """원본이 키 색(파랑 옷, 초록 띠)으로 그린 그림인가. 표시(pal)가 없는 문파 그림도 있어 색을 직접 센다."""
    import numpy as np
    from PIL import Image
    im = Image.open(os.path.join(os.path.dirname(__file__), '../../art/chars', oid + '.png')).convert('RGBA')
    a = np.asarray(im.resize((im.width // 4, im.height // 4)))
    v = np.asarray(im.convert('RGB').convert('HSV').resize((im.width // 4, im.height // 4)))[a[..., 3] > 200].astype(int)
    lit = v[(v[:, 2] > 50)]
    hue, sat = lit[:, 0] * 360 / 255, lit[:, 1]
    return ((hue > 200) & (hue < 235) & (sat > 90)).mean() > .08 and ((hue > 95) & (hue < 160) & (sat > 60)).mean() > .08


def prompt_grow(oid, m=None):
    m = m or meta()[oid]
    h = zlib.crc32(oid.encode())
    age, sex, cls = m['age'], m['sex'], m['cls']
    at = 0 if age < 11 else 1 if age < 17 else 2 if age < 36 else 3 if age < 56 else 4
    fight = cls in MARTIAL
    man = ['boy', 'girl'][sex == 'f'] if at < 2 else ['man', 'woman'][sex == 'f']
    n = ['first', 'second', 'third', 'fourth', 'fifth'][at]
    ages = [q[1] for q in STAGES]
    ages[at] = age
    hair = ["pure black, a child's version of the same hairstyle", "pure black, the same hairstyle a little messy", "pure black, full, full hairline", "black with a few grey streaks", "white, thinner"]
    body = [KID[0], KID[1], "full adult build, no baby fat, smooth skin", "heavier lids, lines from nose to mouth, thicker body, clearly twenty years older than the third figure", "deep wrinkles, sagging cheeks, a little shorter than before"]
    rows = []
    for i, ((_, _, hd), b, hr) in enumerate(zip(STAGES, body, hair)):
        if i == at:
            rows.append(f"({i + 1}) age {ages[i]}: exactly the attached person, same clothes design, same things in hand, hair as in the picture, turned to face the viewer.")
        else:
            # 무엇을 하는 사람인지 나이가 바뀌어도 알아볼 수 있어야 한다(2026-12-31 사용자: 칼 든 사람이 나이마다 딴 물건을 들어 누군지 모르게 됨. 꼭 같을 필요는 없고 고려하라).
            hold = ("a child's hint of that life (a toy, a small helper's version, or empty hands)" if i == 0 else
                    "an older person's version of that life, the tool may be put away or replaced by a cane" if i == 4 else "carrying the same main tool or one that clearly belongs to the same life, in a different way")
            rows.append(f"({i + 1}) age {ages[i]}: {b}; about {hd} heads tall; hair {hr}; clothes of the same kind as in the attached picture, varied for this age; {hold}; {STANCE[(h >> 3 * i) % len(STANCE)]}.")
    old = prompt_old('K_sect_g3m')
    view = old[old.index('FRONT VIEW:'):old.index('NO WEAPONS AND NO PROPS')]
    who = ("a trained martial person at every age: living focused eyes, firm feet, a little fighting spirit. Weapons only if the attached picture shows one, and then only in the grown figures" if fight
           else "a common person of an old Chinese town who works for a living, not a star. Weapons only if the attached picture shows one")
    return (f"The attached picture is an existing character of ours, a {man} of about {age}. Draw THIS SAME PERSON at five ages in one row, youngest on the left, oldest on the right. The {n} figure must be this very person as drawn. "
            "WHO THEY ARE: read from the attached picture what kind of person this is (their clothes, tool, wear and tear, bearing). From the teenager to the middle-aged adult it must stay readable as that same walk of life; never turn a wanderer with a blade into a shopkeeper, or a farmer into a scholar. Small things may change: pose, wear, a second prop, how the tool is held. "
            "First study the attached face: face shape, eye shape, eyebrows, nose, mouth, ears, skin tone, marks, hairstyle. Keep all of them in the other four figures, only younger or older. The skull, cheeks, body, height and clothes change with age. "
            "If two neighbouring figures could be swapped, the drawing is wrong. The 14 year old still has a child's face; the 25 year old is a grown adult. A child never has wrinkles, scars, grey hair or a beard. "
            "Match the attached picture's line weight, black shadow shapes, cel shading and flat colors exactly. Generate one wide landscape image. Full body from head to feet for each, nothing cropped, feet on one common ground line. Leave a clear strip of empty magenta between every two figures, carried things included. "
            "Plain flat #FF00FF background, no shadow on the ground, no text, no numbers, no frames. " + STYLE +
            f"This is {who}. Ancient Chinese setting, no Japanese, Western or modern items. Modest closed clothing. Temperament: {QUIRK[h % len(QUIRK)]}. "
            f"PERSONALITY: one particular human being ({TOUCH[(h >> 7) % len(TOUCH)]}); five different natural expressions. " + view + "Hands are natural with five fingers each, never a single raised finger. " +
            ("At every age one glance must show that this is a girl and then a woman: soft face, longer lashes drawn as one dark line, slim neck, a visible waist under closed modest clothes. " if sex == 'f' else "") +
            f"The five figures: {' '.join(rows)} " + (FOLK_KEY if keyed(oid) else OWN_COLOR)).strip()


def check():
    ids = [p[0] for p in P]
    assert len(set(ids)) == len(ids), '이름표가 겹침'
    assert len({p[2] for p in P}) == len(P), '얼굴 설명이 겹침'
    for p in P:
        assert p[1] in GRADE and p[0].split('_')[0] in LINES and re.fullmatch(r'[a-z]+_[mf]\d', p[0]), p[0]
    for k, l in LINES.items():
        assert len(l[3]) == 5, k
        assert any(i.startswith(k + '_') for i in ids), k
    full = [tuple(q[1]) for q in PATHS.values()]
    assert len(set(full)) == len(full), '직책 길이 겹침'
    for k, (w, path) in PATHS.items():
        assert k in OLD and (w == 'fist' or w in WEAPONS) and all(q in POSTS for q, _ in path), k
        assert [a for _, a in path] == sorted(a for _, a in path), k + ' 나이 차례'
    for k, q in FOLK.items():
        assert q[1] in GRADE and len(q[7]) == 5, k


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    check()
    a = sys.argv[1:]
    if a == ['--check']:
        print('목록 맞음')
    elif a and a[0] == 'grow':
        out, m = a[1], meta()
        for i in a[2:]:
            open(os.path.join(out, f'old_{i}.txt'), 'w', encoding='utf8').write(prompt_grow(i, m[i]))
    elif a and a[0] in FOLK:
        print(prompt_folk(a[0]))
    elif a and a[0] in OLD:
        print(prompt_role(a[0], (a + [None, None])[2]) if len(a) > 1 and a[1] == 'role' else prompt_weapon(a[0], a[1], int((a + [0])[2])) if len(a) > 1 else prompt_old(a[0]))
    elif a:
        print(prompt(next(p for p in P if p[0] == a[0])))
    else:
        c = collections.Counter((p[0].split('_')[0], p[0].split('_')[1][0]) for p in P)
        for k, l in LINES.items():
            print(f"{l[0]}: 남 {c[k, 'm']} 여 {c[k, 'f']}")
        print(f"{len(P)}명, 다섯 나이씩 {len(P) * 5}장")
