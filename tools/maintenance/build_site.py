"""배포할 게임 파일만 담은 폴더를 만든다.

실행: python tools/maintenance/build_site.py _site
Git이 추적하는 파일 가운데 아래 목록만 복사한다. 문서, 도구, 그림 원본, 프롬프트 목록은 빠진다.
복사한 뒤 HTML과 CSS가 부르는 파일이 모두 있는지 확인하고, 빠진 것이 있으면 실패한다.
"""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[2]
FILES = {'index.html', 'v3.html', '.nojekyll'}
DIRS = ('art/', 'data/', 'engine/', 'ui/', 'v2/', 'v4/')


def wanted(p):
    if p in FILES:
        return True
    if not p.startswith(DIRS) or p.startswith(('art/source/', 'art/age_sets/')) or p.endswith('.md'):
        return False
    return not (p.startswith('art/') and p.endswith('.json'))


def missing(out):
    bad = []
    for f in [*out.rglob('*.html'), *out.rglob('*.css')]:
        text = f.read_text(encoding='utf-8')
        base = re.search(r'<base\s[^>]*href="([^"]*)"', text)
        folder = (f.parent / base[1]).resolve() if base else f.parent
        refs = re.findall(r'url\(["\']?([^"\')]+)', text)
        if f.suffix == '.html':
            refs += re.findall(r'<(?:script|img|link|a|source)\b[^>]*?\s(?:src|href)="([^"]+)"', text)
        added = re.search(r'const add = \[([^\]]*)\]', text)  # v4/index.html은 스크립트로 파일을 덧붙인다
        if added:
            refs += re.findall(r"'([^']+)'", added[1])
        for ref in refs:
            url = urlsplit(ref)
            if url.scheme or url.netloc or not url.path or url.path.startswith('/') or re.search(r'[$`{+<]', ref):
                continue
            if not (folder / unquote(url.path)).exists():
                bad.append(f'{f.relative_to(out).as_posix()} -> {ref}')
    return sorted(set(bad))


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    out = Path(sys.argv[1]).resolve()
    if out.exists():
        raise SystemExit(f'이미 있는 폴더에는 만들지 않는다: {out}')
    names = subprocess.check_output(['git', '-C', str(ROOT), 'ls-files', '-z']).decode().split('\0')
    picked = [p for p in names if p and wanted(p)]
    for p in picked:
        (out / p).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / p, out / p)
    size = sum((out / p).stat().st_size for p in picked)
    print(f'{len(picked)} files, {size / 1e6:.0f}MB')
    bad = missing(out)
    if bad:
        print('사이트에 없는 파일을 부른다:\n' + '\n'.join(bad))
        return 1
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
