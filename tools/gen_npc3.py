"""Orthodox sect NPC portraits by rank (K_sect_<tier><sex>[_n]), drawn in ChatGPT one picture per new chat.

Why: in 400 simulated lives orthodox sect members were the largest group with no picture of their own
(young male disciples all showed C01, middle-aged masters showed escort pictures, sect heads showed an old monk).
See the frequency table in the session notes (npc_portrait_gaps.md).

All ranks wear one uniform drawn in two key colors (robe steel blue #4A78A8, sash/trousers green #4AA85A);
ui/core.js palSwap paints them in the sect's colors (SECT_PAL), so one drawing serves every sect.
Rank follows the sect generation ladder (engine/life.js: 삼대제자 5~20, 이대제자 20~35, 일대제자 35~50,
then 당주·각주, 장로, 태상장로, 장문인):
  k  어린 제자 (<16)      g3 삼대제자 (16~20)   g2 이대제자 (21~34)   g1 일대제자·교두·대사형 (35~54)
  dg 당주·각주·단주       el 장로 (55+)          ts 태상장로 (70+)      hd 장문인
Faces are plain and different from each other on purpose (the first batch converged on pretty faces).

Writes art/roster_npc3.json. `--prompts` prints {id: prompt} JSON for the browser runner.
Usage: python tools/gen_npc3.py [--prompts] [--only ID,ID]
"""
import json, os, sys

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

HEAD = ('Generate an image. Single full-body standing character illustration for a wuxia life-simulation game. '
        'Square canvas, character centered, whole body visible head to feet with clear margin above the head, '
        'fully transparent PNG background with alpha channel, no ground shadow, no text. ')
STYLE = ('Art style: modern Korean action webtoon (murim genre) digital coloring. Bold black ink lineart with strong '
         'line-weight variation, thick at contours and thin inside; large hard-edged solid black shadow shapes (spot blacks) '
         'under the hair, jaw, neck and inside sleeves; high-contrast two-step cel shading with sharp shadow edges, no soft '
         'airbrush; subtle cool rim light along one side of the body. Messy hair strands. Muted desaturated colors with crisp '
         'fold lines. Not chibi, not Western cartoon, not painterly, not photorealistic. ')
PLAIN = ('This is an ordinary background character, NOT a protagonist and NOT a beauty: an everyday, plain, unglamorous face '
         'with the specific irregular features described, normal proportions, no idealized pretty or handsome face, no makeup, '
         'no sparkling eyes. ')
SAGE_TS = ('This is not a protagonist and not a beauty: no makeup and no idealized pretty face, but also NOT an old person: an immortal-like great master whose face and body stay young and powerful while the hair is white. ')
SAGE = ('This is not a protagonist and not a beauty: no idealized pretty face and no makeup, but a dignified, powerful old master. ')
KEY = ('IMPORTANT two-color rule for recoloring later: every robe, tunic, vest and outer robe (and its sleeves and skirt panels) '
       'must be one single flat medium steel-blue color (like #4A78A8) with only darker and lighter shades of that same blue; the '
       'sash, belt cloth, wrist wraps and trousers must be one single flat medium green color (like #4AA85A) with only darker and '
       'lighter shades of that same green. No other colors on the clothing, no patterns, no white or black garments, no gold trim '
       'unless stated. Boots and shoes dark grey. ')

# Key colors for job pictures (pal 'civ' or 'monk'): ui/core.js paints each NPC's clothes from a palette list, so one picture
# shows up in many cloth colors. Leather, straw, wood, metal and fur keep their own colors.
KEY_JOB = (KEY + 'Leather, fur, straw, wood, metal, rope and baskets keep their natural colors; only the cloth garments follow the two key colors. ')

OUTFIT = {
    'k': ('a child disciple (어린 제자) of an orthodox martial sect',
          'a short plain training tunic with crossed collar, cloth sash, trousers tied at the ankle, cloth shoes, holding a wooden practice sword'),
    'g3': ('a third-generation disciple (삼대제자), the lowest adult rank of an orthodox martial sect',
           'a plain fitted training uniform: thigh-length tunic with crossed collar and narrow sleeves, a simple cloth sash, wrist wraps, trousers tucked into cloth boots; a plain straight sword with no tassel in a dark wooden scabbard'),
    'g2': ('a second-generation disciple (이대제자) of an orthodox martial sect, a capable young fighter',
           'the same fitted training uniform plus a sleeveless knee-length outer vest over it, a wider sash with a small plain wooden rank token hanging from it, wrist guards, trousers tucked into boots; a sword with a short tassel'),
    'g1': ('a first-generation disciple (일대제자) and drill instructor (교두) of an orthodox martial sect, experienced and strict',
           'a calf-length outer robe worn open over the fitted uniform, a broad sash, wrist guards, trousers and boots; a well-used sword with a long tassel; looks like someone who drills students every day'),
    'dg': ('a hall master (당주) of an orthodox martial sect, an administrator and fighter in middle age',
           'a formal ankle-length robe with a square rank badge on the chest (badge in the same blue, slightly lighter), a broad sash, wide-ish sleeves, trousers and boots, a sword at the hip; hands clasped behind the back'),
    'el': ('an elder (장로) of an orthodox martial sect: a senior master who sits on the sect council and teaches the inner disciples; clearly a high-ranking, powerful martial artist, not an ordinary old villager',
           'a fine martial robe for an elder: an ankle-length layered robe with wide sleeves and a standing collar, a knee-length sleeveless outer coat over it, subtle tonal cloud embroidery along the hems and cuffs in a slightly lighter shade of the same blue, a broad sash with a jade rank token and a short silk tassel, a small metal hair crown holding the topknot, fine cloth boots; a sword at the hip or a horsetail whisk in hand; upright, firm stance, quiet authority. Exception to the color rule for this character: the tonal embroidery in a lighter blue, the jade token and the metal hair crown are allowed'),
    'ts': ('a grand elder (태상장로) of an orthodox martial sect: the most senior elder, above all the elders, a transcendent great master who looks almost like a Taoist immortal (신선); clearly the highest figure of the sect, not an ordinary old man and not a hermit in rags',
           'the finest ceremonial martial robe of the sect: a flowing layered silk robe reaching the floor with very wide, long trailing sleeves and a high crossed collar, a long open outer mantle over it that drifts behind as if in a light wind, silver-white embroidered cloud-and-crane patterns along the hems, collar and wide cuffs, a broad sash with a white jade sect token and long silk tassels, a small white jade crown (도관) with a jade hairpin, fine cloth boots; holding a white horsetail whisk resting in the crook of one arm, the other hand behind the back; perfectly upright, light and unhurried, an otherworldly calm. Exception to the color rule for this character: the silver-white embroidery, the white jade and the white whisk are allowed; every robe and mantle is still the blue, the sash still the green'),
    'hd': ('the head (장문인) of an orthodox martial sect, with strong presence and dignity',
           'a grand layered ankle-length robe with very wide sleeves and a high collar, a broad sash with one thin gold ornament, a fine sword at the hip, a small metal hair crown'),
}
TIER_KO = {'k': '어린 제자', 'g3': '삼대제자', 'g2': '이대제자', 'g1': '일대제자·교두', 'dg': '당주·각주', 'el': '장로', 'ts': '태상장로', 'hd': '장문인'}

