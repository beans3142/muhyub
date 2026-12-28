// 처지와 맞지 않는 사건 전수 조사(22단계, docs/phases/p22-events.md).
// 처지(문주·내 세력 수장·무림공적·사파/마교 소속·정파 소속·기혼·노년·현경)를 만들어 놓고
// 몇십 년을 자동으로 돌리며 뜨는 모든 갈림길(제목·본문·선택지)을 규칙으로 거른다.
// 실행: node tools/checks/check_fit_events.js [생 수/처지] [--samples]
global.window = global;
const path = require('path');
const html = require('fs').readFileSync(path.join(__dirname, '..', '..', 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(__dirname, '..', '..', m[1]));
const LIFE = global.LIFE; LIFE.init();
const I = LIFE._in, G = global;
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 4), SAMPLES = args.includes('--samples');
const fac = id => G.FACTIONS.find(f => f.id === id);
const pickF = t => G.FACTIONS.filter(f => f.t === t && f.lad === 'sect' && (f.prestige || 0) >= 2)[0] || G.FACTIONS.find(f => f.t === t);
const JUNG = pickF('정'), SA = G.FACTIONS.find(f => f.t === '사' && f.lad !== 'bandit') || pickF('사'), MA = pickF('마');
const facNames = t => G.FACTIONS.filter(f => f.t === t).map(f => f.n);
const reOf = l => new RegExp(l.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'));
const RE_JUNG = reOf(facNames('정').concat(['무림맹', '정파'])), RE_EVIL = reOf(facNames('사').concat(facNames('마'), ['사파', '마교', '사도련', '흑도']));
// 남이 나를 데려가려는 말(내가 남을 들이는 말은 빼고 본다)
const RECRUIT = /객경으로 모시|객경 초빙|영입 제안|모시겠다|모셔 가|입문 시험|문하에 들|말단부터|제자로 받아 주|우리와 뜻을 함께|들어오지 않겠|식객으로|용병으로 들|사람이 되어 달|가입을 권/;
const LOWJOB = /(?<!하던 아이 |아이 )심부름(?!하던)|품삯|일꾼을 구|짐을 나를|허드렛일/;
const WED = /혼담|정략혼|중매|혼처|선을 보|데릴사위|사위로 삼|며느리로/;
const ARRANGE = {
  문주: P => { I.join(P, JUNG.id, '', I.ladderOf(JUNG).length - 1); P.flags.leader = JUNG.id; P.fame = 3e6; P.align = 50; },
  세력수장: P => { P.force = { name: '청풍회', kind: '방회', home: P.place, men: 60, avg: 3, since: P.year - 5, tier: 2 }; P.fame = 5e5; },
  무림공적: P => { P.flags.gongjeok = P.year; P.align = -60; P.infamy = 3e6; },
  사파소속: P => { I.join(P, SA.id, '', 3); P.align = -40; P.infamy = 3e5; },
  마교소속: P => { I.join(P, MA.id, '', 3); P.align = -50; P.infamy = 3e5; },
  정파소속: P => { I.join(P, JUNG.id, '', 3); P.align = 40; P.fame = 3e5; },
  기혼: P => { const sp = I.makeNpc(P, P.sex === 'm' ? '아내' : '남편', [-2, 0]); I.meet(P, sp, '배우자'); I.relHook(P, sp, '배우자'); },
  현경: P => { P.fame = 5e6; },
};
const STATE = { 문주: { age: 45, realm: 5 }, 세력수장: { age: 40, realm: 4 }, 무림공적: { age: 32, realm: 4 }, 사파소속: { age: 28, realm: 3 }, 마교소속: { age: 28, realm: 3 }, 정파소속: { age: 28, realm: 3 }, 기혼: { age: 30, realm: 2 }, 현경: { age: 60, realm: 7 } };
// 처지별로 나오면 안 되는 갈림길
const RULES = [
  ['수장에게 남의 세력 입문·객경 제안', P => P.flags.leader || P.force, (t, q) => RECRUIT.test(t) && !/객경 영입|모신다'?$/.test(q.ask)],
  ['공적·사마에게 정파의 초빙', P => P.flags.gongjeok || ['사', '마'].includes(I.sideOf(P)), (t) => RECRUIT.test(t) && RE_JUNG.test(t)],
  ['정파 소속에게 사·마의 초빙', P => P.member && fac(P.member.fid).t === '정', (t) => RECRUIT.test(t) && RE_EVIL.test(t)],
  ['공적에게 정파의 호의·부탁', P => P.flags.gongjeok, (t) => RE_JUNG.test(t) && !/친다|토벌|추살|꺾은/.test(t) && /부탁|청한다|도와 달|도움을 청|초대|모시|손을 보태|협력/.test(t)],
  ['절정 이상에게 잔일', P => P.realm >= 4, (t, q) => LOWJOB.test(q.options.map(o => `${o[0]} ${o[1] || ''}`).join(' / '))] /* 본문에는 남이 심부름을 온 이야기가 섞이므로 내가 할 일인 선택지만 본다 */,
  ['기혼에게 혼담', P => P.spouse && P.spouse.alive, (t) => WED.test(t) && !/자식|딸|아들|제자|조카/.test(t)],
  ['수장에게 말단 대우', P => P.flags.leader || P.force, (t) => /말단|신입|입문제자/.test(t)],
];
const hit = {}, samp = {}, seenTpl = {};
let asks = 0;
const split = require('../lib/split.cjs'); // 생을 나눠 돌리고 합쳐서 판정한다
for (const [st, fn] of Object.entries(ARRANGE)) {
  for (let i = 0; i < N; i++) {
    if (!split.turn()) continue;
    const P = V2.create({ seed: 9000 + i * 7919 + st.length * 131, start: V2.START_IDS[(i) % V2.START_IDS.length], custom: STATE[st] }); P.auto = true;
    const gen = LIFE.run(P); let r = gen.next(), g = 0, armed = false; const until = (STATE[st].age || 30) + 25;
    let cur = null; const orig = LIFE.onTpl; LIFE.onTpl = (PP, t) => { cur = t.id; };
    while (!r.done && g++ < 200000) {
      if (!armed && P.age >= STATE[st].age) { armed = true; P.realm = Math.max(P.realm, STATE[st].realm || 0); fn(P); }
      if (P.age > until) break;
      let ans;
      const v = r.value;
      if (v && v.ask) {
        ans = Math.floor(P.R() * v.options.length);
        if (armed) {
          asks++;
          const txt = [v.ask, v.text || '', ...v.options.map(o => o[0] + ' ' + (o[1] || ''))].join(' / ').replace(/<[^>]+>/g, '');
          for (const [name, when, bad] of RULES) {
            if (!when(P) || !bad(txt, v)) continue;
            const key = name + ' | ' + (cur && v.ask && txt.includes(v.ask) ? cur : '') + ' | ' + v.ask;
            hit[key] = (hit[key] || 0) + 1;
            if (!samp[key]) samp[key] = `[${st}] ${txt.slice(0, 160)} ∥ ${v.options.map(o => o[0]).join(' / ')}`;
          }
        }
        cur = null;
      }
      r = gen.next(ans);
    }
    LIFE.onTpl = orig;
  }
}
({ asks } = split.join({ asks, hit, samp, seenTpl }));
const rows = Object.entries(hit).sort((a, b) => b[1] - a[1]);
console.log(`처지 ${Object.keys(ARRANGE).length}종 × ${N}생, 갈림길 ${asks}개, 어긋남 ${rows.reduce((a, r) => a + r[1], 0)}건`);
for (const [k, v] of rows) { console.log(`${String(v).padStart(4)}  ${k}`); if (SAMPLES) console.log('       ' + samp[k]); }
