"""QA HTML 보고서용 실행 기록. 결과·시각·종료 코드·소스 해시를 보존한다."""
import hashlib,json,subprocess,time,datetime
from pathlib import Path
from zoneinfo import ZoneInfo
ROOT=Path(__file__).resolve().parent.parent.parent
OUT=ROOT/'artifacts/qa-current/evidence';OUT.mkdir(parents=True,exist_ok=True)
def stamp():return datetime.datetime.now(ZoneInfo('Asia/Seoul')).isoformat(timespec='seconds')
def fingerprint():
    paths=[]
    for d in ['engine','data','ui','v2/engine','v2/data','v2/combat/engine','v2/combat/draft/5-gan']:
        paths.extend((ROOT/d).rglob('*.js'))
    paths += [ROOT/'index.html',ROOT/'v2/index.html']
    rows={str(p.relative_to(ROOT)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(set(paths))}
    digest=hashlib.sha256(json.dumps(rows,sort_keys=True).encode()).hexdigest()
    return {'sha256':digest,'files':rows}
manifest={'started_at':stamp(),'base_commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip(),'source_before':fingerprint(),'checks':[]}
def save(): (OUT/'checks.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
save()
checks=[('engine',['node','tools/checks/check_depth.js']),('realm',['node','tools/checks/check_realm_progression.js']),('branches',['node','tools/checks/check_event_branches.js']),('startup',['node','tools/checks/check_startup.js']),('v2-final',['node','tools/checks/v2_gate.js','16']),('balance-after',['node','tools/metrics/measure_depth.js','16'])]
for name,cmd in checks:
    started=stamp();start=time.monotonic();env=None
    if name=='balance-before':
        import os
        env=dict(os.environ,BASELINE='1')
    p=subprocess.run(cmd,cwd=ROOT,env=env,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    (OUT/(name+'.txt')).write_text(p.stdout)
    manifest['checks'].append({'name':name,'command':('BASELINE=1 ' if name=='balance-before' else '')+' '.join(cmd),'started_at':started,'seconds':round(time.monotonic()-start,2),'exit_code':p.returncode,'output':name+'.txt'})
    save();print(name,p.returncode,flush=True)
manifest['source_after']=fingerprint();manifest['source_unchanged']=manifest['source_before']['sha256']==manifest['source_after']['sha256'];manifest['finished_at']=stamp();save()