# (tier, sex, age, face). The first of each tier/sex is K_sect_<tier><sex>, then _2, _3 ...
FACES = [
    ('g3', 'm', 18, 'a man, 18: gangly and a little awkward, long neck, slightly big ears, small eyes under thick straight eyebrows, a few pimples, short hair tied in a small rough topknot with a cloth strip; nervous earnest look, standing stiffly at attention'),
    ('g2', 'm', 27, 'a man, 27: stocky and broad-faced, flat wide nose, heavy jaw with stubble, narrow calm eyes, hair in a plain topknot; steady unremarkable face, relaxed stance with one hand on the sword hilt'),
    ('g1', 'm', 44, 'a man, 44: lean and weathered, sunken cheeks, deep frown line between the brows, a crooked once-broken nose, short grey-streaked mustache, hair in a tight topknot with a wooden pin; stern tired eyes, arms folded'),
    ('el', 'm', 66, 'an old man, 66: broad-shouldered and still powerfully built, a square weathered face, thick white eyebrows, a neat white beard to the collarbone, white hair gathered in a topknot under the small crown, deep lines at the eyes; stern steady gaze, hands clasped behind the back'),
    ('hd', 'm', 58, 'a man, 58: tall and big-boned, a square heavy face with deep nasolabial lines, small sharp eyes, a short neat black-and-grey beard, a mole on the cheek, hair gathered under the small crown; calm heavy presence, not handsome'),
    ('g3', 'f', 17, 'a girl, 17: short and sturdy, round flat face with freckles across the nose and cheeks, small single-lidded eyes, slightly crooked front teeth, thick hair in a single short practical braid; earnest determined look'),
    ('g2', 'f', 28, 'a woman, 28: tall and wiry, long face, strong square jaw, a thin scar through one eyebrow, narrow single-lidded eyes, hair pulled tightly into a plain bun with a cloth wrap; flat serious expression'),
    ('g1', 'f', 45, 'a woman, 45: broad-shouldered and solid, plain wide face, faint smallpox marks on the cheeks, heavy-lidded patient eyes, greying hair in a low practical bun; firm motherly but strict look, holding a bamboo rod for drills'),
    ('el', 'f', 67, 'an old woman, 67: lean and straight-backed, a long face with high cheekbones and fine wrinkles, grey-white hair in a neat high bun under the small crown, thin straight eyebrows, sharp cool eyes, thin pressed lips; strict and composed, one hand on the sword hilt'),
    ('hd', 'f', 57, 'a woman, 57: tall, gaunt and bony, high cheekbones, deep lines around the mouth, grey hair in a severe bun under the small crown, heavy brows, cold steady eyes; austere and stern, not pretty'),
    ('g3', 'm', 19, 'a man, 19: chubby and soft, round cheeks, small nose, small cheerful eyes, a little double chin, hair in a short messy topknot; friendly goofy smile'),
    ('g2', 'm', 25, 'a man, 25: scrawny and pale, a narrow pointed fox-like face with hollow cheeks, clearly visible buck teeth, a weak chin, a sparse wispy mustache, short untidy hair in a small topknot; watchful sly squinting eyes, hunched slouch; plainly unattractive'),
    ('g3', 'm', 20, 'a man, 20: an East Asian farm boy with deeply sunburnt tan skin, muscular and thick-necked, a wide flat face, thick lips, a flat nose, close-cropped hair with a small topknot, a scar on the chin; blunt honest expression'),
    ('g2', 'm', 31, 'a man, 31: average height, a long horse face, droopy eyelids, a big nose, a thin chin beard, hair in a topknot with a cloth band; bored impassive look'),
    ('k', 'm', 12, 'a boy, 12: skinny with knobby knees, a shaved head except a small tuft, big ears, a scab on the nose, gap-toothed grin'),
    ('k', 'f', 12, 'a girl, 12: small and plump, round face, two short pigtails, a runny-nosed sulky pout, a bandage on one knee'),
    ('dg', 'm', 50, 'a man, 50: heavy-set with a round belly, a fleshy face, double chin, a thin trimmed mustache, small calculating eyes, hair in a neat topknot with a pin; composed businesslike look'),
    ('dg', 'f', 49, 'a woman, 49: medium build, a square plain face, thin lips pressed together, faint crow\'s feet, greying hair in a neat bun with a plain pin; brisk efficient look'),
    # 태상장로 must not read as a frail old man (user, 2026-12-04): no age number or "very old" in the text, a young strong face, only the hair white
    ('ts', 'm', 84, 'an ageless immortal-like great master (학발동안) whose face and body look like a strong man of about 40: smooth taut unwrinkled skin with a healthy rosy glow, a firm jaw, a straight nose, sharp bright calm eyes; only the hair, eyebrows and beard are pure snow-white: long silky white hair, part in a topknot under a small jade crown and the rest flowing down the back, long white eyebrows, a long silky white beard to the chest; tall, broad-shouldered and perfectly upright; no wrinkles, no sagging skin, no stoop, no cane; serene overwhelming presence, a faint smile'),
    ('ts', 'f', 80, 'an ageless immortal-like great master (학발동안) whose face and body look like a woman of about 35: smooth taut unwrinkled skin with a faint rosy glow, a firm jawline, clear cold bright eyes, thin lips with a faint knowing smile; only the hair and eyebrows are pure snow-white: long silky white hair, part in a high bun under a small jade crown and the rest flowing down the back, fine white eyebrows; tall, slender and perfectly upright; no wrinkles, no sagging skin, no stoop, no cane; serene otherworldly presence'),
    ('el', 'm', 63, 'an old man, 63: tall and gaunt, a long narrow face, hawk nose, iron-grey hair in a tight topknot under the small crown, a long thin grey goatee, deep vertical frown lines; severe piercing eyes, holding a horsetail whisk across one arm'),
    # middle-aged elders: council roles (강론하는 장로, 폐관 중인 장로, 계율당 장로) are often 40-54
    ('el', 'm', 52, 'a man, 52: thickset with a barrel chest, a broad flat face, a short black beard streaked with grey, black-and-grey hair in a topknot under the small crown, heavy brows, a small scar on the forehead; calm commanding look, one hand resting on the sword hilt'),
    ('el', 'f', 50, 'a woman, 50: tall and solid, a plain oval face with faint lines at the eyes and mouth, black hair with grey at the temples in a neat bun under the small crown, level dark eyes; composed and stern, hands folded in front holding a horsetail whisk'),
    ('g1', 'm', 39, 'a man, 39: burly and bear-like, a big round face, a full short black beard, a scar across one cheek, thick neck; loud cheerful expression, hands on the hips'),
    # second 태상장로 faces from the same prompt; the earlier 태상장로 pictures (dignified but plainly old) now serve as elders
    ('ts', 'm', 84, 'an ageless immortal-like great master (학발동안) whose face and body look like a strong man of about 40: smooth taut unwrinkled skin with a healthy rosy glow, a firm jaw, a straight nose, sharp bright calm eyes; only the hair, eyebrows and beard are pure snow-white: long silky white hair, part in a topknot under a small jade crown and the rest flowing down the back, long white eyebrows, a long silky white beard to the chest; tall, broad-shouldered and perfectly upright; no wrinkles, no sagging skin, no stoop, no cane; serene overwhelming presence, a faint smile'),
    ('ts', 'f', 80, 'an ageless immortal-like great master (학발동안) whose face and body look like a woman of about 35: smooth taut unwrinkled skin with a faint rosy glow, a firm jawline, clear cold bright eyes, thin lips with a faint knowing smile; only the hair and eyebrows are pure snow-white: long silky white hair, part in a high bun under a small jade crown and the rest flowing down the back, fine white eyebrows; tall, slender and perfectly upright; no wrinkles, no sagging skin, no stoop, no cane; serene otherworldly presence'),
    ('el', 'm', 80, 'a very old man, 80: tall and thin, a long wrinkled face, a long flowing snow-white beard to the chest, long white eyebrows, white hair in a topknot under a small jade crown; calm stern eyes, upright, holding a white horsetail whisk'),
    ('el', 'f', 78, 'a very old woman, 78: slender and upright, a narrow wrinkled face, white hair in a high bun under a small jade crown, fine white eyebrows, cool calm eyes; holding a white horsetail whisk'),
    # more disciple faces (2026-12-04): young disciples are the most common sect NPCs and had only 6 male / 2 female pictures
    ('g3', 'm', 17, 'a boy of 17: short and skinny, a narrow pale face, a big forehead, round eyes, a chipped front tooth, hair in a small high topknot; eager nervous look, gripping the sword with both hands'),
    ('g3', 'm', 21, 'a man, 21: tall and bony with long arms, a long face, a hooked nose, thin lips, acne scars on the cheeks, hair in a topknot with a cloth strip; sullen bored expression, sword resting on the shoulder'),
    ('g2', 'm', 26, 'a man, 26: compact and muscular, a round face with a flattened boxer nose, a torn earlobe, short beard stubble, hair in a tight topknot; cheerful cocky grin, cracking his knuckles'),
    ('g2', 'm', 29, 'a man, 29: average build, a thin oval face, a long mole-marked chin, small tired eyes with dark circles, receding hairline, hair in a neat topknot; quiet careful look, holding a rolled duty roster'),
    ('g1', 'm', 47, 'a man, 47: short and thick, a pockmarked round face, a bald crown with grey hair tied at the back, a bristly grey mustache, one notched ear; gruff look, a bamboo cane for drills in hand'),
    ('g3', 'f', 19, 'a girl of 19: tall and gangly, a long plain face, a wide mouth, thick eyebrows, a small burn scar on one hand, hair in a high ponytail tied with cloth; cheerful open grin, sword held loosely at her side'),
    ('g3', 'f', 18, 'a girl of 18: small and thin, a pale narrow face, downturned eyes, a big nose, hair in two plain buns; shy wary look, holding the sword close to her chest'),
    ('g2', 'f', 25, 'a woman, 25: stocky and strong, a square freckled face, a broken nose, short cropped hair tied back; blunt confident look, hands on the sword pommel'),
    ('g2', 'f', 31, 'a woman, 31: lean and tall, a long angular face, hollow cheeks, a mole under one eye, hair in a tight low bun; cool watchful eyes, arms folded'),
    ('g1', 'f', 41, 'a woman, 41: medium build, a round face with laugh lines, a slightly crooked jaw, greying hair in a practical bun with a wooden pin; brisk warm look, one hand raised giving instructions'),
]


