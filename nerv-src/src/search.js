// Okapi BM25 (k1 = 1.2, b = 0.75) over resume lines, with a crude suffix stemmer.
const STOP = new Set("a an and the of to in for on with by from at as is are was it my i".split(" "));
const stem = (w) => w.replace(/(ingly|edly|ing|ed|ies|es|s)$/, "") || w;
export const tokens = (s) => s.toLowerCase().match(/[a-z0-9+#.]+/g)?.map((w) => w.replace(/\.$/, "")).filter((w) => w && !STOP.has(w)).map(stem) ?? [];

export function index(docs) {
  const toks = docs.map(([h, t]) => tokens(h + " " + t));
  const avg = toks.reduce((a, d) => a + d.length, 0) / toks.length;
  const df = new Map();
  toks.forEach((d) => new Set(d).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
  return (query) => {
    const q = [...new Set(tokens(query))];
    if (!q.length) return [];
    return toks.map((d, i) => {
      let s = 0;
      for (const w of q) {
        const f = d.filter((x) => x === w).length;
        if (!f) continue;
        const idf = Math.log(1 + (docs.length - df.get(w) + 0.5) / (df.get(w) + 0.5));
        s += (idf * f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (d.length / avg)));
      }
      return { i, s };
    }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 5);
  };
}
