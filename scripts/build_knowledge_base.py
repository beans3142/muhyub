"""Build the tracked-file KB catalog and skill entrypoints; --check never writes."""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
import hashlib
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import quote, unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
KB = ROOT / 'docs/kb'
TEXT_EXT = {'.js', '.cjs', '.mjs', '.py', '.md', '.html', '.css', '.json', '.yaml', '.yml', '.txt', '.svg'}
GENERATED = ('docs/kb/generated/', '.agents/skills/', '.claude/skills/')


def generated(path):
    return path == 'docs/kb/browse.html' or path.startswith(GENERATED)


def read(path):
    return (ROOT / path).read_text(encoding='utf-8').replace('\r\n', '\n')


def tracked():
    raw = subprocess.check_output(['git', '-C', str(ROOT), 'ls-files', '-z'])
    return sorted(p for p in raw.decode('utf-8').split('\0') if p and not generated(p))


def category(p):
    if p.startswith('artifacts/'):
        return 'evidence'
    if p.startswith('scripts/legacy/sources/') or '/archive/' in p or '/backup/' in p:
        return 'archive'
    if p.startswith(('scripts/', 'tests/')):
        return 'tool'
    if p.startswith('skills/'):
        return 'skill'
    if p.endswith('.md'):
        return 'document'
    if p.startswith('src/data/'):
        return 'data'
    if p.startswith('assets/') or Path(p).suffix in {'.png', '.jpg', '.webp', '.gif'}:
        return 'asset'
    if p.endswith('.html'):
        return 'entrypoint'
    if Path(p).suffix in {'.js', '.css'}:
        return 'code'
    return 'configuration'


def doc_role(p, policy):
    if p in policy:
        return policy[p]
    if p.startswith('docs/kb/'):
        return 'knowledge'
    if p.startswith('docs/rules/'):
        return 'contract'
    if p.startswith('docs/qa/'):
        return 'evidence'
    if p.startswith('docs/research/'):
        return 'research'
    if p.startswith('skills/'):
        return 'procedure'
    if p.startswith('artifacts/'):
        return 'evidence'
    if '/archive/' in p or p.startswith('scripts/legacy/sources/'):
        return 'archive'
    if '/plans/' in p:
        return 'historical-plan'
    if p.startswith('assets/'):
        return 'asset-reference'
    return 'design-reference'


class ScriptParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.base = None
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'base' and self.base is None:
            self.base = attrs.get('href')
        if tag == 'script' and attrs.get('src'):
            self.scripts.append(attrs['src'])


def resolve(owner, target, base=None):
    parsed = urlsplit(html.unescape(target))
    if parsed.scheme or parsed.netloc or not parsed.path:
        return None
    parent = (ROOT / owner).parent
    if base:
        base_url = urlsplit(base)
        if base_url.scheme or base_url.netloc:
            return None
        parent = ROOT / base_url.path.lstrip('/') if base_url.path.startswith('/') else parent / base_url.path
    candidate = ROOT / unquote(parsed.path).lstrip('/') if parsed.path.startswith('/') else parent / unquote(parsed.path)
    try:
        return candidate.resolve().relative_to(ROOT).as_posix()
    except ValueError:
        return None


def title_summary(text, fallback):
    lines = text.splitlines()
    heading = next((x[2:].strip() for x in lines if x.startswith('# ')), fallback)
    summary = next((x.strip() for x in lines if x.strip() and not x.startswith(('#', '---', '>', '|', '```')) and ':' not in x[:20]), '')
    return heading, summary[:200]


