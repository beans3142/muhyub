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
SAGE = ('This is not a protagonist and not a beauty: no idealized pretty face and no makeup, but a dignified, powerful old master. ')
KEY = ('IMPORTANT two-color rule for recoloring later: every robe, tunic, vest and outer robe (and its sleeves and skirt panels) '
       'must be one single flat medium steel-blue color (like #4A78A8) with only darker and lighter shades of that same blue; the '
       'sash, belt cloth, wrist wraps and trousers must be one single flat medium green color (like #4AA85A) with only darker and '
       'lighter shades of that same green. No other colors on the clothing, no patterns, no white or black garments, no gold trim '
       'unless stated. Boots and shoes dark grey. ')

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
    ('ts', 'm', 84, 'a very old man, 84, but with the youthful rosy smooth face of an immortal (학발동안): long silky snow-white hair falling down the back below the crown, a long flowing snow-white beard to the chest, long white eyebrows, bright clear calm eyes, a faint gentle smile; not handsome, but serene and awe-inspiring'),
    ('ts', 'f', 80, 'a very old woman, 80, but with the smooth rosy face of an immortal (학발동안): long silky snow-white hair, part of it in a high bun under the small jade crown and the rest falling down the back, fine white eyebrows, clear cold bright eyes, thin lips with a faint knowing smile, slender upright figure; not a beauty, but serene and otherworldly'),
    ('el', 'm', 63, 'an old man, 63: tall and gaunt, a long narrow face, hawk nose, iron-grey hair in a tight topknot under the small crown, a long thin grey goatee, deep vertical frown lines; severe piercing eyes, holding a horsetail whisk across one arm'),
    # middle-aged elders: council roles (강론하는 장로, 폐관 중인 장로, 계율당 장로) are often 40-54
    ('el', 'm', 52, 'a man, 52: thickset with a barrel chest, a broad flat face, a short black beard streaked with grey, black-and-grey hair in a topknot under the small crown, heavy brows, a small scar on the forehead; calm commanding look, one hand resting on the sword hilt'),
    ('el', 'f', 50, 'a woman, 50: tall and solid, a plain oval face with faint lines at the eyes and mouth, black hair with grey at the temples in a neat bun under the small crown, level dark eyes; composed and stern, hands folded in front holding a horsetail whisk'),
    ('g1', 'm', 39, 'a man, 39: burly and bear-like, a big round face, a full short black beard, a scar across one cheek, thick neck; loud cheerful expression, hands on the hips'),
]


def rows():
    out, seen = [], {}
    for tier, sex, age, face in FACES:
        k = tier + sex
        seen[k] = seen.get(k, 0) + 1
        pid = f'K_sect_{k}' + (f'_{seen[k]}' if seen[k] > 1 else '')
        role, outfit = OUTFIT[tier]
        prompt = (HEAD + STYLE + (SAGE if tier in ('ts', 'el') else PLAIN) + f'Character ({"a woman" if sex == "f" else "a man"}): {role}; {face}. Outfit: {outfit}. '
                  'Every rank of the sect wears the same uniform colors; rank shows only in the cut of the clothes. ' + KEY)
        out.append({'id': pid, 'ko': f'정파 문파 {TIER_KO[tier]} {"여" if sex == "f" else "남"}' + (f' 얼굴{seen[k]}' if seen[k] > 1 else '') + ' · 키 색 무복(문파 색으로 칠함)',
                    'age': age, 'sex': 'female' if sex == 'f' else 'male', 'tier': tier, 'prompt': prompt})
    for pid, sex, age, ko, desc in JOBS:
        out.append({'id': pid, 'ko': ko, 'age': age, 'sex': 'female' if sex == 'f' else 'male',
                    'prompt': HEAD + STYLE + PLAIN + f'Character ({"a woman" if sex == "f" else "a man"}): {desc}.'})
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
