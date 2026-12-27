// Shared deterministic random stream. No world, life or browser state dependency.
(function (G) {
  function rng(seed, at) {
    let a = at != null ? at | 0 : seed >>> 0;
    const f = () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    Object.defineProperty(f, 'rngAt', { get: () => a, enumerable: false });
    return f;
  }
  const random = Object.freeze({ rng });
  G.MUHYUB_RANDOM = random;
  if (typeof module !== 'undefined' && module.exports) module.exports = random;
})(typeof window !== 'undefined' ? window : globalThis);
