"""Freeze product fingerprints and run independent status QA jobs with captured raw output."""
from pathlib import Path
import concurrent.futures,subprocess,hashlib,json,time,datetime,os
ROOT=Path(__file__).resolve().parent.parent.parent;OUT=ROOT/'artifacts/qa-status';OUT.mkdir(exist_ok=True)
def now():return datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(timespec='seconds')
def fingerprint():
 rows=subprocess.check_output(['git','ls-files','engine','data','ui','v2','index.html','v1/index.html'],cwd=ROOT,text=True).splitlines()
 rows=sorted(set([p for p in rows if p.endswith(('.js','.html'))]+['engine/combat/statuses.js','ui/statuses.js','v2/combat/draft/status-ui.js']))
 files={p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest()for p in rows}
 return {'sha256':hashlib.sha256(json.dumps(files,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()).hexdigest(),'files':files}
checks=[('status-tests',['node','tools/checks/check_statuses.cjs'],{}),('depth',['node','tools/checks/check_depth.js'],{}),('progression',['node','tools/checks/check_realm_progression.js'],{}),('realms',['node','tools/checks/check_initial_realms.js'],{}),('branches',['node','tools/checks/check_event_branches.js'],{}),('startup',['node','tools/checks/check_startup.js'],{}),('gate',['node','tools/checks/v2_gate.js','64'],{}),('combat-regression',['node','tools/simulations/bout_sim.cjs','400'],{}),('paths-5',['node','tools/simulations/status_paths.cjs','64','5'],{}),('paths-8',['node','tools/simulations/status_paths.cjs','64','8'],{}),('browser-combat',['node','tools/qa/e2e_bout_learning.cjs'],{'QA_REPORT_DIR':'artifacts/qa-status/browser-combat'}),('interaction-run',['node','tools/qa/e2e_statuses.cjs'],{}),('main-connection',['node','tools/qa/e2e_v2_combat_connection.cjs'],{'QA_REPORT_DIR':'artifacts/qa-status/main-connection'}),('captures',['node','tools/qa/capture_status_qa.cjs','after'],{})]
manifest={'started':now(),'base_commit':json.loads((OUT/'before.json').read_text())['commit'],'source_before':fingerprint(),'checks':[]}
def run(spec):
 name,cmd,env=spec;start=time.monotonic();at=now();p=subprocess.run(cmd,cwd=ROOT,env=dict(os.environ,**env),text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT);(OUT/(name+'.txt')).write_text(p.stdout)
 return {'name':name,'command':' '.join(cmd),'env':env,'started':at,'finished':now(),'seconds':round(time.monotonic()-start,2),'exit_code':p.returncode,'output':name+'.txt'}
with concurrent.futures.ThreadPoolExecutor(max_workers=3)as pool:
 for r in pool.map(run,checks):
  manifest['checks'].append(r);(OUT/'checks.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2));print(r['name'],r['exit_code'],r['seconds'],flush=True)
manifest['source_after']=fingerprint();manifest['source_unchanged']=manifest['source_before']['sha256']==manifest['source_after']['sha256'];manifest['finished']=now();(OUT/'checks.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
raise SystemExit(0 if manifest['source_unchanged'] and all(c['exit_code']==0 for c in manifest['checks']) else 1)
