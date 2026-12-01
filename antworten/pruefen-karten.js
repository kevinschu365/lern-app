// node antworten/pruefen-karten.js [--liste] [anderer Ordner]   Prüft antworten/karten.js. Mit --liste: alle Gruppen im Klartext.
// Die IDs werden mit den Funktionen aus main.js berechnet (nicht nachgebaut), damit beides immer gleich rechnet.
const fs = require("fs"), path = require("path"), vm = require("vm");
const liste = process.argv.includes("--liste");
const root = path.resolve(process.argv.slice(2).find((a) => !a.startsWith("--")) || path.join(__dirname, ".."));

/* Gleiche Vorderseite (ohne Klammerzusatz), aber bewusst getrennt: [Karte, warum]. Jede Karte einer solchen Gruppe
   muss entweder in karten.js stehen oder hier. */
const RECHT = "rechtliche Karte, bleibt unangetastet";
const GETRENNT = [
  ["c5lzqcz", "eigene Regeln für den Button in der E-Mail"],
  ["citwhky", "Wirkung von Social Media je Phase"],
  ["c7wom2u", "Social-Media-Kennzahlen und Abgrenzung zu Vanity-Metriken"], ["cafhjm7", "Liste der E-Mail-Kennzahlen"],
  ["cxgc7ab", "Bezugsgröße Klicks statt Besucher"], ["c1n29n0m", "Amazon: Käufe je Session"],
  ["c1uu5emp", "Vergleichszahlen Content-Marketing"], ["cdqyxvt", "Bezugsgröße versendete E-Mails"],
  ["cbrv9ix", "Analytics-Definition: Sitzung ohne Aktion"], ["c1ym07zm", "E-Mail: nicht zugestellt"],
  ["citihjz", "SEO: Title und Description"],
  ["cz91fx3", "sagt Umsatz statt Gewinn, fachlich nicht dasselbe"],
  ["c9x7gck", "Bezugsgröße Publikum statt Impressionen"], ["chcc7yq", "Analytics: Anteil der Sitzungen"],
  ["ccwb3vy", RECHT],
  ["c19uusok", "welche Daten GA4 zeigt"], ["cbsm4jn", "wie GA4 funktioniert (Ereignisse)"],
  ["c4gqq6z", "allgemeiner Plan"], ["ckzivg4", "Social Media mit 70/20/10-Regel"], ["c1islc9w", "Blog und SEO in WordPress"],
  ["c1bgfw5z", "Vergleich Self-Hosted und SaaS"],
  ["c434jo8", "Ziel: messbare Ergebnisse"], ["cxv49ni", "Abrechnung nur nach Ergebnis"],
  ["c7x36qa", "mit KI und Werkzeugen"], ["c1y5c4f7", "SEO im Shop"],
  ["ce0i7pf", "Ablauf in Sprints"], ["ch0etyt", "Rollen, Events, Artefakte"],
  ["cal07qs", "Board mit Spalten"], ["c1gc3a5y", "WIP-Limits und Flow"],
  ["cvjcqvl", "allgemein"], ["c1lqverg", "Websites"], ["ckzkriq", "Shops"],
  ["coyuegd", "allgemein"], ["cd2wes", "E-Mail"],
  ["cdc2jy1", "allgemein"], ["c1tddyk4", "CRM"],
  ["c1xd6959", "Gestaltung"], ["c1k09wa", "Mobile-First-Indexing"],
  ["c1cucp7l", "E-Mail mit Maßen"], ["c10toe9a", "Newsletter"],
  ["c1kcplfr", "Maßnahmen im Shop"], ["cv14e4q", "Checkliste guter Landing Pages"],
  ["c1e0umjy", "Social Media"], ["clal3b3", "E-Mail: nur eine Variable"],
  ["c2yt0ml", "allgemein"], ["c12rbad2", "Standort Europa wegen DSGVO"],
  ["czg97da", "einheitliche Bildwelt"], ["c1kvrool", "Wirkung der Bildarten"],
  ["c1ph5euv", "allgemein"], ["cwalodz", "Social Media mit Beispiel"],
  ["cn47jal", "andere vier Typen"], ["c1uva9o0", "Google Ads"], ["c1kl78ci", "SEO"],
  ["clwj3wd", "Google Ads"], ["crtfltx", "Amazon"], ["c1pq8e68", "Google Ads"], ["c5klwa6", "Amazon"], ["c11lsm57", "Google Ads"], ["c1okyqsb", "Amazon"],
  ["c1aspcum", "Amazon: 24 Stunden"], ["c1l590td", "Analytics: 30 Minuten"],
  ["cke5ap2", "was er ist"], ["c1iq9xpr", "Aufbau mit Beispiel"],
  ["c1y5r0od", "wie man dafür schreibt"],
  ["c1mhzsy8", "die E-Mail-Automation"], ["c14wvj5m", "die Abbruchquote"],
  ["c7f7c0y", "Meta: dynamische Anzeigen"],
  ["c156stcq", "Click-Through"], ["c1i61z1a", "View-Through"], ["c17jpmy2", "Modelle"],
  ["cei86e7", "Provision und Strategie"],
  ["c59fohb", "One-Click"], ["c1k74n4c", "manuell"],
  ["c1bij772", "allgemein"], ["cvwn6j2", "kommerzielle Nutzung (Recht)"],
  ["ci4nben", "Integration"], ["c1rt6d3p", "kommerzielle Nutzung (Recht)"],
  ["c1fxwks2", "das Modell"], ["c10xgmjn", "die Weboberfläche"],
  ...["c9uh3fk", "c1ifce9k", "c1p4006h", "c1y6yn1l", "c112aiq0", "c1jl7uwj", "c4gawx7", "c1uodpwb", "c120gd8o", "csoaesq", "c6emz9r", "c3i6ej6",
    "c13f2t1h", "c14vbsbg", "csvpiu", "c4cct0k", "c1j5o1eb", "c1g6e5ld", "ctvi8yf", "c1ecyyov"].map((id) => [id, RECHT])
];

