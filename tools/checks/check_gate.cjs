// 산문 안에 있는 몸에게 바깥 자리의 장면이 오는지 센다(docs/rules/place.md W1·W4).
//   node tools/checks/check_gate.cjs [부분 0-2] [문파 id]   한 부분에 생 열넷, 사십 초쯤. 시간으로 끊으면 빠른 기계에서만 걸려 같은 코드가 붙었다 떨어졌다 한다(2026-12-28). 셋을 같이 돌리고 더해서 본다
// 명을 받아 나와 있거나(연계·출정), 이야기의 명으로 나간 길은 세지 않는다. 글의 첫머리만 보고, 따옴표 속 옛이야기는 빼고, 자리가 아니라 남을 꾸미는 말(장터의 왈패, 기루 빚)과 세력끼리의 소식(WGL)도 뺀다: 어디인지는 첫 두 문장에 적기 때문이다(E3)
global.window = global; const fs = require('fs'), path = require('path'); process.chdir(path.join(__dirname, '..', '..'));
const part = +(process.argv[2] || 0), FAC = process.argv[3] || 'huashan', h = fs.readFileSync('v2/index.html', 'utf8');
for (const m of h.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init();
const PLACE = /장터|저잣거리|객잔|주막|주루|관도|나루|국밥집|국숫집|우물가|골목|포목점|봉수대|길가|찻집|기루|마을 어귀|고갯길/, TALK = /(?:장터|기루|객잔|주막)의 [가-힣]+|기루 빚|기루 외상값|기루에 드나든다는/g;
// 나온 까닭이 글에 적힌 것은 괜찮다(W1): 심부름 길, 받은 말미, 윗사람이 바깥에 머물게 한 일
const SENT = /심부름이 [^.]{0,12}쪽이었다|말미를 주었다|머물게 하며 일렀다/, LIVES = 14;
const seats = {}, leak = {}; let lives = 0, months = 0, asks = 0, bad = 0, news = 0; const seen = new Set();
for (let s = part; s < part + 3 * LIVES; s += 3) {
  const P = V2.create({ seed: s * 7919 + 3, start: 'jeong' }); P.auto = false; let g = LIFE.run(P), r = g.next(), k = 0, mine = false, last = '';
  while (!r.done && k++ < 60000 && P.age < 66) {
    const v = r.value || {}, o = v.options || (v.talk && v.talk.opts), in_ = P.member && P.member.fid === FAC && LIFE.indoors(P) && !(P.v2.went && P.v2.went.y === P.year);
    if (in_) { mine = true; const mk = P.year * 13 + P.month; if (mk !== last) { last = mk; months++; const a = Math.floor(P.age / 10) * 10, key = `${a}대 ${(P.member.disc || '')} 배분${P.member.gen} 자리${P.member.rank || 0}`; seats[key] = (seats[key] || 0) + 1; }
      const src = (LIFE.srcOf(P) || []).join('>'), t = String(v.ask ? v.text || '' : v.talk && v.talk.first ? v.talk.beats.slice(0, 2).map(b => b.t || '').join(' ') : '').replace(/<[^>]+>/g, '');
      if (v.ask && o && o.length > 1 || v.talk && v.talk.first) { asks++; if (v.talk && /HALL/.test(src)) news++;
        const own = /SIDE\.|LEV\.|YB\.|yongbong|d:v2>(LEV\.script)|chain|OUT\.|SC\.|RP\.visitNow|HALL\.|WGL\./.test(src);
        if (!own && PLACE.test(t.slice(0, 90).replace(/"[^"]*("|$)/g, ' ').replace(TALK, ' ')) && !SENT.test(t)) { bad++; const key = (v.ask || v.talk.title) + ' ⟦' + src.split('>').slice(-3).join('>') + ' ' + ((LIFE.ACT && P._actNow) || '') + '⟧'; (leak[key] = leak[key] || { n: 0, t: t.slice(0, 90) }).n++; } } }
    r = g.next(o && o.length ? LIFE.autoPick(P, o.map(x => Array.isArray(x) ? x : [x && x.t || x, '']), P.R) : undefined);
  }
  if (mine) lives++;
}
console.log(JSON.stringify({ part, 생: lives, 달: months, 물음: asks, 샘: bad, 소식: news }));
for (const [k, v] of Object.entries(leak).sort((a, b) => b[1].n - a[1].n).slice(0, +(process.env.TOP || 30))) console.log(v.n, k, '|', v.t.replace(/\s+/g, ' '));
if (process.env.SEATS) console.log(Object.entries(seats).sort().map(x => x.join(' ')).join('\n'));
