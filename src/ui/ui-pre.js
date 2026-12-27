// ver 2 화면: src/ui/core.js보다 먼저 돈다. 기록(localStorage)을 ver 1과 나누고, 생을 ver 2로 만든다.
(function () {
  const MAP = { gangho_v3: 'gangho_ver2', gangho_v2: 'gangho_ver2_old' };
  const S = Storage.prototype, g = S.getItem, s = S.setItem, r = S.removeItem;
  S.getItem = function (k) { return g.call(this, MAP[k] || k); };
  S.setItem = function (k, v) { return s.call(this, MAP[k] || k, v); };
  S.removeItem = function (k) { return r.call(this, MAP[k] || k); };
  let start = 'jeong'; try { start = sessionStorage.getItem('v2_start') || 'jeong'; } catch (e) {}
  window.V2_START = start;
  LIFE.create = function (opts) { return V2.create(Object.assign({}, opts || {}, { start: window.V2_START || 'jeong', wish: (function () { try { return (rec.want || {}).land || ''; } catch (e) { return ''; } })() })); };
})();