/* main.js ohne Oberfläche laden */
const nichts = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => "" : k === "querySelectorAll" ? () => [] : nichts()), set: () => true, apply: () => nichts() });
const speicher = () => ({ getItem: () => null, setItem() {}, removeItem() {} });
const g = {
  console, URL, localStorage: speicher(), sessionStorage: speicher(),
  document: { querySelector: () => null, querySelectorAll: () => [], getElementById: nichts, addEventListener() {}, createElement: nichts, body: nichts(), documentElement: nichts(), head: nichts() },
  location: { hash: "", hostname: "", protocol: "", pathname: "/" }, navigator: {}, history: {}, setTimeout: () => 0, clearTimeout() {}, addEventListener() {},
  matchMedia: () => ({ matches: false, addEventListener() {} }), MutationObserver: class { observe() {} }
};
g.window = g;
g.LERN_PLUGINS = [];
vm.createContext(g);
const quellen = [...fs.readFileSync(path.join(root, "index.html"), "utf8").matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
quellen.forEach((f) => {
  let code = fs.readFileSync(path.join(root, f), "utf8");
  if (f === "main.js") code = `${code.slice(0, code.indexOf("/* ---------- Start ----------"))}\n;globalThis.__eval = (s) => eval(s);`;
  vm.runInContext(code, g, { filename: f });
});
const lade = (ausdruck) => g.__eval(`(${ausdruck}).map((c) => ({ id: cardId(c), front: c.front, back: stripTags(c.back).trim(), key: foldText(c.front).trim(), gruppe: c.gruppe || c.label }))`);
const lern = lade("uniqueBy(allCards(), cardId)");
const alle = new Map();
[...lade("rundumAllCards()"), ...lade("glossaryEntries().map((e) => ({ ...termToCard(e), gruppe: `Glossar ${e.gruppe}` }))"), ...lern].forEach((c) => alle.set(c.id, c));

const G = g.LERN_KARTEN_GLEICH || [], fehler = [], zeile = new Map(), lernIds = new Set(lern.map((c) => c.id));
const getrennt = new Map(GETRENNT);
const name = (id) => (alle.get(id) ? `${id} „${alle.get(id).front}“` : id);
G.forEach((ids, n) => {
  if (!Array.isArray(ids) || ids.length < 2) fehler.push(`Zeile ${n + 1}: braucht mindestens zwei Karten`);
  ids.forEach((id) => {
    if (!alle.has(id)) fehler.push(`Zeile ${n + 1}: ${id} gibt es nicht`);
    if (zeile.has(id)) fehler.push(`${name(id)} steht doppelt in der Tabelle`);
    zeile.set(id, n);
    if (getrennt.get(id) === RECHT) fehler.push(`${name(id)} ist rechtlich und darf nicht zusammengelegt werden`);
    const c = alle.get(id);
    if (c && (/(^|Glossar )(wb-3|recht-datenschutz-2026)$/.test(c.gruppe) || /§|DSGVO|UWG|TDDDG|TTDSG|Urheberrecht|Einwilligung/.test(`${c.front} ${c.back}`))) fehler.push(`${name(id)} sieht rechtlich aus`);
  });
  if (!lernIds.has(ids[0])) fehler.push(`Zeile ${n + 1}: Hauptkarte ${name(ids[0])} ist keine Modul- oder Themenkarte`);
});
getrennt.forEach((grund, id) => {
  if (!alle.has(id)) fehler.push(`Getrennt: ${id} gibt es nicht`);
});

/* Jede Gruppe gleicher Vorderseite (Klammerzusatz zählt nicht) muss vollständig beurteilt sein. */
const gruppen = new Map();
lern.forEach((c) => {
  const k = c.key.replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, " ").trim() || c.key;
  gruppen.set(k, [...(gruppen.get(k) || []), c]);
});
const mehrfach = [...gruppen].filter(([, l]) => l.length > 1);
const stand = { ganz: [], teils: [], getrennt: [] };
mehrfach.forEach(([k, l]) => {
  l.filter((c) => !zeile.has(c.id) && !getrennt.has(c.id)).forEach((c) => fehler.push(`Nicht beurteilt: ${name(c.id)}`));
  const reste = new Set(l.map((c) => (zeile.has(c.id) ? zeile.get(c.id) : c.id)));
  stand[reste.size === 1 ? "ganz" : reste.size < l.length ? "teils" : "getrennt"].push(k);
});