def rows():
    out, seen = [], {}
    for tier, sex, age, face in FACES:
        k = tier + sex
        seen[k] = seen.get(k, 0) + 1
        pid = f'K_sect_{k}' + (f'_{seen[k]}' if seen[k] > 1 else '')
        role, outfit = OUTFIT[tier]
        prompt = (HEAD + STYLE + (SAGE_TS if tier == 'ts' else SAGE if tier == 'el' else PLAIN) + f'Character ({"a woman" if sex == "f" else "a man"}): {role}; {face}. Outfit: {outfit}. '
                  'Every rank of the sect wears the same uniform colors; rank shows only in the cut of the clothes. ' + KEY)
        out.append({'id': pid, 'ko': f'정파 문파 {TIER_KO[tier]} {"여" if sex == "f" else "남"}' + (f' 얼굴{seen[k]}' if seen[k] > 1 else '') + ' · 키 색 무복(문파 색으로 칠함)',
                    'age': age, 'sex': 'female' if sex == 'f' else 'male', 'tier': tier, 'prompt': prompt})
    for pid, sex, age, ko, desc, *pal in JOBS:
        row = {'id': pid, 'ko': ko, 'age': age, 'sex': 'female' if sex == 'f' else 'male',
               'prompt': HEAD + STYLE + PLAIN + f'Character ({("a girl" if sex == "f" else "a boy") if age < 16 else ("a woman" if sex == "f" else "a man")}): {desc}.' + (' ' + KEY_JOB if pal else '')}
        if pal:
            row['pal'] = pal[0]
        out.append(row)
    return out


