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
    'hall': ('무관·도장', 'sect', 1, ["short-sleeved cropped training jacket, bare forearms, cloth shoes, no weapon", "short-sleeved cropped training jacket with forearm wraps, loose trousers tied at the shin, a plain wooden staff",
             "sleeveless training vest over a short jacket, thick forearm wraps, wide cloth belt, trousers tied at the shin, bare fists", "short-sleeved instructor's jacket with a broad belt, leather forearm guards, a short teaching rod",
             "loose knee-length master's jacket over trousers, broad belt, hands behind the back"]),
    'blade': ('검문', 'sect', 1, ["small knee-length crossed-collar robe, cloth sash, a short wooden practice sword", "knee-length crossed-collar robe with narrow sleeves, a plain practice sword at the back",
              "long split-skirt swordsman's robe with narrow sleeves, wrist wraps, straight sword at the hip", "long robe with an open outer coat, straight sword with a short tassel held in the scabbard",
              "full-length wide-sleeved elder's robe with an outer coat, an old straight sword used as a cane"]),
    'gang': ('방·회', 'sect', 1, ["oversized rolled-sleeve jacket belonging to an adult, rope belt, straw shoes", "sleeveless wrapped jacket, rope belt, one knee patch, a short wooden club",
             "belted wrapped jacket closed high at the chest, diagonal leather strap, sleeves rolled to the elbow, a broad sabre", "heavy knee-length coat with one leather shoulder guard, wide leather belt, broad sabre on the shoulder",
             "coat draped over the shoulders, wide leather belt, leaning on a sheathed broad sabre"]),
    'clan': ('세가', 'clan', 1, ["neat high-collared child's coat, tidy hair ribbon", "high-collared fitted coat with side slits, short sword at the waist",
             "high-collared fitted knee-length coat with side slits, slim belt, leather bracers, sword at the hip", "long high-collared coat with a short shoulder cape, slim belt with a jade plate, sword",
             "floor-length high-collared coat with a fur-less mantle, hands folded over a cane"]),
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
    ('hall_f1', '여느', "round face, thick eyebrows, short nose, strong jaw, freckles", "sturdy", "bold"),
    ('hall_f2', '여느', "long face, single-lidded narrow eyes, thin lips, a mole under the right eye", "lean", "quiet"),
    ('hall_f3', '고움', "wide forehead, bright round eyes, slightly turned-up nose", "small and quick", "eager"),
    ('blade_m1', '고움', "narrow face, long straight eyebrows, calm single-lidded eyes, thin nose", "slim", "reserved"),
    ('blade_m2', '여느', "round cheeks, soft nose, drooping eyebrows, a mole on the left cheek", "average, slightly plump", "worried"),
    ('blade_m3', '못생김', "sunken cheeks, hooked nose, bulging eyes, uneven teeth", "thin", "suspicious"),
    ('blade_f1', '여느', "square face, level eyebrows, wide mouth, steady eyes", "tall", "strict"),
    ('blade_f2', '고움', "oval face, long eyes, high nose bridge, a tiny scar through one eyebrow", "slender", "cool"),
    ('blade_f3', '여느', "small face, big front teeth, round nose, sleepy eyes", "short", "absent-minded"),
    ('gang_m1', '못생김', "heavy brow, broken nose, thick lips, small eyes", "big and heavy", "blunt"),
    ('gang_m2', '여느', "sharp triangular face, slanted eyes, pointed chin, a nick in the left ear", "wiry", "sly"),
    ('gang_m3', '여느', "wide flat face, gap between the front teeth, bushy eyebrows", "barrel-chested", "loud"),
    ('gang_f1', '여느', "strong nose, full eyebrows, wide mouth, a scar on the right cheek", "strong-armed", "fearless"),
    ('gang_f2', '못생김', "narrow-set eyes, large nose, jutting chin", "thin", "sharp-tongued"),
    ('gang_f3', '고움', "cat-like eyes, small straight nose, a crooked half smile", "lean", "teasing"),
    ('clan_m1', '고움', "refined long face, straight nose, level eyes", "upright and slim", "proud"),
    ('clan_m2', '여느', "full cheeks, heavy eyelids, small mouth", "soft and heavy", "lazy"),
    ('clan_m3', '여느', "high cheekbones, deep-set eyes, thick beard line from adulthood on", "broad", "dutiful"),
    ('clan_f1', '고움', "heart-shaped face, clear almond eyes, small firm mouth", "graceful", "composed"),
    ('clan_f2', '여느', "long chin, straight eyebrows, flat cheeks", "tall", "severe"),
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


