from pathlib import Path
import subprocess,concurrent.futures,json,hashlib,time,datetime
R=Path(__file__).resolve().parent.parent.parent;O=R/'artifacts/qa-tournaments'
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
def source():
 names=set(subprocess.check_output(['git','ls-files','engine','v2','index.html','v1/index.html'],cwd=R,text=True).splitlines());names.add('engine/combat/tournaments.js')
 files={p:hashlib.sha256((R/p).read_bytes()).hexdigest()for p in sorted(names)if p.endswith(('.js','.html'))}
 return {'sha256':hashlib.sha256(json.dumps(files,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest(),'files':files}
jobs=[('unit',['node','tools/checks/check_tournaments.cjs']),('cohorts',['node','tools/simulations/simulate_tournaments.cjs']),('status-regression',['node','tools/checks/check_statuses.cjs']),('realms',['node','tools/checks/check_initial_realms.js']),('branches',['node','tools/checks/check_event_branches.js']),('gate',['node','tools/checks/v2_gate.js','32']),('after-captures',['node','tools/qa/capture_tournaments.cjs','after']),('browser',['node','tools/qa/e2e_tournaments.cjs']),('stages',['node','tools/qa/capture_tournament_stages.cjs'])]
m={'started':now(),'baseline':json.loads((O/'before.json').read_text())['commit'],'source_before':source(),'checks':[]}
def run(job):
 n,cmd=job;start=now();t=time.monotonic();r=subprocess.run(cmd,cwd=R,stdout=subprocess.PIPE,stderr=subprocess.STDOUT);(O/(n+'.txt')).write_bytes(r.stdout);return {'name':n,'command':' '.join(cmd),'started':start,'finished':now(),'seconds':round(time.monotonic()-t,2),'exit_code':r.returncode,'output':n+'.txt'}
with concurrent.futures.ThreadPoolExecutor(max_workers=2)as pool:
 for c in pool.map(run,jobs):m['checks'].append(c);(O/'checks.json').write_text(json.dumps(m,ensure_ascii=False,indent=2));print(c['name'],c['exit_code'],flush=True)
m['finished']=now();m['source_after']=source();m['source_unchanged']=m['source_before']['sha256']==m['source_after']['sha256'];(O/'checks.json').write_text(json.dumps(m,ensure_ascii=False,indent=2));assert m['source_unchanged']and all(c['exit_code']==0 for c in m['checks'])
