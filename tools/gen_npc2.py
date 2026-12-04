"""Second batch of portraits, drawn with the Codex CLI (no manual downloads).

1. Sect NPC base pictures (K_sect_<tier><sex>[_2|_3]): one uniform in two key colors (upper garment
   steel blue #4A78A8, sash/wrist guards/trousers green #4AA85A). The browser paints them in each
   sect's colors (ui/core.js palSwap, SECT_PAL), so one drawing serves every sect. Several faces per
   rank so members of the same sect do not all look alike. Tiers: k child disciple, 0 disciple,
   1 senior/instructor, 2 elder, 3 sect head.
2. Job pictures at a second age (B<nn>_s<stage>): ui/core.js uses them when the NPC's age stage does
   not fit the base job picture.
3. 경국지색 at the missing age (beauty_<who><stage>_<outfit>): drawn from the existing picture
   attached with -i, so the face stays the same; body and outfit change with age.

Writes art/roster_npc2.json (rows 1 and 2) and runs `codex exec` per missing id, 3 at a time.
Outputs: _workspace/gen_in/<id>.png and _workspace/player_trial/beauty_*.png. Stops on usage limit;
rerun to continue (existing outputs are skipped).

Usage: python tools/gen_npc2.py [--jobs 3] [--only ID,ID] [--list]
"""
import argparse, concurrent.futures as cf, datetime as dt, json, os, re, shutil, subprocess, sys, threading

