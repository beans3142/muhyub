#!/usr/bin/env node
// 선택지가 넷이 안 되는 대본의 물음을 앞뒤 글과 함께 뽑는다. v4/more/*.js에 채운다(쓰는 법은 v4/more.js)
// 쓰는 법: node tools/maintenance/choice_gaps.cjs                    묶음마다 모자란 물음 수
//          node tools/maintenance/choice_gaps.cjs 묶음 [시작] [개수]   그 묶음의 모자란 물음과 앞뒤 글(묶음에 「모두」를 쓰면 전부)
// 주인 없는 덧길(대본이 바뀌어 표가 달라진 것)이 있거나 덧길이 읽히지 않으면 실패한다
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.resolve(__dirname, '../..'), G = globalThis; G.window = G;
const run = f => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="(?:\.\.\/)?([^"?]+)/g)) { const f = [m[1], 'v2/' + m[1]].find(x => /^(data|engine|v2\/data|v2\/engine)\//.test(x) && fs.existsSync(path.join(root, x))); if (f) run(f); }
G.V4 = { town: { shops: [] } }; run('v4/more.js'); for (const f of fs.readdirSync(path.join(root, 'v4/more')).sort()) if (f.endsWith('.js') && f !== 'chat.js') run('v4/more/' + f); // chat.js는 일상 대화의 것이라 check_npc_chat이 본다
const LV = G.LIFE.LEV, M = G.LIFE.MORE, all = {}, live = new Set(), seen = new Set(), done = new Set(), TAG = new Set(); /* 대본이 스스로 쓰는 표도 조건이다 */ let bad = 0;
const visit = (e, grp, ti) => { let r, z; try { r = LV.parse(e); z = M.of(e); } catch (x) { if (/덧/.test(x.message)) { console.log('못 읽음', ti, x.message); bad++; } return; }
  for (const x of r.out) for (const c of [x.cond].concat((x.opts || []).map(o => o.cond))) for (const w of (c || '').split(/[,&]/)) TAG.add(w.replace(/^!/, ''));
  r.out.forEach((x, k) => { if (x.k !== 'ask') return; const code = M.code(x.opts); if (M.T[code] && LV.needs(r.out, r.label, x.opts) && M.T[code].some(o => !o.to && !o.s.some(l => /^~.*out:/.test(l)))) { console.log('답을 기다리는 물음의 덧길에 답(out:)도 이어질 마디도 없음', ti, code); bad++; } live.add(code); const n = z.out[k].opts.filter(o => !o.cond).length; for (const o of z.out[k].opts) if (o.more) { const j = z.label[o.to]; for (let i = j; i < z.out.length && !(z.out[i].k === 'go' && !z.out[i].cond); i++) if (z.out[i].k === 'go' && z.out[i].to !== '끝' && z.label[z.out[i].to] == null) { console.log('없는 마디', code, z.out[i].to); bad++; } } if (n < 4 && !done.has(code)) { done.add(code); (all[grp] = all[grp] || []).push({ ti, r, x, k, code, need: 4 - n }); } }); };
const walk = (o, p, ti, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 8) return; seen.add(o); const t2 = o.t || o.id || ti; for (const k in o) { let v; try { v = o[k]; } catch (e) { continue; } /* 대본은 play만이 아니라 hear·go·back·up·down에도 적힌다 */ if (typeof v === 'string' && (k === 'play' || /^\s*\*.*->/m.test(v))) visit(k === 'play' ? o : { id: o.id, play: v }, p.split('.').slice(0, 2).join('.'), `${typeof t2 === 'string' ? t2 : ti}${k === 'play' ? '' : '/' + k}${Array.isArray(o.age) ? ' 나이' + o.age.join('-') : ''}`); } for (const k in o) { try { walk(o[k], p + '.' + k, typeof t2 === 'string' ? t2 : ti, d + 1); } catch (e) { /* 읽을 때만 있는 값 */ } } };
for (const k of Object.keys(G)) if (!['window', 'globalThis', 'global', 'V4', 'NPC_CHAT'].includes(k)) walk(G[k], k, k, 0);
const txt = b => b.k === 'say' ? `${b.cond ? `[${b.cond}] ` : ''}${b.who}${b.dir ? `(${b.dir})` : ''}: ${b.t}` : b.k === 'nar' ? `${b.cond ? `[${b.cond}] ` : ''}${b.t}` : '';
const id = process.argv[2], from = +process.argv[3] || 0, cnt = +process.argv[4] || 30, dead = Object.keys(M.T).filter(c => !live.has(c));
{ const no = [...new Set(Object.values(M.T).flat().flatMap(o => (o.cond || '').split(/[,&]/)).map(k => k.replace(/^!/, '')).filter(k => /^[가-힣]+$/.test(k) && !LV.COND[k] && !TAG.has(k)))]; if (no.length) { console.log('모르는 조건', no.join(' ')); bad++; } }
{ const l = Object.entries(M.T).filter(([, o]) => new Set(o.map(x => x.t)).size < o.length).map(e => e[0]); if (l.length) { console.log('같은 길을 두 번 적은 물음', l.join(' ')); bad++; } }
if (dead.length) { console.log('주인 없는 덧길', dead.join(' ')); bad++; }
// 덧길의 값이 대본 양식인가(v2/engine/activities/leadev.js fxOf). 아니면 그 길을 고른 생이 멈춘다
{ const OK = /^((bond|align|merit|fame|infamy|gold|know)[+-]\d+|grow:(근력|순발|지속|유연|정교|반응|의지|정신력|이해|지략|수읽기|성품|위압|학식|회복|풍모|오성|언변|흥정)|hurt:\d(:.+)?|flag:.+|mem:.+|out:[가-힣]+)$/, no = []; for (const [k, l] of Object.entries(M.T)) for (const o of l) for (const x of o.s) if (x[0] === '~') for (const w of x.slice(1).trim().split(/\s+/)) if (!OK.test(w)) no.push(`${k} ${w}`); if (no.length) { console.log('덧길의 값이 틀림', no.join(', ')); process.exit(1); } }
if (!id) { let a = 0, b = 0; for (const [k, l] of Object.entries(all)) { const n = l.reduce((s, x) => s + x.need, 0); a += l.length; b += n; console.log(k, l.length, n); } console.log('모자란 물음', a, '쓸 길', b, '써 둔 물음', Object.keys(M.T).length); } else {
  let was = ''; for (const { ti, r, x, k, code, need } of (id === '모두' ? Object.values(all).flat() : all[id] || []).slice(from, from + cnt)) { if (was !== ti) console.log(`== ${ti}`); was = ti;
    const pre = []; for (let i = k - 1; i >= 0 && pre.length < 5; i--) { if (r.out[i].k === 'ask') break; const t = txt(r.out[i]); if (t) pre.unshift(t); if (r.out[i].k === 'label') { pre.unshift(`(${r.out[i].n})`); break; } } console.log(pre.join('\n')); console.log(`?${code} ${need}${M.meet(r, x) === '끝' ? ' 끝' : ''}`);
    for (const o of x.opts) { const b = []; for (let i = (r.label[o.to] ?? r.out.length) + 1; i < r.out.length && b.length < 2; i++) { if (r.out[i].k === 'label' || r.out[i].k === 'ask') break; const t = txt(r.out[i]); if (t) b.push(t); } console.log(`* ${o.cond ? `[${o.cond}] ` : ''}${o.t} | ${b.join(' / ').slice(0, 90)}`); } } }
if (bad) process.exitCode = 1;
