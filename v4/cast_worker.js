// 뒤편에서 말을 그린다. 화면(v4/cast.js)이 { id, who, d, yaw, h, g }를 보내면 { id, b, ox, oy, k }로 돌려준다. d는 그 말의 자료이며 처음 한 번만 온다
/* global self, importScripts, OffscreenCanvas, PIECES */
self.window = self; self.document = { createElement: () => new OffscreenCanvas(1, 1) };
importScripts(...['ui/pieces.js', 'ui/piece_carve.js', 'ui/piece_leads.js', 'ui/piece_house.js', 'ui/piece_fine.js', 'ui/piece_fine_leads.js', 'ui/piece_fine_cast.js', 'ui/piece_fine_cast2.js', 'ui/piece_fine_cast3.js', 'ui/piece_fine_cast4.js', 'ui/piece_fine_cast5.js', 'ui/piece_fine_age.js', 'ui/piece_fine_wear.js'].map(s => '../' + s + self.location.search));
self.onmessage = e => { const { id, who, d, yaw, h, g, drop } = e.data; if (drop) { PIECES.clear(drop); return; } if (d) { PIECES.clear(who); PIECES.WHO[who] = d; }
  try { const s = PIECES.bake(who, yaw, h, g), b = s.c.transferToImageBitmap(); self.postMessage({ id, b, ox: s.ox, oy: s.oy, k: s.k }, [b]); } catch (x) { self.postMessage({ id, err: String(x) }); } };
