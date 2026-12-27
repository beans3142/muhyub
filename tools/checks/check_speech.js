// 말씨 점검: 사람이 나오는 갈림길에서 그 사람의 대사가 둘 사이의 말단계(나이·직책·소속·친분)와 맞는지 센다.
// 쓰는 법: node tools/checks/check_speech.js [생 수=30] [보기 수=12]
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const useV2=process.env.QA_V2!=='0';
if(useV2)require('../../v2/combat/engine/conditions.js');
const html = fs.readFileSync(path.join(root, useV2?'v2/index.html':'v2/index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if(/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1]))require(path.join(root,m[1]));
LIFE.init();
const SP = LIFE.SP, N = +process.argv[2] || 30, SHOW = +process.argv[3] || 12;
const FAM = r => (r === 'hapsyo' || r === 'haeyo' ? '높임' : r === 'hao' ? '하오' : r === 'hage' ? '하게' : '반말');
let quotes = 0, judged = 0, bad = 0; const byKind = {}, samples = [], ends = {}, kinds = {};
for (let i = 0; i < N; i++) {
  const P = useV2?V2.create({seed:41000+i*7919,start:V2.START_IDS[i%V2.START_IDS.length]}):LIFE.create({ seed: 41000 + i * 7919, noWorld: true }); P.auto = !useV2; if(useV2)LIFE.BOUT_ON=false;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 100000) {
    const v = r.value; let a;
    if (v && v.ask) {
      const n = v.who;
      if (n && typeof n === 'object' && typeof v.text === 'string') {
        const t = v.text.replace(/<[^>]+>/g, ''), re = /"([^"]+)"/g; let m, last = 0;
        while ((m = re.exec(t))) {
          const w = SP.whoSaid(P, n, t.slice(last, m.index)); last = m.index + m[0].length;
          if (w !== 'n') continue;
          quotes++;
          const rel = SP.rel(P, n), exp = FAM(rel.reg), got = SP.regOfLine(m[1]), fams = [...new Set(Object.keys(got).map(x => (x === 'plain' ? '반말' : FAM(x))))];
          kinds[rel.kind] = (kinds[rel.kind] || 0) + 1;
          for (const s of m[1].split(/(?<=[.?!…])\s+/)) { const w2 = s.trim().replace(/[.?!…~,]+$/, '').split(/\s+/).pop() || ''; if (w2 && !SP.parse(w2, /\?/.test(s)) && /[가-힣]$/.test(w2)) ends[w2.slice(-2)] = (ends[w2.slice(-2)] || 0) + 1; }
          if (!fams.length) continue;
          judged++;
          const ok = fams.every(f => f === exp || (exp === '하게' && f === '반말') || (exp === '하오' && (f === '높임' || (f === '반말' && rel.rough)))); // SP.line과 같은 예외: 하오 사이에서 공손히 말하는 이는 그대로 두고, 거친 이의 반말도 그대로 둔다
          const bk = byKind[rel.kind] || (byKind[rel.kind] = [0, 0]); bk[0]++;
          if (!ok) { bad++; bk[1]++; if (samples.length < 400) samples.push(`[${rel.kind}/${rel.reg}] 나${P.age}·${n.age}세 ${n.role || ''}(${(n.rels || []).join(',')}) ${v.ask}: "${m[1].slice(0, 90)}"`); }
        }
      }
      a = v.input ? null : Math.floor(P.R() * (v.options || []).length);
    }
    r = g.next(a);
  }
}
const pick = []; for (let i = 0; i < Math.min(SHOW, samples.length); i++) pick.push(samples[Math.floor(i * samples.length / Math.min(SHOW, samples.length))]);
const out = {
  mode:useV2?'V2 manual-choice engine diagnostic':'V1 shared-speech diagnostic',startCoverage:useV2?Object.fromEntries(V2.START_IDS.map((s,i)=>[s,Math.floor(N/V2.START_IDS.length)+(i<N%V2.START_IDS.length?1:0)])):null,lives: N, quotesByThem: quotes, judged, mismatchPct: +(bad / Math.max(1, judged) * 100).toFixed(1),
  byKind: Object.fromEntries(Object.entries(byKind).sort((a, b) => b[1][0] - a[1][0]).map(([k, [t, b]]) => [k, `${b}/${t}`])),
  unparsedEnds: Object.entries(ends).sort((a, b) => b[1] - a[1]).slice(0, 25).map(x => x.join(':')).join(' '),
  samples: pick,
};
console.log(JSON.stringify(out, null, 2));
if (out.mismatchPct > 5) { console.error('말씨가 사이와 어긋나는 대사가 5%를 넘는다'); process.exit(1); }
