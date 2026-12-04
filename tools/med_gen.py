# 운기조식 바탕 그림 8장(남녀 × 아이·청년·장년·노인)을 Codex로 만든다. 결과 _workspace/med/out → 640px webp로 art/med
import sys, os, concurrent.futures as cf
sys.path.insert(0, os.path.dirname(__file__))
import codex_gen as cg
cg.OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '_workspace', 'med', 'out'))
os.makedirs(cg.OUT, exist_ok=True)
STYLE = open(os.path.join(os.path.dirname(__file__), 'med_style.txt'), encoding='utf-8').read().strip()
FRAME = ("Composition: square 1:1 image. One person seated in full lotus meditation pose (cross-legged, both knees on the ground), facing the viewer directly, "
 "perfectly centered and left-right symmetrical, eyes closed, calm face, back straight, both hands resting together in the lap just below the navel in a meditation mudra. "
 "Top of the head about 7% from the top edge; the crossed legs and knees form a wide base ending about 6% above the bottom edge; knees spread to about 12% from the left and right edges. "
 "Simple plain martial-arts training robe with a sash at the waist, muted dark grey-blue, sleeves not covering the hands. No weapon, no props, no text, no effects, no glow, no floor, no shadow on the ground. "
 "Fully transparent background (PNG alpha). ")
WHO = {
 'm_kid': 'A boy about 8 years old, small thin child body, round soft face, short tied-up hair in a small topknot, do not make him look older.',
 'm_young': 'A young man about 18, lean athletic build, sharp face, black hair tied in a topknot with messy bangs.',
 'm_adult': 'A man about 38, broad shoulders and solid muscular build, short beard stubble, black hair in a topknot, stern calm face.',
 'm_old': 'An old man about 72, thin wiry body, wrinkled face, long white beard and long white eyebrows, white hair in a topknot, do not beautify.',
 'f_kid': 'A girl about 8 years old, small thin child body, round soft face, hair in two small buns, do not make her look older.',
 'f_young': 'A young woman about 18, slender athletic build, sharp elegant face, long black hair tied high in a ponytail.',
 'f_adult': 'A woman about 38, strong toned build, composed face, black hair in a neat bun with a hairpin.',
 'f_old': 'An old woman about 72, thin wiry body, wrinkled face, white hair in a bun, dignified, do not beautify.',
}
items = [(k, FRAME + v + ' ' + STYLE) for k, v in WHO.items()]
only = set(sys.argv[1].split(',')) if len(sys.argv) > 1 else None
todo = [x for x in items if (not only or x[0] in only) and not os.path.exists(os.path.join(cg.OUT, x[0] + '.png'))]
cg.log(f'med start {len(todo)}')
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda x: cg.run(*x), todo))
cg.log('med end')