def prompt(p):
    pid, grade, face, build, mood = p
    line, sex = pid.split('_')[0], pid.split('_')[1][0]
    name, _, keyed, wear = LINES[line]
    man, g = ('man', 'male') if sex == 'm' else ('woman', 'female')
    adult = 'full adult build, no baby fat, long clear jaw, cheekbones, ' + ('thick neck, light stubble' if sex == 'm' else 'longer face, adult hips and shoulders')
    mark = [KID[0], KID[1], adult, "thicker waist and neck, lines beside the mouth and between the brows, heavier eyelids, first grey hair",
            "white hair, thinner arms, stooped shoulders, deep wrinkles, sagging eyelids and cheeks"]
    rows = ' '.join(f"({i + 1}) age {a}: {m}; about {h} heads tall; wearing {w}." for i, ((_, a, h), m, w) in enumerate(zip(STAGES, mark, wear)))
    return ("The attached sheet shows four of our existing characters. Match its line weight, black shadow shapes, cel shading and color flatness exactly, as if the same artist drew this; do not copy its faces, poses or people. Generate one wide landscape image. Draw the SAME " + man + " five times, at five ages, standing side by side in one row from youngest on the left to oldest on the right. "
            "Full body from head to feet for each, nothing cropped, feet on one common ground line, wide empty gaps so that no hair, cloth or weapon touches the next figure. "
            "Relative heights are true to age. Plain flat #FF00FF background, no shadow on the ground, no text, no numbers, no frames. " + STYLE +
            f"This is an ordinary background character ({g}), {GRADE[grade]}. No makeup, no glossy eyes. Ancient Chinese wuxia setting, no Japanese, Western or modern items. Modest clothing, chest covered. "
            f"Permanent features that must be recognizable at every age: {face}. Build: {build}. Temperament: {mood}. "
            "Growing up must change the bones and the body, not only the hair color: if two neighbouring figures could be swapped, the drawing is wrong. The 14 year old and the 25 year old must not look alike: the first is still a child in the face, the second is a grown adult with a longer jaw. Turn the heads to different sides and give each age its own standing pose and expression (curious, awkward, steady, tired, at peace); do not repeat one face. "
            "Every figure stands upright with both feet flat on the ground, no crouching or bending over, arms never hiding the face. Two of the five heads turn to the left and three to the right. Belts are tied cloth or plain leather with a knot, never a metal buckle. "
            "Any straight sword is a Chinese jian, double-edged with a small winged guard, never a katana; any sabre is a broad Chinese dao. "
            + ("She must read as a woman at every age: softer jaw than a man, narrower shoulders, woman's hips, hair in a woman's style. " if sex == 'f' else "") +
            f"The five figures: {rows} " + (KEY if keyed else PLAIN)).strip()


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
    elif a:
        print(prompt(next(p for p in P if p[0] == a[0])))
    else:
        c = collections.Counter((p[0].split('_')[0], p[0].split('_')[1][0]) for p in P)
        for k, l in LINES.items():
            print(f"{l[0]}: 남 {c[k, 'm']} 여 {c[k, 'f']}")
        print(f"{len(P)}명, 다섯 나이씩 {len(P) * 5}장")
