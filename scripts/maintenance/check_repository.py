"""Read-only repository layout gate. Checks tracked paths and live documentation links."""
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]
ROOT_FILES = {'.gitattributes','.gitignore','.nojekyll','AGENTS.md','CLAUDE.md',
              'README.md','HANDOFF.md','lore.md','index.html','v3.html'}
ROOT_DIRS = {'.agents','.claude','.github','assets','docs','scripts','skills','src','tests','v2'}
DOC_FILES = {'README.md','사용자-요구-점검표.md','qa-report-workflow.md',
             'v2-event-types.md','v2-gates.md'}
DOC_DIRS = {'archive','assets','design','ev-ledger','kb','leads','overhaul',
            'phases','qa','research','rules','superpowers'}
ROOT_TOOL_FILES = {'scripts/README.md','scripts/build_knowledge_base.py'}
SCRIPT_DIRS = {'assets','audits','generators','legacy','lib','maintenance','metrics','simulations'}
TEST_DIRS = {'checks','qa'}
SRC_DIRS = {'combat','data','engine','ui'}
DATA_DIRS = {'characters','cultivation','dialogue','events','origins','scenes','world'}
ENGINE_DIRS = {'activities','combat','core','cultivation','events','organizations','relationships','systems','world'}


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    files = set(subprocess.check_output(['git','-C',str(ROOT),'ls-files','-z']).decode().split('\0')) - {''}
    errors = []
    for name in sorted(files):
        parts = name.split('/')
        if len(parts) == 1 and name not in ROOT_FILES:
            errors.append(f'Unclassified root file: {name}')
        elif len(parts) > 1 and parts[0] not in ROOT_DIRS:
            errors.append(f'Unclassified root directory: {name}')
        if parts[0] in {'.agents','.claude'} and not re.fullmatch(r'\.(agents|claude)/skills/[^/]+/SKILL\.md|\.claude/settings\.json|\.claude/hooks/[\w-]+\.cjs', name):
            errors.append(f'Provider-specific tracked scratch or duplicate rules: {name}')
        if parts[0] == 'docs' and ((len(parts)==2 and parts[1] not in DOC_FILES) or
                                    (len(parts)>2 and parts[1] not in DOC_DIRS)):
            errors.append(f'Unclassified documentation: {name}')
        if parts[0]=='scripts' and ((len(parts)==2 and name not in ROOT_TOOL_FILES) or
                                     (len(parts)>2 and parts[1] not in SCRIPT_DIRS)):
            errors.append(f'Unclassified script: {name}')
        if parts[0]=='tests' and (len(parts)==2 or parts[1] not in TEST_DIRS):
            errors.append(f'Unclassified test: {name}')
        if parts[0]=='src' and (len(parts)==2 or parts[1] not in SRC_DIRS):
            errors.append(f'Unclassified source: {name}')
        if parts[:2]==['src','data'] and (len(parts)==3 or parts[2] not in DATA_DIRS):
            errors.append(f'Unclassified game data: {name}')
        if parts[:2]==['src','engine'] and ((len(parts)==3 and parts[2] not in {'life.js','world.js','v2.js'}) or (len(parts)>3 and parts[2] not in ENGINE_DIRS)):
            errors.append(f'Unclassified engine module: {name}')
        if parts[0]=='v2' and name!='v2/index.html':
            errors.append(f'v2/ keeps only the public page: {name}')
        if parts[:3]==['src','engine','core'] and name.endswith('.js') and (ROOT/name).is_file():
            # Core modules cannot import domain state, browser UI or a parent directory.
            code=(ROOT/name).read_text(encoding='utf8')
            if re.search(r'\b(?:LIFE|WORLDSIM|V2|document)\s*\.|require\s*\([\x22\x27]\.\./',code):
                errors.append(f'Core module refers to upper layer: {name}')
        if not (ROOT/name).is_file():
            errors.append(f'Tracked file missing on disk: {name}')
    # Only live Markdown, archival QA can intentionally describe old paths.
    checked=0
    for name in sorted(files):
        if not name.endswith('.md') or name.startswith(('artifacts/','docs/archive/','docs/kb/generated/',
            '.agents/','.claude/','scripts/legacy/sources/','docs/superpowers/')):
            continue
        f=ROOT/name
        if not f.is_file(): continue
        text=f.read_text(encoding='utf8')
        text=re.sub(r'```.*?```','',text,flags=re.S)
        for match in re.finditer(r'(?<!!)\[[^\]\n]*\]\(([^\s()]+)\)',text):
            link=urlsplit(match[1].strip('<>'))
            if link.scheme or link.netloc or not link.path or link.path.startswith('/'):continue
            target=(f.parent/unquote(link.path)).resolve()
            if not target.exists():
                errors.append(f'Broken live document link: {name} -> {match[1]}')
        checked+=1
    print(f'Layout: {len(files)} tracked files; {checked} live documents checked')
    if errors:
        print('\n'.join(errors))
        return 1
    print('Repository layout passed')
    return 0

if __name__=='__main__':
    raise SystemExit(main())
