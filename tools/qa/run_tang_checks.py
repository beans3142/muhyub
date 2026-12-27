from pathlib import Path
import subprocess,concurrent.futures,json,datetime,sys
O=Path('artifacts/qa-continuity')
jobs=[('continuity',['node','tools/checks/check_continuity.cjs']),('pair',['node','tools/checks/check_tang_pair.cjs']),('tang',['node','tools/checks/check_tang_visuals.cjs']),('cast',['node','tools/checks/check_cast_visuals.cjs']),('portraits',['node','tools/checks/check_portraits.js']),('depth',['node','tools/checks/check_depth.js']),('foundation',['node','tools/checks/check_life_titles.cjs']),('statuses',['node','tools/checks/check_statuses.cjs']),('branches',['node','tools/checks/check_event_branches.js']),('cuts',['node','tools/checks/check_tang_cuts.cjs']),('tournaments',['node','tools/checks/check_tournaments.cjs']),('gate',['node','tools/checks/v2_gate.js','12'])]
previous=json.loads((O/'checks.json').read_text()) if (O/'checks.json').exists() else {}
if len(sys.argv)>1:jobs=[j for j in jobs if j[0] in sys.argv[1].split(',')]
def run(job):
 n,cmd=job;r=subprocess.run(cmd,capture_output=True,text=True);(O/(n+'.txt')).write_text(r.stdout+r.stderr);print(n,r.returncode,flush=True);return {'name':n,'command':cmd,'exit_code':r.returncode,'output':n+'.txt'}
with concurrent.futures.ThreadPoolExecutor(max_workers=2)as pool:rows=list(pool.map(run,jobs))
if len(sys.argv)>1:
 old={r['name']:r for r in previous.get('rows',[])};old.update({r['name']:r for r in rows});rows=list(old.values())
(O/'checks.json').write_text(json.dumps({'harness_note':'초기 pair/cuts 실패는 networkidle만 기다려 페이지 초기화 전 실행한 도구 오류. draw/엔진 준비 대기를 넣고 해당 두 검사를 재실행. 다른 통과 결과는 같은 런타임 버전 검사 결과를 유지.', 'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'rows':rows},ensure_ascii=False,indent=2));assert all(r['exit_code']==0 for r in rows)