/* Zwei Kernkarten eines Moduls dürfen nicht dieselbe Karte sein, sonst zählt Schritt 2 falsch. */
g.__eval("wbModules.map((m) => [m.id, coreCards(m).map((c) => c.id)])").forEach(([m, ids]) => {
  const n = ids.map((id) => (zeile.has(id) ? zeile.get(id) : id));
  if (new Set(n).size !== n.length) fehler.push(`Modul ${m}: zwei Kernkarten sind dieselbe Karte`);
});

if (liste) {
  G.forEach((ids) => console.log(`\n${ids.map((id, i) => `${i ? "   = " : ""}[${alle.get(id).gruppe}] ${alle.get(id).front}: ${alle.get(id).back.slice(0, 140)}`).join("\n")}`));
  console.log("\nGETRENNT");
  mehrfach.forEach(([k, l]) => l.filter((c) => getrennt.has(c.id)).forEach((c) => console.log(`  ${k} [${c.gruppe}] ${getrennt.get(c.id)}`)));
}
const zuviel = (art) => G.reduce((n, ids) => n + ids.slice(1).filter(art).length, 0);
console.log(`Karten ${lern.length}, Gruppen gleicher Vorderseite ${mehrfach.length} (überzählig ${mehrfach.reduce((n, [, l]) => n + l.length - 1, 0)})`);
console.log(`davon ganz zusammengelegt ${stand.ganz.length}, teilweise ${stand.teils.length}, getrennt ${stand.getrennt.length}`);
console.log(`Zeilen in karten.js ${G.length}, Zwillinge: Modul/Thema ${zuviel((id) => lernIds.has(id))}, Glossar und Rundum ${zuviel((id) => !lernIds.has(id))}`);
fehler.forEach((f) => console.log("FEHLER", f));
process.exitCode = fehler.length ? 1 : 0;
if (!fehler.length) console.log("Alles in Ordnung.");
