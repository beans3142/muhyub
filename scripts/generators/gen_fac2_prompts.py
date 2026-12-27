# 세력 초상 2차 프롬프트(docs/phases/p11-cast.md 3-3): 오대세가 5, 마교 계열 3, 혈교, 동창 = 10개 세력 × 4단 × 남녀 = 80장.
# 실행: python scripts/generators/gen_fac2_prompts.py → assets/roster_fac2.json. 1차(assets/roster_fac.json)는 건드리지 않는다.
# 단: 0 말단(방계·교도·말단·소기), 1 중간(직계 자제·무사·조장), 2 장로급(원로·호법·장로·지휘첨사), 3 수장(가주·교주·수뇌·지휘사)
import json, random, sys

sys.stdout.reconfigure(encoding='utf-8')
roster = json.load(open('assets/roster.json', encoding='utf-8'))
STYLE = [r for r in roster if r['id'] == 'B21'][0]['prompt'].split('Character (a man):')[0]

# 세력: (이름, 세력 공통 설명, 단별 직위 이름(영어), 단별 복장·무기)
F = {
    'namgung': ('남궁세가', "the Namgung sword clan of Anhui, proud orthodox family; deep blue and silver clothing with a sky-and-sword crest, straight swords",
                ['branch-family retainer', 'direct-line clan youth', 'clan elder', 'clan head'],
                ["plain blue retainer jacket with a small crest, a plain sword", "fine blue and silver robe with the clan crest, an elegant straight sword",
                 "dark blue robe with wide sleeves and silver embroidery, jade hair crown, a fine old sword", "deep blue and silver ceremonial robe with a large sky-and-sword crest, gold crown, a treasured sword"]),
    'murong': ('모용세가', "the Murong clan of Liaodong with northern horse-riding roots; dark red and black clothing with fur trims, sabres and spears",
               ['branch-family retainer', 'direct-line clan youth', 'clan elder', 'clan head'],
               ["short dark red riding jacket, fur collar, a plain sabre", "dark red and black riding robe with fur trim, a curved sabre and a short spear",
                "long black coat with red trim and wolf-fur mantle, a fine sabre", "black and crimson ceremonial robe with a large fur mantle, gold crown, a treasured spear"]),
    'zhuge': ('제갈세가', "the Zhuge strategist clan; pale grey and white scholar-style robes with trigram patterns, feather fans and formation flags",
              ['branch-family retainer', 'direct-line clan youth', 'clan elder', 'clan head'],
              ["plain grey scholar-servant robe, a bundle of formation flags", "white scholar robe with a trigram border, a feather fan and a thin sword",
               "pale grey robe with wide sleeves and trigram embroidery, scholar cap, a white feather fan", "white and silver ceremonial robe with a large bagua, tall scholar crown, a crane-feather fan"]),
    'peng': ('하북팽가', "the Peng saber clan of Hebei, rough and powerful; dark brown and black clothing with a tiger crest, heavy broad sabers",
             ['branch-family retainer', 'direct-line clan youth', 'clan elder', 'clan head'],
             ["brown retainer jacket, wrapped forearms, a plain broad saber", "dark brown martial robe with a tiger crest, sleeves torn short, a heavy broad saber",
              "black long coat over brown armor pieces, tiger-fur mantle, a huge saber", "black and brown ceremonial robe with a tiger-skin mantle, iron crown, a giant treasured saber"]),
    'tang': ('사천당가', "the Tang clan of Sichuan, masters of poison and hidden weapons; dark green and black clothing, leather gloves, many pouches",
             ['branch-family retainer', 'direct-line clan youth', 'clan elder', 'clan head'],
             ["dark green short jacket, leather gloves, a belt of small pouches", "fitted dark green and black outfit, leather gloves, throwing darts between the fingers",
              "long black robe with green trim, many hidden needle cases, a small poison bottle", "black and deep green ceremonial robe with a gold Tang crest, jade crown, a fan of steel needles"]),
    'mingjiao': ('명교', "the Ming Cult of fire worship; red and white robes with a flame emblem",
                 ['cult believer', 'cult warrior', 'cult protector-envoy', 'cult master'],
                 ["plain white robe with a small red flame patch, a red headband", "red and white fighting robe with a flame emblem, a curved sabre",
                  "long red robe with gold flame embroidery, a flame-shaped staff", "white and gold ceremonial robe with a large flame emblem, flame crown, holding a flame in one palm"]),
    'riyue': ('광명성교', "the Sun-Moon Holy Cult; black robes with gold sun and silver moon emblems",
              ['cult believer', 'cult warrior', 'cult protector-envoy', 'cult master'],
              ["plain black robe with a small sun-moon patch", "black fighting robe with gold and silver trim, a broad sabre",
               "long black robe with large sun and moon embroidery, armored shoulders, a heavy blade", "black and gold ceremonial robe with a giant sun-moon emblem, horned crown, fur mantle"]),
    'demon': ('천마신교', "the Heavenly Demon Cult; black and crimson robes with a black flame crest, menacing",
              ['cult believer', 'cult warrior', 'cult protector-envoy', 'cult master'],
              ["plain black robe, a red sash, face half-covered by a black cloth", "black and crimson fighting robe, armored bracers, a black sabre",
               "long crimson-lined black robe with a high collar, bone ornaments, a black spear", "black ceremonial robe with crimson lining and a tall black crown, a black flame crest, dark red qi around the hands"]),
    'blood': ('혈교', "the Blood Sect, a hidden cult of blood arts; dark red robes stained darker, pale skin",
              ['blood cult underling', 'blood cult enforcer', 'blood cult elder', 'blood cult master'],
              ["dark red hooded robe, a crude curved knife", "fitted dark red outfit stained at the hem, a thin red-tinted sword",
               "layered blood-red robes with bone beads, faint red mist at the hands", "crimson and black ceremonial robes soaked darker at the hem, a red jade crown, red mist around the body"]),
    'dongchang': ('동창', "the Eastern Depot, the eunuch secret police of the Ming court; brown and gold official robes, black hats, spring sabres",
                  ['junior depot agent', 'depot officer', 'depot commander', 'depot director'],
                  ["plain brown agent robe, black hat, a short club and a rope", "brown robe with a small embroidered square, black official hat, a spring sabre",
                   "brown and gold robe with a large embroidered square, tall black hat, a fine spring sabre", "deep red and gold court robe with a dragon-python embroidery, winged black hat, a whisk in hand"]),
}
AGE = [(17, 22), (22, 34), (52, 68), (48, 66)]
TIER_KO = ['말단', '중간', '장로급', '수장']
BUILD = {'m': ["thin and lanky", "stocky and short", "tall and broad", "wiry", "heavy-set", "average build, slightly stooped", "very fat with a big belly", "barrel-chested", "frail and bony"],
         'f': ["slim and tall", "small and sturdy", "lean and athletic", "plump", "willowy", "broad-shouldered and strong", "short and squat"]}
