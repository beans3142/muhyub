# 무림 클리셰·직업 초상(D 묶음) 프롬프트를 만든다. 실행: python scripts/generators/gen_more_prompts.py → assets/roster_more.json
# 고른 기준: 60생 집계에서 전용 그림 없이 범용 그림(일반인 A·무인 묶음)으로 나온 역할 상위 70개(docs/archive/history/art-todo-2026-11-30.md 2장).
# 예: "길에서 만난 무인" 118번, "떠돌이 무인" 64번, "은거한 고수" 29번, "무관 관주" 24번, "복면 무사" 11번.
import json, sys

sys.stdout.reconfigure(encoding='utf-8')
STYLE = json.load(open('assets/roster_extra.json', encoding='utf-8'))[0]['prompt']
STYLE = STYLE[:STYLE.index('Character (')]

# (id, 한국어, 성별, 어떤 역할에 쓰나, 외형)
D = [
    ('D01', '낭인 검객·남', 'm', '떠돌이 무인·검객·무사', "wandering swordsman, 32: lean and weathered, three-day stubble, tired sharp eyes, a thin scar across the nose, long hair loosely tied. Faded dark grey travel robe with a frayed hem, worn bamboo hat hanging on the back, a plain sword in a chipped black scabbard. Thumb resting on the sword guard. Plain looking, do not beautify."),
    ('D02', '여협·여', 'f', '떠돌이 무인·검객·무사 여', "wandering swordswoman, 26: tall and athletic, sun-browned face, straight brows, steady fearless gaze, small scar on the jaw, long hair tied high with a red cord. Practical dark blue short robe with wrapped wrists, travel bundle on the back, a straight sword at the hip. One hand on the sword hilt."),
    ('D03', '은거 고수·남', 'm', '은거한 고수·절대고수·떠돌이 고수', "reclusive old martial master, 74: small and thin but straight-backed, bald crown with long white hair at the back, long white eyebrows, mild half-closed eyes, wispy white beard. Plain undyed hemp robe, straw sandals, a gnarled walking stick. Hands folded on the stick, unassuming. Do not beautify."),
    ('D04', '은거 고수·여', 'f', '은거한 고수·떠돌이 고수 여', "reclusive old martial mistress, 70: thin and upright, deep wrinkles, sharp clear eyes, white hair in a plain bun with a wooden pin. Faded grey robe with patched sleeves, a bamboo walking staff that hides a thin sword. Calm stance. Do not beautify."),
    ('D05', '후기지수·남', 'm', '동갑내기 맞수·사형·젊은 무사·세가의 젊은이', "promising young martial artist, 19: slim and quick, confident grin, bright eyes, a little scar on the eyebrow, black hair in a high ponytail. Clean white and light blue martial robe with fitted sleeves, a fine straight sword. Hand on hip, cocky stance."),
    ('D06', '후기지수·여', 'f', '동갑내기 맞수·사매·젊은 무사 여', "promising young martial artist, 19: small and nimble, round face, determined stare, a mole under the lip, hair in a single long braid. Fitted crimson and black martial outfit, leather bracers, a pair of short swords at the waist. Ready stance."),
    ('D07', '무관 관주·남', 'm', '무관 관주·무관의 노사부·사범', "owner of a small town martial school, 52: thickset and strong, square face, bushy greying beard, booming laugh lines, short grey topknot. Brown training jacket with sleeves rolled up, wide black sash, wooden training staff. Arms folded."),
    ('D08', '복면 무사·남', 'm', '복면 무사·복면인·자객 아닌 수상한 무인', "masked fighter, about 30: lean, eyes visible above a black cloth mask, hood over the head. Close-fitting black clothes, wrapped shins, a broad saber on the back. Crouched slightly, watchful."),
    ('D09', '복면 무사·여', 'f', '복면인 여', "masked woman fighter, about 28: slender, sharp eyes above a dark grey veil mask, hair tied in a tight bun under a hood. Dark grey close-fitting clothes, throwing knives on the belt, a slim sword. Watchful stance."),
    ('D10', '호탕한 의형·남', 'm', '호탕한 의형·은인·의형제', "hearty sworn-brother type, 38: huge and barrel-chested, thick black beard, broad laughing face, big hands. Open brown jacket over a bare chest, wine gourd at the belt, a heavy broadsword resting on the shoulder. Laughing loudly. Do not beautify."),
    ('D11', '거상·남', 'm', '늙은 거상·부호·맞수 상단의 주인', "great merchant, 62: very fat with a big belly, round shiny face, small shrewd eyes, thin grey mustache, small black cap. Rich dark gold brocade robe straining at the belly, jade rings, an abacus in one hand. Satisfied smile. Do not beautify."),
    ('D12', '흑점 거간·남', 'm', '흑점의 큰손·흑점의 사냥개·고리대금업자', "black-market broker, 45: thin and slouched, narrow fox-like eyes, crooked teeth, oily thin mustache, hair slicked into a small topknot. Dark green silk jacket worn over cheap clothes, a ledger tucked under the arm, a hidden dagger at the sleeve. Sly smile. Do not beautify."),
    ('D13', '이야기꾼·남', 'm', '이야기꾼·떠돌이 이야기꾼', "street storyteller, 58: skinny with a slight hunch, lively animated face, wispy grey goatee, thin hair under a cloth cap. Faded blue scholar robe with ink stains, a folding fan and a wooden clapper. Mid-story gesture with the fan."),
    ('D14', '집사·남', 'm', '혼약서를 가져온 사자·그 집 식객·대갓집 하인', "steward of a wealthy household, 50: neat and stiff, long face, careful polite eyes, short trimmed beard, black cap. Dark blue servant-official robe, a sealed letter in both hands. Slight bow."),
    ('D15', '점소이·남', 'm', '객잔 점소이', "inn waiter, 17: skinny, long thin neck, eager grin with a missing tooth, short messy hair under a cloth headband. Short grey jacket, white cloth over the shoulder, a tea kettle in one hand. Quick bowing pose. Plain looking, do not beautify."),
    ('D16', '기녀·여', 'f', '기루의 기녀·악사', "courtesan musician of a pleasure house, 24: graceful, oval face, calm knowing eyes, light makeup, hair in an elaborate bun with a jade pin. Modest layered pale lavender silk robe fully covering, a pipa lute held in her arms. Composed, elegant posture."),
    ('D17', '동영 낭인·남', 'm', '동영 검객·왜구·낭인', "Japanese ronin swordsman, 34: lean and hard, unshaven, cold half-lidded eyes, unkempt topknot. Worn dark kimono and hakama, straw cloak, two Japanese swords at the waist. Hand on the long sword hilt. Do not beautify."),
    ('D18', '동영 검객·여', 'f', '동영 검객 여', "Japanese woman swordfighter, 27: compact and strong, stern face, high ponytail, a small scar on the cheek. Dark indigo kimono tied up for fighting, hakama, a naginata polearm held upright."),
    ('D19', '해동 검객·남', 'm', '해동검문·해동 무인', "Korean swordsman from across the sea, 30: tall and calm, clean-shaven, narrow serene eyes, hair in a topknot under a black horsehair gat hat. White dopo overcoat with a blue sash, a straight Korean sword. Upright, dignified stance."),
    ('D20', '해동 검객·여', 'f', '해동검문 여', "Korean swordswoman from across the sea, 25: slender and composed, calm eyes, hair in a long single braid with a red daenggi ribbon. Light jade-green jeogori and dark long skirt tied up for movement, a straight sword. Poised stance."),
    ('D21', '북해빙궁·남', 'm', '북해빙궁·빙궁 무인', "martial artist of the northern ice palace, 36: pale skin, frost-white streak in black hair, icy pale eyes, broad shoulders. White and pale blue fur-lined robe with silver ice patterns, a pale crystal-like sword. Cold breath mist."),
    ('D22', '북해빙궁·여', 'f', '북해빙궁 여', "woman of the northern ice palace, 30: tall and cold, very pale skin, silver-white hair in a high crown, pale grey eyes. Layered white and silver robes with a white fur mantle, a thin pale sword. Still, aloof stance."),
]
out = []
for i, ko, sx, use, look in D:
    head = 'a man' if sx == 'm' else 'a woman'
    out.append({'id': i, 'group': 'D', 'ko': ko, 'use': use, 'sex': 'male' if sx == 'm' else 'female',
                'prompt': f'{STYLE}Character ({head}): {look}'})
json.dump(out, open('assets/roster_more.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out))
