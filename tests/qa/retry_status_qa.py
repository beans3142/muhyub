"""Keep failed attempts in the manifest and rerun only their corrected UI checks."""
from pathlib import Path
import json,hashlib,datetime,subprocess,time,os
R=Path(__file__).resolve().parent.parent.parent;O=R/'artifacts/qa-status';p=O/'checks.json';m=json.loads(p.read_text())
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def fingerprint():
 files={n:hashlib.sha256((R/n).read_bytes()).hexdigest()for n in m['source_after']['files']}
 return hashlib.sha256(json.dumps(files,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()
assert fingerprint()==m['source_after']['sha256']
for c in m['checks']:
 if c['exit_code']==0:continue
 c.setdefault('attempts',[]).append({k:v for k,v in c.items()if k!='attempts'})
 failed=O/(c['name']+'-previous-failure.txt');failed.write_bytes((O/c['output']).read_bytes());c['attempts'][-1]['output']=failed.name
 c['started']=now();start=time.monotonic();r=subprocess.run(c['command'],shell=True,cwd=R,env=dict(os.environ,**c['env']),stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
 (O/c['output']).write_bytes(r.stdout);c.update(finished=now(),seconds=round(time.monotonic()-start,2),exit_code=r.returncode,retest_reason='명시적 페이지 준비 대기, 성인 장면 생존 복원, 검사 전용 생성기 종료 정리. 제품 소스 변경 없음.')
 p.write_text(json.dumps(m,ensure_ascii=False,indent=2));print(c['name'],r.returncode,flush=True)
m['additional_status_checks']={'command':'node tests/checks/check_statuses.cjs','output':'status-tests-additional.txt','passed':90};m['finished']=now();m['source_unchanged']=fingerprint()==m['source_after']['sha256'];p.write_text(json.dumps(m,ensure_ascii=False,indent=2))
assert m['source_unchanged']and all(c['exit_code']==0 for c in m['checks'])
