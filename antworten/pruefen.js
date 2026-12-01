// node antworten/pruefen.js [m7 ...]   Prüfbericht. Mit --liste m7: alle Fragen als JSON ausgeben.
const fs = require("fs"), path = require("path");
const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2), liste = args[0] === "--liste";
const nur = liste ? args.slice(1) : args;
const lade = (f) => (0, eval)(fs.readFileSync(path.join(root, f), "utf8"));
global.window = {};
["real-modules.js", "module-overrides.js", "module-learningcard-imports.js"].forEach(lade);
fs.readdirSync(path.join(root, "themen")).filter((d) => fs.existsSync(path.join(root, "themen", d, "thema.js"))).forEach((d) => lade(`themen/${d}/thema.js`));
lade("rundum/master.js");
const fragen = () => {
  const l = [];
  window.modules.forEach((m) => m.questions.forEach((q) => { const r = q.type === "single" ? [q.correctIndex] : q.correctIndices; if (Array.isArray(q.options) && Array.isArray(r)) l.push({ quelle: `m${m.id}`, frage: q.prompt, o: q.options, r, erklaerung: q.explanation || "" }); }));
  window.LERN_THEMEN.forEach((t) => (t.quiz || []).forEach((q) => { if (Array.isArray(q.optionen)) l.push({ quelle: `t:${t.id}`, frage: q.frage || q.text, fall: q.fall, typ: q.typ, o: q.optionen, r: (Array.isArray(q.richtig) ? q.richtig : [q.richtig]).map(Number), erklaerung: q.erklaerung || "" }); }));
  window.LERN_RUNDUM_TEST.forEach((z) => l.push({ quelle: "master", frage: z[1], o: z.slice(2, 6), r: [0], erklaerung: z[6] }));
  return l;
};
const original = fragen();
if (liste) {
  console.log(JSON.stringify(original.filter((x) => !nur.length || nur.includes(x.quelle)).map((x) => ({ quelle: x.quelle, typ: x.typ, frage: x.frage, richtig: x.r.map((i) => x.o[i]), falsch: x.o.filter((_, i) => !x.r.includes(i)), erklaerung: x.erklaerung })), null, 1));
  process.exit();
}
const dir = __dirname;
fs.readdirSync(dir).filter((f) => /^(m\d+|t-.+|master)\.js$/.test(f)).forEach((f) => lade(`antworten/${f}`));
console.warn = (...a) => console.log("FEHLER", ...a);
lade("antworten/zusatz.js");
lade("antworten/berichtigt.js");
lade("antworten/anwenden.js");
const neu = fragen(), P = window.LERN_ANTWORTEN || {}, g = {};
neu.forEach((x, i) => {
  const s = (g[x.quelle] = g[x.quelle] || { n: 0, ersetzt: 0, single: 0, lang: 0, kurz: 0, extrem: 0 });
  s.n++;
  if (P[x.quelle] && (P[x.quelle][x.frage] || P[x.quelle][`${x.frage} || ${x.fall}`])) s.ersetzt++;
  if (x.r.length !== 1 || x.o.length < 3) return;
  s.single++;
  const L = x.o.map((t) => t.length), l = L[x.r[0]], a = L.filter((_, j) => j !== x.r[0]);
  if (a.every((v) => v < l)) s.lang++;
  if (a.every((v) => v > l)) s.kurz++;
  if (l > 1.35 * Math.max(...a) && l - Math.max(...a) > 8) s.extrem++;
});
Object.entries(P).forEach(([q, o]) => Object.keys(o).forEach((f) => { if (!original.some((x) => x.quelle === q && (x.frage === f || `${x.frage} || ${x.fall}` === f))) console.log("UNBEKANNTE FRAGE", q, "|", f); }));
Object.entries(window.LERN_ZUSATZ).forEach(([q, o]) => Object.keys(o).forEach((f) => { const n = original.filter((x) => x.quelle === q && x.frage === f).length; if (n !== 1) console.log("ZUSATZ PASST NICHT", n, q, "|", f); }));
Object.entries(g).filter(([k]) => !nur.length || nur.includes(k)).forEach(([k, s]) => console.log(k.padEnd(28), `Fragen ${s.n}, ersetzt ${s.ersetzt} | Einfachauswahl ${s.single}: richtige am längsten ${Math.round((s.lang / s.single) * 100)} %, am kürzesten ${Math.round((s.kurz / s.single) * 100)} %, stark länger ${s.extrem}`));
