// 사건 단위 개편 둘째 묶음 08: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// ── 합침: 같은 사건 안의 비슷한 갈래를 재워 한 갈래로 모은다. 남긴 갈래는 두 갈래가 오던 때에 모두 온다 ──
const join = (id, keep, gone) => { const k = hap(id, keep); if (!k) return; const src = [keep].concat(gone), w0 = k.w; for (const g of gone) { const x = hap(id, g); if (x) x.w = () => 0; } k.w = c => c.src === undefined ? w0(c) : src.includes(c.src) ? 10 : 0; };
join('sp_k_tease', 'sp_k_tease', ['ts_k_mu_tteok']); // 무당 집 아이를 놀리는 아이 이야기 둘. 떡과 담 위의 도토리를 개울가 이야기에 넣었다
join('ts_mu_unpaid', 'ts_mu_unpaid', ['ts_mu_debt']);         // 떼인 치성 값 이야기 둘
join('sp_m_ban', 'sp_m_ban', ['ts_mu_accuse']);               // 관아에 불려 가 장부를 내놓는 이야기 둘
join('ts_mu_slander', 'ts_mu_slander', ['ts_mu_pride']);      // 치성에서 한 말이 틀려 형제가 갈라진 이야기 둘
join('ts_mu_battlefield', 'ts_mu_battlefield', ['ts_mu_nameless']); // 이름 없는 죽음의 넋을 보내는 이야기 둘
join('sp_f_elixir', 'sp_f_elixir', ['ts_fs_qitest']);           // 단로 뚜껑 여는 밤과 내 몸으로 먹어 보기. 먹어 보는 길을 무공 길로 넣었다
join('sp_f_noble', 'sp_f_noble', ['ts_fs_tribute']);            // 높은 사람에게 장생단을 바치라는 이야기 둘
join('ts_sorc_edict', 'ts_sorc_edict', ['ts_sorc_disguise']);   // 술법 금지령과 포졸에게 쫓긴 빨래 마당. 달아나는 길 안에 넣었다
// ── 등장 조건: 표(src/data/events/when_events.js)에 무당·방사·술법 줄이 없었다. 신당과 약방에서 손님을 맞는 일은 집, 장터와 남의 집은 밖, 재판은 관아 ──
const put = o => { for (const k in o) W[k] = o[k]; };
put({
  'sp_k_gutpan': '결:집안', 'ts_k_mu_bell': '결:집안', 'ts_k_mu_school': '결:집안', 'sp_k_cinnabar': '결:집안',
  'sp_k_furnace': '결:집안', 'ts_k_fs_paper': '결:집안', 'ts_k_fs_night': '결:집안', 'sp_k_tease': '결:집안 밖',
  'ts_k_mu_pole': '결:집안 밖', 'sp_k_fakecharm': '결:집안 밖', 'ts_k_fs_road': '결:집안 밖', 'sp_m_sinbyeong': '결:마디',
  'ts_mu_g1b': '결:마디 밖', 'ts_mu_g2b': '결:마디 밖', 'ts_mu_g3b': '결:마디 밖', 'ts_fs_g1b': '결:마디 밖',
  'ts_fs_g3b': '결:마디 밖', 'ts_fs_g2b': '결:마디', 'ts_mu_regular/ts_mu_regular': '결:장사 집', 'ts_mu_hide': '결:장사 집',
  'ts_mu_dream': '결:장사 집', 'ts_mu_drummer': '결:장사 집', 'ts_mu_exam': '결:장사 집', 'ts_mu_qibell': '결:장사 집',
  'ts_mu_moneyname/ts_mu_curse': '결:장사 집', 'ts_mu_lostspirit': '결:장사 집', 'ts_mu_heirkin': '결:장사 집', 'ts_mu_knees': '결:장사 집',
  'ts_mu_legend': '결:장사 집', 'ts_mu_saintess/ts_mu_saintess': '결:장사 집', 'ts_mu_ownrite': '결:장사 집', 'ts_mu_threeplace': '결:장사 집',
  'ts_mu_fire': '결:장사 집', 'ts_mu_battlefield': '결:장사 집', 'ts_mu_winter': '결:벗 집', 'ts_mu_regular/ts_mu_lastclient': '결:벗 집',
  'ts_fs_oldwinter': '결:벗 집', 'ts_mu_wedding': '결:연분 집', 'ts_mu_unpaid': '결:장사 밖', 'ts_mu_rice': '결:장사 밖',
  'ts_mu_rival': '결:장사 밖', 'ts_mu_moneyname/ts_mu_moneyname': '결:장사 밖', 'ts_mu_bigjob': '결:장사 밖', 'ts_mu_escort': '결:장사 밖',
  'sp_m_janggu': '결:장사 밖', 'ts_mu_oaktree': '결:장사 밖', 'ts_mu_gang': '결:장사 밖', 'ts_mu_requiem': '결:장사 밖',
  'ts_mu_saintess/sp_cult': '결:장사 밖', 'sp_f_market': '결:장사 밖', 'sp_f_firstclient': '결:장사 밖', 'ts_fs_cinnabar': '결:장사 밖',
  'ts_fs_copier': '결:장사 밖', 'ts_fs_drinker/ts_fs_drinker': '결:장사 밖', 'ts_fs_torn': '결:장사 밖', 'ts_fs_banditpass/ts_fs_escortcharm': '결:장사 밖',
  'ts_fs_seeker/ts_fs_prodigy': '결:장사 밖', 'ts_mu_up2': '결:장사 밖', 'ts_fs_up1': '결:장사 밖', 'ts_fs_up2': '결:장사 밖',
  'ts_fs_settle': '결:장사 밖', 'ts_mu_killer': '결:장사 밖 무공', 'sp_m_neok': '결:부탁 밖', 'sp_m_jinogi': '결:부탁 밖',
  'sp_f_haunt': '결:부탁 밖', 'sp_f_exorcise': '결:부탁 밖', 'sp_rain': '결:부탁 밖', 'sp_old_village': '결:부탁 밖',
  'ts_fs_newwell': '결:부탁 밖', 'ts_mu_royal': '결:부탁 밖', 'ts_fs_palace': '결:부탁 밖', 'ts_mu_up1': '결:부탁 밖',
  'ts_mu_up3': '결:부탁 밖', 'ts_fs_up3': '결:부탁 밖', 'sp_m_ban': '결:장사 관아', 'ts_mu_slander': '결:장사 관아',
  'ts_fs_granary': '결:장사 관아', 'ts_fs_poisoned': '결:장사 관아', 'sp_demon': '결:칼 밖', 'ts_sorc_demon': '결:칼 밖',
  'ts_fs_banditpass/ts_fs_banditpass': '결:장사 밖 나섬', 'ts_fs_contest': '결:장사 밖 나섬', 'ts_fs_drinker/ts_fs_curse': '결:장사 집', 'ts_fs_guildorder': '결:장사 집',
  'ts_fs_boatmen': '결:장사 집', 'ts_fs_qicharm': '결:장사 집', 'sp_f_elixir': '결:장사 집', 'ts_fs_blast': '결:장사 집',
  'ts_fs_herbpartner': '결:장사 집', 'ts_fs_herbalturn/ts_fs_herbalturn': '결:장사 집', 'ts_fs_gangpill': '결:장사 집', 'ts_fs_temple': '결:장사 집',
  'ts_fs_seeker/ts_fs_seeker': '결:장사 집', 'ts_fs_immortal': '결:장사 집', 'ts_fs_lastfurnace': '결:장사 집', 'ts_fs_burnlog': '결:장사 집',
  'sp_f_noble': '결:장사 집', 'ts_fs_herbalturn/ts_fs_notice': '결:장사 밖', 'ts_fs_heirkin': '결:집안 집', 'ts_fs_eyes': '결:몸 집',
  'ts_fs_selfdose': '결:몸 집', 'ts_sorc_quit': '결:몸 집', 'ts_fs_grandchild': '결:벗 집', 'ts_mu_omen': '결:세력 집',
  'ts_sorc_g2': '결:배움', 'ts_sorc_daoguan': '결:배움', 'ts_sorc_teach': '결:배움 집', 'ts_sorc_g1': '결:부탁 밖',
  'ts_sorc_lost': '결:부탁 밖', 'ts_sorc_crane/ts_sorc_crane': '결:부탁 밖', 'ts_sorc_g4/first': '결:부탁 밖', 'ts_sorc_crane/ts_sorc_crow': '결:벗 집',
  'ts_sorc_g3/first': '결:부탁 밖 나섬', 'ts_sorc_g3/again': '결:배움 밖 나섬', 'ts_sorc_edict': '결:고을 관아', 'ts_sorc_cult': '결:세력',
  'ts_sorc_g4/again': '결:급보 집',
});
})(typeof window !== 'undefined' ? window : globalThis);