FACE = ["long narrow face", "round face", "square jaw", "sharp angular face", "heart-shaped face", "flat broad face", "hollow-cheeked face", "oval face"]
EYE = ["sleepy half-lidded eyes", "sharp narrow eyes", "big round eager eyes", "small deep-set eyes", "upturned fox-like eyes", "heavy-browed glaring eyes", "gentle drooping eyes"]
MARK = ["a mole on the cheek", "freckles", "a small scar on the chin", "a crooked nose", "thick eyebrows", "a gap in the front teeth", "prominent ears", "a broken nose", "thin pale lips", "pockmarked skin", "a split eyebrow"]
EXP = ["serious and stiff", "cheerful grin", "arrogant smirk", "nervous and earnest", "calm and distant", "stern frown", "sly smile", "cold and contemptuous"]
HAIR = {'m': [["short messy hair in a small topknot", "hair half tied"], ["long black hair in a topknot", "hair in a high ponytail"], ["grey hair in a topknot, long grey beard", "white hair, short white beard"], ["white hair under a crown, long white beard", "grey-white hair, neatly trimmed beard"]],
        'f': [["hair in two small buns", "a long single braid"], ["hair in a high ponytail", "hair in a neat bun with a pin"], ["grey hair in a tight bun", "white-streaked hair in a low bun"], ["silver hair in a high crown bun", "grey hair coiled under a jade pin"]]}
out = []
for fid, (ko, base, ranks, outfits) in F.items():
    for t in range(4):
        for sx in ('m', 'f'):
            r = random.Random(f"fac2-{fid}{t}{sx}")
            age = r.randint(*AGE[t])
            hair = r.choice(HAIR[sx][t]) if fid != 'dongchang' or sx == 'f' else r.choice(["hair under a black official hat, beardless smooth face", "grey hair under a black official hat, beardless"])
            who = 'man' if sx == 'm' else 'woman'
            desc = (f"{ranks[t]} of {base}; a {who}, {age}: {r.choice(BUILD[sx])}, {r.choice(FACE)}, {r.choice(EYE)}, {r.choice(MARK)}, "
                    f"{r.choice(EXP)} expression, {hair}. Outfit and weapon: {outfits[t]}. "
                    f"All ranks of this group share the same colors; a higher rank only adds trim and a finer weapon."
                    + (" Plain looking, do not beautify." if r.random() < 0.35 else ""))
            out.append({"id": f"F_{fid}_{t}{sx}", "group": "F2", "ko": f"{ko}·{TIER_KO[t]}·{'남' if sx == 'm' else '여'}",
                        "sex": "male" if sx == 'm' else "female", "prompt": STYLE + f"Character (a {who}): " + desc})
json.dump(out, open('assets/roster_fac2.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('faction 2nd batch', len(out))
