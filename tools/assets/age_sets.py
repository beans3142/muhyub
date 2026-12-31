"""한 사람을 어린아이·청소년·청년·중년·노년 다섯 장으로 뽑는 주문 목록.

한 그림 안에 다섯 나이를 나란히 그리게 한다. 얼굴과 그림체가 한 번에 정해져 나중에 이어 붙일 일이 없다.
  python tools/assets/age_sets.py                목록과 장수
  python tools/assets/age_sets.py hall_m1        그 사람의 주문문
  python tools/assets/age_sets.py --check        목록 검사
"""
import collections, re, sys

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
}


def prompt_old(oid):
    kind, grade, face, build, mood, at, act = OLD[oid]
    sex = kind[-1]
    hair = ["exactly as in the attached picture" if i == at else "the same hairstyle and hairline as in the attached picture, " + w for i, w in enumerate(
        ["shorter and simpler, as on a small child", "a little shorter and messier", "full and strong", "with grey streaks" + (", stubble, short moustache or beard" if sex == 'm' else ""), "white and thinner"])]
    t = prompt((kind + '1', grade, face, build, mood), hair, act)
    head = t[:t.index('Generate one wide landscape image.')]
    n = ['first', 'second', 'third', 'fourth', 'fifth'][at]
    return t.replace(head, f"The attached picture is an existing character of ours. Draw THIS SAME PERSON at five ages. The {n} figure (age {STAGES[at][1]}) must be this very person as drawn in the attached picture: same face, same eyes and eyebrows, same hair, same skin tone, same body proportions, same robe; only the weapon is removed. "
                     "The other four are the same person younger and older: keep the eye shape, eyebrow shape, nose, mouth, ears, face marks and skin tone, and change the skull, cheeks, body and clothes with age. The 45 year old must look clearly twenty years older than the 25 year old: heavier lids, deep lines from nose to mouth, sagging jaw line, thicker body. "
                     "FIGHTING SPIRIT: all five are trained martial artists. Eyes are alive and focused, back straight, feet planted wide, weight low, hands ready; nobody looks limp, bored or sad. The spirit fits the age: a child who refuses to lose, a hungry trainee, a fighter in full strength, a hardened veteran, an old master at ease. "
                     "PERSONALITY: this is one particular human being, not a type. Let the temperament and habit below show in the eyes, the mouth, the shoulders and the hands of every figure, with small lived-in details such as calloused taped knuckles, a cowlick or a crooked grin. "
                     "Match the attached picture's line weight, black shadow shapes, cel shading and flat colors exactly. ").replace('the attached sheet shows some', 'the attached picture shows one').replace('Hands are empty: at the sides, behind the back, folded in front, on the hip or saluting, as each pose says.', 'Hands are empty and do what each pose says. Hands are only closed fists or fully open palms: never a single raised finger, never a pointing or beckoning finger, no rude gesture. Exactly five fingers.').replace('Every figure stands upright', 'Wrist wraps are always the same green as the sash, never skin-colored or white. Every figure stands upright')


def check():
    ids = [p[0] for p in P]
    assert len(set(ids)) == len(ids), '이름표가 겹침'
    assert len({p[2] for p in P}) == len(P), '얼굴 설명이 겹침'
    for p in P:
        assert p[1] in GRADE and p[0].split('_')[0] in LINES and re.fullmatch(r'[a-z]+_[mf]\d', p[0]), p[0]
    for k, l in LINES.items():
        assert len(l[3]) == 5, k
        assert any(i.startswith(k + '_') for i in ids), k


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8')
    check()
    a = sys.argv[1:]
    if a == ['--check']:
        print('목록 맞음')
    elif a and a[0] in OLD:
        print(prompt_old(a[0]))
    elif a:
        print(prompt(next(p for p in P if p[0] == a[0])))
    else:
        c = collections.Counter((p[0].split('_')[0], p[0].split('_')[1][0]) for p in P)
        for k, l in LINES.items():
            print(f"{l[0]}: 남 {c[k, 'm']} 여 {c[k, 'f']}")
        print(f"{len(P)}명, 다섯 나이씩 {len(P) * 5}장")