def digest(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def wrapper(name, description):
    return (f'---\nname: {name}\ndescription: {description}\n---\n\n'
            f'# {name}\n\n'
            f'작업 전에 [공통 절차 원본](../../../skills/{name}/SKILL.md)을 읽고 따른다.\n'
            '이 파일은 자동 생성한 진입점이다. 절차는 저장소 루트의 `skills/`에서 수정한다.\n')


def build():
    config = json.loads(read('docs/kb/map.json'))
    paths = tracked()
    domains = defaultdict(list)
    for area in config['domains']:
        for group in ['sources', 'documents', 'tools']:
            for p in area[group]:
                if not (ROOT / p).is_file():
                    raise ValueError(f"도메인 {area['id']}의 누락 경로: {p}")
                domains[p].append(area['id'])
    files, documents, entrypoints, edges = [], [], {}, []
    duplicates = defaultdict(list)
    contents = {}
    for p in paths:
        file = ROOT / p
        if not file.is_file():
            raise ValueError(f'Git 추적 파일이 작업 디렉터리에 없음: {p}')
        is_text = file.suffix in TEXT_EXT | {'.log', '.csv', '.tsv'} or file.name in {'.gitignore', '.gitattributes', '.nojekyll'}
        size = len(file.read_bytes().replace(b'\r\n', b'\n')) if is_text else file.stat().st_size
        item = {'path': p, 'category': category(p), 'bytes': size, 'domains': sorted(set(domains[p]))}
        if file.suffix in TEXT_EXT and not p.startswith(('artifacts/', 'assets/source/')):
            text = contents[p] = read(p)
            item['sha256'] = digest(text)
            item['lines'] = len(text.splitlines())
            if file.suffix == '.md':
                title, summary = title_summary(text, file.name)
                item.update(title=title, summary=summary, role=doc_role(p, config['documentRoles']))
                item['headings'] = [x.lstrip('#').strip() for x in text.splitlines() if re.match(r'^#{1,3} ', x)][:40]
                documents.append(item)
                duplicates[item['sha256']].append(p)
            elif file.suffix in {'.js', '.cjs', '.mjs', '.py'}:
                comments = [x.strip().lstrip('/# ').strip() for x in text.splitlines()[:8] if x.strip().startswith(('//', '#'))]
                item['summary'] = ' '.join(comments)[:180]
                # Literal registrations are observations, not an export or complete call graph.
                item['registrations'] = sorted(set(re.findall(r'\bLIFE\.([A-Za-z_]\w*)\s*=(?!=)', text)))
                for target in (re.findall(r'''\brequire\(\s*['"](\.[^'"]+)['"]\s*\)''', text) if file.suffix in {'.js', '.cjs', '.mjs'} else []):
                    dest = resolve(p, target)
                    if dest:
                        edges.append({'source': p, 'target': dest, 'kind': 'literal-require', 'exists': (ROOT / dest).is_file()})
            if file.suffix == '.html' and not p.startswith('artifacts/'):
                parser = ScriptParser()
                parser.feed(text)
                loads = []
                for src in parser.scripts:
                    target = resolve(p, src, parser.base)
                    if target and target.startswith('_vercel/'): target = None  # 배포 때 Vercel이 내주는 웹 분석 스크립트: 저장소 밖
                    loads.append({'src': src, 'target': target})
                    if target:
                        edges.append({'source': p, 'target': target, 'kind': 'script-src', 'exists': (ROOT / target).is_file()})
                if p in config['entrypoints']:
                    entrypoints[p] = {'base': parser.base, 'scripts': loads}
        files.append(item)
    for p in config['entrypoints']:
        if p not in entrypoints:
            raise ValueError(f'미등록 진입점: {p}')
        for script in entrypoints[p]['scripts']:
            if script['target'] and not (ROOT / script['target']).is_file():
                raise ValueError(f"진입점 {p}의 누락 스크립트: {script['target']}")
    loaded = defaultdict(list)
    for entry, info in entrypoints.items():
        for index, script in enumerate(info['scripts'], 1):
            if script['target']:
                loaded[script['target']].append({'entrypoint': entry, 'order': index})
    for item in files:
        if item['path'] in loaded:
            item['loadedBy'] = loaded[item['path']]
    runtime = [item for item in files if item['path'] in loaded or item['path'] in entrypoints]
    fingerprint = digest('\n'.join(f"{x['path']}:{x.get('sha256', '')}" for x in runtime))
    catalog = {'schemaVersion': 1, 'scope': 'git-tracked inputs, excluding generated KB and provider skill entrypoints',
               'textByteCountBasis': 'UTF-8 bytes with LF newlines; binary sizes are physical bytes', 'runtimeFingerprint': fingerprint, 'fingerprintScope': 'configured entry HTML and directly loaded script files; CSS and binary assets excluded', 'counts': dict(sorted(Counter(x['category'] for x in files).items())),
               'domains': config['domains'], 'entrypoints': entrypoints, 'files': files, 'references': edges,
               'unresolvedReferences': [e for e in edges if not e['exists']],
               'identicalMarkdownGroups': [v for v in duplicates.values() if len(v) > 1]}
    outputs = {'docs/kb/generated/catalog.json': json.dumps(catalog, ensure_ascii=False, indent=2) + '\n'}
    md = ['# 코드·데이터·도구 지도', '', '자동 생성. 입력은 Git 추적 파일이며 생성 KB와 공급자별 스킬 진입점은 제외한다. '
          '정적 로드·참조를 기록하며 완전한 호출 그래프가 아니다.', '', f'런타임 지문: `{fingerprint}`', '',
          '## 도메인별 핵심 경로', '']
    link = lambda p: f'[{p}](../../../{quote(p, safe="/")})'
    for area in config['domains']:
        md += [f"### {area['title']}", '', '| 종류 | 경로 |', '| --- | --- |']
        for group in ['sources', 'documents', 'tools']:
            md += [f'| {group} | {link(p)} |' for p in area[group]]
        md += ['']
    md += ['## 진입점별 실제 스크립트 순서', '', '번호는 HTML에 적힌 순서다. 함수 실행 순서 전체를 뜻하지 않는다.', '']
    for entry, info in entrypoints.items():
        md += [f'### {entry}', '', f"base: `{info['base'] or '(없음)'}`", '', '| 순서 | 파일 |', '| --- | --- |']
        md += [f"| {i} | {link(s['target']) if s['target'] else s['src']} |" for i, s in enumerate(info['scripts'], 1)]
        md += ['']
    for cat, label in [('code', '엔진·UI 코드'), ('data', '데이터'), ('tool', '검사·생성·작업 도구')]:
        md += [f'## {label}', '', '| 경로 | 줄 수 | 직접 로드한 진입점 |', '| --- | --- | --- |']
        for x in files:
            if x['category'] == cat:
                refs = ', '.join(f"{i['entrypoint']} #{i['order']}" for i in x.get('loadedBy', [])) or '직접 src 목록 없음'
                md.append(f"| {link(x['path'])} | {x.get('lines', '—')} | {refs} |")
        md += ['']
    md += ['## 정적 참조에서 찾은 누락 경로', '', '아래는 인용 문자열의 경로 검사 결과다. '
           '과거 시안·실행 환경·확장자 추론을 개별 확인하기 전에는 런타임 결함으로 단정하지 않는다.', '']
    md += [f"- `{e['source']}` → `{e['target']}` ({e['kind']})" for e in catalog['unresolvedReferences']] or ['없음.']
    outputs['docs/kb/generated/code-map.md'] = '\n'.join(md) + '\n'
    doc = ['# 전체 문서 목록', '', '자동 생성. 역할 표시는 구현 완료나 내용의 현재 정확성을 보증하지 않는다. '
           '현재 안내는 [KB](../index.md), 규칙의 정본은 [유지보수 규칙](../maintenance.md)에서 찾는다.', '',
           '| 역할 | 문서 | 제목 | 도메인 |', '| --- | --- | --- | --- |']
    doc += [f"| {x['role']} | {link(x['path'])} | {x['title'].replace('|', '/')} | {', '.join(x['domains']) or '—'} |" for x in documents]
    doc += ['', '## 완전 동일 Markdown', '', '줄바꿈 정규화 후 SHA-256으로 비교한다. 의미상 중복 여부는 별도 검토한다.', '']
    doc += ['- ' + ', '.join(link(p) for p in group) for group in catalog['identicalMarkdownGroups']] or ['없음.']
    outputs['docs/kb/generated/documents.md'] = '\n'.join(doc) + '\n'
    # No fetch, CDN, external code, or raw document HTML is executed by the navigator.
    records = [x for x in files if x['category'] not in {'asset', 'evidence'} or x.get('loadedBy')]
    data = json.dumps(records, ensure_ascii=False).replace('<', '\\u003c')
    page = '''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Muhyub · 코드와 문서 찾기</title><style>
:root{font-family:system-ui,sans-serif;color:#272b26;background:#f5f3eb}body{max-width:1120px;margin:40px auto;padding:0 22px}header{border-bottom:2px solid #364d3b;padding-bottom:24px}h1{font-size:32px;letter-spacing:-1px}a{color:#254c38}p{line-height:1.7}.controls{display:flex;gap:10px;flex-wrap:wrap;margin:24px 0}input,select{font:inherit;padding:12px;border:1px solid #9bada0;border-radius:5px;background:white}input{flex:1;min-width:180px}article{border-top:1px solid #ccd2c8;padding:15px 0}article a{font-weight:650;overflow-wrap:anywhere}small{display:block;margin:6px 0;color:#59665c}.summary{margin:8px 0}#count{font-weight:600}#list{min-height:200px}@media(max-width:600px){body{margin:20px auto;padding:0 16px}h1{font-size:26px}select{width:100%}}.muted{color:#59665c;font-size:14px}</style>
<header><p class="muted">강호 천만 분의 일 · 저장소 지식 베이스</p><h1>코드와 문서 찾기</h1><p>현재 안내·설계·기록을 구분하고 실제 파일로 이동합니다. 정적 참조 목록이며 완전한 호출 그래프가 아닙니다.</p><nav><a href="index.md">KB 읽는 순서</a> · <a href="generated/code-map.md">로드 순서·도메인 지도</a> · <a href="generated/documents.md">문서 목록</a></nav></header>
<div class="controls"><input id="q" type="search" aria-label="파일·제목·심볼 검색" placeholder="예: 후속, continuity, v2_gate"><select id="kind" aria-label="파일 종류"><option value="">모든 종류</option></select><select id="role" aria-label="문서 역할"><option value="">모든 문서 역할</option></select></div><p id="count" role="status" aria-live="polite"></p><p class="muted">설명은 원문 제목·첫문단·주석 발췌입니다. 과거 표현은 실제 코드와 대조하세요.</p><p class="muted">처음 120개를 표시합니다. 검색·종류·문서 역할로 범위를 좁힐 수 있습니다. 파일 링크는 이 HTML 위치를 기준으로 합니다.</p><main id="list"></main>
<script id="catalog" type="application/json">__DATA__</script><script>
const items=JSON.parse(document.getElementById('catalog').textContent),q=document.getElementById('q'),kind=document.getElementById('kind'),role=document.getElementById('role'),list=document.getElementById('list');
for(const [field,el] of [['category',kind],['role',role]])for(const value of [...new Set(items.map(x=>x[field]).filter(Boolean))].sort()){const o=document.createElement('option');o.value=value;o.textContent=value;el.append(o)}
function render(){const term=q.value.trim().toLocaleLowerCase(),found=items.filter(x=>(!kind.value||x.category===kind.value)&&(!role.value||x.role===role.value)&&(!term||[x.path,x.title,x.summary,...(x.headings||[]),...(x.domains||[]),...(x.registrations||[])].join(' ').toLocaleLowerCase().includes(term)));document.getElementById('count').textContent=found.length+'개 결과 / '+items.length+'개 탐색 대상';list.replaceChildren();for(const x of found.slice(0,120)){const row=document.createElement('article'),a=document.createElement('a');a.href='../.././'+x.path.split('/').map(encodeURIComponent).join('/');a.textContent=x.path;row.append(a);const meta=document.createElement('small');meta.textContent=[x.category,x.role,...x.domains].filter(Boolean).join(' · ');row.append(meta);if(x.title||x.summary){const p=document.createElement('p');p.className='summary';p.textContent=(x.title?x.title+' — ':'')+(x.summary||'');row.append(p)}if(x.loadedBy){const p=document.createElement('small');p.textContent='script src: '+x.loadedBy.map(i=>i.entrypoint+' #'+i.order).join(', ');row.append(p)}list.append(row)}}
q.addEventListener('input',render);kind.addEventListener('change',render);role.addEventListener('change',render);render();</script></html>'''
    outputs['docs/kb/browse.html'] = page.replace('__DATA__', data) + '\n'
    for p in paths:
        if p.startswith('skills/') and p.endswith('/SKILL.md'):
            text = contents[p]
            name = re.search(r'^name: (.+)$', text, re.M)
            desc = re.search(r'^description: (.+)$', text, re.M)
            if not name or not desc or not re.fullmatch(r'[a-z0-9-]+', name[1]):
                raise ValueError(f'잘못된 스킬 frontmatter: {p}')
            if Path(p).parent.name != name[1]:
                raise ValueError(f'스킬 이름과 디렉터리 불일치: {p}')
            for provider in ['.agents', '.claude']:
                outputs[f'{provider}/skills/{name[1]}/SKILL.md'] = wrapper(name[1], desc[1])
    return outputs, catalog


def validate_links(outputs):
    managed = {'README.md', 'AGENTS.md', 'CLAUDE.md', 'docs/README.md', 'docs/qa-report-workflow.md', 'scripts/README.md', 'docs/rules/repository.md'}
    managed.update(p.relative_to(ROOT).as_posix() for p in KB.glob('*.md'))
    managed.update(p.relative_to(ROOT).as_posix() for p in (ROOT / 'skills').glob('*/SKILL.md'))
    managed.update(p for p in outputs if p.endswith('.md'))
    failures = []
    for p in sorted(managed):
        text = outputs[p] if p in outputs else read(p)
        text = re.sub(r'```.*?```', '', text, flags=re.S)
        for target in re.findall(r'(?<!!)\[[^\]]*\]\(([^)]+)\)', text):
            dest = resolve(p, target.strip('<>'))
            if dest and not (ROOT / dest).exists() and dest not in outputs:
                failures.append(f'{p} → {dest}')
    if failures:
        raise ValueError('관리 대상의 깨진 링크:\n' + '\n'.join(failures))
    return len(managed)


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='validate without writing')
    args = parser.parse_args()
    try:
        outputs, catalog = build()
        obsolete = [p.relative_to(ROOT).as_posix() for provider in ['.agents', '.claude'] for p in (ROOT / provider / 'skills').glob('*/SKILL.md') if p.relative_to(ROOT).as_posix() not in outputs and '이 파일은 자동 생성한 진입점이다.' in p.read_text(encoding='utf-8')]
        if obsolete:
            raise ValueError('원본이 사라진 생성 진입점: ' + ', '.join(obsolete))
        links = validate_links(outputs)
        stale = [p for p, content in outputs.items() if not (ROOT / p).is_file() or read(p) != content]
        if args.check and stale:
            print('생성물이 없거나 오래됨:\n' + '\n'.join(stale), file=sys.stderr)
            return 1
        if not args.check:
            for p, content in outputs.items():
                target = ROOT / p
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_text(content, encoding='utf-8', newline='')
        print(json.dumps({'mode': 'check' if args.check else 'build', 'inputFiles': len(catalog['files']),
                          'categories': catalog['counts'], 'entrypoints': len(catalog['entrypoints']),
                          'managedMarkdownFiles': links, 'outputs': len(outputs),
                          'unresolvedHistoricalStaticReferences': len(catalog['unresolvedReferences']),
                          'identicalMarkdownGroups': len(catalog['identicalMarkdownGroups']),
                          'runtimeFingerprint': catalog['runtimeFingerprint']}, ensure_ascii=False, indent=2))
        return 0
    except (ValueError, OSError, subprocess.SubprocessError) as exc:
        print(str(exc), file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