sys.stdout.reconfigure(encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN_IN = os.path.join(ROOT, '_workspace', 'gen_in')
TRIAL = os.path.join(ROOT, '_workspace', 'player_trial')
CODEX = os.path.expanduser(r'~\.codex\.sandbox-bin\codex.exe')
GEN = os.path.expanduser(r'~\.codex\generated_images')
WORK = os.path.join(ROOT, '_workspace', 'codex_run')
LEAD = 'Use your built-in image generation tool to create exactly one image, then stop. Do not write code or files. '

HEAD = ('Generate an image. Single full-body standing character illustration for a wuxia life-simulation game. '
        'Square canvas, character centered, whole body visible head to feet with clear margin above the head, '
        'fully transparent PNG background with alpha channel, no ground shadow, no text. ')
STYLE = ('Art style: modern Korean action webtoon (murim genre) digital coloring. Bold black ink lineart with strong '
         'line-weight variation, thick at contours and thin inside; large hard-edged solid black shadow shapes (spot blacks) '
         'under the hair, jaw, neck and inside sleeves; high-contrast two-step cel shading with sharp shadow edges, no soft '
         'airbrush; subtle cool rim light along one side of the body. Glossy eye highlights, messy hair strands. Muted '
         'desaturated clothing colors with crisp fold lines. Not chibi, not Western cartoon, not painterly, not photorealistic. '
         'Draw the character exactly as described, including plain or unattractive features; do not beautify unless stated. ')
KEY = ('IMPORTANT two-color rule for recoloring later: the robe (upper garment, outer robe and its skirt panels and sleeves) must be '
       'one single flat medium steel-blue color (like #4A78A8) with only darker and lighter shades of that same blue; the sash, '
       'wrist guards and trousers must be one single flat medium green color (like #4AA85A) with only darker and lighter shades '
       'of that same green. No other colors on the clothing, no patterns, no white or black garments. Boots and shoes dark grey. ')

# ---- 1. 문파 NPC 키 색 무복 ----
SECT_OUTFIT = {
    'k': ('a child disciple of an orthodox martial sect', 'short simple training robe with crossed collar, sash, trousers tucked into cloth shoes, a wooden practice sword'),
    '0': ('a disciple of an orthodox martial sect', 'fitted martial robe with crossed collar, wide belt sash, wrist guards, trousers tucked into cloth boots, a plain straight sword in a dark scabbard at the hip'),
    '1': ('a senior disciple and instructor of an orthodox martial sect', 'the same sect uniform but with a longer knee-length outer robe over it, wide belt sash, wrist guards, trousers, a finer sword with a tassel'),
    '2': ('an elder of an orthodox martial sect', 'long ankle-length elder robe with wide sleeves over an inner robe, broad sash, loose trousers, holding a plain wooden staff or a horsetail whisk'),
    '3': ('the head (sect leader) of an orthodox martial sect, with strong presence and dignity', 'grand layered ankle-length robe with very wide sleeves and a high collar, a broad sash with a thin gold ornament, a fine sword at the hip, a small metal hair crown'),
}
SECT_FACES = {
    'km': [(13, 'a boy, 13: small and wiry, round face, bright eager eyes, short hair tied in a small topknot, eager grin')],
    'kf': [(13, 'a girl, 13: small and slim, round face, big curious eyes, hair in two small buns, determined pout')],
    '0m': [(20, 'a man, 20: lean, sharp determined eyes, high ponytail, earnest serious face'),
           (22, 'a man, 22: broad-shouldered and stocky, square jaw, thick eyebrows, short topknot, cheerful wide grin'),
           (21, 'a man, 21: slim and pale, narrow cold eyes, long hair half-tied, aloof look')],
    '0f': [(19, 'a woman, 19: round face, big bright eyes, hair in double buns, lively smile'),
           (22, 'a woman, 22: tall, sharp cool eyes, single long high ponytail, serious face'),
           (20, 'a woman, 20: gentle drooping eyes, long braid over one shoulder, shy calm look')],
    '1m': [(42, 'a man, 42: stern face, thin mustache, topknot with a hairpin, crow\'s feet, firm mouth'),
           (44, 'a man, 44: burly and heavy, short full beard, a scar across one cheek, gruff frown'),
           (40, 'a man, 40: gaunt and scholarly, small goatee, calm half-closed eyes')],
    '1f': [(42, 'a woman, 42: strict face, sharp eyebrows, hair in a tight bun, thin lips, upright posture'),
           (44, 'a woman, 44: sturdy build, warm laugh lines, bun with a wooden pin, kind but firm eyes'),
           (40, 'a woman, 40: elegant and cold, long hair partly pinned up, a mole on the chin, level gaze')],
    '2m': [(64, 'an old man, 64: long white beard, bushy white eyebrows, kindly wrinkled eyes, white hair in a topknot, slightly stooped'),
           (62, 'an old man, 62: grey hair in a tight topknot, balding front, hawkish nose, deep frown lines, severe eyes, thin grey goatee')],
    '2f': [(63, 'an old woman, 63: silver hair in a high bun, stern deep wrinkles, sharp piercing eyes, thin lips'),
           (65, 'an old woman, 65: white hair loosely tied low, gentle smile, soft wrinkled face, slight stoop')],
    '3m': [(60, 'a man, 60: long black-and-grey beard, piercing deep-set eyes, hair gathered under the small crown, calm overwhelming presence, upright and tall')],
    '3f': [(58, 'a woman, 58: silver-streaked black hair in an elaborate bun under the small crown, cool commanding gaze, refined mature face, upright and tall')],
}
SECT_KO = {'k': '아이 제자', '0': '제자', '1': '고수·사범', '2': '장로', '3': '장문'}

# ---- 2. 직업 그림 두 번째 나이 ----
JOBS = [
    ('B27_s3', 'm', 45, '의원·남 중년', 'a village doctor, a man, 45: thin, neat short beard, calm attentive eyes, scholar-physician cap; plain grey-brown robe with rolled sleeves, a wooden medicine box on a strap, holding a bundle of dried herbs'),
    ('B22_s3', 'm', 50, '선비·훈장 남 중년', 'a village schoolmaster, a man, 50: lean, long thin face, wispy beard, stern eyes under a black scholar cap; long faded scholar robe, holding a book and a thin wooden ruler'),
    ('B11_s3', 'm', 46, '상인·남 중년', 'a town merchant, a man, 46: plump and round-faced, small shrewd eyes, thin mustache, merchant cap; padded silk vest over a robe, an abacus in one hand and a money pouch at the belt'),
    ('B15_s2', 'm', 25, '장인·남 청년', 'a young carpenter craftsman, a man, 25: wiry, sunburnt, focused narrow eyes, hair tied back with a cloth band; work clothes with a canvas apron, a saw over the shoulder and a chisel at the belt. Plain looking, do not beautify'),
    ('B09_s2', 'm', 24, '대장장이·남 청년', 'a young blacksmith, a man, 24: big and muscular, soot on the face, short messy hair, cheerful; sleeveless work shirt, heavy leather apron, holding a smith hammer and tongs. Plain looking, do not beautify'),
    ('B01_s2', 'm', 22, '농부·남 청년', 'a young farmer, a man, 22: lanky, tanned, simple honest face, short hair; patched hemp jacket and rolled-up trousers, straw sandals, a straw hat on the back and a hoe on the shoulder. Plain looking, do not beautify'),
    ('B05_s2', 'm', 24, '사냥꾼·남 청년', 'a young mountain hunter, a man, 24: lean and alert, sharp eyes, hair tied with a leather cord; fur-lined vest over a hemp shirt, leg wraps, a short bow and a quiver, a skinning knife at the belt'),
    ('B14_s2', 'f', 27, '객잔 주인·여 청년', 'a young innkeeper, a woman, 27: lively and quick, bright eyes, hair in a practical bun with a cloth; sleeves tied up, an apron over a plain jacket and skirt, carrying a teapot and a tray, confident smile'),
    ('B02_s4', 'f', 66, '농부·여 노년', 'an old farm woman, a woman, 66: small and stooped, deeply wrinkled tanned face, few teeth, white hair under a headscarf; patched faded jacket and skirt, a bamboo basket of greens on the hip. Plain looking, do not beautify'),
]

# ---- 3. 경국지색 다른 나이 ----
BEAUTY_TONE = ('She is a legendary beauty: the glamour comes from her face, hair and bearing, a few gold hairpins and red lips, '
               'sharp heavy-lidded eyes, a faint smirk or an indifferent look. No petals, no sparkles, no blush, no cute smile. ')
BEAUTY = [
    ('A3_ma', 'beauty_A_ma.png', 45, 'a high-ranking hall master of the demonic cult, mature and dangerous; a new outfit for her rank: layered black outer robe over deep crimson, wide sleeves, a gold-trimmed collar and a heavy gold hair ornament in an elaborate high bun; mature full figure, commanding posture', ''),
    ('B3_jeong', 'beauty_B_jeong.png', 45, 'a senior elder of an orthodox martial sect, serene and severe; a new outfit for her rank: long ankle-length elder robe with wide sleeves over an inner robe, broad sash, a sword at the hip; hair in a dignified high bun with one gold pin; mature figure', KEY),
    ('G3_gwan', 'beauty_G_gwan.png', 45, 'a senior court official, mature and authoritative; a new outfit for her rank: formal official robe with a rank badge square on the chest, wide sleeves, an official belt, a black official headpiece over a neat bun; mature figure, composed posture', ''),
    ('F3_gisaeng', 'beauty_F_gisaeng.png', 42, 'the head madam of a famous gisaeng house, elegant and shrewd; a new outfit for her station: luxurious layered silk robes in deep plum and gold, a long shawl, an elaborate bun with many gold hairpins, a folding fan in hand; mature full figure', ''),
    ('C2_sa', 'beauty_C3_sa.png', 24, 'a young outlaw beauty of the unorthodox faction, quick and mocking; a new outfit for a young woman: close-fitting dark martial outfit with a short cape, wrist guards, a thin dagger at the waist, long sleek hair in a high ponytail with loose strands; slim youthful figure', ''),
    ('D2_fangshi', 'beauty_D3_fangshi.png', 24, 'a young fangshi (Taoist diviner and talisman maker), cool and mysterious; a new outfit for a young woman: white inner robe and navy outer robe with talisman paper tucked in the sash, a small compass on a cord; long hair half-tied with a wooden pin; slim youthful figure', ''),
    ('E2_civ', 'beauty_E3_civ.png', 22, 'a young commoner woman of a small town, simple but striking; a new outfit for a young woman: plain short jacket and long skirt with an apron, sleeves slightly rolled; long hair in a loose braid with one plain pin; slim youthful figure', 'IMPORTANT two-color rule for recoloring later: the jacket must be one single flat medium steel-blue color (like #4A78A8) with only darker and lighter shades of that blue; the skirt and apron must be one single flat medium green color (like #4AA85A) with only darker and lighter shades of that green. No other colors on the clothing, no patterns. Shoes dark grey. '),
    ('E2_rich', 'beauty_E3_rich.png', 22, 'a young lady of a wealthy house, refined and proud; a new outfit for a young woman: fine pale silk layered robes with embroidered sleeves, a jade pendant, long hair partly pinned up with gold pins; slim youthful figure', ''),
]


def items():
    out, rows = [], []
    for slot, faces in SECT_FACES.items():
        tier, sex = slot[0], slot[1]
        role, outfit = SECT_OUTFIT[tier]
        for i, (age, face) in enumerate(faces):
            pid = f'K_sect_{tier}{sex}' + (f'_{i + 1}' if i else '')
            p = (HEAD + STYLE + f'Character ({"a woman" if sex == "f" else "a man"}): {role}; {face}. Outfit: {outfit}. '
                 'Every rank of the sect wears the same uniform colors. ' + KEY)
            rows.append({'id': pid, 'ko': f'문파 NPC {SECT_KO[tier]} {"여" if sex == "f" else "남"}' + (f' 얼굴{i + 1}' if i else '') + ' · 키 색 무복(세력 색으로 칠함)', 'age': age, 'sex': 'female' if sex == 'f' else 'male', 'prompt': p})
            out.append((pid, p, None, os.path.join(GEN_IN, pid + '.png')))
    for pid, sex, age, ko, desc in JOBS:
        p = HEAD + STYLE + f'Character ({"a woman" if sex == "f" else "a man"}): {desc}.'
        rows.append({'id': pid, 'ko': ko, 'age': age, 'sex': 'female' if sex == 'f' else 'male', 'prompt': p})
        out.append((pid, p, None, os.path.join(GEN_IN, pid + '.png')))
    for tag, src, age, desc, key in BEAUTY:
        p = (HEAD + 'The attached image shows a woman character. Draw the SAME woman: identical face shape, eyes, nose, lips, '
             f'eyebrows and hair color, clearly the same person, but now at age {age}. Change her body shape and her outfit to fit '
             f'that age and her standing, do not just age or de-age the face. She is {desc}. ' + BEAUTY_TONE + key + STYLE +
             'Same transparent background and framing as the attached image.')
        out.append((f'beauty_{tag}', p, os.path.join(TRIAL, src), os.path.join(TRIAL, f'beauty_{tag}.png')))
    return out, rows


stop = threading.Event()
lock = threading.Lock()


def log(msg):
    with lock:
        line = f'{dt.datetime.now():%H:%M:%S} {msg}'
        print(line, flush=True)
        open(os.path.join(GEN_IN, '_log_npc2.txt'), 'a', encoding='utf-8').write(line + '\n')


def run(pid, prompt, image, dest):
    if stop.is_set() or os.path.exists(dest):
        return
    os.makedirs(WORK, exist_ok=True)
    cmd = [CODEX, 'exec', '--skip-git-repo-check', '-s', 'read-only', '-C', WORK]
    if image:
        cmd += ['-i', image]
    try:
        p = subprocess.run(cmd + ['--', LEAD + prompt], capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=900)
        text = p.stdout + p.stderr
    except subprocess.TimeoutExpired:
        log(f'{pid} timeout'); return
    if 'usage limit' in text:
        stop.set(); log(f'{pid} usage limit: ' + (re.search(r'try again at [^.\n]*', text) or [''])[0]); return
    m = re.search(r'session id: ([0-9a-f-]+)', text)
    d = os.path.join(GEN, m.group(1)) if m else None
    pngs = sorted((os.path.join(d, f) for f in os.listdir(d) if f.endswith('.png')), key=os.path.getmtime) if d and os.path.isdir(d) else []
    if not pngs:
        log(f'{pid} no image: ' + (text.strip().splitlines()[-1][:200] if text.strip() else 'no output')); return
    shutil.copy(pngs[-1], dest)
    log(f'{pid} ok')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--jobs', type=int, default=3)
    ap.add_argument('--only')
    ap.add_argument('--list', action='store_true')
    a = ap.parse_args()
    os.makedirs(GEN_IN, exist_ok=True)
    todo, rows = items()
    json.dump(rows, open(os.path.join(ROOT, 'art', 'roster_npc2.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)
    if a.only:
        keep = set(a.only.split(','))
        todo = [x for x in todo if x[0] in keep]
    todo = [x for x in todo if not os.path.exists(x[3])]
    if a.list:
        for x in todo:
            print(x[0], len(x[1]), x[2] or '')
        return
    log(f'start: {len(todo)} to make')
    with cf.ThreadPoolExecutor(a.jobs) as ex:
        list(ex.map(lambda x: run(*x), todo))
    left = [x[0] for x in todo if not os.path.exists(x[3])]
    log(f'end: {len(left)} left' + (': ' + ','.join(left) if left else ''))


if __name__ == '__main__':
    main()
