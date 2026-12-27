"""Generate character portraits with the Codex CLI and save them by id.

Codex saves each generated image under ~/.codex/generated_images/<session id>/.
This script runs one `codex exec` per id, reads the session id from its output,
and copies the newest PNG of that session to OUT/<id>.png. Ids that already have
a file in OUT or in art/chars are skipped, so the script can be rerun after a
usage limit.

Usage: python tools/codex_gen.py [--jobs 3] [--only ID,ID] [--start-at HH:MM]
"""
import argparse, concurrent.futures as cf, datetime as dt, json, os, re, shutil, subprocess, sys, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, '_workspace', 'gen_in')
CODEX = os.path.expanduser(r'~\.codex\.sandbox-bin\codex.exe')
GEN = os.path.expanduser(r'~\.codex\generated_images')
WORK = os.path.join(ROOT, '_workspace', 'codex_run')
LEAD = 'Use your built-in image generation tool to create exactly one image, then stop. Do not write code or files. '
# 다시 그릴 것(docs/archive/history/art-todo-2026-11-30.md 4장): 화면 캡처로 되살린 저해상도 11장, 성별이 애매한 C08f
REDO = {'A01', 'A02', 'A03', 'A04', 'A05', 'A07', 'A08', 'B11', 'B24', 'C01', 'C10', 'C08f'}

sys.stdout.reconfigure(encoding='utf-8')
if __name__ == '__main__':
    raise SystemExit('Disabled: project prohibits image generation. Preserve existing assets only.')
stop = threading.Event()
lock = threading.Lock()


def load_items():
    items = []
    # 순서: 다시 그릴 것 → 반대 성별 → 클리셰·직업 → 네임드 → 변형 → 세력 1·2차 → 장르
    items += [(r['id'], r['prompt']) for r in json.load(open(os.path.join(ROOT, 'art', 'roster.json'), encoding='utf-8')) if r['id'] in REDO]
    for f in ['roster_extra', 'roster_more', 'roster_named', 'roster_variants', 'roster_fac', 'roster_fac2', 'roster_genre', 'roster_npc3']:
        if os.path.exists(os.path.join(ROOT, 'art', f + '.json')):
            items += [(r['id'], r['prompt']) for r in json.load(open(os.path.join(ROOT, 'art', f + '.json'), encoding='utf-8'))]
    return items


SKIP_FILE = os.path.join(OUT, '_skip.txt')  # ids already made in ChatGPT chats; not redrawn here
SKIP = set(open(SKIP_FILE, encoding='utf-8').read().split()) if os.path.exists(SKIP_FILE) else set()


def done(i):
    if os.path.exists(os.path.join(OUT, i + '.png')):
        return True
    if i in REDO:
        return False
    if i in SKIP:
        return True
    return i not in REDO and os.path.exists(os.path.join(ROOT, 'art', 'chars', i + '.png'))


def log(msg):
    with lock:
        line = f'{dt.datetime.now():%H:%M:%S} {msg}'
        print(line, flush=True)
        open(os.path.join(OUT, '_log.txt'), 'a', encoding='utf-8').write(line + '\n')


def run(i, prompt):
    if stop.is_set() or done(i):
        return
    os.makedirs(WORK, exist_ok=True)
    try:
        p = subprocess.run([CODEX, 'exec', '--skip-git-repo-check', '-s', 'read-only', '-C', WORK, LEAD + prompt],
                           capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=900)
        text = p.stdout + p.stderr
    except subprocess.TimeoutExpired:
        log(f'{i} timeout'); return
    if 'usage limit' in text:
        stop.set(); log(f'{i} usage limit: ' + (re.search(r'try again at [^.\n]*', text) or [''])[0]); return
    m = re.search(r'session id: ([0-9a-f-]+)', text)
    d = os.path.join(GEN, m.group(1)) if m else None
    pngs = sorted((os.path.join(d, f) for f in os.listdir(d) if f.endswith('.png')), key=os.path.getmtime) if d and os.path.isdir(d) else []
    if not pngs:
        log(f'{i} no image: ' + text.strip().splitlines()[-1][:200] if text.strip() else f'{i} no output'); return
    shutil.copy(pngs[-1], os.path.join(OUT, i + '.png'))
    log(f'{i} ok ({len(pngs)} image(s))')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--jobs', type=int, default=3)
    ap.add_argument('--only')
    ap.add_argument('--start-at')
    ap.add_argument('--retry', type=int, default=0, help='minutes to wait and retry after a usage limit')
    a = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    if a.start_at:
        h, mi = map(int, a.start_at.split(':'))
        t = dt.datetime.now().replace(hour=h, minute=mi, second=0)
        while dt.datetime.now() < t:
            time.sleep(30)
    items = load_items()
    if a.only:
        keep = set(a.only.split(','))
        items = [x for x in items if x[0] in keep]
    while True:
        todo = [x for x in items if not done(x[0])]
        log(f'start: {len(todo)} to make')
        stop.clear()
        with cf.ThreadPoolExecutor(a.jobs) as ex:
            list(ex.map(lambda x: run(*x), todo))
        if not stop.is_set() or not a.retry:
            break
        log(f'usage limit: retry in {a.retry} min')
        time.sleep(a.retry * 60)
    left = [x[0] for x in items if not done(x[0])]
    log(f'end: {len(left)} left' + (': ' + ','.join(left) if left else ''))


if __name__ == '__main__':
    main()
