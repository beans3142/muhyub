"""사용자 승인 로컬 BGM을 게임용 Ogg/Opus로 내보낸다. 원본은 변경하지 않는다."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--source', type=Path, required=True)
    args = ap.parse_args()
    catalog = json.loads((args.source / 'catalog.json').read_text('utf8'))
    results = json.loads((args.source / 'results.json').read_text('utf8'))
    out = ROOT / 'art/audio/bgm'
    out.mkdir(parents=True, exist_ok=True)
    rows = []
    for item in catalog:
        key = item['id']
        source = args.source / (key + '.flac')
        target = out / (key + '.ogg')
        seconds = results[key]['seconds']
        # 끝 무음/감쇠는 측정에만 따른다. 내부 쉼은 편집하지 않는다.
        start, end = 0, seconds
        for stop, duration in results[key].get('silence', []):
            if stop - duration < .1:
                start = stop
            if stop >= seconds - .1:
                end = stop - duration
        duration = max(1, end - start)
        filters = f'loudnorm=I=-24:TP=-3:LRA=11,afade=t=in:d=0.5,afade=t=out:st={max(0, duration-1.5)}:d=1.5'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '1', '-ss', str(start),
                        '-i', str(source), '-t', str(duration), '-af', filters, '-ac', '2',
                        '-ar', '48000', '-c:a', 'libopus', '-b:a', '64k', '-vbr', 'constrained', str(target)], check=True)
        rows.append({'id': key, 'seconds': duration, 'start_trim': start, 'end_trim': seconds-end,
                     'source_sha256': hashlib.sha256(source.read_bytes()).hexdigest(),
                     'sha256': hashlib.sha256(target.read_bytes()).hexdigest(), 'bytes': target.stat().st_size})
        print(key, round(duration, 1), 'seconds', flush=True)
    report = ROOT / 'artifacts/qa-bgm/export.json'
    report.parent.mkdir(parents=True, exist_ok=True)
    report.write_text(json.dumps(rows, ensure_ascii=False, indent=2), 'utf8')
    print('exported', len(rows), 'tracks', sum(x['bytes'] for x in rows), 'bytes')


if __name__ == '__main__':
    main()