# Job pictures at another age (<base>_s<stage>): ui/core.js npcFace0 uses them when the NPC's age stage
# does not fit the base picture. Picked by the same frequency count (young escorts fell to a farmer picture,
# old bandit chiefs to a generic old master, young medical-sect disciples to a wandering swordsman).
JOBS = [
    ('B31_s2', 'm', 24, '표사 남 청년', 'a young escort guard of an escort agency, a man, 24: wiry and sunburnt, a crooked nose, a short scruffy beard starting, short hair tied with a cloth band, alert squinting eyes; a short padded brown leather vest over a plain jacket, leg wraps, a small escort agency pennant tucked at his back, a broad saber at the hip'),
    ('B27_s2', 'm', 26, '의원·약문 제자 남 청년', 'a young physician apprentice, a man, 26: thin with narrow shoulders, a long plain face, small round eyes, slightly uneven teeth, hair in a neat topknot under a small cloth cap; a plain grey-brown robe with sleeves tied back, an apron, a wooden medicine box on a strap, a bundle of dried herbs in one hand'),
    ('C15_s4', 'm', 63, '녹림 채주 남 노년', 'an old greenwood bandit king, a man, 63: still huge and heavy but gone to fat, a wild grey-and-white beard, a bald scarred head, one cloudy blind eye, heavy brows; a worn tiger-skin vest over a dark jacket, iron armbands, a fur mantle, leaning on a giant two-handed axe'),
    ('B09_s4', 'm', 66, '대장장이 남 노년', 'an old village blacksmith, a man, 66: still broad and strong in the arms but stooped, a bald spotted head, a short white beard singed at the edges, burn scars on the forearms, squinting watery eyes; a scorched leather apron over a patched grey jacket, sleeves rolled up, a hammer in one hand and tongs in the other'),
    ('E01', 'm', 60, '마을 촌장·이장 남', 'a village head (촌장), a man, 60: lean and dignified for a villager, a long face, a neat grey goatee, thin grey hair in a topknot under a black horsehair hat, careful tired eyes; a clean dark brown long robe of plain cotton with a wide cloth belt, a village register book under one arm and a long tobacco pipe in hand'),
    ('E02', 'm', 70, '늙은 나무꾼·짐꾼 남', 'an old laborer and woodcutter, a man, 70: small, wiry and bent from carrying loads, a deeply sunburnt wrinkled face, a few missing teeth, a scraggly white chin beard, a sweat cloth tied around the head; a faded hemp vest and rolled-up trousers, straw sandals, a wooden A-frame carrier (지게) on his back loaded with firewood, a sickle at the belt'),
    ('E03', 'f', 48, '동네 중매인 여', 'a neighborhood matchmaker (중매쟁이), a woman, 48: plump and quick, a round shrewd face with a big mole by the mouth, thin painted eyebrows, a knowing sideways smile, hair in a tight bun with a red cloth flower; a bright but cheap red-and-green jacket over a dark skirt, a folded paper of birth dates in one hand, a fan in the other'),
    # second batch (2026-12-03): age versions where the base picture's age does not fit most of its NPCs, and roles that shared a civilian picture
    ('B22_s3', 'm', 46, '서당 훈장·선비 남 중년', 'a village schoolmaster (서당 훈장), a man, 46: thin and stooped from years over books, a long sallow face, a sparse greying beard, deep frown line, tired eyes behind no glasses, a black horsehair scholar hat; a worn white-grey scholar robe gone yellowish at the cuffs, ink stains on the sleeve, a thin rattan switch in one hand and a bound book in the other'),
    ('B27_s3', 'm', 44, '의원 남 중년', 'a town physician, a man, 44: medium build, a calm square face, a short neat black beard, steady attentive eyes, a black cloth cap; a plain dark grey-brown robe with sleeves tied back, a cloth apron with herb stains, a wooden medicine box on a strap, an acupuncture needle case in one hand'),
    ('D13_s3', 'm', 42, '이야기꾼 남 중년', 'a street storyteller, a man, 42: lanky with long expressive hands, a lively rubbery face, a thin mustache, a wide grin with one crooked tooth, a cloth cap pushed back; a faded blue scholar robe with patched elbows, a folding fan raised mid-story and a wooden clapper in the other hand'),
    ('E01_s3', 'm', 45, '마을 촌장·이장 남 중년', 'a village head (촌장), a man, 45: stocky and sun-browned from field work, a broad honest face, a short black beard, worried eyebrows, hair in a topknot under a black horsehair hat; a plain dark brown cotton robe tucked up for walking, straw sandals, a village register book under one arm'),
    ('C05_s2', 'm', 30, '세가 총관 남 청년', 'the young steward (총관) of a martial clan, a man, 30: lean and upright, a narrow careful face, thin lips, a short trimmed mustache, sharp counting eyes, hair in a neat topknot with a plain silver pin; a dark green clan robe with the clan crest on the chest, a ledger and an abacus at the belt, a short sword at the hip; hands folded in the sleeves'),
    ('C21_s2', 'm', 30, '지현 남 청년', 'a young county magistrate (지현) fresh from the civil exams, a man, 30: slight and pale, a smooth long face, a thin new mustache, nervous but proud eyes; an official robe with a mandarin square badge, a black winged official hat, holding an official seal in a cloth bundle'),
    ('B24_s2', 'm', 26, '군관·관군 백호 남 청년', 'a young army officer (백호) of the imperial garrison, a man, 26: tall and rangy, a weathered narrow face, a scar across the chin, alert squinting eyes; a red army robe under a light lamellar breastplate, leather bracers, a helmet hanging at the hip, a spear held upright'),
    ('E04', 'm', 22, '동네 골목대장 남 청년', 'a young neighborhood tough (골목대장), a man, 22: thickset and swaggering, a round flat face, a broken nose, a missing front tooth, a sloppy topknot; an open faded jacket showing a hairy chest, a dirty sash, rolled-up trousers, a short wooden club resting on one shoulder; cocky grin'),
    ('E05', 'm', 48, '하오문 장로 남', 'an elder of the Haomen (하오문), the guild of innkeepers, waiters, porters and informants, a man, 48: small and wiry, a sharp ratty face, a thin drooping mustache, darting clever eyes, a cloth head wrap; a modest grey servant-style jacket over a surprisingly fine dark silk inner robe, an abacus and a bundle of folded notes at the belt; leaning forward as if sharing a secret'),
    ('E06', 'm', 31, '포두 남 청년', 'a young head constable (포두) of a county office, a man, 31: sturdy and quick, a square tanned face, a short stiff mustache, hard watchful eyes; a black-and-red constable uniform with a broad leather belt and a tasselled constable badge, a black flat-topped constable hat, an iron chain coiled at the hip and a saber in hand'),
    ('E06_s3', 'm', 46, '포두 남 중년', 'a veteran head constable (포두) of a county office, a man, 46: heavy and thick-necked, a pockmarked weathered face, a bristly greying beard, one drooping eyelid from an old cut; the same black-and-red constable uniform let out at the belly, a tasselled constable badge, a black flat-topped constable hat, an iron chain coiled at the hip, one hand on the saber hilt'),
    # third batch (2026-12-03): age versions of job pictures that most NPCs of that job do not fit, drawn in key colors
    ('B14_s2', 'f', 27, '주막·객잔 여 청년', 'a young tavern keeper woman, 27: sturdy and quick, a round plain face with a few freckles, a gap between the front teeth, hair tied up in a cloth kerchief; a cloth jacket with sleeves tied back, a long skirt, a cloth apron, a wine jar on her hip and a ladle in the other hand', 'civ'),
    ('B09_s2', 'm', 22, '대장장이 남 청년', 'a young blacksmith apprentice, 22: tall and bony but with thick forearms, a long face smudged with soot, singed short hair under a sweatband, a burn mark on one hand; a sleeveless cloth tunic, trousers tied at the ankle, a scorched leather apron, heavy leather gloves, a pair of tongs in hand', 'civ'),
    ('B01_s2', 'm', 22, '농부 남 청년', 'a young farmer, 22: lean and sun-browned, a long plain face, crooked nose, short scruffy hair tied with a cloth strip, a straw hat hanging on the back; a short cloth work jacket, trousers rolled up to the knee, bare muddy feet, a hoe over one shoulder', 'civ'),
    ('B01_s4', 'm', 66, '농부 남 노년', 'an old farmer, 66: small and bent, a deeply sunburnt wrinkled face, a wispy white chin beard, a few teeth missing, a cloth tied around the head; a faded cloth jacket and rolled trousers, straw sandals, leaning on a long-handled hoe, a straw rain cape over the shoulders', 'civ'),
    ('B07_s3', 'm', 46, '약초꾼·약방 남 중년', 'a middle-aged herbalist who keeps a small medicine shop, 46: thin and neat, a long calm face, a short black beard, a cloth headband; a cloth robe with sleeves tied back, a cloth apron with herb stains, a basket of dried roots on his back, a small brass scale in one hand', 'civ'),
    ('B13_s2', 'm', 24, '숙수·객잔 남 청년', 'a young cook, 24: chubby and red-faced from the stove, a round face, small eyes, a sweat-stained cloth cap; a cloth work jacket, a long cloth apron, trousers tied at the ankle, a big kitchen cleaver in one hand and a towel over the shoulder', 'civ'),
    ('B28_s3', 'f', 46, '의원 여 중년', 'a middle-aged woman physician, 46: lean and upright, a long plain face, fine lines at the eyes, greying hair in a tight knot with a wooden pin; a plain long cloth robe with sleeves tied back, a cloth apron, a wooden medicine box on a strap, an acupuncture needle case in one hand', 'civ'),
    ('B02_s4', 'f', 66, '농부 여 노년', 'an old farm woman, 66: short and stooped, a round wrinkled face, a few teeth missing, thin grey hair under a headscarf; a cloth work jacket, a long skirt hitched up, an apron, a basket of vegetables on her hip and a small sickle in hand', 'civ'),
    ('B11_s3', 'm', 46, '상인 남 중년', 'a middle-aged shopkeeper merchant, 46: plump and soft, a round face, a thin long mustache, small shrewd eyes, a cloth cap; a long cloth robe with a vest over it, a cloth sash with a coin purse, an abacus in one hand and a ledger under the arm', 'civ'),
    ('B05_s2', 'm', 23, '사냥꾼 남 청년', 'a young hunter, 23: wiry and quick, a narrow sunburnt face, a scar on the chin, sharp eyes, hair tied back with a leather thong; a short cloth tunic under a fur vest, trousers with leg wraps, a short bow on the back, a quiver, two pheasants hanging from the belt', 'civ'),
    ('B05_s4', 'm', 64, '사냥꾼 남 노년', 'an old hunter, 64: lean and hard, a weathered hawk-like face, one milky eye, a short grey beard, a fur cap; a cloth tunic under a worn fur vest, trousers with leg wraps, a long old bow on the back, a skinning knife at the belt, leaning on a spear', 'civ'),
    ('B15_s2', 'm', 23, '장인 남 청년', 'a young carpenter apprentice, 23: skinny with big hands, a long face, sleepy eyes, wood shavings in his messy hair, a cloth headband; a short cloth work jacket, trousers tied at the ankle, a leather tool belt, a saw over the shoulder and a wooden mallet in hand', 'civ'),
    ('C22m_2', 'm', 26, '탁발승 남 청년', 'a young wandering mendicant monk (탁발승), 26: thin and travel-worn, a shaved head with stubble growing back, a long sunburnt face, dusty feet; a monk robe and a patched outer kasaya draped over one shoulder, a cloth belt, straw sandals, a wide conical bamboo hat on the back, a wooden alms bowl in one hand and prayer beads in the other', 'monk'),
    ('C22m_3', 'm', 22, '무승 수련승 남 청년', 'a young warrior-monk trainee, 22: stocky and broad, a shaved head, a square plain face with a flattened nose, bruised knuckles; a short monk training robe with the sleeves tied back, a cloth belt, trousers tied at the ankle, cloth shoes, a long wooden staff held across the body', 'monk'),
    ('C29_s4', 'm', 63, '표두 남 노년', 'an old retired chief escort of an escort agency, 63: still broad but grey, a weathered square face, a short white beard, a scar across one eyebrow; a cloth robe under a worn leather armored vest with an escort agency badge, a cloth sash, an iron rod in hand', 'civ'),
    ('D07_s4', 'm', 66, '무관 관주 남 노년', 'an old owner of a small town martial school, 66: thickset but softened with age, a square face, a bushy white beard, white topknot, loud laugh lines; a cloth training jacket with the sleeves rolled up, a wide cloth sash, loose trousers, a wooden training staff, arms folded', 'civ'),
    # fourth batch (2026-12-04): kinds that had no picture at that age (ui/core.js fitFace shows them with a weaker kind or none)
    ('D14_s2', 'm', 26, '사자·하인·청지기 남 청년', 'a young household servant and messenger of a rich house, 26: lean and tidy, a narrow polite face, a long nose, hair in a neat topknot under a small cloth cap; a knee-length cloth robe with a sash, trousers tied at the ankle, cloth shoes, a sealed letter held in both hands, slight bow', 'civ'),
    ('C13_s4', 'm', 63, '늙은 흑도 졸개 남 노년', 'an old black-path gang thug who never rose in rank, 63: wiry and bent but tough, a scarred leathery face, a broken nose, a patchy grey beard, missing teeth, grey hair tied with a rag; a sleeveless patched dark vest over a faded tunic, a rope belt with a short club, wrapped shins, straw sandals, arms hanging loose, a sly squint'),
    ('D12_s4', 'm', 64, '늙은 장물아비·흑점 남 노년', 'an old fence who buys stolen goods, 64: small and hunched, a thin wrinkled face, sharp greedy eyes, a wispy white goatee, a skullcap; a long dark padded robe with deep sleeves, a money pouch and a little brass scale at the belt, a cloth bundle under one arm, a sly crooked smile'),
    ('B22_s4', 'm', 68, '늙은 선비·훈장 남 노년', 'an old Confucian scholar of a provincial academy, 68: thin and upright, a long gaunt face, a long thin white beard, small spectacles, a black horsehair scholar hat; a long plain scholar robe with wide sleeves, a sash, cloth shoes, a rolled book in one hand and a folding fan in the other', 'civ'),
    ('C05_s3', 'm', 46, '세가 총관 남 중년', 'a middle-aged chief steward of a martial clan household, 46: solid and composed, a square face with a trimmed black beard, watchful eyes, hair in a topknot with a small silver crown; a fine dark brocade robe with a high collar, an embroidered clan emblem on the chest, a broad sash with a jade token, a sword at the hip, a ledger tucked under the arm'),
    ('B07_s2', 'm', 22, '약초꾼 남 청년', 'a young herb gatherer, 22: lean and sunburnt, a long cheerful face, a few pimples, hair tied back with a cloth strip; a short cloth tunic with sleeves rolled, trousers tied at the ankle, straw sandals, a big wicker basket of roots on his back, a small mattock in hand', 'civ'),
    ('B03_s2', 'm', 24, '사공·어부 남 청년', 'a young ferryman and fisherman, 24: broad-shouldered and brown, a round plain face, a scar on the lip, short messy hair under a wide conical straw hat; a sleeveless cloth tunic, trousers rolled to the knee, barefoot, a long bamboo punting pole over one shoulder and a fish basket at the hip', 'civ'),
    ('C11m_s4', 'm', 64, '마교 늙은 마두 남 노년', 'an old demonic cult master feared as a fiend (마두), 64: tall and gaunt, a long pale skull-like face, sunken red-rimmed eyes, long white hair loose down the back, a thin white beard, long dark fingernails; a black robe with a dark crimson inner robe, a high collar, a crimson sash, bone prayer beads, a cruel thin smile'),
    ('C13f_s4', 'f', 62, '늙은 산적·흑도 여 노년', 'an old woman of a bandit band, 62: stocky and hard, a weathered square face, a scar across the cheek, grey hair cropped short and tied with a rag, missing teeth; a patched fur vest over a dark tunic, a rope belt with a hatchet, wrapped shins, straw sandals, a cold stare'),
    ('C26m_s4', 'm', 64, '새외 노고수 남 노년', 'an old master from the western regions beyond the frontier, 64: tall and lean, dark weathered skin, deep-set eyes, a hooked nose, a long white beard, a white turban; a long layered desert robe with a striped sash, a curved sabre at the hip, a heavy staff in hand, calm stern look'),
    ('B24_s4', 'm', 60, '늙은 무관·천호 남 노년', 'an old military officer of the imperial guard (천호), 60: broad and heavy, a hard square face, a thick grey moustache and short grey beard, a scar on the chin; a red military robe with a brass-studded leather cuirass over it, an officer helmet with a tassel held under one arm, a sabre at the hip, stern look'),
    ('E02_s2', 'm', 24, '짐꾼·나무꾼·묘지기 남 청년', 'a young porter and woodcutter, 24: big and slow, a wide plain face, heavy eyebrows, short rough hair with a sweat cloth tied on the head; a sleeveless short cloth tunic, trousers rolled to the knee, straw sandals, a wooden carrying frame with a bundle of firewood on his back, an axe in hand', 'civ'),
    ('B02_s2', 'f', 22, '농부 여 청년', 'a young farm woman, 22: sturdy and sun-browned, a round plain face with freckles, a small mole on the chin, hair braided and pinned under a cloth kerchief; a short cloth jacket with sleeves tied back, a long skirt hitched up, an apron, a water jar on one hip and a sickle in the other hand', 'civ'),
    ('B27_s4', 'm', 68, '늙은 의원 남 노년', 'an old village physician, 68: small and stooped, a kind wrinkled face, a long white beard, bushy white eyebrows, a soft cloth cap; a long plain robe with wide sleeves, a sash, cloth shoes, a wooden medicine chest on a strap, a pulse-reading pose with one hand raised', 'civ'),
    ('B11_s4', 'm', 66, '늙은 상인·거상 남 노년', 'an old wealthy merchant, 66: fat and slow, a round jowly face, a thin long white moustache, small shrewd eyes, a merchant cap; a long padded robe with a vest over it, a broad sash with a heavy coin purse, a big abacus in his hands', 'civ'),
    ('B12_s2', 'f', 26, '상인 여 청년', 'a young market trader woman, 26: quick and slim, a narrow plain face, sharp eyes, a crooked smile, hair in a low bun with a wooden pin; a cloth jacket and long skirt, an apron with pockets, a cloth bundle of goods on her back, a small abacus in hand', 'civ'),
    ('E04_s1', 'm', 13, '골목대장·소매치기 소년', 'a street boy who leads an alley gang and picks pockets, 13: small and wiry, a sharp narrow face, a cocky grin with a chipped front tooth, a scab on the nose, messy hair tied in a short tail; an oversized ragged cloth tunic with the sleeves rolled, short trousers, bare dirty feet, a stolen purse tossed in one hand', 'civ'),
    ('D14_s1', 'm', 12, '심부름꾼 꼬마 소년', 'an errand boy of a shop or inn, 12: thin, a round eager face, big ears, a gap in his teeth, hair in two small tufts; a short cloth jacket with a sash, trousers tied at the ankle, straw sandals, a wrapped parcel held under one arm and a small lantern in the other hand, mid-stride', 'civ'),
    ('C16_s1', 'm', 14, '어린 살수 소년', 'a boy trained as an assassin, 14: slight and pale, a thin expressionless face, flat cold eyes, short black hair, a thin scar on the neck; a fitted dark grey-black night outfit, a black cloth mask pulled down under the chin, wrapped forearms and shins, soft dark shoes, a short dagger held reversed along the forearm'),
    # martial houses, black path and clans (2026-12-04): their young and middle-aged members had only 2-3 pictures each
    ('C07_n1', 'm', 22, '무가·무관 제자 남 청년', 'a young disciple of a small private martial house (무가), 22: sturdy and short-legged, a broad sunburnt face, small eyes, a big jaw, a fresh bruise on the cheek, hair in a rough topknot; a plain fitted martial tunic with narrow sleeves, a cloth sash, wrist wraps, trousers tucked into cloth boots, a plain saber at the hip, determined look', 'civ'),
    ('C07_n2', 'm', 30, '낭인 무사 남 청년', 'a wandering ronin swordsman (낭인), 30: lean and travel-worn, a long gaunt face, a two-day beard, a scar on the jaw, sleepy half-closed eyes, long hair loosely tied back with strands falling; a faded travel robe with sleeves tied back, a cloth sash, wrapped shins, worn boots, a bamboo hat on his back, a long sword held lazily over one shoulder', 'civ'),
    ('C07_n3', 'm', 43, '중년 무인 남', 'a middle-aged martial artist who makes a living by his skill, 43: thick-necked and heavy, a square face, a flat nose, a short black beard, a bald patch on the crown with the rest of the hair tied back; a sleeveless martial vest over a tunic, a broad cloth sash, wrist guards, loose trousers, boots, a heavy broadsword on his back, gruff look', 'civ'),
    ('C07_n4', 'f', 24, '여무인 청년', 'a young woman martial artist of a small martial house, 24: compact and muscular, a round plain face, a small scar on the chin, thick eyebrows, hair in a tight high bun wrapped with cloth; a fitted short martial tunic, a cloth sash, wrist guards, trousers tucked into boots, a pair of short sabers at the hips, steady confident look', 'civ'),
    ('C07_n5', 'm', 48, '무가 사범 남 중년', 'a senior instructor (사범) of a private martial house, 48: tall and rangy, a long weathered face, deep frown lines, a thin grey-black mustache, hair in a topknot with a wooden pin; a knee-length martial robe over a fitted tunic, a broad sash, wrist guards, trousers and boots, a long wooden staff in hand, strict look', 'civ'),
    ('C13_n1', 'm', 21, '흑도 방파 졸개 남 청년', 'a young low-rank member of a black-path gang (흑도 방파), 21: skinny and twitchy, a narrow rat-like face, crooked teeth, a shaved head with a short tail, a tattoo on the neck; an open sleeveless short jacket over a bare chest, a cloth sash, loose trousers tied at the ankle, straw sandals, a cheap short knife twirling in one hand, sly sneer', 'civ'),
    ('C13_n2', 'm', 29, '흑도 칼잡이 남 청년', 'a black-path gang swordsman and enforcer, 29: lean and hard, a long scarred face with a slash across the nose, cold narrow eyes, long hair tied high, a thin mustache; a dark close-fitting tunic with the sleeves torn off, a wide cloth sash, wrist wraps, trousers tucked into boots, a curved saber resting on the shoulder, cold look', 'civ'),
    ('C13_n3', 'm', 44, '흑도 행동대장 남 중년', 'a middle-aged enforcer captain of a black-path gang, 44: huge and fat, a round brutal face, small piggy eyes, a broken nose, a thick black beard, a shaved head with tattoos on the scalp; an open padded vest over a tunic, a broad sash, iron bracers, loose trousers, boots, a big iron club in hand, menacing grin', 'civ'),
    ('C13_n4', 'f', 25, '흑도 여 조직원 청년', 'a young woman member of a black-path gang, 25: wiry and quick, a sharp narrow face, a scar through one eyebrow, a cocky smirk, hair in a messy high ponytail; a short fitted jacket with rolled sleeves, a cloth sash with throwing knives tucked in, wrist wraps, trousers tucked into boots, a dagger spinning in one hand', 'civ'),
    ('C13_n5', 'm', 54, '흑도 중간 간부 남 중년', 'a middle-ranking boss of a black-path gang who runs a gambling house, 54: soft and heavy, a fleshy face with jowls, a thin long mustache, heavy-lidded shrewd eyes, a gold tooth, greying hair under a cloth cap; a long padded robe with a vest, a broad sash with a fat purse, two walnut balls rolling in one hand, calculating smile', 'civ'),
    ('C04_n1', 'm', 20, '세가 방계 자제 남 청년', 'a young man from a lesser branch of a martial clan family (세가 방계), 20: slim and stiff, a plain narrow face, a weak chin, small eyes trying to look proud, hair in a topknot with a small silver ring; a neat dark-teal silk martial robe with the clan emblem small on the chest, a black sash, wrist guards, boots, a fine sword at the hip, haughty but unsure look'),
    ('C04_n2', 'm', 34, '세가 호위무사 남 청년', 'a guard warrior serving a martial clan family (세가 호위무사), 34: broad and solid, a square expressionless face, a flat nose, a short beard, hair in a tight topknot; a dark grey fitted martial uniform with a small clan emblem on the shoulder, a leather belt, leather bracers, boots, a long saber at the hip, standing at guard with one hand on the hilt, blank stern look'),
    ('C04_n3', 'f', 22, '세가 여식 무사 청년', 'a young woman of a martial clan family who trains as a fighter, 22: tall and athletic, a long plain face, a strong nose, thick straight eyebrows, a small mole by the mouth, hair in a high bun with a silver pin; a fitted wine-red silk martial robe with the clan emblem small on the chest, a black sash, wrist guards, boots, a slender sword at the hip, proud serious look'),
    ('C04_n4', 'm', 46, '세가 중년 무사 남', 'a middle-aged warrior of a martial clan family who commands its guards, 46: tall and heavy-shouldered, a long rugged face, a scar on the forehead, a neat black beard streaked with grey, hair in a topknot with a silver crown; a dark navy brocade martial robe with the clan emblem on the chest, a broad black sash with a jade token, leather bracers, boots, a heavy sword at the hip, stern look'),
    # the first 태상장로 drafts read as ordinary frail old villagers (user, 2026-12-04): used for 고향 노인·이웃 노인
    ('E07', 'm', 82, '마을 노인 남 노년', 'a frail old village man, 82: bald and stooped, a long deeply wrinkled face, a long thin white beard, drooping white eyebrows; a long plain robe with a sash, straw sandals, leaning on a crooked wooden cane', 'civ'),
    ('E08', 'f', 80, '마을 노파 여 노년', 'a frail old village woman, 80: small and bent, a round wrinkled smiling face, white hair in a loose bun; a long plain robe with a sash, straw sandals, leaning on a crooked wooden cane', 'civ'),
]


if __name__ == '__main__':
    r = rows()
    json.dump(r, open(os.path.join(ROOT, 'art', 'roster_npc3.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    only = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--only=')), None)
    if only:
        r = [x for x in r if x['id'] in only.split(',')]
    if '--prompts' in sys.argv:
        print(json.dumps({x['id']: x['prompt'] for x in r}, ensure_ascii=False))
    else:
        for x in r:
            print(x['id'], x['age'], x['ko'])
