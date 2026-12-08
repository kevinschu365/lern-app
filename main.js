"use strict";

/* ==========================================================================
   Lernwelt – App-Logik
   Navigation per Hash-Routen (#/...), damit es ohne Server und auf GitHub
   Pages funktioniert:
     #/                                  Startseite mit Themen-Karten
     #/weiterbildung                     Weiterbildung 2025 Ecomex
     #/weiterbildung/module              Modulübersicht
     #/weiterbildung/modul/<id>          Modul als Lernweg
     #/weiterbildung/modul/<id>/<teil>   begriffe | pruefen (Runden), quiz | karten | training | uebungen | tipps
     #/weiterbildung/zufall              Zufallsmodus
     #/weiterbildung/pruefung            Prüfungsmodus
     #/lernen, #/anwenden, #/nachschlagen  Bereiche der Leiste unten
     #/plan, #/ausgesetzt                Lernplan, ausgesetzte Karten
     #/statistik                         Fortschritt
     #/einstellungen                     Sichern & Einstellungen (früher #/statistik/sicherung)
     #/fokus                             Fokus-Timer
     #/rundum[/<id>]                     Fachgebiete (rundum/rundum.js)
     #/begriffe[/<filter>]               Begriffe, ein Begriff: #/verknuepfung/<begriff> (verknuepfung.js)
     #/formeln[/anleitungen]             Formeln & Anleitungen (rundum/rundum.js)
     #/thema/<id>                        Themen-Bereich (z. B. SEO-Tutorial)
     #/thema/<id>/<bereich>              Audio, Video, Quiz, Lernkarten, ...
   ========================================================================== */

const appEl = document.getElementById("app");
const crumbsEl = document.getElementById("crumbs");
const backEl = document.getElementById("backBtn");

/* Vor allem anderen merken: Gibt es auf diesem Gerät schon einen Lernstand? */
const FIRST_VISIT = (() => {
  try {
    return !Object.keys(window.localStorage).some((k) => k.startsWith("lernapp-"));
  } catch (error) {
    return false;
  }
})();

/* Kurze Ansage für Bildschirmleser. */
function announce(text) {
  const el = document.getElementById("live");
  if (el) el.textContent = text;
}

/* HTML neu zeichnen, ohne dass der Tastatur-Fokus verloren geht: Das zuvor fokussierte Element (gleiche data-Werte)
   bekommt ihn wieder, sonst das Ersatzziel. Lag der Fokus nicht hier, bleibt alles, wie es ist. */
function redraw(root, html, fallback = "") {
  const active = document.activeElement;
  const had = !!active && active !== root && root.contains(active);
  const sel = had
    ? active.tagName.toLowerCase() +
      [...active.attributes].filter((a) => a.name.startsWith("data-")).map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join("")
    : "";
  root.innerHTML = html;
  if (!had) return;
  let target = sel.includes("[") ? root.querySelector(sel) : null;
  if (!target || target.disabled) target = fallback ? [...root.querySelectorAll(fallback)].find((x) => x.offsetParent !== null) : null;
  focusQuietly(target);
}

/* Fokus setzen, ohne zu scrollen. Überschriften und Texte werden dafür fokussierbar gemacht. */
function focusQuietly(el) {
  if (!el) return;
  if (!el.matches("a[href], button, input, select, textarea, summary, [tabindex]")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/* Lernrunde: Kopfzeile, Leiste und Seitentitel weichen, bis die Runde endet. */
function setRun(on) {
  document.body.classList.toggle("is-run", on);
}

const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

function runTop(run, progress, count, extra) {
  return `
    <div class="run-top">
      ${run ? `<a class="run-btn" href="${run.close}" aria-label="Runde beenden">${icon("x")}</a>` : ""}
      <div class="bar"><span style="width:${progress}%"></span></div>
      <span class="run-count">${count}</span>
      ${extra}
    </div>`;
}

/* Menü mit drei Punkten. */
function moreMenu(entries) {
  return entries.length
    ? `<details class="more-menu"><summary class="icon-btn" aria-label="Mehr Möglichkeiten">⋮</summary><div>${entries
        .map((e) => `<button type="button" data-action="${e[0]}">${e[1]}</button>`)
        .join("")}</div></details>`
    : "";
}
document.addEventListener("click", (event) => {
  document.querySelectorAll(".more-menu[open]").forEach((m) => {
    if (!m.contains(event.target) || event.target.closest(".more-menu button")) m.open = false;
  });
});

/* Was nicht gespeichert werden konnte (Speicher voll oder gesperrt), bleibt bis zum Schließen hier.
   So rechnet die App damit weiter und die Sicherung enthält es. Muss vor dem ersten loadJSON stehen:
   Sonst scheitert das Laden still, und der leere Stand überschreibt später den echten. */
const unsaved = new Map();
/* Was dieses Fenster zuletzt je Schlüssel gelesen oder geschrieben hat. Weicht der Speicher davon ab,
   hat ein anderes Fenster geschrieben, dann wird vor dem nächsten Schreiben neu gelesen (syncState). */
const lastRaw = new Map();

const wbModules = window.modules || [];
const themen = (window.LERN_THEMEN || []).filter((t) => t && t.id && t.titel);

/* Eigenständige Bereiche, siehe PLUGINS.md. Ein Fehler dort darf die App nicht stoppen. */
const PLUGINS = window.LERN_PLUGINS || [];
function pluginCall(hook, ...args) {
  return PLUGINS.filter((p) => typeof p[hook] === "function")
    .map((p) => {
      try {
        return p[hook](...args);
      } catch (error) {
        console.error(p.id, hook, error);
        return null;
      }
    })
    .filter(Boolean);
}

const LEARNED_KEY = "lernapp-learned-modules";
const DECK_KEY = "lernapp-decks";
const RANDOM_QUESTION_COUNT = 10;
const RANDOM_CARD_COUNT = 10;
const EXAM_QUESTION_COUNT = 30;
const EXAM_PASS_PERCENTAGE = 70;

const WEITERBILDUNG = {
  titel: "Weiterbildung 2025 Ecomex",
  untertitel: "Online-Marketing",
  farbe: "#2563eb"
};

const loadLearned = () => loadChecked(LEARNED_KEY, [], Array.isArray).filter((id) => wbModules.some((m) => m.id === id));
const learnedModules = new Set(loadLearned());
const deckState = loadChecked(DECK_KEY, {}, isObjectValue);

/* ---------- Icons (Lucide-Stil, inline SVG) ---------- */

const ICONS = {
  book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  play: '<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>',
  film: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m22 8-6 4 6 4z"/>',
  slides: '<path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="m7 21 5-5 5 5"/>',
  mindmap: '<circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M12 8v3m0 0-5 5.5M12 11l5 5.5"/>',
  cards: '<rect x="3" y="7" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>',
  quiz: '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  report: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8m8 4H8m2-8H8"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3m0 13v5h-5m-1-6 6 6M4 4l5 5"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.5 12.9 17 22l-5-3-5 3 1.5-9.1"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  arrowRight: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  external: '<path d="M15 3h6v6M10 14 21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  bulb: '<path d="M9 18h6m-5 4h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  sparkle: '<path d="M12 3v4m0 10v4M3 12h4m10 0h4M5.6 5.6l2.8 2.8m7.2 7.2 2.8 2.8m0-12.8-2.8 2.8m-7.2 7.2-2.8 2.8"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  arrowLeft: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  chevLeft: '<path d="m15 18-6-6 6-6"/>',
  chevRight: '<path d="m9 18 6-6-6-6"/>',
  volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.3 1.4 1.2 2.7 2.5 2.7z"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 16v-4m5 4V8m5 8v-6"/>',
  save: '<path d="M12 3v12m-5-5 5 5 5-5"/><path d="M5 21h14"/>'
};

function icon(name, cls = "icon") {
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ""}</svg>`;
}

/* ---------- Helfer ---------- */

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadJSON(key, fallback) {
  let raw = null;
  try {
    if (unsaved.has(key)) raw = unsaved.get(key);
    else {
      raw = window.localStorage.getItem(key);
      lastRaw.set(key, raw);
    }
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    if (raw) quarantine(key, raw);
    return fallback;
  }
}

function isObjectValue(v) {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

function rawOf(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

/* Lädt einen Wert und prüft seine Form. Passt sie nicht, wird der Inhalt beiseitegelegt, bevor ihn
   ein leerer Stand überschreiben kann. */
function loadChecked(key, fallback, ok) {
  const value = loadJSON(key, undefined);
  if (value === undefined) return fallback;
  if (ok(value)) return value;
  quarantine(key, unsaved.has(key) ? unsaved.get(key) : rawOf(key));
  return fallback;
}

/* Beschädigten Inhalt unter „lernwelt-defekt-…“ aufheben (nicht Teil der Sicherung) und einmal melden. */
let damageShown = false;
function quarantine(key, raw) {
  try {
    const copy = `lernwelt-defekt-${key}`;
    const old = window.localStorage.getItem(copy);
    if (old !== raw) window.localStorage.setItem(old === null ? copy : `${copy}-${Date.now()}`, String(raw));
  } catch (error) {
    /* kein Platz: die Meldung kommt trotzdem */
  }
  console.error("Beschädigter Speicherwert beiseitegelegt:", key);
  if (damageShown) return;
  damageShown = true;
  const show = () => {
    const el = document.createElement("div");
    el.className = "storage-alert";
    el.setAttribute("role", "alert");
    el.innerHTML = `
      <strong>Ein Teil deines Lernstands war beschädigt.</strong>
      <p>Die App hat ihn beiseitegelegt und rechnet ohne ihn weiter. Spiele am besten deine letzte Sicherung ein.</p>
      <div><a class="btn btn-primary" href="#/einstellungen">Zur Sicherung</a><button class="btn btn-soft" type="button">Schließen</button></div>`;
    el.addEventListener("click", (event) => {
      if (event.target.closest("a, button")) el.remove();
    });
    document.body.appendChild(el);
  };
  if (document.body) show();
  else document.addEventListener("DOMContentLoaded", show);
}

/* Nach dem Einspielen einer Sicherung bis zum Neuladen nichts mehr schreiben. */
let storageLocked = false;

/* true = wirklich gespeichert */
function saveJSON(key, value) {
  if (storageLocked) return false;
  unsaved.set(key, JSON.stringify(value));
  flushUnsaved();
  return !unsaved.has(key);
}

function flushUnsaved() {
  [...unsaved].forEach(([k, text]) => {
    try {
      window.localStorage.setItem(k, text);
      unsaved.delete(k);
      lastRaw.set(k, text);
    } catch (error) {
      /* bleibt vorgemerkt, die App läuft weiter */
    }
  });
  if (unsaved.size) showStorageAlert();
  else if (storageAlertShown) {
    document.querySelector(".storage-alert.is-full")?.remove();
    /* Klappt das Speichern wieder, darf der nächste Engpass erneut gemeldet werden. */
    storageAlertShown = false;
  }
}

/* Einmal je Engpass: Es wird gerade nichts gespeichert. */
let storageAlertShown = false;
function showStorageAlert() {
  if (storageAlertShown) return;
  storageAlertShown = true;
  const el = document.createElement("div");
  el.className = "storage-alert is-full";
  el.setAttribute("role", "alert");
  el.innerHTML = `
    <strong>Dein Lernstand wird gerade nicht gespeichert.</strong>
    <p>Der Speicher ist voll oder gesperrt. Neues geht verloren, sobald du die App schließt. Speichere jetzt eine Sicherung.</p>
    <div><a class="btn btn-primary" href="#/einstellungen">Zur Sicherung</a><button class="btn btn-soft" type="button">Schließen</button></div>`;
  el.addEventListener("click", (event) => {
    if (event.target.closest("a, button")) el.remove();
  });
  document.body.appendChild(el);
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function sample(items, count) {
  return shuffle(items).slice(0, Math.min(count, items.length));
}

function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

function hexToSoft(hex, alpha = 0.12) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || "");
  if (!m) return `rgba(37, 99, 235, ${alpha})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function readyModules() {
  return wbModules.filter((m) => !String(m.summary || "").startsWith("Dieses Modul ist als Platzhalter"));
}

/* Fragen aus allen Formaten (Weiterbildung + Themen inkl. neuer Typen) vereinheitlichen. */
function normalizeQuestion(q) {
  if (!q) return null;
  if (q.type === "open") return { type: "open", prompt: q.prompt, sample: q.sampleAnswer || "" };
  if (q.type === "single") {
    return { type: "single", prompt: q.prompt, options: q.options, correct: [q.correctIndex], explanation: q.explanation || "" };
  }
  if (q.type === "multi") {
    return { type: "multi", prompt: q.prompt, options: q.options, correct: q.correctIndices || [], explanation: q.explanation || "" };
  }
  const quelle = q.quelle ? String(q.quelle) : "";
  const explanation = esc(q.erklaerung || "");
  switch (q.typ) {
    case "wahrfalsch":
      if (!q.aussage) return null;
      return {
        type: "single",
        kind: "tf",
        prompt: esc(q.aussage),
        options: ["Richtig", "Falsch"],
        correct: [q.richtig === true || q.richtig === "richtig" || q.richtig === 0 ? 0 : 1],
        explanation,
        quelle
      };
    case "luecke": {
      if (!q.text || !Array.isArray(q.optionen)) return null;
      const correct = (Array.isArray(q.richtig) ? q.richtig : [q.richtig]).map(Number);
      return {
        type: correct.length > 1 ? "multi" : "single",
        kind: "gap",
        prompt: esc(q.text).replace(/_{3,}/, '<span class="gap">______</span>'),
        options: q.optionen.map(esc),
        correct,
        explanation,
        quelle
      };
    }
    case "zuordnen":
      if (!Array.isArray(q.paare) || q.paare.length < 2) return null;
      return {
        type: "match",
        kind: "match",
        prompt: esc(q.frage || "Ordne richtig zu."),
        pairs: q.paare.map((p) => [esc(p[0]), esc(p[1])]),
        explanation,
        quelle
      };
    case "fall": {
      if (!q.fall || !q.frage || !Array.isArray(q.optionen)) return null;
      const correct = (Array.isArray(q.richtig) ? q.richtig : [q.richtig]).map(Number);
      return {
        type: correct.length > 1 ? "multi" : "single",
        kind: "case",
        prompt: `<span class="case-box">${esc(q.fall)}</span>${esc(q.frage)}`,
        options: q.optionen.map(esc),
        correct,
        explanation,
        quelle
      };
    }
    case "rechnen": {
      const answer = Number(String(q.loesung).replace(",", "."));
      if (!q.frage || !Number.isFinite(answer)) return null;
      return {
        type: "number",
        kind: "calc",
        prompt: esc(q.frage),
        answer,
        tolerance: Number.isFinite(Number(q.toleranz)) ? Number(q.toleranz) : Math.max(0.01, Math.abs(answer) * 0.01),
        unit: esc(q.einheit || ""),
        explanation,
        quelle
      };
    }
    case "fehler": {
      if (!Array.isArray(q.teile) || !q.teile.some((t) => t && t.falsch)) return null;
      return {
        type: "spot",
        kind: "spot",
        prompt: esc(q.frage || "Tippe alle Stellen an, die falsch oder problematisch sind."),
        segments: q.teile.map((t) => ({ text: esc(t.text || ""), bad: !!t.falsch, why: esc(t.warum || "") })),
        explanation,
        quelle
      };
    }
    case "reihenfolge":
      if (!Array.isArray(q.schritte) || q.schritte.length < 2) return null;
      return {
        type: "order",
        kind: "order",
        prompt: esc(q.frage || "Bring die Schritte in die richtige Reihenfolge."),
        steps: q.schritte.map(esc),
        explanation,
        quelle
      };
    default:
      break;
  }
  if (q.frage) {
    const prompt = esc(q.frage);
    if (!Array.isArray(q.optionen) || !q.optionen.length) {
      return { type: "open", prompt, sample: esc(q.antwort || q.erklaerung || ""), quelle };
    }
    const correct = (Array.isArray(q.richtig) ? q.richtig : [q.richtig]).map(Number);
    return {
      type: correct.length > 1 ? "multi" : "single",
      prompt,
      options: q.optionen.map(esc),
      correct,
      explanation,
      quelle
    };
  }
  return null;
}

/* Ob eine Frage automatisch per Antwort-Auswahl auswertbar ist (für Prüfungen). */
function isChoice(q) {
  return !!q && (q.type === "single" || q.type === "multi");
}

/* Lösungstext einer Frage (für Suche, Fehleranzeige). */
function solutionText(q) {
  if (!q) return "";
  if (q.type === "open") return q.sample || "";
  if (q.type === "match") return q.pairs.map((p) => `${p[0]} → ${p[1]}`).join(" · ");
  if (q.type === "order") return q.steps.map((s, i) => `${i + 1}. ${s}`).join(" · ");
  if (q.type === "number") return `${String(q.answer).replace(".", ",")}${q.unit ? ` ${q.unit}` : ""}`;
  if (q.type === "spot") return q.segments.filter((x) => x.bad).map((x) => x.text).join(" · ");
  return (q.correct || []).map((i) => q.options[i]).filter(Boolean).join(" / ");
}

/* Antworten für eine Anzeige mischen. Liefert eine Kopie, die Quelldaten bleiben unverändert.
   Feste Reihenfolge: Richtig/Falsch, „Passt das zusammen?“ und Fragen, deren Antworten
   auf Nummern verweisen („Aussagen 2 und 3“). „Alle Aussagen sind richtig“ bleibt am Ende. */
const POSITION_REF = /\b(Antwort|Aussage|Option)(en)?\s+([1-9]|[A-E])\b/;
const ALL_OPTION = /^(alle|alles|keine[rs]?|nichts|beide[s]?)\b.*\b(aussagen?|antworten?|optionen|genannten?|genanntes|oben|drei|vier|davon)\b/i;

function mixOptions(q) {
  if (!isChoice(q) || !Array.isArray(q.options) || q.options.length < 2) return q;
  if (q.kind === "tf" || q.kind === "fit") return q;
  if (q.options.length === 2 && /^(richtig|wahr)$/i.test(stripTags(q.options[0]).trim())) return q;
  if ([q.prompt, ...q.options].some((text) => POSITION_REF.test(stripTags(text)))) return q;
  const all = q.options.map((_, i) => i);
  const last = all.filter((i) => ALL_OPTION.test(stripTags(q.options[i]).trim()));
  const order = [...shuffle(all.filter((i) => !last.includes(i))), ...last];
  /* Erklärungen wie „Option 2 ist falsch“ meinen die ursprüngliche Reihenfolge. */
  const explanation = String(q.explanation || "").replace(/\b(Antwort|Aussage|Option) ([1-9])\b/g, (hit, word, n) => {
    const pos = order.indexOf(Number(n) - 1);
    return pos < 0 ? hit : `${word} ${pos + 1}`;
  });
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    correct: order.map((from, to) => (q.correct.includes(from) ? to : -1)).filter((i) => i >= 0),
    explanation
  };
}

/* Nach der Auflösung: ✓ und ✗ zusätzlich zur Farbe, dazu Klartext für Bildschirmleser. */
function optionMark(right, chosen) {
  if (!right && !chosen) return "";
  const text = right ? (chosen ? "richtig, deine Wahl" : "richtig") : "falsch, deine Wahl";
  return `<span class="opt-mark" aria-hidden="true">${right ? "✓" : "✗"}</span><span class="sr-only"> (${text})</span>`;
}

function sameSelection(a, b) {
  return a.length === b.length && a.every((v) => b.includes(v));
}

/* ---------- Fortschritt: gewusste Karten, Fehler, zuletzt gelernt ---------- */

const KNOWN_KEY = "lernapp-known-cards";
const MISTAKES_KEY = "lernapp-mistakes";
const LAST_KEY = "lernapp-last";
const LAST_PRACTICE_KEY = "lernapp-last-praxis";

const isTextArray = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");
const knownCards = new Set(loadChecked(KNOWN_KEY, [], isTextArray));
/* Liste der Fehler-IDs (Format unverändert). Der Stand je Fehler liegt getrennt in mistakeDays:
   { <id>: { tage: ["2026-11-30", …], zuletzt: "2026-11-30" } }. Alte Einträge ohne Stand beginnen bei 0 Tagen. */
const MISTAKE_DAYS_KEY = "lernapp-fehler-tage";
const MISTAKE_GOAL = 3;
let mistakes = loadChecked(MISTAKES_KEY, [], isTextArray);
let mistakeDays = loadMistakeDays();
function loadMistakeDays() {
  const days = loadChecked(MISTAKE_DAYS_KEY, {}, isObjectValue);
  Object.keys(days).forEach((id) => {
    const e = days[id];
    if (!mistakes.includes(id) || !e || !Array.isArray(e.tage)) delete days[id];
  });
  return days;
}

/* Ein anderes Fenster hat geschrieben: den Stand im Arbeitsspeicher neu lesen. Läuft vor jedem Schreiben
   und wenn der Speicher sich ändert. Was hier noch nicht gespeichert werden konnte, geht vor. */
function syncState() {
  const changed = (key) => !unsaved.has(key) && rawOf(key) !== (lastRaw.has(key) ? lastRaw.get(key) : null);
  if (changed(SRS_KEY)) srs = loadChecked(SRS_KEY, {}, isObjectValue);
  if (changed(KNOWN_KEY)) {
    const next = loadChecked(KNOWN_KEY, [], isTextArray);
    knownCards.clear();
    next.forEach((id) => knownCards.add(id));
  }
  if (changed(MISTAKES_KEY) || changed(MISTAKE_DAYS_KEY)) {
    mistakes = loadChecked(MISTAKES_KEY, [], isTextArray);
    mistakeDays = loadMistakeDays();
  }
  if (changed(LEARNED_KEY)) {
    const next = loadLearned();
    learnedModules.clear();
    next.forEach((id) => learnedModules.add(id));
  }
  if (changed(DECK_KEY)) {
    const next = loadChecked(DECK_KEY, {}, isObjectValue);
    Object.keys(deckState).forEach((k) => delete deckState[k]);
    Object.assign(deckState, next);
  }
}

function hashText(text) {
  let h = 5381;
  const s = String(text || "");
  for (let i = 0; i < s.length; i += 1) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

function questionId(q) {
  /* Berichtigte Fragen behalten ihre alte ID (antworten/anwenden.js). */
  return `q${hashText(`${q.type}|${(window.LERN_FRAGEN_ALT || {})[q.prompt] || q.prompt}`)}`;
}

function cardId(card) {
  const key = `${card.front}|${card.back}`;
  /* Berichtigte Karten behalten ihre alte ID (antworten/anwenden.js). */
  return `c${hashText((window.LERN_KARTEN_ALT || {})[key] || key)}`;
}

/* ---------- Gleiche Karten: ein gemeinsamer Lernstand ----------
   antworten/karten.js nennt Karten, die dasselbe bedeuten: [Hauptkarte, Zwillinge …]. Der gemeinsame Stand wird
   beim Lesen aus den einzelnen Einträgen abgeleitet. Im Speicher wird nichts zusammengeführt oder gelöscht, deshalb
   gilt die Regel auch nach dem Einspielen einer alten Sicherung und beliebig oft mit demselben Ergebnis.
   Im Zweifel früher wiederholen: niedrigstes Fach, frühester Termin. */

const cardGroups = new Map();
(Array.isArray(window.LERN_KARTEN_GLEICH) ? window.LERN_KARTEN_GLEICH : []).forEach((ids) => ids.forEach((id) => cardGroups.set(id, ids)));

const groupIds = (id) => cardGroups.get(id) || [id];
const mainId = (id) => groupIds(id)[0];

/* Lernstand einer Frage oder Karte, bei gleichen Karten der gemeinsame. */
function srsOf(id) {
  const ids = cardGroups.get(id);
  if (!ids) return srs[id];
  const list = ids.map((x) => srs[x]).filter(Boolean);
  if (list.length < 2) return list[0];
  const least = (key) => list.map((e) => e[key]).filter(Boolean).sort()[0];
  return { box: Math.min(...list.map((e) => e.box || 1)), due: least("due"), n: Math.max(...list.map((e) => e.n || 0)), first: least("first") };
}

/* Gewusst: mindestens eine Karte der Gruppe ist gewusst und keine gelernte ist es nicht. */
function isKnown(id) {
  const ids = groupIds(id);
  return ids.some((x) => knownCards.has(x)) && !ids.some((x) => srs[x] && !knownCards.has(x));
}

function knownCount() {
  return [...new Set([...knownCards].map(mainId))].filter(isKnown).length;
}

/* Hierhin wird geschrieben: bewertete Karte, Hauptkarte und alle mit eigenem Eintrag. So haben danach alle
   denselben Stand, auch wenn später wieder eine ältere App-Version damit rechnet. */
function writeIds(id) {
  return groupIds(id).filter((x) => x === id || x === mainId(id) || srs[x]);
}

/* Eine Karte bewerten. */
function rateCard(id, rating) {
  syncState();
  const known = isKnown(id);
  const paused = loadPaused()[id];
  const ids = writeIds(id);
  srsRate(id, rating);
  if (rating >= 3 || (rating === 2 && known)) ids.forEach((x) => knownCards.add(x));
  if (rating === 1) groupIds(id).forEach((x) => knownCards.delete(x));
  saveJSON(KNOWN_KEY, [...knownCards]);
  /* Ausgesetzt bleibt ausgesetzt, auch wenn gerade ein Eintrag dazugekommen ist. */
  if (paused && cardGroups.has(id)) saveJSON(PAUSED_KEY, { ...Object.fromEntries(ids.map((x) => [x, paused])), ...savedPaused() });
}

/* Alle Karten zum Lernen, gleiche nur einmal. Es vertritt die eigene oder gemerkte Karte, sonst die Hauptkarte.
   `gruppen` nennt alle Bereiche, in denen sie vorkommt. */
function studyCards() {
  const list = uniqueBy(allCards(), cardId);
  const groups = new Map();
  list.forEach((c) => {
    const key = mainId(cardId(c));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  });
  return [...groups].map(([key, same]) => {
    if (same.length === 1) return same[0];
    const shown = same.find((c) => c.eigen) || same.find((c) => cardId(c) === key) || same[0];
    return { ...shown, gruppen: [...new Set(same.map((c) => c.gruppe))] };
  });
}

/* Liegt eine Karte oder Frage im gewählten Schwerpunkt? */
function inFocus(plan) {
  return (x) => !plan.schwerpunkt.length || (x.gruppen || [x.gruppe]).some((g) => plan.schwerpunkt.includes(g));
}

function recordAnswer(q, correct, confidence = "") {
  if (!q || q.type === "open") return null;
  syncState();
  trackActivity("frage", correct);
  const id = questionId(q);
  /* Richtig geraten steigt langsam, höchstens bis Fach 2 (4 Tage), statt jeden Tag wiederzukommen. */
  if (correct && confidence === "geraten") srsRate(id, 3, null, GUESS_MAX_BOX);
  else if (correct) srsRate(id, confidence === "sicher" ? 4 : 3);
  else srsRate(id, 1, 1);
  return updateMistake(id, correct, confidence);
}

/* Anzahl der Tage, an denen ein Fehler schon richtig beantwortet wurde (0 bis 2). */
function mistakeProgress(id) {
  return mistakeDays[id] ? mistakeDays[id].tage.length : 0;
}

/* Nach einem richtigen Tag wartet eine Fehlerfrage in „Heute dran“: 2 Tage nach dem ersten, 4 nach dem zweiten. */
function mistakeWaiting(id) {
  const e = mistakeDays[id];
  if (!e || !e.zuletzt) return false;
  return daysBetween(e.zuletzt, todayStr()) < MISTAKE_GAPS[Math.min(e.tage.length, MISTAKE_GAPS.length - 1)];
}

function mistakeRightToday(id) {
  return !!mistakeDays[id] && mistakeDays[id].zuletzt === todayStr();
}

/* Ein Fehler ist erst erledigt, wenn er an drei verschiedenen Tagen richtig war.
   „Geraten“ zählt nicht, eine falsche Antwort setzt zurück. Liefert, was passiert ist. */
function updateMistake(id, correct, confidence) {
  const has = mistakes.includes(id);
  if (correct && !has) return null;
  const today = todayStr();
  let result;
  if (!correct) {
    result = { art: has ? "zurueck" : "neu", vorher: mistakeProgress(id), tage: 0 };
    if (!has) mistakes.push(id);
    delete mistakeDays[id];
  } else {
    const e = mistakeDays[id] || (mistakeDays[id] = { tage: [], zuletzt: "" });
    e.zuletzt = today;
    if (confidence === "geraten") result = { art: "geraten", tage: e.tage.length };
    else if (e.tage.includes(today)) result = { art: "heute", tage: e.tage.length };
    else {
      e.tage.push(today);
      result = { art: "zaehlt", tage: e.tage.length };
    }
    if (e.tage.length >= MISTAKE_GOAL) {
      mistakes = mistakes.filter((x) => x !== id);
      delete mistakeDays[id];
      result = { art: "geschafft", tage: MISTAKE_GOAL };
    }
  }
  saveJSON(MISTAKES_KEY, mistakes);
  saveJSON(MISTAKE_DAYS_KEY, mistakeDays);
  return result;
}

function mistakeNote(result) {
  if (!result) return "";
  const stand = `${result.tage} von ${MISTAKE_GOAL} Tagen`;
  const text = {
    neu: "Steht jetzt in „Meine Fehler“. Erledigt ist die Frage, wenn du sie an drei verschiedenen Tagen richtig beantwortest.",
    zurueck: result.vorher ? "Zurück auf Anfang: 0 von 3 Tagen in „Meine Fehler“." : "",
    geraten: `Geraten zählt nicht für „Meine Fehler“: weiter ${stand}.`,
    heute: `Für heute schon gezählt: ${stand}. Die nächste richtige Antwort zählt ab morgen.`,
    zaehlt: `Meine Fehler: ${stand} geschafft. In „Heute dran“ kommt die Frage in ${MISTAKE_GAPS[Math.min(result.tage, MISTAKE_GAPS.length - 1)]} Tagen wieder.`,
    geschafft: "An drei Tagen richtig: Die Frage ist aus „Meine Fehler“ raus."
  }[result.art];
  return text ? `<p class="mistake-note">${text}</p>` : "";
}

function mistakeChip(q) {
  const id = questionId(q);
  if (!mistakes.includes(id)) return "";
  return `<span class="mistake-chip">Fehler · ${mistakeProgress(id)} von ${MISTAKE_GOAL} Tagen</span>`;
}

function stripTags(text) {
  /* Nur echte Tags: „<0,1“ ist Text. */
  return String(text || "").replace(/<\/?[a-z!][^>]*>/gi, " ");
}

/* Für Suche: Kleinbuchstaben, Umlaute vereinheitlicht (ä = ae), damit beide Schreibweisen treffen. */
function foldText(text) {
  return stripTags(text)
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ");
}

let questionIndexCache = null;
function allQuestions() {
  if (questionIndexCache) return questionIndexCache;
  const list = [];
  wbModules.forEach((m) =>
    m.questions.forEach((q) => {
      const n = normalizeQuestion(q);
      if (n) list.push({ q: n, gruppe: `wb-${m.id}`, label: m.title, group: m.title, color: m.color, href: `#/weiterbildung/modul/${m.id}/quiz` });
    })
  );
  themen.forEach((t) =>
    (t.quiz || []).forEach((q) => {
      const n = normalizeQuestion(q);
      if (n) list.push({ q: n, gruppe: t.id, label: t.titel, group: t.titel, themeId: t.id, color: t.farbe || "#0e7490", href: `#/thema/${encodeURIComponent(t.id)}/quiz` });
    })
  );
  list.push(...rundumTestQuestions().map((e) => ({ ...e, gruppe: "rundum" })));
  questionIndexCache = list;
  return list;
}

function allCards() {
  const list = [];
  wbModules.forEach((m) =>
    m.flashcards.forEach((c) =>
      list.push({ front: c.front, back: c.back, gruppe: `wb-${m.id}`, label: m.title, color: m.color, href: `#/weiterbildung/modul/${m.id}/karten` })
    )
  );
  themen.forEach((t) =>
    (t.lernkarten || []).forEach((k) =>
      list.push({ front: esc(k.vorne), back: esc(k.hinten), gruppe: t.id, label: t.titel, color: t.farbe || "#c2410c", href: `#/thema/${encodeURIComponent(t.id)}/lernkarten` })
    )
  );
  ownCards().forEach((c) => list.push({ front: esc(c.front), back: esc(c.back), gruppe: "eigene", eigen: true, label: "Meine Karten", color: "#0f766e", href: "#/eigene" }));
  const starred = starredTerms();
  const starredCards = new Set();
  glossaryEntries().filter((e) => starred.has(e.id)).forEach((e) => {
    const card = { ...termToCard(e), gruppe: e.gruppe, eigen: true, label: "Gemerkte Begriffe" };
    starredCards.add(cardId(card));
    list.push(card);
  });
  /* Rundum-Karten erst, wenn sie einmal gelernt wurden */
  rundumAllCards().filter((c) => srs[cardId(c)]).forEach((c) => list.push(c));
  /* Begriffe, die einmal gelernt wurden (auch ohne Stern), laufen in der Wiederholung mit. */
  termCards().forEach(({ card, id }) => {
    if (srs[id] && !starredCards.has(id)) list.push(card);
  });
  return list;
}

function mistakeEntries() {
  const ids = new Set(mistakes);
  const seen = new Set();
  return allQuestions().filter((entry) => {
    const id = questionId(entry.q);
    if (!ids.has(id) || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}


/* ---------- Wiederholung mit Abstand (Leitner-System, 7 Fächer) ----------
   Jede Karte und jede Frage hat ein Fach (1–7) und ein Fälligkeitsdatum.
   Gewusst = ein Fach weiter, längerer Abstand. Nicht gewusst = zurück in Fach 1. */

const SRS_KEY = "lernapp-srs";
const SRS_DAYS = [0, 2, 4, 8, 16, 35, 70, 140];
const SRS_MAX_BOX = SRS_DAYS.length - 1;
const NEW_CARDS_PER_DAY = 10;
const NEW_QUESTIONS_PER_DAY = 5;
const GUESS_MAX_BOX = 2;
/* Fehlerfragen: Wartezeit nach dem 1. und 2. richtigen Tag, dann kommen sie in „Heute dran“ wieder. */
const MISTAKE_GAPS = [1, 2, 4];
let srs = loadChecked(SRS_KEY, {}, isObjectValue);
let srsMigrated = false;

function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

function todayStr() {
  return dayKey(new Date());
}

/* Karten, die schon als „Weiß ich“ markiert waren, starten in Fach 2. */
function ensureSrsMigrated() {
  if (srsMigrated) return;
  srsMigrated = true;
  let changed = false;
  knownCards.forEach((id) => {
    if (!srs[id]) {
      srs[id] = { box: 2, due: addDays(3), n: 1, first: "migriert" };
      changed = true;
    }
  });
  if (changed) saveJSON(SRS_KEY, srs);
}

function isDue(id) {
  const e = srsOf(id);
  return !e || e.due <= todayStr();
}

function isDueReview(id) {
  const e = srsOf(id);
  return !!e && e.due <= todayStr();
}

/* Heute schon bewertet (auch „Nochmal“)? Dann steigt die Karte heute nicht weiter. */
function ratedEarlierToday(id) {
  return !!ratedToday(loadDay())[mainId(id)];
}

function nextBox(id, rating, again = ratedEarlierToday(id)) {
  const now = srsOf(id);
  const box = (now && now.box) || 0;
  if (rating === 1) return 1;
  if (rating === 2) return Math.max(1, box);
  /* Höchstens ein Schritt pro Tag: Wer heute schon bewertet hat (z. B. erst „Nochmal“), bleibt im Fach. */
  if (again && now) return Math.max(1, box);
  /* Die langen Abstände (ab Fach 6) gibt es nur für echte Wiederholungen am Fälligkeitstag,
     nicht für mehrfaches Üben am selben Tag. */
  const max = !now || isDueReview(id) ? SRS_MAX_BOX : Math.max(5, Math.min(box, SRS_MAX_BOX));
  return Math.min(max, box + (rating === 3 ? 1 : 2));
}

function previewDays(id, rating, again = ratedEarlierToday(id)) {
  if (rating === 1) return 0;
  /* Schwer: halber Abstand des Fachs, mindestens morgen (Fach 1: morgen, Fach 3: 4 Tage, Fach 5: 18 Tage). */
  if (rating === 2) return Math.max(1, Math.round(SRS_DAYS[nextBox(id, 2, again)] / 2));
  return SRS_DAYS[nextBox(id, rating, again)];
}

function srsRate(id, rating, overrideDays = null, maxBox = SRS_MAX_BOX) {
  syncState();
  const again = ratedEarlierToday(id);
  noteRated(id, isDueReview(id));
  const e = srsOf(id) || {};
  const box = Math.min(maxBox, nextBox(id, rating, again));
  const days = overrideDays !== null ? overrideDays : box < nextBox(id, rating, again) ? SRS_DAYS[box] : previewDays(id, rating, again);
  const next = { box, due: addDays(days), n: (e.n || 0) + 1, first: e.first || todayStr() };
  writeIds(id).forEach((x) => (srs[x] = { ...next }));
  saveJSON(SRS_KEY, srs);
}

function daysLabel(n) {
  if (n <= 0) return "gleich nochmal";
  if (n === 1) return "morgen";
  if (n < 30) return `in ${n} Tagen`;
  return `in ${Math.round(n / 30)} Mon.`;
}

function nextDueLabel(ids) {
  const dates = ids.map((id) => (srsOf(id) || {}).due).filter(Boolean).sort();
  const next = dates.find((d) => d > todayStr());
  if (!next) return "";
  const diff = Math.round((new Date(`${next}T12:00:00`) - new Date(`${todayStr()}T12:00:00`)) / 86400000);
  return daysLabel(diff);
}

function introducedToday(prefix) {
  const today = todayStr();
  const ids = Object.keys(srs).filter((id) => id.startsWith(prefix) && srs[id].first === today);
  return [...new Set(ids.map(mainId))].filter((id) => srsOf(id).first === today).length;
}

/* ---------- Lernplan: Schwerpunkt, Grenzen, Aufholen, ausgesetzte Karten ----------
   lernapp-plan        { neueKarten, neueFragen, schwerpunkt: [gruppen], seit, aufholMenge, aufholAuto, aufholSeit, aufholNein }
   lernapp-ausgesetzt  { <kartenId>: { tag, vorne, quelle } }
   lernapp-tagesstand  { tag, w: { <id>: 1 (war fällig) | 2 }, extra }, gilt nur für den Tag
   Am Lernstand (lernapp-srs) ändert nichts davon etwas. */

const PLAN_KEY = "lernapp-plan";
const PAUSED_KEY = "lernapp-ausgesetzt";
const DAY_KEY = "lernapp-tagesstand";
const DUE_CARDS_PER_ROUND = 40;
const DUE_QUESTIONS_PER_ROUND = 10;
const CATCHUP_DEFAULT = 30;
const CATCHUP_MORE = 10;
const CATCHUP_PAUSE_DAYS = 4;
/* Ab so viel mal der Aufhol-Menge fällig kommt nichts Neues dazu. */
const BACKLOG_FACTOR = 1.5;

function wholeNumber(value, min, max, fallback) {
  const n = Math.round(Number(value));
  return value === null || value === undefined || value === "" || !Number.isFinite(n) ? fallback : Math.min(max, Math.max(min, n));
}

function loadPlan() {
  const raw = loadJSON(PLAN_KEY, {});
  const p = isPlainObject(raw) ? raw : {};
  const known = new Set(focusChoices().map((g) => g.key));
  return {
    neueKarten: wholeNumber(p.neueKarten, 0, 100, NEW_CARDS_PER_DAY),
    neueFragen: wholeNumber(p.neueFragen, 0, 100, NEW_QUESTIONS_PER_DAY),
    schwerpunkt: (Array.isArray(p.schwerpunkt) ? p.schwerpunkt : []).filter((k) => known.has(k)),
    seit: isDay(p.seit) ? p.seit : "",
    aufholMenge: wholeNumber(p.aufholMenge, 5, 200, CATCHUP_DEFAULT),
    aufholAuto: p.aufholAuto !== false,
    aufholSeit: isDay(p.aufholSeit) ? p.aufholSeit : "",
    aufholNein: isDay(p.aufholNein) ? p.aufholNein : ""
  };
}

function savePlan(patch) {
  saveJSON(PLAN_KEY, { ...loadPlan(), ...patch });
}

function savedPaused() {
  const p = loadJSON(PAUSED_KEY, {});
  return isPlainObject(p) ? p : {};
}

/* Ausgesetzte Karten nach ID. Gleiche Karten gelten nur gemeinsam als ausgesetzt, und nur, wenn es eindeutig ist:
   Jede davon, die schon gelernt wurde, ist ausgesetzt. Sonst bleibt die Karte im Programm. */
function loadPaused() {
  const saved = savedPaused();
  const list = {};
  Object.entries(saved).forEach(([id, e]) => {
    const ids = groupIds(id);
    if (ids.every((x) => !srs[x] || saved[x])) ids.forEach((x) => (list[x] = saved[x] || list[x] || e));
  });
  return list;
}

/* Für Liste und Zähler: gleiche Karten nur einmal. */
function pausedEntries() {
  return uniqueBy(Object.entries(loadPaused()), ([id]) => mainId(id));
}

function unpause(id) {
  const list = savedPaused();
  groupIds(id).forEach((x) => delete list[x]);
  saveJSON(PAUSED_KEY, list);
}

function setPaused(card, on) {
  const id = cardId(card);
  if (on) {
    const entry = { tag: todayStr(), vorne: card.front, quelle: card.label || "" };
    const list = savedPaused();
    writeIds(id).forEach((x) => (list[x] = list[x] || entry));
    saveJSON(PAUSED_KEY, list);
  } else unpause(id);
  updateAppBadgeSoon();
}

function loadDay() {
  const d = loadJSON(DAY_KEY, {});
  return isPlainObject(d) && d.tag === todayStr() && isPlainObject(d.w)
    ? { tag: d.tag, w: d.w, extra: Number(d.extra) || 0 }
    : { tag: todayStr(), w: {}, extra: 0 };
}

function noteRated(id, wasDue) {
  const d = loadDay();
  const key = mainId(id);
  d.w[key] = wasDue || d.w[key] === 1 ? 1 : 2;
  saveJSON(DAY_KEY, d);
}

/* Was heute bewertet wurde, gleiche Karten zusammen (auch aus Einträgen von vor 3.2). */
function ratedToday(day) {
  const w = {};
  Object.entries(day.w).forEach(([id, v]) => (w[mainId(id)] = v === 1 || w[mainId(id)] === 1 ? 1 : 2));
  return w;
}

/* Alles, was sich als Schwerpunkt wählen lässt. Die Schlüssel stehen als `gruppe` an Karten und Fragen. */
function focusChoices() {
  return [
    ...wbModules.map((m) => ({ key: `wb-${m.id}`, label: `${m.id} · ${m.topic}`, name: m.topic, art: WEITERBILDUNG.titel })),
    ...themen.map((t) => ({ key: t.id, label: esc(t.titel), name: t.titel, art: "Themen" })),
    { key: "rundum", label: "Master-Test", name: "Master-Test", art: "Weiteres" },
    { key: "eigene", label: "Meine Karten", name: "Meine Karten", art: "Weiteres" }
  ];
}

function focusName(keys) {
  const names = focusChoices().filter((g) => keys.includes(g.key)).map((g) => stripTags(g.name));
  return names.length > 2 ? `${names.slice(0, 2).join(", ")} und ${names.length - 2} weitere` : names.join(" und ");
}

/* ---------- Gleiche Vorderseite, anderer Inhalt ----------
   Z. B. Bounce Rate bei Websites und bei E-Mails. Von diesen Karten wird immer nur eine als neu
   angeboten, die nächste erst, wenn die erste in Fach 3 ist. Eigene und gemerkte Karten warten nicht.
   Karten mit gleichem Inhalt sind hier schon zusammengelegt (studyCards). */

const NEXT_FRONT_BOX = 3;
const frontKeys = new Map();

function frontKey(card) {
  let key = frontKeys.get(card.front);
  if (key === undefined) {
    key = foldText(card.front).trim() || String(card.front);
    frontKeys.set(card.front, key);
  }
  return key;
}

/* Neue Karten: jetzt anbieten (now) oder später (later). */
function newCardPool(cards, inScope, paused) {
  const groups = new Map();
  cards.forEach((c) => {
    const key = frontKey(c);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(c);
  });
  const pool = { now: [], later: [], chain: 0 };
  groups.forEach((list) => {
    const fresh = list.filter((c) => inScope(c) && !srsOf(cardId(c)) && !paused[cardId(c)]).sort((a, b) => !!b.eigen - !!a.eigen);
    const open = list.some((c) => srsOf(cardId(c)) && !paused[cardId(c)] && srsOf(cardId(c)).box < NEXT_FRONT_BOX);
    const before = pool.later.length;
    fresh.forEach((c, i) => (i || (open && !c.eigen) ? pool.later : pool.now).push(c));
    /* So viele Karten derselben Vorderseite müssen nacheinander warten. */
    pool.chain = Math.max(pool.chain, pool.later.length - before);
  });
  return pool;
}

function uniqueBy(list, idOf) {
  const seen = new Set();
  return list.filter((x) => {
    const id = idOf(x);
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
}

/* ---------- „Heute dran“: die tägliche Lernrunde ---------- */

function pickNew(list, idOf, limit, allowed) {
  if (limit <= 0) return [];
  const groups = new Map();
  list.forEach((item) => {
    const g = groups.get(item.label) || { seen: 0, total: 0, fresh: [] };
    g.total += 1;
    if (srsOf(idOf(item))) g.seen += 1;
    else if (allowed(item)) g.fresh.push(item);
    groups.set(item.label, g);
  });
  const ordered = [...groups.values()].filter((g) => g.fresh.length).sort((a, b) => a.seen / a.total - b.seen / b.total);
  const picked = [];
  /* Reihum aus den vier am wenigsten gelernten Gruppen. Sind die leer, rücken andere nach. */
  while (picked.length < limit && ordered.some((g) => g.fresh.length)) {
    ordered
      .filter((g) => g.fresh.length)
      .slice(0, 4)
      .forEach((g) => {
        if (picked.length < limit) picked.push(g.fresh.shift());
      });
  }
  return picked;
}

function daysBetween(from, to) {
  return Math.round((new Date(`${to}T12:00:00`) - new Date(`${from}T12:00:00`)) / 86400000);
}

/* Läuft der Aufhol-Modus? Startet nach einer Pause mit Rückstau von selbst und endet,
   sobald alles Fällige eines Tages wieder in eine Tagesmenge passt. */
function catchUpRunning(plan, startOfDay) {
  if (plan.aufholSeit) {
    if (startOfDay > plan.aufholMenge) return true;
    savePlan({ aufholSeit: "" });
    return false;
  }
  if (!plan.aufholAuto || startOfDay <= plan.aufholMenge) return false;
  const last = Object.keys(loadJSON(ACTIVITY_KEY, {})).filter((d) => isDay(d) && d <= todayStr()).sort().pop();
  if (!last || daysBetween(last, todayStr()) < CATCHUP_PAUSE_DAYS || plan.aufholNein > last) return false;
  savePlan({ aufholSeit: todayStr() });
  return true;
}

function buildTodaySession() {
  ensureSrsMigrated();
  const plan = loadPlan();
  const paused = loadPaused();
  const day = loadDay();
  const today = todayStr();
  const rated = ratedToday(day);
  const qId = (e) => questionId(e.q);
  const cId = (c) => mainId(cardId(c));
  const inScope = inFocus(plan);

  const everyCard = studyCards();
  const cards = everyCard.filter((c) => !paused[cardId(c)]);
  const closed = uniqueBy(allQuestions().filter((e) => e.q.type !== "open"), qId);

  /* Nie zwei Karten mit gleicher Vorderseite in einer Runde oder am selben Tag. */
  const ratedFronts = new Set(everyCard.filter((c) => rated[cId(c)]).map(frontKey));
  const usedFronts = new Set();
  const takeFront = (c) => {
    const key = frontKey(c);
    if (usedFronts.has(key) || (ratedFronts.has(key) && !rated[cId(c)])) return false;
    usedFronts.add(key);
    return true;
  };

  const dueCardsAll = cards.filter((c) => isDueReview(cardId(c)));
  /* Fehlerfragen, die heute schon richtig waren, kommen erst morgen wieder. */
  /* Die am längsten nicht gesehenen zuerst, damit nicht immer dieselben fünf kommen. */
  const openMistakes = closed
    .filter((e) => mistakes.includes(qId(e)))
    .sort((a, b) => ((mistakeDays[qId(a)] || {}).zuletzt || "").localeCompare((mistakeDays[qId(b)] || {}).zuletzt || ""));
  const blocked = new Set(openMistakes.map(qId).filter(mistakeWaiting));
  const dueQuestionsAll = closed.filter((e) => isDueReview(qId(e)) && !blocked.has(qId(e)));
  const dueTotal = dueCardsAll.length + dueQuestionsAll.length;

  const stillDue = new Set([...dueCardsAll.map(cId), ...dueQuestionsAll.map(qId)]);
  const doneToday = Object.keys(rated).filter((id) => rated[id] === 1 && !stillDue.has(id)).length;
  const catchUp = catchUpRunning(plan, dueTotal + doneToday);
  const backlog = !catchUp && dueTotal > plan.aufholMenge * BACKLOG_FACTOR;

  let dueCards;
  let newCards = [];
  let questions;
  let held = 0;

  if (catchUp) {
    /* Tage überfällig plus Zuschläge für Fehler, wacklige Karten, Eigenes und den Schwerpunkt. */
    const score = (x, id) =>
      daysBetween(srsOf(id).due, today) + (mistakes.includes(id) ? 14 : 0) + (srsOf(id).box <= 2 ? 7 : 0) + (x.eigen || (plan.schwerpunkt.length && inScope(x)) ? 7 : 0);
    /* Heute schon Angefangenes („Nochmal“) zuerst, es gehört zur Menge von heute. */
    const queue = [
      ...dueCardsAll.map((c) => ({ c, id: cId(c), score: score(c, cId(c)) })),
      ...dueQuestionsAll.map((e) => ({ e, id: qId(e), score: score(e, qId(e)) }))
    ].sort((a, b) => !!rated[b.id] - !!rated[a.id] || b.score - a.score);
    const room = Math.max(0, plan.aufholMenge + day.extra - doneToday);
    const picked = [];
    queue.forEach((x) => {
      if (x.c && !takeFront(x.c)) held += 1;
      else if (picked.length < room || rated[x.id] === 1) picked.push(x);
    });
    dueCards = picked.filter((x) => x.c).map((x) => x.c);
    questions = picked.filter((x) => x.e).map((x) => x.e);
  } else {
    const byDue = (idOf) => (a, b) => srsOf(idOf(a)).due.localeCompare(srsOf(idOf(b)).due);
    const open = shuffle(dueCardsAll).sort(byDue(cId)).filter(takeFront);
    held = dueCardsAll.length - open.length;
    dueCards = shuffle(open.slice(0, DUE_CARDS_PER_ROUND));
    const mistakeQs = openMistakes.filter((e) => !blocked.has(qId(e))).slice(0, 5);
    const mistakeIds = new Set(mistakeQs.map(qId));
    const dueQs = shuffle(dueQuestionsAll.filter((e) => !mistakeIds.has(qId(e))))
      .sort(byDue(qId))
      .slice(0, DUE_QUESTIONS_PER_ROUND);
    const pool = newCardPool(everyCard, inScope, paused);
    const ready = new Set(pool.now.filter((c) => !usedFronts.has(frontKey(c)) && !ratedFronts.has(frontKey(c))).map(cardId));
    /* Großer Rückstand: erst Wiederholen, dann wieder Neues (wie Anki bei Rückstand). */
    const room = (limit, prefix) => (backlog ? 0 : limit - introducedToday(prefix));
    newCards = pickNew(cards.filter(inScope), cardId, room(plan.neueKarten, "c"), (c) => ready.has(cardId(c)));
    const newQs = pickNew(
      closed.filter((e) => inScope(e) && !mistakeIds.has(qId(e)) && !blocked.has(qId(e))),
      qId,
      room(plan.neueFragen, "q"),
      () => true
    );
    questions = shuffle([...mistakeQs, ...dueQs, ...newQs]);
  }

  const cardList = [...dueCards, ...newCards];
  const picked = new Set([...cardList.map(cId), ...questions.map(qId)]);
  return {
    cards: cardList,
    questions,
    minutes: Math.max(1, Math.round(cardList.length * 0.3 + questions.length * 0.6)),
    plan,
    catchUp: catchUp ? { menge: plan.aufholMenge + day.extra, fertig: doneToday } : null,
    dueTotal,
    rest: [...stillDue].filter((id) => !picked.has(id)).length,
    held,
    backlog
  };
}

/* ---------- Hochrechnung ---------- */

function planForecast(plan) {
  ensureSrsMigrated();
  const inScope = inFocus(plan);
  const pool = newCardPool(studyCards(), inScope, loadPaused());
  const questions = uniqueBy(allQuestions().filter((e) => e.q.type !== "open" && inScope(e)), (e) => questionId(e.q)).filter((e) => !srs[questionId(e.q)]).length;
  const days = (n, perDay, prefix) => {
    if (!n) return 0;
    if (!perDay) return Infinity;
    const room = Math.max(0, perDay - introducedToday(prefix));
    return 1 + Math.ceil(Math.max(0, n - room) / perDay);
  };
  const cards = pool.now.length + pool.later.length;
  /* Bis eine Karte in Fach 3 ist und die nächste mit gleicher Vorderseite kommt, vergehen etwa 7 Tage. */
  const cardDays = Math.max(days(cards, plan.neueKarten, "c"), days(pool.now.length, plan.neueKarten, "c") + 7 * pool.chain);
  const questionDays = days(questions, plan.neueFragen, "q");
  return { cards, later: pool.later.length, questions, cardDays, questionDays, days: Math.max(cardDays, questionDays) };
}

/* Anteil der Tage, an denen in den letzten 14 Tagen gelernt wurde. null = zu wenig Daten. */
function learningPace() {
  const act = loadJSON(ACTIVITY_KEY, {});
  const first = Object.keys(act).filter(isDay).sort()[0];
  if (!first) return null;
  const span = Math.min(14, daysBetween(first, todayStr()));
  if (span < 4) return null;
  let n = 0;
  for (let i = 1; i <= span; i += 1) if (act[addDays(-i)]) n += 1;
  return n / span;
}

function forecastText(plan) {
  const f = planForecast(plan);
  const focus = plan.schwerpunkt.length > 0;
  if (!f.cards && !f.questions) {
    return focus
      ? "<strong>Schwerpunkt fertig:</strong> Hier gibt es nichts Neues mehr. Wiederholungen laufen weiter. Wähle einen neuen Schwerpunkt oder „Alles“."
      : "<strong>Alles einmal angesehen.</strong> Es gibt keine neuen Inhalte mehr, nur noch Wiederholungen.";
  }
  const part = (n, d, label) => (n ? (d === Infinity ? `${label}: bei 0 pro Tag kommen keine neuen` : `${label}: ${plural(d, "Tag", "Tage")}`) : "");
  const parts = [part(f.cards, f.cardDays, "Karten"), part(f.questions, f.questionDays, "Fragen")].filter(Boolean).join(" · ");
  const pace = learningPace();
  let main = "Mit einer Grenze von 0 wird das nicht fertig.";
  if (f.days !== Infinity) {
    const end = new Date();
    end.setDate(end.getDate() + f.days - 1);
    main = `Wenn du jeden Tag lernst, hast du alles bis <strong>${end.toLocaleDateString("de-DE")}</strong> einmal gesehen (${plural(f.days, "Tag", "Tage")}).`;
    if (pace !== null && pace > 0 && pace < 0.95) main += ` In deinem Rhythmus der letzten zwei Wochen dauert es eher <strong>${Math.round(f.days / pace)} Tage</strong>.`;
    else if (pace === 0) main += " In den letzten zwei Wochen war Pause, dein Rhythmus zeigt sich erst wieder.";
  }
  const extra = [
    "Danach brauchen die letzten noch etwa zwei Wochen Wiederholungen, bis sie sitzen. Fällige Wiederholungen aus allen Themen kommen täglich dazu.",
    f.later
      ? `Gleiche Karten zählen nur einmal. ${f.later === 1 ? "Eine Karte heißt wie eine andere, hat aber einen eigenen Inhalt und kommt" : `${f.later} Karten heißen wie eine andere, haben aber einen eigenen Inhalt und kommen`} etwas später.`
      : "Gleiche Karten zählen nur einmal.",
    plan.aufholSeit ? "Solange du aufholst, kommt nichts Neues dazu. Die Rechnung beginnt erst danach." : ""
  ];
  return `${focus ? "Dieser Schwerpunkt" : "Alle Module und Themen"}: noch ${plural(f.cards, "neue Karte", "neue Karten")} und ${plural(f.questions, "neue Frage", "neue Fragen")}. ${parts}.<br />${main}<small>${extra.filter(Boolean).join(" ")}</small>`;
}

/* Wie viele Tage der Rückstau noch dauert, wenn man jeden Tag die Menge schafft und alles mit „Gut“ bewertet. */
function catchUpDays(s) {
  const paused = loadPaused();
  const ids = new Set([
    ...studyCards().map(cardId).filter((id) => !paused[id]),
    ...allQuestions().filter((e) => e.q.type !== "open").map((e) => questionId(e.q))
  ]);
  const list = [...ids].map(srsOf).filter(Boolean).map((e) => ({ at: daysBetween(todayStr(), e.due), box: e.box || 1 }));
  for (let d = 0; d < 180; d += 1) {
    const due = list.filter((x) => x.at <= d).sort((a, b) => a.at - b.at);
    if (d && due.length <= s.plan.aufholMenge) return d;
    const room = d ? s.plan.aufholMenge : Math.max(0, s.catchUp.menge - s.catchUp.fertig);
    due.slice(0, room).forEach((x) => {
      x.box = Math.min(SRS_MAX_BOX, x.box + 1);
      x.at = d + SRS_DAYS[x.box];
    });
  }
  return null;
}

function focusDone(plan) {
  if (!plan.schwerpunkt.length) return false;
  const f = planForecast(plan);
  return !f.cards && !f.questions;
}

/* Hinweise auf „Heute dran“: Aufholen, Rest, fertiger Schwerpunkt. */
function todayNotes(s) {
  const notes = [];
  const btn = (action, label, cls = "btn-soft") => `<button class="btn ${cls}" type="button" data-plan-action="${action}">${label}</button>`;
  if (s.catchUp) {
    const days = catchUpDays(s);
    const round = s.cards.length + s.questions.length;
    const today = round ? `Heute ${s.catchUp.fertig ? "noch " : ""}${round === 1 ? "genügt eine" : `reichen ${round}`}, die ältesten und wichtigsten zuerst.` : "Deine Menge für heute ist geschafft.";
    const rest = s.rest ? `${s.rest === 1 ? "1 weitere bleibt fällig und wartet" : `${s.rest} weitere bleiben fällig und warten`} hier.` : "";
    notes.push(`
      <div class="plan-note">
        <strong>Schön, dass du wieder da bist.</strong>
        <p>${s.dueTotal === 1 ? "1 Wiederholung ist" : `${s.dueTotal} Wiederholungen sind`} fällig. Das musst du nicht an einem Tag schaffen. ${today} ${rest} Neues kommt erst danach wieder.</p>
        <small>${
          days === null
            ? `Mit ${s.plan.aufholMenge} pro Tag wird der Rückstau kaum kleiner, weil ständig etwas fällig wird. Eine größere Menge hilft.`
            : `Mit ${s.plan.aufholMenge} pro Tag bist du in etwa ${plural(days, "Tag", "Tagen")} wieder im Takt, wenn du täglich lernst und das meiste weißt.`
        }</small>
        <div class="plan-note-actions">${s.rest > s.held ? btn("mehr", `Heute ${CATCHUP_MORE} mehr`) : ""}${btn("normal", "Aufholen beenden", "btn-ghost")}</div>
      </div>`);
    return notes.join("");
  }
  if (s.backlog) {
    notes.push(`
      <div class="plan-note">
        <strong>${s.dueTotal} Wiederholungen sind fällig.</strong>
        <p>Darum kommt gerade nichts Neues dazu, bis es wieder höchstens ${Math.floor(s.plan.aufholMenge * BACKLOG_FACTOR)} sind. Lieber kleinere Portionen? Im Aufhol-Modus sind es ${s.plan.aufholMenge} pro Tag.</p>
        <div class="plan-note-actions">${btn("aufholen", "Lieber in Ruhe aufholen")}</div>
      </div>`);
  } else if (s.rest > s.held) {
    notes.push(`<p class="hint plan-hint">Nach dieser Runde ${s.rest === 1 ? "ist noch 1 Wiederholung" : `sind noch ${s.rest} Wiederholungen`} fällig. Öffne „Heute dran“ dafür einfach noch einmal.</p>`);
  } else if (s.held) {
    notes.push(`<p class="hint plan-hint">${s.held === 1 ? "1 fällige Karte hat dieselbe Vorderseite wie eine andere von heute und kommt" : `${s.held} fällige Karten haben dieselbe Vorderseite wie andere von heute und kommen`} an einem anderen Tag.</p>`);
  }
  if (focusDone(s.plan)) {
    notes.push(`
      <div class="plan-note">
        <strong>Schwerpunkt fertig: ${esc(focusName(s.plan.schwerpunkt))}</strong>
        <p>Alles einmal gelernt, stark! Deshalb kommt gerade nichts Neues. Die Wiederholungen laufen weiter.</p>
        <div class="plan-note-actions"><a class="btn btn-soft" href="#/plan">Neuen Schwerpunkt wählen</a>${btn("alles", "Neues aus allem", "btn-ghost")}</div>
      </div>`);
  }
  return notes.join("");
}

function planAction(action) {
  if (action === "normal") savePlan({ aufholSeit: "", aufholNein: todayStr() });
  else if (action === "aufholen") savePlan({ aufholSeit: todayStr(), aufholNein: "" });
  else if (action === "alles") savePlan({ schwerpunkt: [], seit: "" });
  else if (action === "mehr") {
    const d = loadDay();
    d.extra += CATCHUP_MORE;
    saveJSON(DAY_KEY, d);
  } else return;
  updateAppBadgeSoon();
  render();
}

function todayCta(s) {
  if (!s.cards.length && !s.questions.length) {
    const [title, text, href] = s.catchUp
      ? ["Für heute genug aufgeholt", s.rest === 1 ? "1 Wiederholung wartet noch, morgen geht es weiter." : `${s.rest} Wiederholungen warten noch, morgen geht es weiter.`, "#/heute"]
      : focusDone(s.plan)
        ? ["Schwerpunkt geschafft", "Wähle einen neuen, dann kommt wieder Neues.", "#/plan"]
        : ["Für heute alles erledigt", s.rest ? `${s.rest} fällige Karten mit gleicher Vorderseite kommen an einem anderen Tag.` : "Morgen warten neue Wiederholungen auf dich.", "#/statistik"];
    return `
      <a class="today-cta is-done" href="${href}">
        <span class="today-icon">${icon("check")}</span>
        <span class="quick-body"><strong>${title}</strong><small>${text}</small></span>
      </a>`;
  }
  return `
    <a class="today-cta is-main" href="#/heute">
      <span class="quick-body">
        <strong>${s.catchUp ? "Heute aufholen" : "Heute dran"}</strong>
        <small>${plural(s.cards.length, "Karte", "Karten")} · ${plural(s.questions.length, "Frage", "Fragen")}${s.catchUp ? ", die ältesten zuerst" : ""}</small>
      </span>
      <span class="today-go">Los geht’s ${icon("arrowRight")}</span>
    </a>`;
}

/* Eine Zeile zum Lernplan für Startseite und „Lernen“. */
function planStrip() {
  const plan = loadPlan();
  const focus = plan.schwerpunkt.length;
  let text = `${plural(plan.neueKarten, "neue Karte", "neue Karten")} und ${plural(plan.neueFragen, "neue Frage", "neue Fragen")} pro Tag`;
  if (plan.aufholSeit) text = "Du holst gerade auf, deshalb nichts Neues";
  else if (focus) {
    const f = planForecast(plan);
    if (!f.cards && !f.questions) text = "Fertig gelernt. Zeit für einen neuen?";
    else text = f.days === Infinity ? "Grenze steht auf 0" : `Noch ${plural(f.days, "Tag", "Tage")}, wenn du täglich lernst`;
  }
  return `
    <a class="quick" href="#/plan" style="--c:#4f46e5;">
      <span class="quick-icon">${icon("chart")}</span>
      <span class="quick-body"><small>${text}</small><strong>${focus ? `Schwerpunkt: ${esc(focusName(plan.schwerpunkt))}` : "Schwerpunkt wählen"}</strong></span>
      <span class="tile-arrow">${icon("arrowRight")}</span>
    </a>`;
}

function viewPlan() {
  const s = buildTodaySession();
  const plan = loadPlan();
  const groups = new Map();
  focusChoices().forEach((g) => groups.set(g.art, [...(groups.get(g.art) || []), g]));
  const stepper = (key, label, min, max, step) => `
    <div class="plan-step">
      <label for="plan-${key}">${label}</label>
      <span class="plan-stepper">
        <button class="icon-btn" type="button" data-step-by="-${step}" data-step-for="${key}" aria-label="${label}: weniger">${icon("minus")}</button>
        <input id="plan-${key}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${plan[key]}" data-plan-num="${key}" />
        <button class="icon-btn" type="button" data-step-by="${step}" data-step-for="${key}" aria-label="${label}: mehr">${icon("plus")}</button>
      </span>
    </div>`;
  const pausedCount = pausedEntries().length;
  const chip = (attr, label, on) => `<button class="chip ${on ? "is-active" : ""}" type="button" ${attr} aria-pressed="${on}">${label}</button>`;
  return {
    title: "Lernplan",
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Lernplan" }],
    html: `
      ${pageHead({ eyebrow: "Dein Lernplan", title: "Schwerpunkt &amp; Tempo", text: "Neues kommt nur aus deinem Schwerpunkt. Fällige Wiederholungen kommen weiter aus allem.", color: "#4f46e5" })}
      <div class="plan" style="--c:#4f46e5;">
        <article class="card plan-forecast" data-plan-forecast aria-live="polite">${forecastText(plan)}</article>
        <section class="card">
          <h2>Schwerpunkt</h2>
          <p class="hint">${plan.seit && plan.schwerpunkt.length ? `Seit ${new Date(`${plan.seit}T12:00:00`).toLocaleDateString("de-DE")}. ` : ""}Wähle eins oder mehrere, zum Beispiel für diese Woche. Ohne Auswahl kommt Neues aus allem.</p>
          <div class="plan-chips">${chip("data-focus-all", "Alles", !plan.schwerpunkt.length)}</div>
          ${[...groups]
            .map(([art, list]) => `<fieldset class="plan-group"><legend>${esc(art)}</legend><div class="plan-chips">${list.map((g) => chip(`data-focus-key="${esc(g.key)}"`, g.label, plan.schwerpunkt.includes(g.key))).join("")}</div></fieldset>`)
            .join("")}
        </section>
        <section class="card">
          <h2>Neues pro Tag</h2>
          ${stepper("neueKarten", "Neue Karten", 0, 100, 5)}
          ${stepper("neueFragen", "Neue Fragen", 0, 100, 5)}
          <p class="hint">Üblich sind ${NEW_CARDS_PER_DAY} Karten und ${NEW_QUESTIONS_PER_DAY} Fragen. 0 heißt: nur wiederholen.</p>
        </section>
        <section class="card">
          <h2>Aufholen nach einer Pause</h2>
          <p class="plan-text">Hat sich viel angesammelt, bekommst du jeden Tag nur eine machbare Menge, die ältesten und wichtigsten zuerst, und vorübergehend nichts Neues. Der Rest bleibt sichtbar fällig, nichts wird verschoben.</p>
          ${stepper("aufholMenge", "Menge pro Tag", 5, 200, 5)}
          <label class="plan-check"><input type="checkbox" data-plan-auto ${plan.aufholAuto ? "checked" : ""} /> <span>Nach mindestens ${CATCHUP_PAUSE_DAYS - 1} freien Tagen von selbst einschalten</span></label>
          <p class="hint">${
            s.catchUp
              ? `Läuft gerade. Noch fällig: ${s.dueTotal}. Heute geschafft: ${s.catchUp.fertig} von ${s.catchUp.menge}.`
              : `Gerade aus. Fällig: ${s.dueTotal}.`
          }</p>
          ${s.catchUp ? `<button class="btn btn-soft" type="button" data-plan-action="normal">Aufholen beenden</button>` : s.dueTotal > plan.aufholMenge ? `<button class="btn btn-soft" type="button" data-plan-action="aufholen">Jetzt in Ruhe aufholen</button>` : ""}
        </section>
        <a class="quick" href="#/ausgesetzt" style="--c:#475569;"><span class="quick-icon">${icon("stop")}</span><span class="quick-body"><small>Ausgesetzte Karten</small><strong>${pausedCount ? `${plural(pausedCount, "Karte", "Karten")} zum Zurückholen` : "Keine"}</strong></span><span class="tile-arrow">${icon("arrowRight")}</span></a>
      </div>`,
    mount(root) {
      const box = root.querySelector(".plan");
      const refresh = () => {
        box.querySelector("[data-plan-forecast]").innerHTML = forecastText(loadPlan());
        updateAppBadgeSoon();
      };
      const store = (input) => {
        const value = wholeNumber(input.value, Number(input.min), Number(input.max), null);
        if (value === null) return;
        savePlan({ [input.dataset.planNum]: value });
        refresh();
      };
      box.addEventListener("click", (event) => {
        const btn = event.target.closest("button");
        if (!btn) return;
        if (btn.dataset.stepFor) {
          const input = box.querySelector(`[data-plan-num="${btn.dataset.stepFor}"]`);
          input.value = Math.min(Number(input.max), Math.max(Number(input.min), (Number(input.value) || 0) + Number(btn.dataset.stepBy)));
          store(input);
        } else if (btn.dataset.focusKey || btn.dataset.focusAll !== undefined) {
          const now = loadPlan();
          const key = btn.dataset.focusKey;
          const list = !key ? [] : now.schwerpunkt.includes(key) ? now.schwerpunkt.filter((k) => k !== key) : [...now.schwerpunkt, key];
          savePlan({ schwerpunkt: list, seit: !list.length ? "" : now.schwerpunkt.length && now.seit ? now.seit : todayStr() });
          box.querySelectorAll("[data-focus-key], [data-focus-all]").forEach((b) => {
            const on = b.dataset.focusKey ? list.includes(b.dataset.focusKey) : !list.length;
            b.classList.toggle("is-active", on);
            b.setAttribute("aria-pressed", String(on));
          });
          refresh();
        }
      });
      box.addEventListener("input", (event) => {
        if (event.target.dataset.planNum) store(event.target);
      });
      box.addEventListener("change", (event) => {
        if (event.target.dataset.planNum) event.target.value = loadPlan()[event.target.dataset.planNum];
        if (event.target.dataset.planAuto !== undefined) savePlan({ aufholAuto: event.target.checked });
      });
    }
  };
}

function viewPaused() {
  const list = pausedEntries()
    .map(([id, e]) => ({ id, ...(isPlainObject(e) ? e : {}) }))
    .sort((a, b) => String(b.tag || "").localeCompare(String(a.tag || "")));
  const sub = (e) => [decodeText(e.quelle), isDay(e.tag) ? `ausgesetzt am ${new Date(`${e.tag}T12:00:00`).toLocaleDateString("de-DE")}` : ""].filter(Boolean).join(" · ");
  return {
    title: "Ausgesetzte Karten",
    back: "#/plan",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Lernplan", href: "#/plan" }, { label: "Ausgesetzt" }],
    html: `
      ${pageHead({ eyebrow: "Lernplan", title: "Ausgesetzte Karten", text: "Diese Karten kommen nicht mehr zum Lernen dran. Ihr Lernstand bleibt erhalten.", color: "#475569" })}
      ${
        list.length
          ? `<div class="card own-list paused-list"><ul>${list
              .map((e) => `<li><span><strong>${esc(decodeText(e.vorne) || "Karte")}</strong><small>${esc(sub(e))}</small></span><button class="btn btn-soft" type="button" data-unpause="${esc(e.id)}">Zurückholen</button></li>`)
              .join("")}</ul></div>`
          : `<div class="empty small">Keine Karte ausgesetzt. Beim Lernen findest du unter jeder Karte „Karte aussetzen“.</div>`
      }`,
    mount(root) {
      root.querySelectorAll("[data-unpause]").forEach((btn) =>
        btn.addEventListener("click", () => {
          unpause(btn.dataset.unpause);
          updateAppBadgeSoon();
          render();
          toast("Karte ist wieder dabei");
        })
      );
    }
  };
}

/* HTML-Text einer Karte zu reinem Text (ohne etwas auszuführen). */
function decodeText(html) {
  return new DOMParser().parseFromString(String(html || ""), "text/html").body.textContent.trim();
}

function viewToday() {
  const s = buildTodaySession();
  return {
    title: "Heute dran",
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Heute dran" }],
    html: `
      ${pageHead({
        eyebrow: "Tägliche Lernrunde",
        title: "Heute dran",
        text: s.catchUp
          ? `Nur Wiederholungen, in machbarer Menge. Ca. ${s.minutes} Minuten.`
          : `Fällige Wiederholungen aus allem und deine Fehler, dazu Neues ${s.plan.schwerpunkt.length ? `aus ${esc(focusName(s.plan.schwerpunkt))}` : "aus allen Themen"}. Ca. ${s.minutes} Minuten.`,
        color: "#2563eb"
      })}
      <section id="todayCards"></section>
      <section id="todayQuestions" hidden></section>
      <div id="todayNotes">${todayNotes(s)}</div>
      <a class="term-link today-plan" href="#/plan">${icon("chart")} Schwerpunkt und Tempo ändern ${icon("arrowRight")}</a>`,
    mount(root) {
      const cardsEl = root.querySelector("#todayCards");
      const questionsEl = root.querySelector("#todayQuestions");
      const both = s.cards.length && s.questions.length;
      let cardsDone = !s.cards.length;
      let quizMounted = false;
      /* Am Ende zählt der neue Stand, nicht der vom Anfang der Runde. */
      const finish = () => {
        setRun(false);
        root.querySelector("#todayNotes").innerHTML = todayNotes(buildTodaySession());
        checkBadgesSoon(true);
      };
      const show = (step) => {
        stopSpeaking();
        cardsEl.hidden = step !== "karten";
        questionsEl.hidden = step !== "fragen";
        window.scrollTo(0, 0);
        if (step === "fragen" && !quizMounted) {
          quizMounted = true;
          mountQuiz(questionsEl, s.questions, {
            color: "#2563eb",
            run: { close: "#/", step: () => show("karten"), menu: s.cards.length ? [["run-step", "Zu den Karten"]] : [] },
            onFinish: ({ extra }) => {
              finish();
              if (extra && !cardsDone) {
                extra.innerHTML = `<button class="btn btn-soft" type="button">Weiter mit den Karten ${icon("arrowRight")}</button>`;
                extra.firstElementChild.addEventListener("click", () => {
                  setRun(true);
                  show("karten");
                });
              }
            }
          });
        }
      };
      const summary = { close: "#/", step: () => show("fragen"), menu: both ? [["run-step", "Zu den Fragen"]] : [] };
      mountDeck(cardsEl, s.cards, {
        session: true,
        color: "#2563eb",
        run: summary,
        onDone: () => {
          cardsDone = true;
          if (!s.questions.length) return finish();
          cardsEl.insertAdjacentHTML(
            "beforeend",
            `<div class="run-dock"><button class="btn btn-primary btn-wide" type="button" data-go-questions>Weiter zu den Fragen ${icon("arrowRight")}</button></div>`
          );
          cardsEl.querySelector("[data-go-questions]").addEventListener("click", () => show("fragen"));
        }
      });
      if (!s.cards.length && s.questions.length) show("fragen");
    }
  };
}

/* ==========================================================================
   Router
   ========================================================================== */

function currentRoute(hash = location.hash) {
  return hash
    .replace(/^#\/?/, "")
    .split("/")
    .filter(Boolean)
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch (error) {
        return part; /* von Hand getippt, z. B. „100%“ */
      }
    });
}

let lastHash = "";
/* Für welchen Tag die Seite zuletzt gezeichnet wurde (App über Nacht im Hintergrund). */
let renderedDay = "";

/* Seiten, die auch von „Sichern & Einstellungen“ aus geöffnet werden, führen dann dorthin zurück. */
const SETTINGS_HASH = "#/einstellungen";
let settingsTarget = "";

/* Wohin eine Adresse aus älteren Versionen heute führt, sonst "". */
function movedTo([area, part, sub]) {
  if (area === "statistik" && part === "sicherung") return SETTINGS_HASH;
  if (area === "verknuepfung" && !part) return "#/begriffe";
  if (area === "rundum" && part === "spickzettel") return { begriffe: "#/begriffe", anleitungen: "#/formeln/anleitungen" }[sub] || "#/formeln";
  if (area === "begriffe" && part) {
    const concept = sub && lookup().zuEintrag(sub);
    if (concept) return lookup().seite(concept);
    if (!glossaryFilterInfo(part) || (part === "alle" && !sub)) return "#/begriffe";
    if (sub && (glossaryFilterInfo(part).gebiet || !["lernen", "training"].includes(sub))) return `#/begriffe/${encodeURIComponent(part)}`;
  }
  return "";
}

function render() {
  let route = currentRoute();
  /* Alte Adresse, z. B. aus einem Lesezeichen: erst umschreiben, damit alles Weitere die neue sieht. */
  const moved = movedTo(route);
  if (moved) {
    if (searchReturn && searchReturn.target === location.hash) searchReturn.target = moved;
    try {
      history.replaceState(history.state, "", moved);
    } catch (error) {
      /* Safari begrenzt schnelle Wechsel, die Seite selbst stimmt trotzdem */
    }
    route = currentRoute(moved);
  }
  const from = lastHash;
  if (from === SETTINGS_HASH && location.hash !== from) settingsTarget = location.hash;
  else if (location.hash !== settingsTarget) settingsTarget = "";
  lastHash = location.hash;
  renderedDay = todayStr();
  updateModulWeg(route);
  let view;

  try {
    if (!route.length) view = viewHome();
    else if (route[0] === "weiterbildung") view = viewWeiterbildung(route.slice(1));
    else if (route[0] === "thema") view = viewThema(route[1], route[2]);
    else if (route[0] === "rundum") view = viewRundum(route[1], route[2]);
    else if (route[0] === "fehler") view = viewMistakes();
    else if (route[0] === "suche") view = viewSearch(route[1] || "");
    else if (route[0] === "statistik") view = viewStats();
    else if (route[0] === "einstellungen") view = viewSettings();
    else if (route[0] === "heute") view = viewToday();
    else if (route[0] === "plan") view = viewPlan();
    else if (route[0] === "ausgesetzt") view = viewPaused();
    else if (route[0] === "lernen") view = viewLearn();
    else if (route[0] === "anwenden") view = viewApply();
    else if (route[0] === "nachschlagen") view = viewLookup();
    else if (route[0] === "neuigkeiten") view = viewNews();
    else if (route[0] === "eigene") view = viewOwn();
    else if (route[0] === "fokus") view = viewFocus();
    else if (route[0] === "vortest") view = viewPretest(route[1], route[2]);
    else if (route[0] === "begriffe") view = viewGlossary(route[1] || "alle", route[2] || "");
    else if (route[0] === "formeln") view = viewRundumSpick(route[1] || "formeln");
    else {
      const plugin = PLUGINS.find((p) => p.route === route[0] && p.view);
      view = plugin ? plugin.view(route.slice(1)) : viewNotFound();
    }
  } catch (error) {
    console.error(error);
    view = {
      crumbs: [],
      back: "#/",
      html: `<div class="empty"><h1>Da ist etwas schiefgelaufen.</h1><p>${esc(error.message)}</p></div>`
    };
  }

  view = view || viewNotFound();
  /* „Zurück“ führt zum Bereich der Leiste, in dem die Seite liegt. */
  const tab = navTab(route);
  const isTabPage = !route.length || location.hash.replace(/\/$/, "") === tab.href;
  if (route.length && isTabPage) view = { ...view, back: null };
  else if (view.back === "#/") view = { ...view, back: tab.href };
  if (view.back && (view.crumbs || []).length > 1 && view.crumbs[0].href === "#/") {
    view = { ...view, crumbs: [{ label: tab.label, href: tab.href }, ...view.crumbs.slice(1)] };
  }
  if (settingsTarget && ["plan", "ausgesetzt"].includes(route[0])) view = { ...view, back: SETTINGS_HASH, backLabel: "Sichern & Einstellungen" };
  /* Von der Seite eines Begriffs geht es zurück in die Liste, aus der man kam. */
  if (route[0] !== "verknuepfung") termReturn = null;
  const viaList = termReturn && !route[2];
  if (viaList) view = { ...view, back: termReturn.hash, backLabel: termReturn.label };
  /* Wer aus einem Suchtreffer kommt, geht zurück zur Suche. */
  if (isTabPage || location.hash === "#/suche") searchReturn = null;
  else if (searchReturn && location.hash === searchReturn.target) view = { ...view, back: searchReturn.hash, backLabel: "Suche" };
  /* Wer aus dem Lernweg eines Moduls kommt, findet dorthin zurück. */
  const viaModule = wegModul(route);
  if (viaModule) {
    const deeper = viaList || (route.length > 2 && (route[0] !== "rundum" || route[2] === "karten"));
    view = { ...view, ...(deeper ? {} : { back: moduleHref(viaModule), backLabel: `Modul ${viaModule.id}` }), html: wegBar(viaModule) + view.html };
  }
  navEl.querySelectorAll("[data-nav]").forEach((a) => {
    const on = a.dataset.nav === tab.key;
    a.classList.toggle("is-active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  const isLearningPage = (route[0] === "weiterbildung" && route[1] === "modul") || (route[0] === "thema" && route[2]);
  if (isLearningPage && view.title && view.title !== "Nicht gefunden") {
    saveJSON(LAST_KEY, { hash: location.hash, label: view.title, sub: view.lastSub || "" });
  }
  if (route[0] === "werkstatt" && route[2]) {
    saveJSON(LAST_PRACTICE_KEY, { id: route[1], hash: location.hash, label: String(view.title || "").split(":")[0], stufe: route[2] });
  }
  renderChrome(view);
  setRun(false);
  badgeSay = false;
  checkBadgesSoon(isTabPage);
  updateFocusUI();
  closeOverlay();
  stopSpeaking();
  const crumbs = view.crumbs || [];
  const backLabel = view.backLabel || (crumbs.length >= 2 ? crumbs[crumbs.length - 2].label : "Start");
  appEl.innerHTML =
    view.html +
    (view.back ? `<a class="page-back" href="${view.back}">${icon("arrowLeft")} Zurück zu ${esc(backLabel)}</a>` : "");
  appEl.classList.remove("is-entering");
  void appEl.offsetWidth;
  appEl.classList.add("is-entering");
  if (typeof view.mount === "function") view.mount(appEl);
  /* Fokus an den Seitenanfang, damit Tastatur und Bildschirmleser nicht im Leeren stehen (außer die Seite setzt ihn selbst). */
  if (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected) {
    focusQuietly([...appEl.querySelectorAll("h1, .question h3, .flip")].find((x) => x.offsetParent !== null));
  }
  document.title = view.title ? `${view.title} · Lernwelt` : "Lernwelt";
  announce(view.title || "Start");
  window.scrollTo(0, 0);
  if (typeof view.after === "function") view.after(from, appEl);
}

function renderChrome(view) {
  const crumbs = view.crumbs || [];
  backEl.hidden = !view.back;
  backEl.href = view.back || "#/";
  crumbsEl.innerHTML = crumbs.length
    ? crumbs
        .map((c, i) =>
          i === crumbs.length - 1
            ? `<span class="crumb is-current">${esc(c.label)}</span>`
            : `<a class="crumb" href="${c.href}">${esc(c.label)}</a>`
        )
        .join('<span class="crumb-sep">/</span>')
    : `<span class="brand">${icon("sparkle")} Lernwelt</span>`;
}

function viewNotFound() {
  return {
    title: "Nicht gefunden",
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Nicht gefunden" }],
    html: `<div class="empty"><h1>Diese Seite gibt es nicht.</h1><p><a href="#/">Zur Startseite</a></p></div>`
  };
}

/* ---------- Gemeinsame Bausteine ---------- */

function tile({ href, title, text, meta, iconName, color }) {
  const c = color || "#2563eb";
  return `
    <a class="tile" href="${href}" style="--c:${c}; --c-soft:${hexToSoft(c)};">
      <span class="tile-icon">${icon(iconName)}</span>
      <span class="tile-body">
        <strong>${esc(title)}</strong>
        ${text ? `<span class="tile-text">${esc(text)}</span>` : ""}
        ${meta ? `<span class="tile-meta">${esc(meta)}</span>` : ""}
      </span>
      <span class="tile-arrow">${icon("arrowRight")}</span>
    </a>`;
}

function pageHead({ eyebrow, title, text, color, aside = "" }) {
  return `
    <header class="page-head" style="--c:${color || "#2563eb"}; --c-soft:${hexToSoft(color || "#2563eb")};">
      <div>
        ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ""}
        <h1>${title}</h1>
        ${text ? `<p class="lead">${text}</p>` : ""}
      </div>
      ${aside}
    </header>`;
}

/* ==========================================================================
   Startseite
   ========================================================================== */

function homeContinue() {
  const row = (href, label, sub, iconName, color) => `
    <a class="quick" href="${esc(href)}" style="--c:${color};">
      <span class="quick-icon">${icon(iconName)}</span>
      <span class="quick-body"><strong>${esc(label)}</strong><small>${esc(sub)}</small></span>
      <span class="tile-arrow">${icon("arrowRight")}</span>
    </a>`;
  const list = [];
  const last = loadJSON(LAST_KEY, null);
  const lastId = last && (/^#\/weiterbildung\/modul\/(\d+)/.exec(last.hash) || [])[1];
  const lastModule = lastId && wbModules.find((m) => m.id === Number(lastId));
  if (lastModule) {
    const weg = lernweg(lastModule);
    list.push(row(moduleHref(lastModule), decodeText(lastModule.topic), weg.next ? `${weg.label} · ${weg.next.titel}` : weg.label, "book", lastModule.color));
  } else if (last && last.hash && !lastId && !String(last.hash).startsWith("#/rundum")) list.push(row(last.hash, String(last.label).replace("Begriffe A–Z", "Begriffe"), last.sub || "Zuletzt gelernt", "book", "#2563eb"));
  const practice = loadJSON(LAST_PRACTICE_KEY, null);
  if (practice && practice.hash && practice.label) {
    const tries = (((loadJSON("lernapp-werkstatt", {}) || {}).a || {})[practice.id] || {}).v || [];
    if (!tries.length || tries.some((v) => !v.ende)) list.push(row(practice.hash, practice.label, `Werkstatt · Stufe ${practice.stufe} von 3`, "pencil", "#c2410c"));
  }
  return list.length ? `<h2 class="section-title">Weitermachen</h2><div class="quick-row">${list.join("")}</div>` : "";
}

/* Höchstens ein Hinweis zur selben Zeit: Sichern vor Fehlern. */
function homeHint() {
  const backup = backupReminder();
  if (backup) return backup;
  const open = mistakeEntries().filter((e) => !mistakeRightToday(questionId(e.q))).length;
  if (!open) return "";
  return `
    <a class="quick" href="#/fehler" style="--c:#c2410c;">
      <span class="quick-icon">${icon("target")}</span>
      <span class="quick-body"><strong>${plural(open, "Fehler", "Fehler")} wiederholen</strong><small>Meine Fehler</small></span>
      <span class="tile-arrow">${icon("arrowRight")}</span>
    </a>`;
}

function viewHome() {
  const s = buildTodaySession();
  const act = loadJSON(ACTIVITY_KEY, {});
  const streak = currentStreak(act);
  const isNew = !Object.keys(srs).length && !activityTotal(act);
  const open = s.cards.length + s.questions.length;
  const intro = isNew
    ? "Kurze Lernrunden für Online-Marketing. Jeden Tag ein paar Minuten, die App merkt sich, was wann wieder drankommt."
    : s.catchUp && open
      ? "Nach der Pause holen wir in kleinen Portionen auf."
      : "";

  return {
    title: "",
    crumbs: [],
    back: null,
    html: `
      <section class="home-intro">
        <p class="eyebrow">${streak ? `${plural(streak, "Tag", "Tage")} in Folge` : "Meine Lernwelt"}</p>
        <h1>${isNew ? "Willkommen in der Lernwelt" : open ? `Heute: ca. ${plural(s.minutes, "Minute", "Minuten")}` : "Für heute geschafft"}</h1>
        ${intro ? `<p class="home-text">${intro}</p>` : ""}
      </section>
      ${todayCta(s)}
      <form class="search-box" id="homeSearch" role="search">
        ${icon("search")}
        <input type="search" aria-label="Nachschlagen" placeholder="Nachschlagen, z. B. ROAS" autocomplete="off" enterkeyhint="search" />
      </form>
      ${homeContinue()}
      ${homeHint()}
      ${isNew ? `<p class="home-text">Lieber selbst aussuchen? Unter <a href="#/lernen">Lernen</a> findest du alle Module und Themen.</p>` : ""}
      ${versionFooter()}`,
    mount(root) {
      root.querySelector("#homeSearch").addEventListener("submit", (event) => {
        event.preventDefault();
        const q = event.currentTarget.querySelector("input").value.trim();
        location.hash = q ? `#/suche/${encodeURIComponent(q)}` : "#/suche";
      });
      const later = root.querySelector("[data-backup-later]");
      if (later)
        later.addEventListener("click", () => {
          saveDevice({ hinweisAb: addDays(BACKUP_REMIND_DAYS) });
          later.closest(".backup-hint").remove();
        });
    }
  };
}

/* ==========================================================================
   Bereiche der Leiste unten
   ========================================================================== */

const NAV_TABS = [
  { key: "start", href: "#/", label: "Start", iconName: "home", routes: ["heute"] },
  { key: "lernen", href: "#/lernen", label: "Lernen", iconName: "book", routes: ["lernen", "weiterbildung", "thema", "eigene", "vortest", "plan", "ausgesetzt"] },
  { key: "anwenden", href: "#/anwenden", label: "Anwenden", iconName: "pencil", routes: ["anwenden"] },
  { key: "nachschlagen", href: "#/nachschlagen", label: "Nachschlagen", iconName: "search", routes: ["nachschlagen", "rundum", "begriffe", "verknuepfung", "formeln", "suche"] },
  { key: "fortschritt", href: "#/statistik", label: "Fortschritt", iconName: "chart", routes: ["statistik", "einstellungen", "fokus", "neuigkeiten", "fehler"] }
];
ICONS.home = '<path d="m3 11 9-8 9 8"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>';

function navTab(route) {
  const key = route[0] === "rundum" && ["test", "ganzes"].includes(route[1]) ? "lernen" : route[0] || "";
  return (
    NAV_TABS.find((t) => t.routes.includes(key)) ||
    (key && PLUGINS.some((p) => p.route === key) ? NAV_TABS.find((t) => t.key === "anwenden") : NAV_TABS[0])
  );
}

const navEl = document.createElement("nav");
navEl.className = "bottom-nav";
navEl.setAttribute("aria-label", "Hauptbereiche");
navEl.innerHTML = `<div class="bottom-nav-inner">${NAV_TABS.map((t) => `<a href="${t.href}" data-nav="${t.key}">${icon(t.iconName)}<span>${t.label}</span></a>`).join("")}</div>`;
document.body.appendChild(navEl);

/* Leiste wegblenden, solange am Touchgerät getippt wird: Sie soll weder Notizfeld noch Tastatur im Weg sein. */
const NO_KEYBOARD = ["checkbox", "radio", "range", "file", "button", "submit", "color"];
const isTypingField = (el) => !!el && (el.tagName === "TEXTAREA" || el.isContentEditable || (el.tagName === "INPUT" && !NO_KEYBOARD.includes(el.type)));
let typingTimer = null;
/* Nur Felder, die wirklich angetippt oder beschrieben wurden. Setzt die App den Fokus selbst
   (Suche), bleibt die Tastatur auf dem iPhone zu und die Leiste muss sichtbar bleiben. */
let touchedField = null;
function updateTyping() {
  const el = document.activeElement;
  if (el === touchedField && isTypingField(el) && window.matchMedia("(pointer: coarse)").matches) {
    clearTimeout(typingTimer);
    typingTimer = null;
    document.body.classList.add("is-typing");
  } else if (!typingTimer && document.body.classList.contains("is-typing")) {
    /* Kurz warten, damit die Leiste nicht unter dem Finger auftaucht, der gerade einen Knopf drückt. */
    typingTimer = setTimeout(() => {
      typingTimer = null;
      document.body.classList.remove("is-typing");
    }, 300);
  }
}
function touchField(event) {
  const label = event.target.closest && event.target.closest("label");
  const el = isTypingField(event.target) ? event.target : label && label.control;
  if (isTypingField(el)) touchedField = el;
  updateTyping();
}
document.addEventListener("pointerdown", touchField);
document.addEventListener("input", touchField);
document.addEventListener("focusin", updateTyping);
document.addEventListener("focusout", () => setTimeout(updateTyping, 0));
/* Verschwindet ein Feld beim Neuzeichnen, kommt nicht immer ein focusout. */
new MutationObserver(updateTyping).observe(appEl, { childList: true, subtree: true });

function rowLink({ href, title, text, iconName, color, dot = "" }) {
  return `
    <a class="module-tile" href="${href}" style="--c:${color}; --c-soft:${hexToSoft(color)};">
      ${dot}
      <span class="module-num">${icon(iconName)}</span>
      <span class="module-info"><strong>${esc(title)}</strong>${text ? `<span>${esc(text)}</span>` : ""}</span>
      <span class="tile-arrow">${icon("arrowRight")}</span>
    </a>`;
}

function viewLearn() {
  const questions = wbModules.reduce((sum, m) => sum + m.questions.length, 0);
  const cards = wbModules.reduce((sum, m) => sum + m.flashcards.length, 0);
  const health = new Map(allGroupHealth().map((r) => [r.group, r.health]));
  return {
    title: "Lernen",
    crumbs: [{ label: "Lernen" }],
    html: `
      ${pageHead({ eyebrow: "Lernen", title: "Was möchtest du lernen?", color: "#2563eb" })}
      <div class="quick-row">${planStrip()}</div>
      <h2 class="section-title">Weiterbildung</h2>
      <div class="tile-grid">
        ${tile({ href: "#/weiterbildung", title: WEITERBILDUNG.titel, text: "Zufallsmodus, Prüfung und alle Module", meta: `${questions} Fragen · ${cards} Karten`, iconName: "book", color: WEITERBILDUNG.farbe })}
        ${tile({ href: "#/weiterbildung/module", title: "Module", text: "Direkt zur Modulübersicht", meta: `${learnedCount()} von ${wbModules.length} gelernt`, iconName: "grid", color: WEITERBILDUNG.farbe })}
      </div>
      <h2 class="section-title spaced">Themen</h2>
      <div class="module-grid">${themen
        .map((t) =>
          rowLink({
            href: `#/thema/${encodeURIComponent(t.id)}`,
            title: t.titel,
            text: t.untertitel || "",
            iconName: "sparkle",
            color: t.farbe || "#0f766e",
            dot: health.has(t.titel) ? healthDot(health.get(t.titel)) : ""
          })
        )
        .join("")}</div>
      ${
        RUNDUM.length
          ? `<h2 class="section-title spaced">Über alle Fachgebiete</h2>
      <div class="module-grid">
        ${rowLink({ href: "#/rundum/ganzes", title: "Das große Ganze", text: "Wie alle Fachgebiete zusammenarbeiten", iconName: "grid", color: "#0f766e" })}
        ${rowLink({ href: "#/rundum/test", title: "Master-Test", text: rundumTestStand() ? `Zuletzt ${rundumTestStand().richtig} von ${rundumTestStand().gesamt} richtig` : "Fragen quer durch alle Fachgebiete", iconName: "award", color: "#4d5b9e" })}
      </div>`
          : ""
      }
      <h2 class="section-title spaced">Eigenes</h2>
      <div class="module-grid">
        ${rowLink({ href: "#/eigene", title: "Meine Karten", text: plural(ownCards().length, "eigene Karte", "eigene Karten"), iconName: "pencil", color: "#0f766e" })}
      </div>`
  };
}

function viewApply() {
  const tiles = pluginCall("home");
  return {
    title: "Anwenden",
    crumbs: [{ label: "Anwenden" }],
    html: `
      ${pageHead({ eyebrow: "Anwenden & üben", title: "Vom Wissen zum Können", color: "#c2410c" })}
      ${tiles.length ? `<div class="tile-grid nav-tiles">${tiles.map(tile).join("")}</div>` : `<div class="empty small">Hier gibt es noch keine Bereiche.</div>`}`
  };
}

function viewLookup() {
  return {
    title: "Nachschlagen",
    crumbs: [{ label: "Nachschlagen" }],
    html: `
      ${pageHead({ eyebrow: "Nachschlagen", title: "Was suchst du?", color: "#0f766e" })}
      <form class="search-box" id="lookupForm" role="search">
        ${icon("search")}
        <input id="lookupInput" type="search" aria-label="Alles durchsuchen" placeholder="Alles durchsuchen …" autocomplete="off" enterkeyhint="search" />
      </form>
      <div class="tile-grid nav-tiles">
        ${tile({ href: "#/rundum", title: "Fachgebiete", text: "Von Strategie bis KI: erklärt mit Grafiken und Anleitungen", meta: `${RUNDUM.length} Fachgebiete`, iconName: "mindmap", color: "#0f766e" })}
        ${tile({ href: "#/begriffe", title: "Begriffe", text: "Jeder Fachbegriff mit Erklärung, Grafik, Karten und Fragen", meta: plural(termRows("alle").length, "Begriff", "Begriffe"), iconName: "book", color: "#2563eb" })}
        ${tile({ href: "#/formeln", title: "Formeln & Anleitungen", text: "Kennzahlen berechnen, Schritt für Schritt vorgehen", meta: "Filterbar", iconName: "report", color: "#7c3aed" })}
        ${tile({ href: "#/begriffe/gemerkt", title: "Gemerkt", text: "Deine Begriffe mit Stern", meta: plural(termRows("gemerkt").length, "Begriff", "Begriffe"), iconName: "target", color: "#b45309" })}
      </div>`,
    mount(root) {
      root.querySelector("#lookupForm").addEventListener("submit", (event) => {
        event.preventDefault();
        const q = root.querySelector("#lookupInput").value.trim();
        location.hash = q ? `#/suche/${encodeURIComponent(q)}` : "#/suche";
      });
    }
  };
}

/* ==========================================================================
   Weiterbildung 2025 Ecomex
   ========================================================================== */

function wbCrumbs(...extra) {
  return [{ label: "Start", href: "#/" }, { label: WEITERBILDUNG.titel, href: "#/weiterbildung" }, ...extra];
}

function viewWeiterbildung(rest) {
  const [section, id, tab] = rest;
  if (!section) return viewWbHub();
  if (section === "module") return viewWbModules();
  if (section === "modul") return viewWbModule(Number(id), tab || "");
  if (section === "zufall") return viewWbRandom();
  if (section === "pruefung") return viewWbExam();
  return viewNotFound();
}

function viewWbHub() {
  const questionTotal = wbModules.reduce((sum, m) => sum + m.questions.length, 0);
  const cardTotal = wbModules.reduce((sum, m) => sum + m.flashcards.length, 0);
  const stats = [
    [wbModules.length, "Module"],
    [questionTotal, "Fragen"],
    [cardTotal, "Karteikarten"],
    [`${learnedCount()}/${wbModules.length}`, "gelernt"]
  ]
    .map(([n, l]) => `<div class="stat"><strong>${n}</strong><span>${l}</span></div>`)
    .join("");

  return {
    title: WEITERBILDUNG.titel,
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: WEITERBILDUNG.titel }],
    html: `
      ${pageHead({
        eyebrow: WEITERBILDUNG.untertitel,
        title: WEITERBILDUNG.titel,
        text: "Lerne Modul für Modul oder teste dich quer durch alle Themen.",
        color: WEITERBILDUNG.farbe
      })}
      <div class="stats">${stats}</div>
      <div class="tile-grid">
        ${tile({ href: "#/weiterbildung/module", title: "Module", text: "Je Modul ein Lernweg: verstehen, merken, prüfen, anwenden", meta: plural(wbModules.length, "Modul", "Module"), iconName: "grid", color: "#2563eb" })}
        ${tile({ href: "#/weiterbildung/zufall", title: "Zufallsmodus", text: `${RANDOM_QUESTION_COUNT} Fragen und ${RANDOM_CARD_COUNT} Karten aus allen Modulen`, meta: "Gemischt wiederholen", iconName: "shuffle", color: "#7c3aed" })}
        ${tile({ href: "#/begriffe/wb", title: "Begriffe", text: "Alle Fachbegriffe der Module zum Nachschlagen und Lernen", meta: plural(termRows("wb").length, "Begriff", "Begriffe"), iconName: "book", color: "#0f766e" })}
        ${tile({ href: "#/weiterbildung/pruefung", title: "Prüfungsmodus", text: `${EXAM_QUESTION_COUNT} Fragen, bestanden ab ${EXAM_PASS_PERCENTAGE} %`, meta: "Mit Fehleranalyse", iconName: "award", color: "#0f766e" })}
      </div>`
  };
}

function viewWbModules() {
  const healthByGroup = new Map(allGroupHealth().map((r) => [r.group, r]));
  let learned = 0;
  const cards = wbModules
    .map((m) => {
      const weg = lernweg(m);
      const done = isLearned(m, weg);
      if (done) learned += 1;
      const stand = weg.next ? `${weg.label} · ${weg.next.titel}` : weg.label;
      return `
        <a class="module-tile ${done ? "is-done" : ""}" href="#/weiterbildung/modul/${m.id}" style="--c:${m.color}; --c-soft:${m.softColor};">
          ${healthDot((healthByGroup.get(m.title) || {}).health || { status: "grau", label: "" })}
          <span class="module-num">${m.id}</span>
          <span class="module-info">
            <strong>${m.topic}</strong>
            <span>${learnedModules.has(m.id) && !weg.complete ? "Als gelernt markiert · " : ""}${stand}</span>
            <span class="weg-mini" aria-hidden="true"><span style="width:${Math.round((weg.done / weg.total) * 100)}%"></span></span>
          </span>
          ${done ? `<span class="module-done" title="Gelernt">${icon("check")}</span>` : `<span class="tile-arrow">${icon("arrowRight")}</span>`}
        </a>`;
    })
    .join("");

  return {
    title: "Module",
    back: "#/weiterbildung",
    crumbs: wbCrumbs({ label: "Module" }),
    html: `
      ${pageHead({ eyebrow: WEITERBILDUNG.titel, title: "Module", text: `${learned} von ${wbModules.length} Modulen gelernt.`, color: WEITERBILDUNG.farbe })}
      <div class="module-grid">${cards}</div>`
  };
}

/* ---------- Lernweg eines Moduls: Verstehen, Begriffe merken, Wissen prüfen, Anwenden ----------
   Der Stand wird nie eigens gespeichert, er ergibt sich aus dem Lernstand (Regeln: PROJEKT-NOTIZEN.md).
   Nur fachlich passende Aufgaben: w = Werkstatt, f = Fallstudie. Ohne Eintrag endet der Weg bei Schritt 3.
   Die erste Aufgabe ist der Vorschlag, eine davon genügt. */

const MODUL_ANWENDEN = {
  1: ["w:positionierung", "w:smart-ziel", "w:journey-map", "f:funnel-leck"],
  2: ["w:landingpage", "f:abtest"],
  3: ["f:ki-urteil"],
  4: ["w:content-briefing", "w:redaktionsplan"],
  5: ["w:social-keywords", "w:redaktionsplan", "f:likes"],
  6: ["w:seo-keywords", "w:title-meta", "f:kannibal", "f:relaunch", "f:ki-suche"],
  7: ["w:welcome-strecke", "f:newsletter"],
  8: ["w:suchanzeige", "f:klicks"],
  9: ["w:ab-test"],
  10: ["f:warenkorb", "f:abtest"],
  11: ["f:amazon"],
  12: ["f:relaunch"],
  13: ["w:landingpage", "w:title-meta"],
  15: ["w:reel-skript"],
  16: ["w:ab-test", "f:ga4", "f:abtest"],
  17: ["f:scope"],
  18: ["w:prompt", "f:ki-urteil"]
};
const WEG_ZIEL = 0.8;
const WEG_RUNDE = 10;
const coreCache = new Map();
const moduleQuestionCache = new Map();

const moduleHref = (m, rest = "") => `#/weiterbildung/modul/${m.id}${rest ? `/${rest}` : ""}`;

/* Kernkarten: die Glossarbegriffe des Moduls. Gibt es im Modul schon eine Karte mit derselben
   Vorderseite, wird diese genommen, damit nichts doppelt gelernt wird. */
function coreCards(m) {
  if (!coreCache.has(m.id)) {
    const byFront = new Map();
    m.flashcards.forEach((c) => {
      const key = foldText(c.front).trim();
      if (!byFront.has(key)) byFront.set(key, c);
    });
    coreCache.set(
      m.id,
      glossaryEntries()
        .filter((e) => e.gruppe === `wb-${m.id}`)
        .map((e) => {
          const term = { ...termToCard(e), gruppe: e.gruppe };
          const own = byFront.get(foldText(term.front).trim());
          const card = own ? { front: own.front, back: own.back } : term;
          return { card, own: !!own, id: cardId(card), ids: [cardId(card), cardId(term)] };
        })
    );
  }
  return coreCache.get(m.id);
}

/* Alle Begriffe als Karte, einmal berechnet. Gelernte laufen in „Heute dran“ mit (allCards). */
let termCardCache = null;
function termCards() {
  if (!termCardCache) {
    termCardCache = glossaryEntries().map((e) => {
      const card = { ...termToCard(e), gruppe: e.gruppe };
      return { card, id: cardId(card) };
    });
  }
  return termCardCache;
}

/* Begriff und gleichnamige Modulkarte teilen sich den Lernstand, wie in den Kernkarten schon angenommen.
   Es wird nichts gespeichert, nur beim Lesen verbunden (wie antworten/karten.js). Läuft einmal beim Start. */
function linkCoreTwins() {
  wbModules.forEach((m) =>
    coreCards(m).forEach((c) => {
      const [card, term] = c.ids;
      if (!c.own || card === term) return;
      const a = cardGroups.get(card);
      const b = cardGroups.get(term);
      if (a && b) return;
      if (a) {
        a.push(term);
        cardGroups.set(term, a);
      } else if (b) {
        b.push(card);
        cardGroups.set(card, b);
      } else {
        const g = [card, term];
        cardGroups.set(card, g);
        cardGroups.set(term, g);
      }
    })
  );
}

function coreStand(m) {
  const paused = loadPaused();
  const list = coreCards(m).filter((c) => !paused[c.id]);
  const open = list.filter((c) => !c.ids.some(isKnown));
  return { total: list.length, known: list.length - open.length, need: Math.ceil(list.length * WEG_ZIEL), open, list };
}

/* Eine Runde: bis zu fünf wacklige, dann neue Kernkarten. Am Schluss aufgefüllt mit fälligen. */
function coreRound(m) {
  const s = coreStand(m);
  const seen = shuffle(s.open.filter((c) => srsOf(c.id)));
  const fresh = shuffle(s.open.filter((c) => !srsOf(c.id)));
  const due = shuffle(s.list.filter((c) => !s.open.includes(c) && isDueReview(c.id)));
  return [...seen.slice(0, 5), ...fresh, ...seen.slice(5), ...due].slice(0, WEG_RUNDE).map((c) => ({ ...c.card, label: "" }));
}

function moduleQuestions(m) {
  if (!moduleQuestionCache.has(m.id)) {
    moduleQuestionCache.set(
      m.id,
      uniqueBy(
        m.questions
          .map(normalizeQuestion)
          .filter((q) => q && q.type !== "open")
          .map((q) => ({ q, id: questionId(q) })),
        (x) => x.id
      )
    );
  }
  return moduleQuestionCache.get(m.id);
}

/* Richtig = beantwortet und nicht unter „Meine Fehler“, oder dort schon wieder richtig. */
function quizStand(m) {
  const list = moduleQuestions(m);
  const right = list.filter(({ id }) => srs[id] && (!mistakes.includes(id) || mistakeProgress(id) > 0));
  return { total: list.length, right: right.length, need: Math.ceil(list.length * WEG_ZIEL), list, rightList: right };
}

/* Zehn Fragen: bis zu fünf falsche, dann ungesehene. Am Schluss aufgefüllt mit fälligen und wackligen. */
function quizRound(m) {
  const s = quizStand(m);
  const rest = s.list.filter((x) => !s.rightList.includes(x));
  const wrong = shuffle(rest.filter((x) => mistakes.includes(x.id)));
  const fresh = shuffle(rest.filter((x) => !mistakes.includes(x.id)));
  const again = shuffle(s.rightList).sort((a, b) => isDueReview(b.id) - isDueReview(a.id) || srs[a.id].box - srs[b.id].box);
  return shuffle([...wrong.slice(0, 5), ...fresh, ...wrong.slice(5), ...again].slice(0, WEG_RUNDE));
}

function applyOptions(m) {
  return (MODUL_ANWENDEN[m.id] || [])
    .map((key) => {
      const p = PLUGINS.find((x) => x.id === (key[0] === "w" ? "werkstatt" : "faelle"));
      const info = p && p.uebung ? p.uebung(key.slice(2)) : null;
      return info && { ...info, art: key[0] === "w" ? "Werkstatt" : "Fallstudie" };
    })
    .filter(Boolean);
}

function lernweg(m) {
  ensureSrsMigrated();
  const areas = RUNDUM.filter((b) => b.modul === m.id);
  const unread = areas.filter((b) => rundumTage(b.id) === null);
  const core = coreStand(m);
  const quiz = quizStand(m);
  const options = applyOptions(m);
  const solved = options.find((o) => o.fertig);
  const current = solved || options.find((o) => o.begonnen) || options[0];
  const graphics = areas.reduce((n, b) => n + b.bloecke.length, 0);
  const names = areas.map((b) => b.titel).join(" und ");
  const quizBegun = quiz.list.some((x) => srs[x.id]);
  const steps = [
    areas.length && {
      titel: "Verstehen",
      done: !unread.length,
      begun: unread.length < areas.length,
      href: `#/rundum/${(unread[0] || areas[0]).id}`,
      text: !unread.length
        ? `${names} gelesen`
        : unread.length < areas.length
          ? `${areas.length - unread.length} von ${areas.length} Fachgebieten gelesen, weiter: ${unread[0].titel}`
          : `${plural(graphics, "Grafik", "Grafiken")} und Anleitung: ${names}`
    },
    {
      titel: "Begriffe merken",
      done: core.known >= core.need,
      begun: core.list.some((c) => c.ids.some((id) => srs[id] || knownCards.has(id))),
      href: moduleHref(m, "begriffe"),
      text: `${plural(core.total, "Kernkarte", "Kernkarten")} · ${core.known} gewusst`
    },
    {
      titel: "Wissen prüfen",
      done: quiz.right >= quiz.need,
      begun: quizBegun,
      href: moduleHref(m, "pruefen"),
      text: quizBegun
        ? `${quiz.right} von ${quiz.total} Fragen richtig`
        : `Quiz mit ${plural(quiz.total, "Frage", "Fragen")}, ${Math.min(WEG_RUNDE, quiz.total)} pro Runde`
    },
    current && {
      titel: "Anwenden",
      done: !!solved,
      begun: options.some((o) => o.begonnen),
      href: current.href,
      text: `${current.art}: ${current.titel}`
    }
  ]
    .filter(Boolean)
    .map((s, i) => ({ ...s, nr: i + 1 }));
  const next = steps.find((s) => !s.done) || null;
  return {
    steps,
    next,
    areas,
    options,
    done: steps.filter((s) => s.done).length,
    total: steps.length,
    complete: !next,
    begun: steps.some((s) => s.begun),
    label: next ? `Schritt ${next.nr} von ${steps.length}` : `Alle ${steps.length} Schritte geschafft`
  };
}

/* Gelernt: alle Schritte geschafft oder von Hand markiert. */
function isLearned(m, weg = null) {
  return learnedModules.has(m.id) || (weg || lernweg(m)).complete;
}

function learnedCount() {
  return wbModules.filter((m) => isLearned(m)).length;
}

/* ---------- Von Fachgebiet, Begriff, Werkstatt und Fallstudie zurück ins Modul ----------
   Gemerkt nur für diese Sitzung und nur, solange man auf dem Weg bleibt. */

const WEG_KEY = "lernapp-modulweg";
let wegModulId = 0;
try {
  wegModulId = Number(window.sessionStorage.getItem(WEG_KEY)) || 0;
} catch (error) {
  /* dann eben nur bis zum Neuladen */
}

function updateModulWeg(route) {
  if (route[0] === "weiterbildung" && route[1] === "modul") wegModulId = Number(route[2]) || 0;
  else if (!route[1] || !["rundum", "werkstatt", "faelle", "helfer", "begriffe", "verknuepfung", "vortest"].includes(route[0])) wegModulId = 0;
  try {
    window.sessionStorage.setItem(WEG_KEY, String(wegModulId));
  } catch (error) {
    /* siehe oben */
  }
}

/* Das Modul, zu dessen Weg diese Seite gehört und aus dem man kam, sonst null. */
function wegModul(route = currentRoute()) {
  const m = wbModules.find((x) => x.id === wegModulId);
  if (!m || !route[1]) return null;
  if (route[0] === "rundum") return RUNDUM.some((b) => b.id === route[1] && b.modul === m.id) ? m : null;
  if (route[0] === "begriffe") return route[1] === `wb-${m.id}` ? m : null;
  if (route[0] === "verknuepfung") {
    const row = lookup().liste().find((z) => z.href === `#/verknuepfung/${route[1]}`);
    const areas = RUNDUM.filter((b) => b.modul === m.id).map((b) => b.id);
    return areas.includes(route[2]) || (row && (row.glossar.some((e) => e.gruppe === `wb-${m.id}`) || row.c.bereiche.some((id) => areas.includes(id)))) ? m : null;
  }
  const here = `#/${route[0]}/${route[1]}`;
  return applyOptions(m).some((o) => o.href === here) ? m : null;
}

/* Knopf am Ende einer Aufgabe. Leer, wenn man nicht aus einem Modul kam. */
function wegKnopf() {
  const m = wegModul();
  return m ? `<a class="btn btn-primary weg-knopf" style="--c:${m.color};" href="${moduleHref(m)}">Weiter mit Modul ${m.id} ${icon("arrowRight")}</a>` : "";
}

function wegBar(m) {
  return `<a class="weg-bar" href="${moduleHref(m)}" style="--c:${m.color};">${icon("chevLeft")}<span><strong>Modul ${m.id}</strong> · ${m.topic}</span></a>`;
}

document.addEventListener("click", (event) => {
  if (event.target.closest && event.target.closest("[data-weg-neu]")) render();
});

/* ---------- Modulseite ---------- */

function viewWbModule(id, tab) {
  const m = wbModules.find((x) => x.id === id);
  if (!m) return viewNotFound();
  if (["begriffe", "pruefen", "training", "quiz"].includes(tab)) return viewModuleRound(m, tab);
  if (tab === "karten") {
    return moduleSubView(m, "Alle Karten", {
      text: `Alle ${m.flashcards.length} Karten des Moduls. Für den Lernweg reichen die Kernkarten aus Schritt 2.`,
      html: `<div id="tabMount"></div>`,
      mount(root) {
        mountDeck(root.querySelector("#tabMount"), m.flashcards.map((c) => ({ front: c.front, back: c.back })), {
          key: `modul-${m.id}`,
          color: m.color,
          soft: m.softColor
        });
      }
    });
  }
  if (tab === "tipps") return viewModuleTips(m);
  if (tab === "uebungen") return viewModuleApply(m);
  return viewModulePath(m);
}

function moduleSubView(m, title, { text = "", html, mount = null, label = title }) {
  return {
    title: `${label} · ${decodeText(m.topic)}`,
    back: moduleHref(m),
    crumbs: wbCrumbs({ label: "Module", href: "#/weiterbildung/module" }, { label: `Modul ${m.id}`, href: moduleHref(m) }, { label }),
    html: `${pageHead({ eyebrow: `Modul ${m.id} · ${decodeText(m.topic)}`, title, text, color: m.color })}${html}`,
    mount
  };
}

function moduleTermCount(m) {
  return termRows(`wb-${m.id}`).length;
}

function viewModulePath(m) {
  const index = wbModules.indexOf(m);
  const weg = lernweg(m);
  const manual = learnedModules.has(m.id);
  const pool = pretestPool("modul", m.id);
  const terms = moduleTermCount(m);
  const small = {
    Verstehen: ["tipps", `Überblick und ${plural(m.tips.length, "Lerntipp", "Lerntipps")}`],
    Anwenden: ["uebungen", weg.options.length > 1 ? "Weitere Aufgaben und Übungen" : plural(m.exercises.length, "Übung", "Übungen")]
  };
  const steps = weg.steps
    .map((s) => {
      const extra = small[s.titel];
      const state = s.done ? "is-done" : s === weg.next ? "is-next" : "";
      return `
        <li class="weg-schritt ${state}">
          <a class="weg-haupt" href="${s.href}"${s === weg.next ? ' aria-current="step"' : ""}>
            <span class="weg-nr"><span class="sr-only">Schritt ${s.nr}${s.done ? ", geschafft" : ""}: </span><span aria-hidden="true">${s.done ? icon("check") : s.nr}</span></span>
            <span class="weg-info"><strong>${s.titel}</strong><small>${esc(s.text)}</small></span>
            ${icon("chevRight")}
          </a>
          ${extra ? `<a class="weg-klein" href="${moduleHref(m, extra[0])}">${extra[1]}</a>` : ""}
        </li>`;
    })
    .join("");
  const links = [
    pool && pool.items.length >= 5 ? [`#/vortest/modul/${m.id}`, "Vortest (5 Fragen)"] : null,
    [moduleHref(m, "karten"), `Alle ${m.flashcards.length} Karten`],
    [moduleHref(m, "quiz"), `Alle ${m.questions.length} Fragen`],
    [moduleHref(m, "training"), "Kurz üben"],
    terms ? [`#/begriffe/wb-${m.id}`, `${terms} Begriffe nachschlagen`] : null,
    weg.options.length ? null : [moduleHref(m, "uebungen"), plural(m.exercises.length, "Übung", "Übungen")]
  ].filter(Boolean);
  const prev = wbModules[index - 1];
  const next = wbModules[index + 1];
  return {
    title: decodeText(m.topic),
    back: "#/weiterbildung/module",
    crumbs: wbCrumbs({ label: "Module", href: "#/weiterbildung/module" }, { label: `Modul ${m.id}` }),
    html: `
      ${pageHead({ eyebrow: `Modul ${m.id}`, title: m.topic, text: weg.areas.length ? esc(weg.areas[0].kurz) : m.summary, color: m.color })}
      <section class="weg" style="--c:${m.color}; --c-soft:${m.softColor};" aria-label="Lernweg">
        <div class="weg-stand">
          <div class="bar"><span style="width:${Math.round((weg.done / weg.total) * 100)}%"></span></div>
          <strong>${weg.label}</strong>
        </div>
        ${manual && !weg.complete ? `<p class="weg-gelernt">${icon("check")} Von dir als gelernt markiert</p>` : ""}
        <ol class="weg-liste">${steps}</ol>
        ${
          weg.next
            ? `<a class="btn btn-primary btn-wide weg-los" href="${weg.next.href}">${weg.begun ? `Weiter mit Schritt ${weg.next.nr}` : "Mit Schritt 1 anfangen"}</a>`
            : `<a class="btn btn-primary btn-wide weg-los" href="${moduleHref(m, "pruefen")}">Wissen auffrischen (${WEG_RUNDE} Fragen)</a>`
        }
        <nav class="weg-links" aria-label="Mehr zu diesem Modul">${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join("")}</nav>
        ${manual || !weg.complete ? `<button class="weg-hand" id="learnedToggle" type="button">${manual ? "Markierung „gelernt“ zurücknehmen" : "Kenne ich schon: als gelernt markieren"}</button>` : ""}
      </section>
      <nav class="pager" aria-label="Nachbarmodule">
        ${prev ? `<a class="pager-link" href="${moduleHref(prev)}"><small>Vorheriges</small><span>${prev.topic}</span></a>` : "<span></span>"}
        ${next ? `<a class="pager-link is-next" href="${moduleHref(next)}"><small>Nächstes</small><span>${next.topic}</span></a>` : "<span></span>"}
      </nav>`,
    mount(root) {
      const toggle = root.querySelector("#learnedToggle");
      if (!toggle) return;
      toggle.addEventListener("click", () => {
        syncState();
        if (learnedModules.has(m.id)) learnedModules.delete(m.id);
        else learnedModules.add(m.id);
        saveJSON(LEARNED_KEY, [...learnedModules]);
        const y = window.scrollY;
        render();
        window.scrollTo(0, y);
        announce(learnedModules.has(m.id) ? "Als gelernt markiert" : "Markierung zurückgenommen");
        document.getElementById("learnedToggle")?.focus({ preventScroll: true });
      });
    }
  };
}

/* Nach einer Runde: derselbe Schritt, bis er geschafft ist, dann der nächste offene. */
function roundEndHtml(m, titel, withBack) {
  const weg = lernweg(m);
  const terms = titel === "Begriffe merken";
  const here = weg.steps.find((s) => s.titel === titel);
  const target = here.done ? weg.steps.find((s) => s.nr > here.nr && !s.done) || weg.next : here;
  const stand = terms ? coreStand(m) : quizStand(m);
  const have = terms ? stand.known : stand.right;
  let cta = `<a class="btn btn-primary btn-wide" href="${moduleHref(m)}">Alle Schritte geschafft: zum Modul</a>`;
  if (target) {
    const label = `Weiter mit Schritt ${target.nr}: ${target === here ? "nächste Runde" : target.titel}`;
    cta =
      target.href === location.hash
        ? `<button class="btn btn-primary btn-wide" type="button" data-weg-neu>${label}</button>`
        : `<a class="btn btn-primary btn-wide" href="${target.href}">${label}</a>`;
  }
  return `
    <div class="weg-ende" style="--c:${m.color};">
      <p>${here.done ? `<strong>Schritt ${here.nr} geschafft.</strong> ` : ""}${have} von ${stand.total} ${terms ? "Begriffen gewusst" : "Fragen richtig"}.${here.done ? "" : ` Ab ${stand.need} ist Schritt ${here.nr} geschafft.`}</p>
      ${cta}
      ${withBack ? `<a class="btn btn-soft btn-wide" href="${moduleHref(m)}">Zurück zum Modul</a>` : ""}
      ${terms && !location.hash.endsWith("/training") ? `<a class="weg-mehr" href="${moduleHref(m, "training")}">Begriffe kurz üben (Zuordnen und Auswählen)</a>` : ""}
    </div>`;
}

function viewModuleRound(m, tab) {
  const terms = tab === "begriffe" || tab === "training";
  const titel = terms ? "Begriffe merken" : "Wissen prüfen";
  const nr = lernweg(m).steps.find((s) => s.titel === titel).nr;
  return moduleSubView(m, { training: "Begriffe kurz üben", quiz: "Alle Fragen" }[tab] || titel, {
    label: { training: "Kurz üben", quiz: "Alle Fragen" }[tab] || `Schritt ${nr}`,
    html: `<div id="tabMount"></div>`,
    mount(root) {
      const el = root.querySelector("#tabMount");
      const fromSearch = searchReturn && searchReturn.target === location.hash;
      const run = { close: fromSearch ? searchReturn.hash : moduleHref(m) };
      const finishQuiz = ({ extra }) => {
        extra.innerHTML = roundEndHtml(m, titel, false);
        extra.previousElementSibling.before(extra);
        const wrong = el.querySelector('[data-action="wrong"]');
        if (wrong) wrong.className = "btn btn-soft";
        window.scrollTo(0, 0);
      };
      if (tab === "training") {
        mountTraining(el, coreCards(m).map((c) => c.card), m.color, { run, onFinish: finishQuiz });
        return;
      }
      if (!terms) {
        const list = tab === "quiz" ? m.questions.map((q) => ({ q: normalizeQuestion(q) })) : quizRound(m);
        mountQuiz(
          el,
          list.map(({ q }) => ({ q, color: m.color, group: m.title, href: moduleHref(m, "karten") })),
          { color: m.color, run, onFinish: finishQuiz, onReshuffle: tab === "pruefen" ? render : undefined }
        );
        return;
      }
      const list = coreRound(m);
      const end = () => el.insertAdjacentHTML("beforeend", roundEndHtml(m, titel, true));
      if (!list.length) {
        el.innerHTML = `<div class="result-banner is-pass"><span class="result-score">${icon("check")}</span><div><strong>Alle Kernkarten sitzen</strong><p>Gerade ist keine fällig. Wiederholungen kommen von selbst unter „Heute dran“.</p></div></div>`;
        end();
        return;
      }
      mountDeck(el, list, {
        session: true,
        color: m.color,
        soft: m.softColor,
        doneTitle: "Runde geschafft!",
        run,
        onDone: () => {
          setRun(false);
          end();
          window.scrollTo(0, 0);
          checkBadgesSoon(true);
          announce("Runde geschafft.");
        }
      });
    }
  });
}

/* Schritt 1, klein: Fachgebiete, worum es geht, Lerntipps. */
function viewModuleTips(m) {
  const { areas } = lernweg(m);
  const terms = moduleTermCount(m);
  return moduleSubView(m, "Verstehen", {
    label: "Lerntipps",
    html: `
      <div class="module-grid">${areas
        .map((b) => {
          const read = rundumTage(b.id) !== null;
          return rowLink({ href: `#/rundum/${b.id}`, title: b.titel, text: read ? rundumStand(b.id).label : b.kurz, iconName: read ? "check" : "book", color: m.color });
        })
        .join("")}</div>
      <h2 class="section-title spaced">Darum geht es</h2>
      <article class="card"><p>${m.summary}</p></article>
      <h2 class="section-title spaced">Lerntipps</h2>
      <article class="card"><ul class="tips">${m.tips.map((t) => `<li>${t}</li>`).join("")}</ul></article>
      ${terms ? `<a class="term-link weg-abstand" href="#/begriffe/wb-${m.id}">${icon("book")} ${plural(terms, "Fachbegriff", "Fachbegriffe")} dieses Moduls nachschlagen ${icon("arrowRight")}</a>` : ""}`
  });
}

/* Schritt 4, klein: alle passenden Aufgaben und die Übungen. */
function viewModuleApply(m) {
  const { options } = lernweg(m);
  return moduleSubView(m, options.length ? "Anwenden" : "Übungen", {
    label: "Übungen",
    text: options.length > 1 ? "Eine dieser Aufgaben genügt für Schritt 4." : "",
    html: `
      ${
        options.length
          ? `<div class="module-grid">${options
              .map((o) =>
                rowLink({ href: o.href, title: o.titel, text: `${o.art} · ${o.fertig ? "geschafft" : o.begonnen ? "angefangen" : "neu"}`, iconName: o.fertig ? "check" : o.art === "Werkstatt" ? "pencil" : "target", color: m.color })
              )
              .join("")}</div>
            <h2 class="section-title spaced">Übungen</h2>`
          : ""
      }
      <div class="stack">${m.exercises
        .map((ex, i) => {
          const e = typeof ex === "string" ? { title: `Übung ${i + 1}`, text: ex } : ex;
          return `<article class="card exercise"><h3>${e.title}</h3><p>${e.text}</p></article>`;
        })
        .join("")}</div>`
  });
}

function viewWbRandom() {
  return {
    title: "Zufallsmodus",
    back: "#/weiterbildung",
    crumbs: wbCrumbs({ label: "Zufallsmodus" }),
    html: `
      ${pageHead({
        eyebrow: WEITERBILDUNG.titel,
        title: "Zufallsmodus",
        text: "Gemischte Lernrunde über alle Module. Jede Frage und Karte zeigt, woher sie stammt.",
        color: "#7c3aed",
        aside: `<button class="btn btn-soft" id="reshuffle" type="button">${icon("shuffle")} Neu mischen</button>`
      })}
      <div class="split">
        <section><h2 class="section-title">${icon("quiz")} ${RANDOM_QUESTION_COUNT} Zufallsfragen</h2><div id="randomQuiz"></div></section>
        <section><h2 class="section-title">${icon("cards")} ${RANDOM_CARD_COUNT} Zufallskarten</h2><div id="randomDeck"></div></section>
      </div>`,
    mount(root) {
      const fill = () => {
        const pool = [];
        const cards = [];
        readyModules().forEach((m) => {
          m.questions.forEach((q) => pool.push({ q: normalizeQuestion(q), label: m.title, color: m.color }));
          m.flashcards.forEach((c) => cards.push({ front: c.front, back: c.back, label: m.title, color: m.color, soft: m.softColor }));
        });
        mountQuiz(root.querySelector("#randomQuiz"), sample(pool, RANDOM_QUESTION_COUNT), { color: "#7c3aed", onReshuffle: fill });
        mountDeck(root.querySelector("#randomDeck"), sample(cards, RANDOM_CARD_COUNT), { color: "#7c3aed" });
      };
      root.querySelector("#reshuffle").addEventListener("click", fill);
      fill();
    }
  };
}

/* ---------- Prüfungsmodus ---------- */

function viewWbExam() {
  return {
    title: "Prüfungsmodus",
    back: "#/weiterbildung",
    crumbs: wbCrumbs({ label: "Prüfungsmodus" }),
    html: `
      ${pageHead({
        eyebrow: WEITERBILDUNG.titel,
        title: "Prüfungsmodus",
        text: `${EXAM_QUESTION_COUNT} gemischte Fragen aus allen Modulen. Bestanden ab ${EXAM_PASS_PERCENTAGE} %. Offene Fragen sind nicht dabei, damit die Auswertung fair automatisch funktioniert.`,
        color: "#0f766e"
      })}
      <div id="examMount"></div>`,
    mount(root) {
      mountExam(root.querySelector("#examMount"));
    }
  };
}

function weiterbildungExamPool() {
  const pool = [];
  readyModules().forEach((m) =>
    m.questions
      .filter((q) => q.type === "single" || q.type === "multi")
      .forEach((q) => pool.push({ q: normalizeQuestion(q), title: m.title, color: m.color }))
  );
  return pool;
}

function mountExam(el, getPool = weiterbildungExamPool, count = EXAM_QUESTION_COUNT) {
  let questions = [];
  let selections = {};
  let result = null;

  const start = () => {
    questions = sample(getPool(), count).map((entry) => ({ ...entry, q: mixOptions(entry.q) }));
    selections = {};
    result = null;
    draw();
    window.scrollTo(0, 0);
  };

  const evaluate = () => {
    const wrong = [];
    const byModule = new Map();
    let correct = 0;
    questions.forEach((entry, i) => {
      const sel = selections[i] || [];
      const isRight = sameSelection(sel, entry.q.correct);
      /* Nicht beantwortet zählt im Ergebnis als falsch, ändert aber nichts am Lernstand. */
      if (sel.length) recordAnswer(entry.q, isRight);
      if (isRight) {
        correct += 1;
        return;
      }
      wrong.push({ entry, sel });
      byModule.set(entry.title, (byModule.get(entry.title) || 0) + 1);
    });
    const pct = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    result = {
      correct,
      total: questions.length,
      pct,
      passed: pct >= EXAM_PASS_PERCENTAGE,
      _ok: pct >= EXAM_PASS_PERCENTAGE && (saveJSON(SUCCESS_KEY, { ...loadJSON(SUCCESS_KEY, {}), pruefung: true }), true),
      wrong,
      wbModules: [...byModule.entries()].sort((a, b) => b[1] - a[1])
    };
    draw();
    checkBadgesSoon(true);
    el.querySelector(".exam-result")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const optionLabel = (q, indices) =>
    indices.length ? indices.map((i) => q.options[i]).filter(Boolean).join(" / ") : "Keine Antwort ausgewählt.";

  const draw = () => {
    const answered = Object.values(selections).filter((s) => s.length).length;
    const list = questions
      .map((entry, i) => {
        const sel = selections[i] || [];
        const options = entry.q.options
          .map((opt, oi) => {
            const cls = ["option"];
            if (sel.includes(oi)) cls.push("is-selected");
            if (result && entry.q.correct.includes(oi)) cls.push("is-correct");
            if (result && sel.includes(oi) && !entry.q.correct.includes(oi)) cls.push("is-wrong");
            return `<button class="${cls.join(" ")}" type="button" data-q="${i}" data-o="${oi}" ${result ? "disabled" : `aria-pressed="${sel.includes(oi)}"`}>${opt}${result ? optionMark(entry.q.correct.includes(oi), sel.includes(oi)) : ""}</button>`;
          })
          .join("");
        return `
          <article class="card question" style="--c:${entry.color};">
            <div class="q-meta"><span class="q-num">Frage ${i + 1}</span><span class="source" style="--c:${entry.color};">${entry.title}</span></div>
            <h3>${entry.q.prompt}</h3>
            <div class="options">${options}</div>
          </article>`;
      })
      .join("");

    let resultMarkup = "";
    if (result) {
      const hints = result.wbModules.length
        ? `<ul>${result.wbModules.map(([t, n]) => `<li><strong>${t}</strong>: ${plural(n, "Fehler", "Fehler")}</li>`).join("")}</ul>`
        : "<p>Du musst aktuell kein Modul gezielt nacharbeiten.</p>";
      const wrong = result.wrong
        .map(
          ({ entry, sel }, i) => `
            <article class="card review">
              <div class="q-meta"><span class="q-num">Fehler ${i + 1}</span><span class="source" style="--c:${entry.color};">${entry.title}</span></div>
              <h3>${entry.q.prompt}</h3>
              <p><strong>Deine Antwort:</strong> ${optionLabel(entry.q, sel)}</p>
              <p><strong>Richtig wäre:</strong> ${optionLabel(entry.q, entry.q.correct)}</p>
              ${entry.q.explanation ? `<p class="explain">${entry.q.explanation}</p>` : ""}
            </article>`
        )
        .join("");
      resultMarkup = `
        <section class="exam-result">
          <div class="result-banner ${result.passed ? "is-pass" : "is-fail"}">
            <span class="result-score">${result.pct} %</span>
            <div>
              <strong>${result.passed ? "Bestanden" : "Nicht bestanden"}</strong>
              <p>${result.correct} von ${result.total} richtig. ${result.passed ? "Du liegst über der Bestehensgrenze." : `Zum Bestehen brauchst du ${EXAM_PASS_PERCENTAGE} %.`}</p>
            </div>
            <button class="btn btn-primary" type="button" data-action="restart">${icon("shuffle")} Neue Prüfung</button>
          </div>
          <article class="card"><h3>Nochmal anschauen</h3>${hints}</article>
          ${wrong}
        </section>`;
    }

    redraw(el, `
      ${resultMarkup}
      <div class="stack">${list}</div>
      ${
        result
          ? `<div class="sticky-action"><button class="btn btn-primary" type="button" data-action="restart">${icon("shuffle")} Neue Prüfung mit anderen Fragen</button></div>`
          : `<div class="sticky-action"><span class="sticky-info">${answered} von ${questions.length} beantwortet</span><button class="btn btn-primary" type="button" data-action="submit">Prüfung auswerten</button></div>`
      }`, ".question h3, .exam-result");
  };

  el.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.dataset.action === "submit") {
      const open = questions.length - Object.values(selections).filter((s) => s.length).length;
      if (open === questions.length) return toast("Beantworte zuerst mindestens eine Frage.", "x");
      if (open && !window.confirm(`${open === 1 ? "1 Frage ist" : `${open} Fragen sind`} noch offen. Trotzdem auswerten? Offene Fragen zählen im Ergebnis als falsch, ändern aber nichts an deinem Lernstand.`)) return;
      return evaluate();
    }
    if (btn.dataset.action === "restart") return start();
    if (btn.dataset.q !== undefined && !result) {
      const qi = Number(btn.dataset.q);
      const oi = Number(btn.dataset.o);
      const q = questions[qi].q;
      const sel = selections[qi] || [];
      if (q.type === "single") selections[qi] = [oi];
      else selections[qi] = sel.includes(oi) ? sel.filter((v) => v !== oi) : [...sel, oi].sort((a, b) => a - b);
      draw();
    }
  });

  start();
}

/* ==========================================================================
   Quiz (eine Frage nach der anderen)
   ========================================================================== */

const KIND_LABELS = {
  tf: "Richtig oder falsch?",
  gap: "Lückentext",
  match: "Zuordnen",
  order: "Reihenfolge",
  fit: "Passt das zusammen?",
  pick: "Welche Erklärung passt?",
  case: "Fallbeispiel",
  calc: "Rechenaufgabe",
  spot: "Fehler finden"
};

function mountQuiz(el, rawItems, { color = "#2563eb", onReshuffle, record = true, onFinish = null, run = null } = {}) {
  const base = rawItems.filter((item) => item && item.q);
  let items = base;
  let index = 0;
  let answers = {};

  if (!base.length) {
    el.innerHTML = `<div class="empty small">Noch keine Fragen hinterlegt.</div>`;
    return;
  }

  const newAnswer = (q) => {
    /* a.q: die Frage, wie sie in diesem Versuch angezeigt wird (Antworten gemischt). */
    const a = { q: mixOptions(q), selected: [], checked: false, correct: false, revealed: false, conf: "", text: "", why: "", whyOpen: false };
    if (q.type === "match") {
      a.match = {};
      a.rightOrder = shuffle(q.pairs.map((_, i) => i));
    }
    if (q.type === "number") a.num = "";
    if (q.type === "spot") a.spot = [];
    if (q.type === "order") {
      let order = shuffle(q.steps.map((_, i) => i));
      let guard = 0;
      while (order.every((v, i) => v === i) && guard < 10) {
        order = shuffle(order);
        guard += 1;
      }
      a.order = order;
    }
    return a;
  };
  const current = () => answers[index] || (answers[index] = newAnswer(items[index].q));

  const restart = (list) => {
    items = list;
    index = 0;
    answers = {};
    draw();
  };

  const scorable = (it) => it.q.type !== "open";
  const closedCount = () => items.filter(scorable).length;
  const correctCount = () => Object.values(answers).filter((a) => a.checked && a.correct).length;

  const isReady = (q, a) => {
    if (q.type === "match") return q.pairs.every((_, i) => a.match[i] !== undefined);
    if (q.type === "order") return true;
    if (q.type === "number") return String(a.num || "").trim() !== "";
    if (q.type === "spot") return a.spot.length > 0;
    return a.selected.length > 0;
  };

  const parseNumber = (text) => Number(String(text).replace(/\s|%|€|EUR/gi, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", "."));

  const evaluate = (q, a) => {
    if (q.type === "match") return q.pairs.every((_, i) => a.match[i] === i);
    if (q.type === "order") return a.order.every((v, i) => v === i);
    if (q.type === "number") {
      const value = parseNumber(a.num);
      return Number.isFinite(value) && Math.abs(value - q.answer) <= q.tolerance + 1e-9;
    }
    if (q.type === "spot") {
      const bad = q.segments.map((x, i) => (x.bad ? i : -1)).filter((i) => i >= 0);
      return sameSelection(a.spot, bad);
    }
    return sameSelection(a.selected, q.correct);
  };

  const confRow = (a) =>
    `<div class="conf" role="group" aria-label="Wie sicher bist du?"><span>Wie sicher?</span>${[
      ["geraten", "Geraten"],
      ["unsicher", "Unsicher"],
      ["sicher", "Sicher"]
    ]
      .map(([v, l]) => `<button type="button" data-conf="${v}" aria-pressed="${a.conf === v}" class="${a.conf === v ? "is-active" : ""}">${l}</button>`)
      .join("")}</div>`;

  const bodyFor = (q, a) => {
    if (q.type === "open") {
      return `
        <p class="hint">Offene Frage: Formuliere deine Antwort selbst, dann vergleiche.</p>
        ${
          a.revealed
            ? `${a.text.trim() ? `<div class="answer-box own"><strong>Deine Antwort</strong><p>${esc(a.text)}</p></div>` : ""}<div class="answer-box"><strong>Musterantwort</strong><p>${q.sample}</p></div>`
            : `<textarea class="own-answer" data-own rows="3" placeholder="Deine Antwort (optional) …">${esc(a.text)}</textarea>`
        }`;
    }

    let main = "";
    if (q.type === "match") {
      main = `<div class="match">${q.pairs
        .map((p, li) => {
          const state = a.checked ? (a.match[li] === li ? "is-correct" : "is-wrong") : "";
          return `
            <div class="match-row ${state}">
              <span class="match-left">${p[0]}</span>
              <select data-match="${li}" ${a.checked ? "disabled" : ""} aria-label="Zuordnung für ${stripTags(p[0])}">
                <option value="">– bitte wählen –</option>
                ${a.rightOrder.map((ri) => `<option value="${ri}" ${a.match[li] === ri ? "selected" : ""}>${stripTags(q.pairs[ri][1])}</option>`).join("")}
              </select>
              ${a.checked && a.match[li] !== li ? `<span class="match-fix">Richtig: ${q.pairs[li][1]}</span>` : ""}
            </div>`;
        })
        .join("")}</div>`;
    } else if (q.type === "number") {
      main = `
        <div class="calc">
          <input class="calc-input ${a.checked ? (a.correct ? "is-correct" : "is-wrong") : ""}" type="text" inputmode="decimal" autocomplete="off" data-num value="${esc(a.num)}" placeholder="Deine Lösung" ${a.checked ? "disabled" : ""} />
          ${q.unit ? `<span class="calc-unit">${q.unit}</span>` : ""}
        </div>
        ${a.checked && !a.correct ? `<div class="answer-box"><strong>Richtig wäre</strong><p>${solutionText(q)}</p></div>` : ""}`;
    } else if (q.type === "spot") {
      main = `<p class="spot-text">${q.segments
        .map((seg, si) => {
          const chosen = a.spot.includes(si);
          let cls = chosen ? "is-selected" : "";
          if (a.checked) cls = seg.bad ? (chosen ? "is-correct" : "is-missed") : chosen ? "is-wrong" : "";
          return `<button class="spot-seg ${cls}" type="button" data-seg="${si}" ${a.checked ? "disabled" : ""}>${seg.text}</button>`;
        })
        .join(" ")}</p>
        ${a.checked ? `<ul class="spot-why">${q.segments.filter((x) => x.bad).map((x) => `<li><strong>${x.text}</strong>${x.why ? ` – ${x.why}` : ""}</li>`).join("")}</ul>` : ""}`;
    } else if (q.type === "order") {
      const last = a.order.length - 1;
      main = `<ol class="order">${a.order
        .map((si, pos) => {
          const state = a.checked ? (si === pos ? "is-correct" : "is-wrong") : "";
          return `
            <li class="order-item ${state}">
              <span class="order-num">${pos + 1}</span>
              <span class="order-text">${q.steps[si]}</span>
              ${
                a.checked
                  ? ""
                  : `<span class="order-btns">
                      <button class="icon-btn" type="button" data-move="${pos}:-1" ${pos === 0 ? "disabled" : ""} aria-label="Nach oben">↑</button>
                      <button class="icon-btn" type="button" data-move="${pos}:1" ${pos === last ? "disabled" : ""} aria-label="Nach unten">↓</button>
                    </span>`
              }
            </li>`;
        })
        .join("")}</ol>
        ${a.checked && !a.correct ? `<div class="answer-box"><strong>Richtige Reihenfolge</strong><p>${q.steps.map((s, i) => `${i + 1}. ${s}`).join("<br />")}</p></div>` : ""}`;
    } else {
      main = `<div class="options ${q.kind === "tf" || q.kind === "fit" ? "options-tf" : ""}">${q.options
        .map((opt, oi) => {
          const cls = ["option"];
          if (a.selected.includes(oi)) cls.push("is-selected");
          if (a.checked && q.correct.includes(oi)) cls.push("is-correct");
          if (a.checked && a.selected.includes(oi) && !q.correct.includes(oi)) cls.push("is-wrong");
          return `<button class="${cls.join(" ")}" type="button" data-o="${oi}" ${a.checked ? "disabled" : `aria-pressed="${a.selected.includes(oi)}"`}>${opt}${a.checked ? optionMark(q.correct.includes(oi), a.selected.includes(oi)) : ""}</button>`;
        })
        .join("")}</div>`;
    }

    if (!a.checked) {
      const hint =
        q.type === "match"
          ? "Wähle zu jedem Begriff die passende Erklärung."
          : q.type === "order"
            ? "Verschiebe die Schritte mit den Pfeilen."
            : q.type === "number"
              ? "Gib das Ergebnis als Zahl ein, Komma oder Punkt sind beide okay."
              : q.type === "spot"
                ? "Tippe alle Stellen an, die du für falsch hältst, dann „Prüfen“."
                : q.kind === "case"
                  ? "Es können eine oder mehrere Antworten richtig sein."
                  : q.kind
              ? ""
              : "Es können eine oder mehrere Antworten richtig sein.";
      return `${main}${hint ? `<p class="hint">${hint}</p>` : ""}`;
    }

    const confNote =
      !a.correct && a.conf === "sicher"
        ? `<p class="conf-note">Sicherer Irrtum: So etwas merkt man sich nach der Korrektur besonders gut.</p>`
        : a.correct && a.conf === "geraten"
          ? `<p class="conf-note">Gut geraten! Die Frage kommt bald nochmal, damit sie wirklich sitzt.</p>`
          : "";
    const verdict = a.correct
      ? "Richtig!"
      : q.type === "spot"
        ? "Nicht ganz. Grün = gefunden, rot umrandet = übersehen, rot = kein Fehler."
        : q.type === "match" || q.type === "order" || q.type === "number"
        ? "Nicht ganz. Rot markiert ist, was noch nicht stimmt."
        : "Nicht ganz. Grün markiert ist die richtige Lösung.";
    return `
      ${main}
      <div class="answer-box ${a.correct ? "is-pass" : "is-fail"}"><strong>${verdict}</strong>${confNote}${q.explanation ? `<p>${q.explanation}</p>` : ""}</div>
      <button class="why-toggle ${a.whyOpen ? "is-open" : ""}" type="button" data-action="why" aria-expanded="${a.whyOpen ? "true" : "false"}">
        ${icon("bulb")} <span>Mehr dazu</span> <small>${a.whyOpen ? "Ausblenden" : "Begriffe, Karte, Grafik"}</small>
      </button>
      ${a.whyOpen ? explainHtml({ ...items[index], q }, q) + (a.mistakeNote || "") + pluginCall("quizFeedback", { ...items[index], q }, q, a).join("") + whyNote(a) : ""}`;
  };

  /* Freiwillige Notiz, nur für „KI fragen“. Tippen zeichnet nichts neu. */
  const whyNote = (a) =>
    PLUGINS.some((p) => p.id === "kifragen")
      ? `<details class="why-note"${a.why ? " open" : ""}><summary>${icon("pencil")} Notiz für „KI fragen“ <small>freiwillig</small></summary><textarea class="own-answer" data-why rows="2" aria-label="Notiz für KI fragen" placeholder="Was ist dir unklar? Wie hast du gedacht?">${esc(a.why)}</textarea></details>`
      : "";

  const draw = () => {
    if (index >= items.length) return drawSummary();
    const a = current();
    const q = a.q;
    const item = { ...items[index], q };
    if (run && !el.hidden) setRun(true);
    const progress = Math.round((index / items.length) * 100);
    const source = item.label ? `<span class="source" style="--c:${item.color || color};">${item.label}</span>` : "";
    const kind = q.kindLabel || KIND_LABELS[q.kind] || "";
    const chip = record && !a.checked ? mistakeChip(q) : "";

    let actions;
    if (q.type === "open") {
      actions = a.revealed
        ? `<button class="btn btn-primary" data-action="next" type="button">Weiter ${icon("arrowRight")}</button>`
        : `<button class="btn btn-primary" data-action="reveal" type="button">Musterantwort zeigen</button>`;
    } else {
      actions = a.checked
        ? `<button class="btn btn-primary" data-action="next" type="button">${index === items.length - 1 ? "Auswertung" : "Weiter"} ${icon("arrowRight")}</button>`
        : `<button class="btn btn-primary" data-action="check" type="button" ${isReady(q, a) ? "" : "disabled"}>Prüfen</button>`;
    }

    redraw(el, `
      <div class="quiz" style="--c:${color};">
        ${runTop(run, progress, `<span class="sr-only">Frage </span>${index + 1} / ${items.length}`, speakButton() + moreMenu(run ? run.menu || [] : []))}
        <article class="card question">
          ${source || kind || chip ? `<div class="q-meta">${kind ? `<span class="kind">${kind}</span>` : ""}${source}${chip}</div>` : ""}
          <h3 tabindex="-1">${q.prompt}</h3>
          ${bodyFor(q, a)}
        </article>
        <div class="run-dock">
          ${q.type !== "open" && !a.checked ? confRow(a) : ""}
          <div class="quiz-nav">
            ${index ? `<button class="btn btn-ghost" data-action="prev" type="button">Zurück</button>` : ""}
            ${actions}
          </div>
        </div>
      </div>`, ".question h3");
  };

  const drawSummary = () => {
    const total = closedCount();
    const right = correctCount();
    const pct = total ? Math.round((right / total) * 100) : 0;
    const wrongItems = items.filter((it, i) => scorable(it) && !(answers[i] && answers[i].correct));
    if (run) setRun(false);
    checkBadgesSoon(true);
    announce(`Runde geschafft. ${right} von ${total} richtig.`);
    redraw(el, `
      <div class="quiz" style="--c:${color};">
        <div class="bar"><span style="width:100%"></span></div>
        <div class="result-banner ${pct >= EXAM_PASS_PERCENTAGE ? "is-pass" : "is-fail"}">
          <span class="result-score">${pct} %</span>
          <div><strong>Runde geschafft</strong><p>${right} von ${total} Fragen richtig.</p></div>
        </div>
        <div class="quiz-nav wrap">
          ${wrongItems.length ? `<button class="btn btn-primary" data-action="wrong" type="button">${plural(wrongItems.length, "Fehler", "Fehler")} wiederholen</button>` : ""}
          <button class="btn btn-soft" data-action="again" type="button">Nochmal von vorn</button>
          <button class="btn btn-ghost" data-action="shuffle" type="button">${icon("shuffle")} Neu mischen</button>
          ${run ? `<a class="btn btn-soft" href="${run.close}">Fertig</a>` : ""}
        </div>
        <div class="quiz-extra"></div>
      </div>`, ".result-banner strong");
    if (onFinish) onFinish({ right, total, pct, extra: el.querySelector(".quiz-extra") });
  };

  el.oninput = (event) => {
    if (index >= items.length) return;
    const a = current();
    if (event.target.matches("[data-own]")) a.text = event.target.value;
    if (event.target.matches("[data-why]")) a.why = event.target.value;
    if (event.target.matches("[data-num]")) {
      a.num = event.target.value;
      const check = el.querySelector('[data-action="check"]');
      if (check) check.disabled = !a.num.trim();
    }
  };

  el.onkeydown = (event) => {
    if (event.key === "Enter" && event.target.matches("[data-num]")) {
      event.preventDefault();
      el.querySelector('[data-action="check"]')?.click();
    }
  };

  el.onchange = (event) => {
    const sel = event.target.closest("[data-match]");
    if (!sel || index >= items.length) return;
    const a = current();
    if (a.checked) return;
    const li = Number(sel.dataset.match);
    if (sel.value === "") delete a.match[li];
    else a.match[li] = Number(sel.value);
    draw();
  };

  el.onclick = (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const a = items[index] ? current() : null;
    const q = a && a.q;

    if (q && btn.dataset.conf && !a.checked) {
      a.conf = a.conf === btn.dataset.conf ? "" : btn.dataset.conf;
      return draw();
    }
    if (q && btn.dataset.seg !== undefined && !a.checked) {
      const si = Number(btn.dataset.seg);
      a.spot = a.spot.includes(si) ? a.spot.filter((v) => v !== si) : [...a.spot, si];
      return draw();
    }
    if (q && btn.dataset.move && !a.checked) {
      const [pos, dir] = btn.dataset.move.split(":").map(Number);
      const target = pos + dir;
      if (target >= 0 && target < a.order.length) [a.order[pos], a.order[target]] = [a.order[target], a.order[pos]];
      return draw();
    }
    if (q && btn.dataset.o !== undefined && !a.checked) {
      const oi = Number(btn.dataset.o);
      if (q.type === "single") a.selected = a.selected[0] === oi ? [] : [oi];
      else a.selected = a.selected.includes(oi) ? a.selected.filter((v) => v !== oi) : [...a.selected, oi];
      return draw();
    }
    switch (btn.dataset.action) {
      case "check":
        if (!isReady(q, a)) return;
        a.checked = true;
        a.correct = evaluate(q, a);
        if (record) a.mistakeNote = mistakeNote(recordAnswer(q, a.correct, a.conf || ""));
        else trackActivity("frage", a.correct);
        draw();
        announce(`${a.correct ? "Richtig." : "Nicht ganz."} ${stripTags(q.explanation || "")}`);
        el.querySelector('[data-action="next"]')?.focus({ preventScroll: true });
        return el.querySelector(".answer-box")?.scrollIntoView({ behavior: smooth(), block: "nearest" });
      case "run-step":
        return run.step();
      case "reveal":
        a.revealed = true;
        return draw();
      case "why":
        a.whyOpen = !a.whyOpen;
        return draw();
      case "speak": {
        const parts = [stripTags(q.prompt).replace(/_{3,}/g, "Lücke")];
        if (q.options) q.options.forEach((opt, oi) => parts.push(`Antwort ${oi + 1}: ${opt}`));
        if (q.pairs) q.pairs.forEach((p) => parts.push(p[0]));
        if (q.steps) a.order.forEach((si, pos) => parts.push(`${pos + 1}: ${q.steps[si]}`));
        if (q.segments) parts.push(q.segments.map((x) => x.text).join(" "));
        if (a.checked && q.explanation) parts.push(q.explanation);
        if (a.revealed && q.sample) parts.push(`Musterantwort: ${q.sample}`);
        return toggleSpeak(parts.join(". "), btn);
      }
      case "next":
        index += 1;
        draw();
        return run ? window.scrollTo(0, 0) : el.scrollIntoView({ behavior: smooth(), block: "start" });
      case "prev":
        index = Math.max(0, index - 1);
        return draw();
      case "again":
        return restart(items);
      case "wrong":
        return restart(items.filter((it, i) => scorable(it) && !(answers[i] && answers[i].correct)));
      case "shuffle":
        if (onReshuffle) return onReshuffle();
        return restart(shuffle(base));
      default:
    }
  };

  draw();
}

/* ==========================================================================
   Karteikarten
   ========================================================================== */

function mountDeck(el, cards, { key = null, color = "#2563eb", soft = null, session = false, onDone = null, run = null, doneTitle = "Karten für heute geschafft!" } = {}) {
  if (!cards.length) {
    el.innerHTML = session
      ? `<div class="empty small">Heute keine Karten fällig. ${icon("check")}</div>`
      : `<div class="empty small">Noch keine Karteikarten hinterlegt.</div>`;
    return;
  }
  ensureSrsMigrated();

  const ids = cards.map(cardId);
  let paused = loadPaused();
  let undo = null;
  /* Gleiche Karten im selben Stapel sind zusammen nur einmal zu lernen. */
  const dueIndices = () => uniqueBy(cards.map((_, i) => i).filter((i) => isDue(ids[i]) && !paused[ids[i]]), (i) => mainId(ids[i]));
  let mode = session ? "lernen" : dueIndices().length ? "lernen" : "alle";
  let order = [];
  let pos = 0;
  let flipped = false;
  let writing = false;
  let ownAnswer = "";

  const buildOrder = () => {
    order = session ? cards.map((_, i) => i) : mode === "lernen" ? dueIndices() : cards.map((_, i) => i);
    pos = 0;
    if (!session && mode === "alle" && key && deckState[key] && deckState[key].index < order.length) pos = deckState[key].index;
  };
  buildOrder();

  const persist = () => {
    if (!key || mode !== "alle" || session) return;
    syncState();
    deckState[key] = { index: pos };
    saveJSON(DECK_KEY, deckState);
  };

  const header = () => {
    if (session) return "";
    const due = dueIndices().length;
    return `
      <div class="deck-head">
        <div class="seg" role="tablist">
          <button type="button" class="${mode === "lernen" ? "is-active" : ""}" data-mode="lernen">Zu lernen <small>${due}</small></button>
          <button type="button" class="${mode === "alle" ? "is-active" : ""}" data-mode="alle">Alle <small>${cards.length}</small></button>
        </div>
        <span class="deck-known">${icon("check")} ${ids.filter(isKnown).length} gewusst</span>
      </div>`;
  };

  const actionsHtml = () => {
    const i = order[pos];
    if (!flipped) {
      return `
        ${
          writing
            ? `<textarea class="own-answer" data-own rows="3" placeholder="Deine Antwort in eigenen Worten …">${esc(ownAnswer)}</textarea>`
            : `<button class="link-btn" type="button" data-action="write">${icon("pencil")} Erst selbst antworten</button>`
        }
        <div class="run-dock"><button class="btn btn-primary btn-wide" type="button" data-action="flip">Umdrehen</button></div>`;
    }
    const id = ids[i];
    const rate = (r, label, cls) =>
      `<button class="btn rate ${cls}" type="button" data-rate="${r}"><strong>${label}</strong><small>${daysLabel(previewDays(id, r))}</small></button>`;
    return `
      ${ownAnswer.trim() ? `<div class="answer-box own"><strong>Deine Antwort</strong><p>${esc(ownAnswer)}</p></div>` : ""}
      <div class="run-dock">
        <p class="hint center">Wie gut wusstest du es?</p>
        <div class="rates">
          ${rate(1, "Nochmal", "rate-1")}
          ${rate(2, "Schwer", "rate-2")}
          ${rate(3, "Gut", "rate-3")}
          ${rate(4, "Leicht", "rate-4")}
        </div>
      </div>`;
  };

  const drawActions = () => {
    const box = el.querySelector(".deck-actions");
    if (box) box.innerHTML = actionsHtml();
    const area = el.querySelector("[data-own]");
    if (area && writing && !flipped) area.focus();
  };

  const draw = () => {
    if (!order.length) {
      const next = nextDueLabel(ids.filter((id) => !paused[id]));
      redraw(el, `
        <div class="deck" style="--c:${color}; --c-soft:${soft || hexToSoft(color, 0.14)};">
          ${header()}
          ${undoHtml()}
          <div class="result-banner is-pass">
            <span class="result-score">${icon("check")}</span>
            <div><strong>${session ? doneTitle : "Alles gelernt, was heute dran ist!"}</strong><p>${next ? `Nächste Wiederholung: ${next}.` : "Stark."}</p></div>
          </div>
          ${session ? "" : `<div class="quiz-nav wrap"><button class="btn btn-soft" type="button" data-mode="alle">Alle Karten ansehen</button></div>`}
        </div>`, ".result-banner strong");
      if (session && onDone) onDone();
      else checkBadgesSoon(true);
      return;
    }

    if (run && !el.hidden) {
      setRun(true);
      window.scrollTo(0, 0);
    }
    const i = order[pos];
    const card = cards[i];
    const c = card.color || color;
    const s = card.soft || soft || hexToSoft(c, 0.14);
    const entry = srsOf(ids[i]);
    const isPaused = !!paused[ids[i]];
    const status = isPaused ? "Ausgesetzt" : !entry ? "Neu" : `Fach ${entry.box} von ${SRS_MAX_BOX}`;
    redraw(el, `
      <div class="deck" style="--c:${c}; --c-soft:${s};">
        ${header()}
        ${undoHtml()}
        ${runTop(
          run,
          Math.round(((run ? cards.length - order.length : pos + 1) / cards.length) * 100),
          run ? `<span class="sr-only">Noch </span>${order.length}<span class="run-word"> übrig</span>` : `<span class="sr-only">Karte </span>${pos + 1} / ${order.length}`,
          speakButton() +
            moreMenu([
              ...(run ? [["prev", "Vorherige Karte"], ["next", "Überspringen"]] : []),
              ["shuffle", "Mischen"],
              [isPaused ? "unpause" : "pause", isPaused ? "Karte zurückholen" : "Karte aussetzen"],
              ...(run ? run.menu || [] : [])
            ])
        )}
        ${card.label ? `<div><span class="source" style="--c:${c};">${card.label}</span></div>` : ""}
        <button class="flip ${flipped ? "is-flipped" : ""}" type="button" data-action="flip">
          <span class="flip-inner">
            <span class="flip-face flip-front" aria-hidden="${flipped}"><small>Begriff · ${status}</small><strong>${card.front}</strong><em>Tippen zum Umdrehen</em></span>
            <span class="flip-face flip-back" aria-hidden="${!flipped}"><small>Erklärung</small><span>${card.back}</span><em class="sr-only">Tippen zum Zurückdrehen</em></span>
          </span>
        </button>
        <div class="deck-actions">${actionsHtml()}</div>
        ${
          run
            ? ""
            : `<div class="deck-nav">
          <button class="btn btn-ghost" data-action="prev" type="button">Zurück</button>
          <button class="btn btn-ghost" data-action="next" type="button">Überspringen</button>
        </div>`
        }
      </div>`, ".flip");
  };

  function undoHtml() {
    return undo ? `<div class="deck-undo" role="status"><span>Karte ausgesetzt. <a href="#/ausgesetzt">Zur Liste</a></span><button class="btn btn-soft" type="button" data-action="undo">Rückgängig</button></div>` : "";
  }

  const resetCard = () => {
    undo = null;
    flipped = false;
    writing = false;
    ownAnswer = "";
  };

  el.oninput = (event) => {
    if (event.target.matches("[data-own]")) ownAnswer = event.target.value;
  };

  el.onclick = (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    if (btn.dataset.mode) {
      mode = btn.dataset.mode;
      resetCard();
      buildOrder();
      return draw();
    }
    const i = order[pos];
    if (btn.dataset.rate) {
      const r = Number(btn.dataset.rate);
      rateCard(ids[i], r);
      trackActivity("karte");
      if (mode === "lernen" || session) {
        order.splice(pos, 1);
        if (r === 1) order.push(i);
        if (pos >= order.length) pos = 0;
      } else {
        pos = (pos + 1) % order.length;
      }
      resetCard();
      persist();
      return draw();
    }
    switch (btn.dataset.action) {
      case "flip":
        flipped = !flipped;
        el.querySelector(".flip").classList.toggle("is-flipped", flipped);
        el.querySelector(".flip-front").setAttribute("aria-hidden", String(flipped));
        el.querySelector(".flip-back").setAttribute("aria-hidden", String(!flipped));
        announce(stripTags(flipped ? cards[i].back : cards[i].front));
        return drawActions();
      case "write":
        writing = true;
        return drawActions();
      case "speak":
        return toggleSpeak(flipped ? cards[i].back : cards[i].front, btn);
      case "run-step":
        return run.step();
      case "pause": {
        const before = savedPaused();
        setPaused({ ...cards[i], label: cards[i].label || document.title.replace(/ · Lernwelt$/, "") }, true);
        paused = loadPaused();
        const removed = mode === "lernen" || session;
        const at = pos;
        if (removed) {
          order.splice(pos, 1);
          if (pos >= order.length) pos = 0;
        }
        resetCard();
        undo = { i, at, removed, before };
        return draw();
      }
      case "undo": {
        if (!undo) return;
        const u = undo;
        saveJSON(PAUSED_KEY, u.before);
        updateAppBadgeSoon();
        paused = loadPaused();
        if (u.removed) {
          order.splice(u.at, 0, u.i);
          pos = u.at;
        }
        resetCard();
        return draw();
      }
      case "unpause":
        setPaused(cards[i], false);
        paused = loadPaused();
        resetCard();
        return draw();
      case "prev":
        pos = (pos - 1 + order.length) % order.length;
        break;
      case "next":
        pos = (pos + 1) % order.length;
        break;
      case "shuffle":
        order = shuffle(order);
        pos = 0;
        break;
      default:
        return;
    }
    resetCard();
    persist();
    draw();
  };

  draw();
}

/* ==========================================================================
   Meine Fehler & Suche
   ========================================================================== */

function viewMistakes() {
  const entries = mistakeEntries();
  const open = entries.filter((e) => !mistakeRightToday(questionId(e.q)));
  const done = entries.filter((e) => mistakeRightToday(questionId(e.q)));
  const steps = [0, 1, 2].map((n) => entries.filter((e) => mistakeProgress(questionId(e.q)) === n).length);
  return {
    title: "Meine Fehler",
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Meine Fehler" }],
    html: `
      ${pageHead({
        eyebrow: "Wiederholen",
        title: "Meine Fehler",
        text: entries.length
          ? `${plural(entries.length, "Frage", "Fragen")}. Eine Frage verschwindet, wenn du sie an drei verschiedenen Tagen richtig beantwortest. Geraten zählt nicht, falsch setzt sie zurück.`
          : "Aktuell keine offenen Fehler. Falsch beantwortete Fragen aus Quiz und Prüfung landen automatisch hier.",
        color: "#c2410c"
      })}
      ${
        entries.length
          ? `<div class="mistake-steps">${steps.map((n, i) => (n ? `<span>${i} von ${MISTAKE_GOAL} Tagen: <strong>${n}</strong></span>` : "")).join("")}</div>`
          : ""
      }
      <div id="mistakeMount"></div>`,
    mount(root) {
      const el = root.querySelector("#mistakeMount");
      const start = (list) => mountQuiz(el, shuffle(list), { color: "#c2410c", run: { close: "#/statistik" } });
      if (!entries.length) {
        el.innerHTML = `<div class="empty"><h2>Alles sauber.</h2><p><a href="#/">Zur Startseite</a></p></div>`;
      } else if (!open.length) {
        el.innerHTML = `
          <div class="empty">
            <h2>Für heute geschafft.</h2>
            <p>${done.length === 1 ? "Die Frage war" : `Alle ${done.length} Fragen waren`} heute schon richtig. Der nächste Tag zählt ab morgen.</p>
            <p><button class="btn btn-soft" type="button" data-mistake-again>Trotzdem üben</button></p>
          </div>`;
        el.querySelector("[data-mistake-again]").addEventListener("click", () => start(done));
      } else {
        start(open);
      }
    }
  };
}

/* ---------- Suche: erst die Antwort, dann die Treffer ---------- */

const SEARCH_STEP = 10;
/* Bis zu so vielen Treffern sind alle Gruppen offen. */
const SEARCH_OPEN_MAX = 8;
/* So lange muss das Tippen ruhen, bis Adresse und Ansage nachziehen. */
const SEARCH_REST = 700;

/* Rückweg aus einem Treffer: { hash, target, state } */
let searchReturn = null;
/* Solange die Suchseite steht: ihr Zustand für den Rückweg. */
let searchSnapshot = null;

const searchHash = (q) => {
  try {
    return q ? `#/suche/${encodeURIComponent(q)}` : "#/suche";
  } catch (error) {
    return "#/suche"; /* halbes Emoji o. ä. */
  }
};

/* Für Vergleiche: klein, ohne HTML, Sonderzeichen entschlüsselt. */
const searchFolded = new Map();
function searchFold(html) {
  let text = searchFolded.get(html);
  if (text === undefined) {
    text = foldText(html).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&nbsp;| /g, " ").replace(/­/g, "").trim();
    searchFolded.set(html, text);
  }
  return text;
}
const searchKey = (text) => text.replace(/[^\p{L}\p{N}%+]+/gu, " ").trim();

function searchTerms(query) {
  const words = foldText(esc(query))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .split(" ")
    .map((w) => w.replace(/^[^\p{L}\p{N}§+]+|[^\p{L}\p{N}%+§]+$/gu, ""))
    .filter((w) => /[\p{L}\p{N}]/u.test(w));
  const long = words.filter((w) => w.length > 1);
  if (long.length) return long;
  return words.length > 1 ? words : [];
}

const shortText = (text, max) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()} …` : text);
const isWordChar = (c) => !!c && /[\p{L}\p{N}]/u.test(c);
/* 3 = ganzes Wort, 2 = Wortanfang, 1 = mitten im Wort, 0 = nicht enthalten */
function wordHit(text, term) {
  let best = 0;
  for (let i = text.indexOf(term); i >= 0; i = text.indexOf(term, i + 1)) {
    if (isWordChar(text[i - 1])) best = best || 1;
    else if (isWordChar(text[i + term.length])) best = Math.max(best, 2);
    else return 3;
  }
  return best;
}

/* Rang eines Treffers: 0 = heißt genau so, 1–3 = im Titel (ganzes Wort, Wortanfang, Wortteil), 4–6 = im Text, -1 = kein Treffer. */
function searchRank(record, terms, q, strict) {
  if (q.names.has(record.key) || (q.flat && record.flat === q.flat)) return 0;
  let rank = -1;
  const inTitle = Math.min(...terms.map((t) => wordHit(record.title, t)));
  if (inTitle) rank = 4 - inTitle;
  else {
    const worst = Math.min(...terms.map((t) => Math.max(wordHit(record.title, t), wordHit(record.text, t))));
    if (worst) rank = 7 - worst;
  }
  /* Kurze Wörter wie „SEA“ zählen nicht mitten im Wort („Research“). */
  if (rank > 0 && strict && terms.some((t) => t.length <= 3 && Math.max(wordHit(record.title, t), wordHit(record.text, t)) < 2)) rank = -1;
  /* „Landing Page“ findet „Landingpage“, „EEAT“ findet „E-E-A-T“. */
  if ((rank < 0 || rank > 3) && q.flat.length >= 4 && record.flat.includes(q.flat)) rank = record.flat.startsWith(q.flat) ? 2 : 3;
  return rank;
}

const lookup = () => PLUGINS.find((p) => p.nachschlag).nachschlag;

/* Alles Durchsuchbare in einheitlicher Form. Gleiches ist schon zusammengefasst. */
function buildSearchIndex() {
  const N = lookup();
  const record = (base, titleHtml, textHtml) => {
    const title = searchFold(titleHtml);
    return { ...base, title, key: searchKey(title), flat: searchKey(title).replace(/ /g, ""), text: searchFold(textHtml) };
  };

  /* Begriffe: alle Erklärungen eines Begriffs sind ein Treffer. */
  const begriffe = N.begriffe().map((b) => {
    const titles = [...new Set([b.name, ...b.eintraege.map((e) => e.titel)])];
    return record({ type: "begriffe", id: `b-${b.href}`, concept: b.c, name: b.name, entries: b.eintraege, href: b.href, color: b.color }, esc(titles.join(" · ")), esc(b.eintraege.map((e) => `${e.text} ${e.mehr}`).join(" · ")));
  });

  /* Karten: gleiche Vorderseite = ein Treffer mit mehreren Quellen. */
  const cardGroups = new Map();
  allCards().forEach((c) => {
    const front = searchKey(searchFold(c.front));
    const concept = N.genau(c.front);
    const id = concept || front || c.front;
    if (!cardGroups.has(id)) cardGroups.set(id, { concept, front: c.front, backs: new Map() });
    const backs = cardGroups.get(id).backs;
    const key = `${searchKey(searchFold(c.back))}`;
    if (!backs.has(key)) backs.set(key, { front: c.front, back: c.back, sources: new Map() });
    backs.get(key).sources.set(`${c.label}|${c.href}`, { label: c.label, href: c.href, color: c.color });
  });
  const karten = [...cardGroups.values()].map((g) => {
    const backs = [...g.backs.values()];
    const fronts = [...new Set(backs.map((b) => b.front))];
    return record({ type: "karten", id: `k-${g.front}`, concept: g.concept, name: g.front, backs, sources: uniqueBy(backs.flatMap((b) => [...b.sources.values()]), (s) => s.label) }, fronts.join(" · "), backs.map((b) => b.back).join(" · "));
  });

  /* Fragen: dieselbe Frage in mehreren Bereichen ist ein Treffer. */
  const questionGroups = new Map();
  allQuestions().forEach((e) => {
    const id = questionId(e.q);
    if (!questionGroups.has(id)) questionGroups.set(id, { q: e.q, sources: [] });
    const list = questionGroups.get(id).sources;
    if (!list.some((s) => s.label === e.label)) list.push({ label: e.label, href: e.href, color: e.color });
  });
  const fragen = [...questionGroups].map(([id, g]) =>
    record({ type: "fragen", id: `f-${id}`, q: g.q, sources: g.sources }, g.q.prompt, `${(g.q.options || []).join(" ")} ${solutionText(g.q)} ${g.q.explanation || ""}`)
  );

  /* Fachgebiete ohne ihre Begriffe, die stehen schon oben. */
  const rundum = rundumSearchHits(() => true)
    .map((h) => ({ h, href: rundumHitHref(h) }))
    .filter((x) => !x.href.endsWith("/begriffe"))
    .map(({ h, href }) => record({ type: "rundum", id: `r-${href}-${h.titel}`, name: h.titel, body: h.text, href, sources: [{ label: h.b.titel, color: rundumGruppe(h.b).color }] }, esc(h.titel), esc(h.text)));

  /* Anwenden: Die Plugins prüfen selbst, gemerkt werden Titel und durchsuchter Text. */
  const anwenden = [];
  let seen = [];
  pluginCall("suche", (text) => {
    seen.push(text);
    return true;
  })
    .flat()
    .filter((h) => h && h.href && h.titel)
    .forEach((h) => {
      const raw = seen.find((t) => t.includes(h.titel) && t.includes(h.text || h.titel)) || `${h.titel} ${h.text || ""}`;
      anwenden.push(record({ type: "anwenden", id: `a-${h.href}`, name: h.titel, body: h.text || "", href: h.href, sources: [{ label: h.quelle, color: h.color || "#2563eb" }] }, esc(h.titel), esc(raw)));
    });
  seen = [];

  return { begriffe, karten, fragen, rundum, anwenden };
}

const SEARCH_GROUPS = [
  { key: "begriffe", title: "Begriffe", iconName: "book" },
  { key: "karten", title: "Karten", iconName: "cards" },
  { key: "fragen", title: "Fragen", iconName: "quiz" },
  { key: "rundum", title: "Fachgebiete", iconName: "mindmap" },
  { key: "anwenden", title: "Anwenden", iconName: "target" }
];

function runSearch(index, query, onlyStrict = false) {
  const terms = searchTerms(query);
  if (!terms.length) return { query, empty: true };
  const N = lookup();
  /* „Was ist SEO?“ fragt nach „SEO“. */
  const asked = query.replace(/^\s*was (ist|sind|bedeutet|heißt|heisst)\s+((ein|eine|einen|der|die|das)\s+)?/i, "").replace(/[?!.\s]+$/, "") || query;
  const found = N.nachschlagen(asked);
  const choices = found.auswahl || [];
  const answer = found.antwort || null;
  const helper = PLUGINS.find((p) => p.fuerBegriff);
  if (answer && helper) answer.tool = helper.fuerBegriff([asked, ...answer.namen]);

  const key = searchKey(searchFold(esc(query)));
  const q = { names: new Set([key, ...(answer ? answer.namen : [])]), flat: key.replace(/ /g, "") };
  /* Was schon in der Karte oder Auswahl steht, kommt darunter nicht noch einmal. */
  const shownConcepts = new Set([answer && answer.seite, ...choices.map((a) => a.seite)].filter(Boolean));
  const shownLinks = new Set([answer && answer.href, answer && answer.tool && answer.tool.href, ...choices.map((a) => a.href)].filter(Boolean));

  const collect = (strict) =>
    SEARCH_GROUPS.map((g) => {
      const items = [];
      index[g.key].forEach((r) => {
        if (r.type === "begriffe" && shownConcepts.has(r.concept)) return;
        if (r.href && shownLinks.has(r.href)) return;
        let rank = searchRank(r, terms, q, strict);
        if (r.type === "karten" && answer && answer.begriff && r.concept === answer.begriff) rank = 0;
        if (rank >= 0) items.push({ r, rank });
      });
      items.sort((a, b) => a.rank - b.rank || a.r.title.length - b.r.title.length || (a.r.title < b.r.title ? -1 : 1));
      return { ...g, items: items.map((x) => x.r), best: items.length ? items[0].rank : 99 };
    }).filter((g) => g.items.length);

  let groups = collect(true);
  if (!groups.length && !answer && !choices.length && !onlyStrict) groups = collect(false);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return { query, terms, answer, choices, groups, total };
}

function searchOpenGroups(result) {
  if (result.total <= SEARCH_OPEN_MAX) return result.groups.map((g) => g.key);
  if (result.answer || result.choices.length) return [];
  /* Ohne Antwort ist wenigstens die Gruppe mit dem besten Treffer offen. */
  const best = [...result.groups].sort((a, b) => a.best - b.best)[0];
  return best ? [best.key] : [];
}

const sourceChip = (s) => `<span class="source" style="--c:${s.color};">${s.html || esc(s.label)}</span>`;
/* Die Bereichsnamen der Karten und Fragen sind bereits HTML. */
const htmlSource = (s) => sourceChip({ ...s, html: s.label });
const hitLink = (href, label, color = "") => `<a class="hit-link" href="${esc(href)}"${color ? ` style="--c:${color};"` : ""}>${label} ${icon("arrowRight")}</a>`;

function sourceChips(list, html) {
  const shown = list.slice(0, 2).map(html ? htmlSource : sourceChip).join("");
  return `<span class="q-meta">${shown}${list.length > 2 ? `<span class="hit-more">+ ${list.length - 2} weitere</span>` : ""}</span>`;
}

function explanationHtml(e, ownTitle) {
  return `<div class="hit-part">${ownTitle && e.titel !== ownTitle ? `<strong>${esc(e.titel)}</strong>` : ""}<p>${esc(e.text)}</p>${e.mehr ? `<p class="hit-extra">${esc(e.mehr)}</p>` : ""}${hitLink(e.href, esc(e.quelle))}</div>`;
}

function searchHitHtml(r, open) {
  if (r.type === "rundum" || r.type === "anwenden") {
    return `<a class="card hit hit-page" href="${esc(r.href)}">${sourceChips(r.sources)}<strong>${esc(r.name)}</strong><p>${esc(shortText(r.body, 180))}</p></a>`;
  }
  let head;
  let body;
  if (r.type === "begriffe") {
    const sources = uniqueBy(r.entries.map((e) => ({ label: e.quelle, color: e.color })), (s) => s.label);
    const texts = uniqueBy(r.entries, (e) => `${e.titel}|${e.text}`);
    head = `${sourceChips(sources)}<strong>${esc(r.name)}</strong>`;
    body = `${texts.map((e) => explanationHtml(e, r.name)).join("")}${r.href ? hitLink(r.href, "Alles dazu") : ""}`;
  } else if (r.type === "karten") {
    head = `${sourceChips(r.sources, true)}<strong>${r.name}</strong>`;
    body = r.backs
      .map(
        (b) =>
          `<div class="hit-part">${b.front !== r.name ? `<strong>${b.front}</strong>` : ""}<p>${b.back}</p>${[...b.sources.values()].map((s) => hitLink(s.href, s.href.startsWith("#/verknuepfung/") ? "Alles dazu" : r.sources.length > 1 ? s.label : "Zu den Karteikarten")).join("")}</div>`
      )
      .join("");
  } else {
    const q = r.q;
    const solution = q.type === "open" ? q.sample : `<strong>Richtig:</strong> ${solutionText(q)}${q.explanation ? `<br />${q.explanation}` : ""}`;
    head = `${sourceChips(r.sources, true)}<strong>${q.prompt}</strong>`;
    body = `<div class="hit-part"><p>${solution}</p>${r.sources.map((s) => hitLink(s.href, r.sources.length > 1 ? `Zum Quiz: ${s.label}` : "Zum Quiz")).join("")}</div>`;
  }
  return `<details class="card hit" data-hit="${esc(r.id)}"${open ? " open" : ""}><summary>${head}</summary>${body}</details>`;
}

function answerHtml(a, query, openMore) {
  const e = a.eintrag;
  const f = a.formel;
  /* Steht die Formel in der Karte, wiederholt der Zusatztext sie nur. */
  const extra = e.mehr && !(f && /formel|beispiel:|÷|=/i.test(e.mehr)) ? e.mehr : "";
  const short = a.name.includes(" / ") ? "" : a.name.replace(/\s*\([^)]*\)\s*$/, "") || a.name;
  const formula = f && `${f.name} = ${f.formel}`;
  return `
    <article class="card answer" aria-labelledby="answerTitle" style="--c:${a.color};">
      <p class="eyebrow">Antwort</p>
      <h2 id="answerTitle">${esc(a.name)}</h2>
      <p class="answer-text">${esc(e.text)}</p>
      ${extra ? `<p class="answer-extra">${esc(extra)}</p>` : ""}
      ${f ? `<div class="answer-formula"><code>${esc(formula)}</code><span>Beispiel: ${esc(f.beispiel)}</span></div>` : ""}
      <div class="answer-actions">
        ${a.tool ? `<a class="btn btn-primary" href="${esc(a.tool.href)}">${esc(a.tool.label)}</a>` : ""}
        <a class="btn ${a.tool ? "btn-soft" : "btn-primary"}" href="${esc(a.href)}">${a.nurFormel ? "Zur Formel" : short ? `Alles zu ${esc(short)}` : "Alles dazu"}</a>
      </div>
      ${
        a.weitere.length
          ? `<details class="answer-more" data-hit="answer"${openMore ? " open" : ""}><summary>${plural(a.weitere.length, "weitere Erklärung", "weitere Erklärungen")} ${icon("chevRight")}</summary>${a.weitere.map((x) => explanationHtml(x, a.name)).join("")}</details>`
          : ""
      }
      ${e.quelle ? hitLink(e.href, `Quelle: ${esc(e.quelle)}`) : ""}
    </article>`;
}

function choicesHtml(result) {
  return `
    <section class="card answer-choices" aria-labelledby="choiceTitle">
      <h2 id="choiceTitle">${result.choices.length > 1 ? `„${esc(result.query)}“ kann Verschiedenes heißen` : "Meinst du das?"}</h2>
      ${result.choices.map((a) => `<a class="answer-choice" href="${esc(a.href)}" style="--c:${a.color};"><span><strong>${esc(a.name)}</strong><span>${esc(a.eintrag.text)}${a.nurFormel ? ` ${esc(a.formel.formel)}` : ""}</span></span>${icon("arrowRight")}</a>`).join("")}
    </section>`;
}

/* Kein Treffer: ähnliche Begriffe, einzelne Wörter, Wege zum Stöbern. */
function nothingFoundHtml(index, result) {
  const N = lookup();
  const link = (q, n = 0) => `<a class="chip" href="${esc(searchHash(q))}">${esc(q)}${n ? ` <small>${n}</small>` : ""}</a>`;
  const words = result.terms.length > 1 ? uniqueBy(result.terms, (t) => t) : [];
  const parts = words.map((w) => [w, runSearch(index, w, true)]).filter(([, r]) => !r.empty && (r.total || r.answer || r.choices.length));
  const similar = uniqueBy([...N.aehnliche(result.query), ...words.filter((w) => !parts.some(([p]) => p === w)).flatMap((w) => N.aehnliche(w, 2))], (x) => x).slice(0, 5);
  return `
    <div class="empty small search-none">
      <h2>Keine Treffer für „${esc(shortText(result.query, 60))}“</h2>
      ${similar.length ? `<p>Meintest du:</p><div class="search-chips">${similar.map((s) => link(s)).join("")}</div>` : ""}
      ${parts.length ? `<p>Einzeln gibt es Treffer:</p><div class="search-chips">${parts.map(([w, r]) => link(w, r.total + (r.answer ? 1 : r.choices.length))).join("")}</div>` : ""}
      ${!similar.length && !parts.length ? "<p>Prüfe die Schreibweise oder nimm ein kürzeres Wort.</p>" : ""}
      <p>Oder stöbern:</p>
      <div class="search-chips"><a class="chip" href="#/begriffe">Begriffe</a><a class="chip" href="#/rundum">Fachgebiete</a><a class="chip" href="#/formeln">Formeln & Anleitungen</a></div>
    </div>`;
}

/* Weg zur Seite des Begriffs, zu dem ein Glossareintrag gehört. Nur über die ID, Namen sind nicht eindeutig. */
function glossaryHref(e) {
  return lookup().seite(lookup().zuEintrag(e.id));
}

function searchSummary(result) {
  if (result.empty) return "";
  const n = result.total;
  const first = result.answer ? `Antwort: ${result.answer.name}. ` : result.choices.length > 1 ? `${result.choices.length} Bedeutungen. ` : result.choices.length ? "Ein ähnlicher Begriff. " : "";
  if (!n) return first || `Keine Treffer für ${result.query}.`;
  return `${first}${first ? plural(n, "weiterer Treffer", "weitere Treffer") : plural(n, "Treffer", "Treffer")} für ${result.query}.`;
}

function viewSearch(rawQuery) {
  const query = rawQuery.trim();
  return {
    title: "Suche",
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Suche" }],
    html: `
      <h1 class="sr-only">Suche</h1>
      <form class="search-box" id="searchForm" role="search">
        ${icon("search")}
        <input id="searchInput" type="search" aria-label="Alles durchsuchen" placeholder="Begriff suchen, z. B. ROAS" value="${esc(query)}" maxlength="120" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" />
      </form>
      <div id="searchResults"></div>`,
    mount(root) {
      mountSearch(root.querySelector("#searchForm"), root.querySelector("#searchInput"), root.querySelector("#searchResults"), query);
    },
    after: (from) => restoreSearch(from)
  };
}

function mountSearch(form, input, results, firstQuery) {
  let index = null;
  let result = null;
  let open = new Set();
  let openHits = new Set();
  let shown = {};
  let drawTimer = null;
  let restTimer = null;

  const group = (key) => result.groups.find((g) => g.key === key);
  const itemsHtml = (g, from) => {
    const to = shown[g.key] || SEARCH_STEP;
    const rest = g.items.length - to;
    return (
      g.items.slice(from, to).map((r) => searchHitHtml(r, openHits.has(r.id))).join("") +
      (rest > 0 ? `<button class="btn btn-soft search-more" type="button" data-more="${g.key}">${plural(Math.min(rest, SEARCH_STEP * 2), "weiteren Treffer", "weitere Treffer")} zeigen</button>` : "")
    );
  };
  const fill = (el) => {
    const g = group(el.dataset.group);
    const box = el.querySelector("[data-items]");
    if (g && !box.childElementCount) box.innerHTML = itemsHtml(g, 0);
  };

  function draw() {
    if (result.empty) {
      const some = input.value.trim().length > 0;
      results.innerHTML = `<p class="hint">${some ? "Gib mindestens zwei Buchstaben oder Ziffern ein." : "Durchsucht Begriffe, Karten, Fragen, Fachgebiete und alles zum Anwenden. Zu einem Fachbegriff steht die Erklärung ganz oben."}</p>`;
      return;
    }
    const { answer, choices, groups } = result;
    if (!answer && !choices.length && !groups.length) {
      results.innerHTML = nothingFoundHtml(index, result);
      return;
    }
    results.innerHTML = `
      ${answer ? answerHtml(answer, result.query, openHits.has("answer")) : ""}
      ${choices.length ? choicesHtml(result) : ""}
      ${groups.length ? `<p class="search-count">${answer || choices.length ? `Außerdem ${plural(result.total, "Treffer", "Treffer")}` : `${plural(result.total, "Treffer", "Treffer")}`}</p>` : ""}
      ${groups
        .map(
          (g) => `
        <details class="search-group" data-group="${g.key}"${open.has(g.key) ? " open" : ""}>
          <summary><h2>${icon(g.iconName)} ${g.title} <small class="count">${g.items.length}</small></h2>${icon("chevRight")}</summary>
          <div class="stack" data-items>${open.has(g.key) ? itemsHtml(g, 0) : ""}</div>
        </details>`
        )
        .join("")}`;
  }

  const alive = () => input.isConnected && location.hash.startsWith("#/suche");
  const keepAddress = () => {
    if (!alive()) return;
    const hash = searchHash(input.value.trim());
    if (hash === location.hash) return;
    try {
      history.replaceState(null, "", hash);
      lastHash = location.hash;
    } catch (error) {
      /* Safari begrenzt schnelle Wechsel, die Suche selbst funktioniert trotzdem */
    }
  };
  const say = () => alive() && announce(searchSummary(result));

  /* Nur neu zeichnen, wenn sich die Eingabe wirklich geändert hat. */
  function search(state) {
    clearTimeout(drawTimer);
    drawTimer = null;
    const q = input.value.trim();
    if (!index) index = buildSearchIndex();
    if (result && result.query === q && !state) return;
    result = runSearch(index, q);
    open = new Set(state ? state.open : result.empty ? [] : searchOpenGroups(result));
    openHits = new Set(state ? state.hits : []);
    shown = state ? { ...state.shown } : {};
    draw();
  }
  const rest = () => {
    clearTimeout(restTimer);
    restTimer = setTimeout(() => {
      keepAddress();
      say();
    }, SEARCH_REST);
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    search();
    keepAddress();
    input.blur();
    rest();
  });
  input.addEventListener("input", () => {
    clearTimeout(drawTimer);
    drawTimer = setTimeout(search, 40);
    rest();
  });

  results.addEventListener("click", (event) => {
    const more = event.target.closest("[data-more]");
    if (more) {
      const g = group(more.dataset.more);
      const from = shown[g.key] || SEARCH_STEP;
      shown[g.key] = from + SEARCH_STEP * 2;
      more.insertAdjacentHTML("afterend", itemsHtml(g, from));
      const next = more.nextElementSibling;
      more.remove();
      (next.querySelector("summary") || next).focus({ preventScroll: true });
      return;
    }
    const summary = event.target.closest(".search-group > summary");
    if (summary) fill(summary.parentElement);
  });
  /* „toggle“ steigt nicht auf, deshalb beim Absteigen mitlesen. */
  results.addEventListener(
    "toggle",
    (event) => {
      const el = event.target;
      if (!el.isConnected) return;
      if (el.dataset.group) {
        if (el.open) fill(el);
        if (el.open) open.add(el.dataset.group);
        else open.delete(el.dataset.group);
      } else if (el.dataset.hit) {
        if (el.open) openHits.add(el.dataset.hit);
        else openHits.delete(el.dataset.hit);
      }
    },
    true
  );

  searchSnapshot = {
    input,
    results,
    leave() {
      if (drawTimer) search();
      clearTimeout(restTimer);
      keepAddress();
      const opened = (sel, name) => [...results.querySelectorAll(`${sel}[open]`)].map((el) => el.dataset[name]);
      const active = document.activeElement && document.activeElement.closest && document.activeElement.closest("a[href]");
      return { query: input.value.trim(), open: opened("[data-group]", "group"), hits: opened("[data-hit]", "hit"), shown: { ...shown }, y: window.scrollY, width: window.innerWidth, focus: active ? active.getAttribute("href") : "" };
    },
    restore(state) {
      if (state.query !== input.value.trim()) return;
      search(state);
      window.scrollTo(0, state.y);
      const link = state.focus && [...results.querySelectorAll("a[href]")].find((a) => a.getAttribute("href") === state.focus);
      if (link) {
        link.focus({ preventScroll: true });
        const box = link.getBoundingClientRect();
        if (box.bottom < 70 || box.top > window.innerHeight - 70) link.scrollIntoView({ block: "center" });
      }
    }
  };

  if (firstQuery) {
    search();
    rest();
  } else {
    result = { query: "", empty: true };
    draw();
    input.focus();
    /* Nach dem ersten Bild vorbereiten, damit schon der erste Buchstabe schnell ist. */
    setTimeout(() => {
      if (alive() && !index) index = buildSearchIndex();
    }, 60);
  }
}

/* Vor dem Verlassen der Suche merken, wie sie aussah: im Verlauf (Zurück-Geste) und für den Zurück-Knopf. */
document.addEventListener(
  "click",
  (event) => {
    const a = event.target.closest && event.target.closest('a[href^="#/"]');
    if (!a || !searchSnapshot || !searchSnapshot.input.isConnected) return;
    a.focus({ preventScroll: true });
    const state = searchSnapshot.leave();
    try {
      history.replaceState({ suche: state }, "", location.hash);
    } catch (error) {
      /* dann eben ohne */
    }
    const inResults = searchSnapshot.results.contains(a) && !a.hash.startsWith("#/suche");
    searchReturn = inResults ? { hash: searchHash(state.query), target: a.hash, state } : null;
  },
  true
);

function restoreSearch(from) {
  if (!searchSnapshot) return;
  const saved = history.state && history.state.suche;
  if (saved) searchSnapshot.restore(saved);
  else if (searchReturn && from === searchReturn.target) searchSnapshot.restore(searchReturn.state);
}

/* Passender Reiter zu einem Treffer in den Fachgebieten. Der Text unterscheidet gleichnamige Stellen. */
function rundumHitHref({ b, titel, text }) {
  const base = `#/rundum/${b.id}`;
  if (titel === b.titel && text === `${b.kurz} ${b.merke}`) return base;
  if (titel === b.vorgehen.titel && text === b.vorgehen.schritte.map((s) => s.join(": ")).join(" · ")) return `${base}/vorgehen`;
  if (b.begriffe.some(([t, k, e]) => t === titel && text === `${k}${e ? ` ${e}` : ""}`)) return `${base}/begriffe`;
  const n = b.bloecke.findIndex((x) => x.titel === titel);
  return n >= 0 ? `${base}/bild/${n}` : base;
}

/* ==========================================================================
   Themen-Bereiche (NotebookLM-Pakete u. ä.)
   ========================================================================== */

const THEMA_SECTIONS = [
  { key: "audio", title: "Audio-Zusammenfassung", short: "Audio", iconName: "headphones", color: "#2563eb", items: (t) => t.audio || [] },
  { key: "kurzvideo", title: "Kurzvideo", short: "Kurzvideo", iconName: "play", color: "#dc2626", items: (t) => (t.videos || []).filter((v) => v.art === "kurz") },
  { key: "videouebersicht", title: "Videoübersicht", short: "Videoübersicht", iconName: "film", color: "#059669", items: (t) => (t.videos || []).filter((v) => v.art !== "kurz") },
  { key: "praesentation", title: "Präsentation", short: "Präsentation", iconName: "slides", color: "#db2777", items: (t) => t.praesentationen || [] },
  { key: "mindmap", title: "Mindmap", short: "Mindmap", iconName: "mindmap", color: "#7c3aed", items: (t) => t.mindmaps || [] },
  { key: "begriffe", title: "Begriffe", short: "Begriffe", iconName: "book", color: "#0f766e", items: (t) => t.begriffe || [] },
  { key: "lernkarten", title: "Lernkarten", short: "Lernkarten", iconName: "cards", color: "#c2410c", items: (t) => t.lernkarten || [] },
  { key: "quiz", title: "Quiz", short: "Quiz", iconName: "quiz", color: "#0e7490", items: (t) => t.quiz || [] },
  {
    key: "pruefung",
    title: "Prüfung",
    short: "Prüfung",
    iconName: "award",
    color: "#0f766e",
    items: (t) => {
      const closed = (t.quiz || []).filter((q) => isChoice(normalizeQuestion(q)));
      return closed.length >= 5 ? closed : [];
    }
  },
  { key: "training", title: "Training", short: "Training", iconName: "shuffle", color: "#9333ea", items: (t) => ((t.lernkarten || []).length >= 4 ? t.lernkarten : []) },
  { key: "tabelle", title: "Datentabelle", short: "Tabelle", iconName: "table", color: "#4f46e5", items: (t) => t.tabellen || [] },
  { key: "berichte", title: "Berichte", short: "Berichte", iconName: "report", color: "#475569", items: (t) => t.berichte || [] }
];

function themaSections(t) {
  return THEMA_SECTIONS.filter((s) => s.items(t).length);
}

function sectionMeta(section, items) {
  switch (section.key) {
    case "lernkarten":
      return plural(items.length, "Karte", "Karten");
    case "quiz":
      return plural(items.length, "Frage", "Fragen");
    case "pruefung":
      return `${Math.min(items.length, EXAM_QUESTION_COUNT)} Fragen, ab ${EXAM_PASS_PERCENTAGE} %`;
    case "training":
      return "10 gemischte Aufgaben";
    case "begriffe":
      return plural(items.length, "Begriff", "Begriffe");
    case "tabelle":
      return items.length === 1 ? `${(items[0].zeilen || []).length} Zeilen` : plural(items.length, "Tabelle", "Tabellen");
    default: {
      const dauer = items.length === 1 && items[0].dauer ? items[0].dauer : "";
      if (dauer) return dauer;
      return items.length === 1 ? esc(items[0].titel || "") : `${items.length} Einträge`;
    }
  }
}

function themaFile(t, datei) {
  return `themen/${encodeURIComponent(t.id)}/${String(datei).split("/").map(encodeURIComponent).join("/")}`;
}

function viewThema(id, sectionKey) {
  const t = themen.find((entry) => entry.id === id);
  if (!t) return viewNotFound();
  const color = t.farbe || "#0f766e";
  const baseCrumbs = [{ label: "Start", href: "#/" }];
  const sections = themaSections(t);

  if (!sectionKey) {
    const tiles = sections
      .map((s) =>
        tile({
          href: `#/thema/${encodeURIComponent(t.id)}/${s.key}`,
          title: s.title,
          meta: sectionMeta(s, s.items(t)),
          iconName: s.iconName,
          color: s.color
        })
      )
      .join("");
    return {
      title: t.titel,
      back: "#/",
      crumbs: [...baseCrumbs, { label: t.titel }],
      html: `
        ${pageHead({ eyebrow: t.untertitel || "Thema", title: esc(t.titel), text: esc(t.beschreibung || ""), color })}
        ${pretestBanner("thema", t.id)}
        ${tiles ? `<div class="tile-grid">${tiles}</div>` : `<div class="empty">Für dieses Thema sind noch keine Inhalte hinterlegt.</div>`}
        ${t.quelle ? `<p class="source-note">Quelle: ${esc(t.quelle)}</p>` : ""}`,
      mount: wirePretestSkip
    };
  }

  const section = THEMA_SECTIONS.find((s) => s.key === sectionKey);
  if (!section) return viewNotFound();
  const items = section.items(t);
  const view = renderSection(t, section, items);

  return {
    title: `${section.title} · ${t.titel}`,
    back: `#/thema/${encodeURIComponent(t.id)}`,
    crumbs: [...baseCrumbs, { label: t.titel, href: `#/thema/${encodeURIComponent(t.id)}` }, { label: section.title }],
    html: `
      ${pageHead({ eyebrow: t.titel, title: section.title, color: section.color })}
      ${view.html}`,
    mount: view.mount,
    after: view.after
  };
}

function mediaHead(item) {
  return item.titel || item.dauer
    ? `<div class="media-head"><h3>${esc(item.titel || "")}</h3>${item.dauer ? `<span class="chip">${esc(item.dauer)}</span>` : ""}</div>`
    : "";
}

function renderSection(t, section, items) {
  if (!items.length) return { html: `<div class="empty">Hier ist noch nichts hinterlegt.</div>` };

  switch (section.key) {
    case "audio":
      return {
        html: `<div class="stack">${items
          .map(
            (a) => `
              <article class="card media">
                ${mediaHead(a)}
                ${a.datei ? `<audio controls preload="metadata" src="${themaFile(t, a.datei)}"></audio>${speedControl()}` : ""}
                ${a.youtube ? youtubeEmbed(a.youtube) : ""}
              </article>`
          )
          .join("")}</div>`,
        mount: mountMedia
      };

    case "kurzvideo":
    case "videouebersicht":
      return {
        html: `<div class="stack">${items
          .map(
            (v) => `
              <article class="card media">
                ${mediaHead(v)}
                ${v.datei ? `<video controls playsinline preload="metadata" src="${themaFile(t, v.datei)}"></video>${speedControl()}` : ""}
                ${v.youtube ? youtubeEmbed(v.youtube) : ""}
                ${!v.datei && !v.youtube ? `<p class="hint">Video folgt noch.</p>` : ""}
              </article>`
          )
          .join("")}</div>`,
        mount: mountMedia
      };

    case "praesentation":
      return {
        html: `<div class="stack">${items
          .map(
            (p, i) => `
              <article class="card media">
                <div class="media-head"><h3>${esc(p.titel || "Präsentation")}</h3>
                  <button class="btn btn-soft" type="button" data-pdf-full="${i}">${icon("maximize")} Vollbild</button>
                </div>
                <div class="pdf-viewer" data-pdf="${i}">
                  <div class="pdf-stage"><canvas></canvas><div class="pdf-status">Präsentation wird geladen …</div></div>
                  <div class="pdf-controls">
                    <button class="btn btn-soft" type="button" data-pdf-nav="-1" aria-label="Vorherige Folie">${icon("chevLeft")}</button>
                    <span class="pdf-page">– / –</span>
                    <button class="btn btn-soft" type="button" data-pdf-nav="1" aria-label="Nächste Folie">${icon("chevRight")}</button>
                  </div>
                </div>
              </article>`
          )
          .join("")}</div>`,
        mount(root) {
          items.forEach((p, i) =>
            mountPdf(root.querySelector(`[data-pdf="${i}"]`), root.querySelector(`[data-pdf-full="${i}"]`), themaFile(t, p.datei), p.titel || "Präsentation")
          );
        }
      };

    case "mindmap":
      return {
        html: `<div class="stack">${items
          .map(
            (mm) => `
              <article class="card media">
                <div class="media-head"><h3>${esc(mm.titel || "Mindmap")}</h3>
                  ${mm.baum ? `<button class="btn btn-soft" type="button" data-action="expand">Alles aufklappen</button>` : ""}
                </div>
                ${mm.baum ? `<ul class="tree">${treeNode(mm.baum, 0)}</ul>` : ""}
                ${mm.bild ? `<button class="img-zoom" type="button" data-zoom-src="${themaFile(t, mm.bild)}" data-zoom-title="${esc(mm.titel || "Mindmap")}"><img class="mindmap-img" src="${themaFile(t, mm.bild)}" alt="${esc(mm.titel || "Mindmap")}" loading="lazy" /><span class="img-zoom-hint">${icon("maximize")} Antippen zum Vergrößern</span></button>` : ""}
              </article>`
          )
          .join("")}</div>`,
        mount(root) {
          root.querySelectorAll("[data-zoom-src]").forEach((btn) =>
            btn.addEventListener("click", () => openImageOverlay(btn.dataset.zoomSrc, btn.dataset.zoomTitle))
          );
          root.querySelectorAll('[data-action="expand"]').forEach((btn) =>
            btn.addEventListener("click", () => {
              const details = btn.closest(".card").querySelectorAll("details");
              const open = [...details].some((d) => !d.open);
              details.forEach((d) => (d.open = open));
              btn.textContent = open ? "Alles zuklappen" : "Alles aufklappen";
            })
          );
        }
      };

    case "lernkarten":
      return {
        html: `<div id="deckMount"></div>`,
        mount(root) {
          mountDeck(
            root.querySelector("#deckMount"),
            items.map((k) => ({ front: esc(k.vorne), back: esc(k.hinten) })),
            { key: `thema-${t.id}`, color: section.color }
          );
        }
      };

    case "quiz":
      return {
        html: `<div id="quizMount"></div>`,
        mount(root) {
          mountQuiz(
            root.querySelector("#quizMount"),
            items.map((q) => ({ q: normalizeQuestion(q), group: t.titel, themeId: t.id })),
            { color: section.color }
          );
        }
      };

    case "pruefung":
      return {
        html: `<p class="lead exam-intro">${Math.min(items.length, EXAM_QUESTION_COUNT)} gemischte Fragen aus dem Quiz zu „${esc(t.titel)}“. Bestanden ab ${EXAM_PASS_PERCENTAGE} %. Am Ende siehst du, was falsch war und warum.</p><div id="examMount"></div>`,
        mount(root) {
          mountExam(
            root.querySelector("#examMount"),
            () => items.map((q) => ({ q: normalizeQuestion(q), title: t.titel, color: t.farbe || "#0f766e" })),
            Math.min(items.length, EXAM_QUESTION_COUNT)
          );
        }
      };

    case "begriffe":
      return termList(t.id);

    case "training":
      return {
        html: `<p class="lead exam-intro">Automatisch gemischte Aufgaben aus den Lernkarten: zuordnen, passt/passt nicht und die richtige Erklärung wählen. Jede Runde ist anders.</p><div id="trainingMount"></div>`,
        mount(root) {
          mountTraining(root.querySelector("#trainingMount"), items.map((k) => ({ front: esc(k.vorne), back: esc(k.hinten) })), section.color);
        }
      };

    case "tabelle":
      return {
        html: `<div class="stack">${items
          .map(
            (tab) => `
              <article class="card media">
                ${tab.titel ? `<div class="media-head"><h3>${esc(tab.titel)}</h3></div>` : ""}
                <div class="table-wrap">
                  <table>
                    <thead><tr>${(tab.spalten || []).map((s) => `<th>${esc(s)}</th>`).join("")}</tr></thead>
                    <tbody>${(tab.zeilen || []).map((z) => `<tr>${z.map((c, ci) => `<td data-label="${esc((tab.spalten || [])[ci] || "")}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
                  </table>
                </div>
              </article>`
          )
          .join("")}</div>`
      };

    case "berichte":
      return {
        html: `<div class="stack">${items
          .map(
            (b, i) => `
              <details class="card report" ${i === 0 ? "open" : ""}>
                <summary><h3>${esc(b.titel || "Bericht")}</h3></summary>
                <div class="report-body">${b.html || ""}</div>
              </details>`
          )
          .join("")}</div>`
      };

    default:
      return { html: "" };
  }
}

function youtubeEmbed(idOrUrl) {
  const m = /(?:v=|youtu\.be\/|embed\/)([\w-]{11})/.exec(idOrUrl);
  const id = m ? m[1] : idOrUrl;
  if (!/^[\w-]{11}$/.test(id)) return "";
  return `<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
}

function treeNode(node, depth) {
  const kids = Array.isArray(node.kinder) ? node.kinder : [];
  if (!kids.length) return `<li><span class="leaf">${esc(node.text)}</span></li>`;
  return `<li><details ${depth < 1 ? "open" : ""}><summary>${esc(node.text)}</summary><ul>${kids
    .map((k) => treeNode(k, depth + 1))
    .join("")}</ul></details></li>`;
}

/* ==========================================================================
   Lernaktivität, Serie & Statistik
   ========================================================================== */

const ACTIVITY_KEY = "lernapp-aktivitaet";

function dayKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function trackActivity(kind, right) {
  const act = loadJSON(ACTIVITY_KEY, {});
  const key = dayKey(new Date());
  const entry = act[key] || { f: 0, r: 0, k: 0 };
  if (kind === "frage") {
    entry.f += 1;
    if (right) entry.r += 1;
  } else if (kind === "fokus") {
    entry.p = (entry.p || 0) + 1;
  } else {
    entry.k += 1;
  }
  act[key] = entry;
  saveJSON(ACTIVITY_KEY, act);
  requestPersistOnce(act);
  updateAppBadgeSoon();
}

function currentStreak(act = loadJSON(ACTIVITY_KEY, {})) {
  const d = new Date();
  if (!act[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (act[dayKey(d)]) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

function bestStreak(act) {
  const keys = Object.keys(act).sort();
  let best = 0;
  let run = 0;
  let prev = null;
  keys.forEach((k) => {
    const d = new Date(`${k}T12:00:00`);
    if (prev && Math.round((d - prev) / 86400000) === 1) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = d;
  });
  return best;
}

/* ---------- Fortschritt ---------- */

const AREAS_SHOWN = 10;
const HEALTH_ORDER = ["rot", "gelb", "grau", "gruen"];

/* Alle Bereiche mit Ampel und Stand: Module mit ihrem Schritt, Themen mit ihren Karten. */
function areaRows() {
  return allGroupHealth().map((r) => {
    if (r.module) {
      const weg = lernweg(r.module);
      const manual = learnedModules.has(r.module.id) && !weg.complete;
      return { ...r, begun: r.health.status !== "grau" || weg.begun || manual, stand: manual ? "Gelernt" : weg.label.replace(" geschafft", "") };
    }
    const known = r.cards.filter(isKnown).length;
    return { ...r, begun: r.health.status !== "grau", stand: r.cards.length ? `${known} von ${plural(r.cards.length, "Karte", "Karten")}` : r.health.label };
  });
}

function areaRowHtml(r) {
  const label = r.begun && r.health.status === "grau" ? "Angefangen" : r.health.label;
  return `<a class="area-row" href="${r.href}"><span class="sr-only">${label}: </span><span class="health health-${r.health.status}" aria-hidden="true"></span><span class="prog-name">${r.name}</span><span class="area-stand">${r.stand}</span></a>`;
}

function viewStats() {
  const s = buildTodaySession();
  const act = loadJSON(ACTIVITY_KEY, {});
  const totals = badgeStats();
  const totalRight = Object.values(act).reduce((sum, e) => sum + (e.r || 0), 0);
  const openMistakes = mistakeEntries().length;
  const rows = areaRows();
  const begun = rows.filter((r) => r.begun).sort((a, b) => HEALTH_ORDER.indexOf(a.health.status) - HEALTH_ORDER.indexOf(b.health.status));
  const shown = begun.slice(0, AREAS_SHOWN);
  const rest = [...begun.slice(AREAS_SHOWN), ...rows.filter((r) => !r.begun)];
  const badges = unlockedBadges().size;
  const settings = rowLink({ href: SETTINGS_HASH, title: "Sichern & Einstellungen", text: "Sicherung, Lernplan, Timer und mehr", iconName: "save", color: "#c2410c" });
  const page = (html, mount) => ({ title: "Fortschritt", back: "#/", crumbs: [{ label: "Fortschritt" }], html: `<div class="progress">${pageHead({ title: "Dein Fortschritt", color: "#c2410c" })}${html}</div>`, mount });

  if (!begun.length && !Object.keys(act).length && !knownCards.size && !openMistakes && !badges) {
    return page(`
      <article class="card progress-empty">
        <h2>Noch ist alles offen.</h2>
        <p>Nach deiner ersten Runde siehst du hier, was sitzt und was als Nächstes dran ist.</p>
        <a class="btn btn-primary" href="#/heute">Erste Runde starten</a>
      </article>
      ${settings}
      <p class="hint">Neues Handy? Deine Sicherung spielst du unter „Sichern &amp; Einstellungen“ ein.</p>`);
  }

  const days = [];
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const e = act[dayKey(d)] || { f: 0, k: 0 };
    days.push({ d, f: e.f || 0, k: e.k || 0 });
  }
  const max = Math.max(1, ...days.map((x) => x.f + x.k));
  const weekday = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
  const bars = days
    .map((x, i) => {
      const total = x.f + x.k;
      return `
        <div class="bar-col ${i === days.length - 1 ? "is-today" : ""}" title="${x.d.toLocaleDateString("de-DE")}: ${x.f} Fragen, ${x.k} Karten">
          <span class="bar-num">${total || ""}</span>
          <span class="bar-track"><span class="bar-fill" style="height:${Math.round((total / max) * 100)}%"></span></span>
          <small>${weekday[x.d.getDay()]}</small>
        </div>`;
    })
    .join("");

  const streak = currentStreak(act);
  const best = bestStreak(act);
  const line = [
    streak ? `<strong>${plural(streak, "Tag", "Tage")} in Folge</strong>` : "Heute beginnt eine neue Serie",
    best > streak ? `beste Serie ${plural(best, "Tag", "Tage")}` : "",
    totals.questions ? `${plural(totals.questions, "Frage", "Fragen")} beantwortet, ${Math.round((totalRight / totals.questions) * 100)} % richtig` : ""
  ].filter(Boolean);
  const answers = days.reduce((n, x) => n + x.f + x.k, 0);

  return page(
    `
      <div class="numbers">
        <a class="number" href="#/heute"><strong>${s.dueTotal}</strong><span>heute fällig</span></a>
        <button class="number" type="button" data-to-areas><strong>${knownCount()}</strong><span>sicher gewusst</span></button>
        <a class="number" href="#/fehler"><strong>${openMistakes}</strong><span>${openMistakes === 1 ? "offener Fehler" : "offene Fehler"}</span></a>
      </div>
      <article class="card">
        <h2>Letzte 14 Tage</h2>
        <div class="bars" role="img" aria-label="Fragen und Karten: ${answers} in 14 Tagen, davon heute ${days[13].f + days[13].k}">${bars}</div>
        <p class="hint">${line.join(" · ")}</p>
      </article>
      <section class="card areas" id="bereiche">
        <h2 tabindex="-1">Deine Bereiche</h2>
        <p class="legend"><span><i class="health health-rot"></i>hakt noch</span><span><i class="health health-gelb"></i>auf gutem Weg</span><span><i class="health health-gruen"></i>sitzt gut</span></p>
        ${shown.length ? shown.map(areaRowHtml).join("") : `<p class="hint">Noch kein Modul und kein Thema begonnen.</p>`}
        ${rest.length ? `<details class="areas-more"><summary><span class="is-closed">Alle anzeigen (${plural(rest.length, "weiterer", "weitere")})</span><span class="is-open">Weniger anzeigen</span></summary>${rest.map(areaRowHtml).join("")}</details>` : ""}
      </section>
      <details class="card badges-fold">
        <summary>${icon("award")}<span>Abzeichen</span><small>${badges} von ${BADGES.length}</small>${icon("chevRight")}</summary>
        ${badgesHtml()}
      </details>
      ${settings}`,
    (root) => {
      root.querySelector("[data-to-areas]").addEventListener("click", () => {
        const areas = root.querySelector("#bereiche");
        areas.scrollIntoView({ behavior: smooth(), block: "start" });
        areas.querySelector("h2").focus({ preventScroll: true });
      });
    }
  );
}

/* ---------- Sichern & Einstellungen ---------- */

const settingsCrumbs = (label) => [{ label: "Fortschritt", href: "#/statistik" }, { label: "Sichern & Einstellungen", href: SETTINGS_HASH }, { label }];

function viewSettings() {
  const plan = loadPlan();
  const paused = pausedEntries().length;
  const link = (href, title, text, iconName, color) => rowLink({ href, title, text, iconName, color });
  return {
    title: "Sichern & Einstellungen",
    back: "#/statistik",
    crumbs: settingsCrumbs("").slice(0, 2),
    html: `
      <div class="settings">
      ${pageHead({ title: "Sichern &amp; Einstellungen", color: "#c2410c" })}
      <h2 class="section-title" id="sicherung">${icon("save")} Lernstand sichern</h2>
      <article class="card backup">
        <p>Dein Fortschritt (gelernte Module, gewusste Karten, Fehler, Einstellungen) ist nur auf diesem Gerät gespeichert. Wenn du die App vom Home-Bildschirm löschst oder ein neues Handy hast, ist er weg. Sichere ihn deshalb ab und zu.</p>
        ${unsaved.size ? `<p class="backup-alarm">Achtung: Gerade wird nichts gespeichert, der Speicher ist voll oder gesperrt. Eine Sicherung enthält auch das Neue aus dieser Sitzung.</p>` : ""}
        <p class="backup-last" data-backup-last>${backupStatusText()}</p>
        <p class="hint" data-persist-status>Dauerhafter Speicher: wird geprüft …</p>
        <button class="btn btn-soft" type="button" data-backup="persist" hidden>Dauerhaften Speicher anfragen</button>
        <div class="backup-actions">
          <button class="btn btn-primary" type="button" data-backup="share" style="--c:#c2410c;">${icon("save")} Sicherung speichern</button>
          <button class="btn btn-soft" type="button" data-backup="copy">Sicherungscode kopieren</button>
        </div>
        <details class="restore">
          <summary>Fortschritt wiederherstellen</summary>
          <p class="hint">Füge einen Sicherungscode ein oder wähle eine Sicherungsdatei. Der aktuelle Fortschritt auf diesem Gerät wird dabei ersetzt.</p>
          <textarea id="restoreCode" rows="4" aria-label="Sicherungscode" placeholder="Sicherungscode hier einfügen …"></textarea>
          <div class="backup-actions">
            <button class="btn btn-primary" type="button" data-backup="restore" style="--c:#c2410c;">Wiederherstellen</button>
            <label class="btn btn-soft file-btn">Datei wählen<input id="restoreFile" type="file" accept=".json,application/json,text/plain" class="sr-only" /></label>
          </div>
        </details>
        <p class="backup-msg" aria-live="polite"></p>
      </article>

      <h2 class="section-title spaced">${icon("book")} Lernen</h2>
      <div class="module-grid">
        ${link("#/plan", "Lernplan", plan.schwerpunkt.length ? `Schwerpunkt: ${focusName(plan.schwerpunkt)}` : "Schwerpunkt und Tempo", "chart", "#4f46e5")}
        ${link("#/ausgesetzt", "Ausgesetzte Karten", paused ? `${plural(paused, "Karte", "Karten")} zum Zurückholen` : "Keine", "stop", "#475569")}
        ${link("#/fokus", "Fokus-Timer", "25 Minuten lernen, 5 Minuten Pause", "target", "#dc2626")}
      </div>

      <h2 class="section-title spaced">${icon("target")} Zahl am App-Symbol</h2>
      <article class="card app-badge">
        <p>Zeigt am Symbol der Lernwelt, wie viele Karten und Fragen unter „Heute dran“ warten. Die Zahl aktualisiert sich nur, wenn du die App öffnest oder darin lernst. Bleibt die App zu, bleibt auch die Zahl stehen. Die Lernwelt schickt keine Mitteilungen.</p>
        <p class="hint" data-badge-status aria-live="polite"></p>
        <button class="btn btn-soft" type="button" data-badge-toggle hidden></button>
      </article>

      <h2 class="section-title spaced">${icon("sparkle")} Die App</h2>
      ${link("#/neuigkeiten", "Was ist neu?", APP_VERSION ? `Version ${APP_VERSION}` : "", "sparkle", "#4f46e5")}
      </div>`,
    mount(root) {
      wireAppBadge(root.querySelector(".app-badge"));
      showPersistStatus(root);
      const backupDone = (data) => {
        markBackup(data.datum, activityTotal());
        root.querySelector("[data-backup-last]").textContent = backupStatusText();
      };
      const msg = root.querySelector(".backup-msg");
      const say = (text, ok = true) => {
        msg.textContent = text;
        msg.classList.toggle("is-error", !ok);
      };
      const restore = (text) => {
        say("");
        try {
          const data = decodeBackup(text);
          const when = new Date(data.datum);
          const label = Number.isNaN(when.getTime()) ? "ohne Datum" : `vom ${when.toLocaleString("de-DE")}`;
          if (!window.confirm(`Sicherung ${label} laden? Der aktuelle Fortschritt auf diesem Gerät wird ersetzt.`)) return;
          applyBackup(data);
          location.reload();
        } catch (error) {
          say(error.message || "Der Code konnte nicht gelesen werden.", false);
        }
      };

      root.querySelector(".backup").addEventListener("click", async (event) => {
        const btn = event.target.closest("[data-backup]");
        if (!btn) return;
        if (btn.dataset.backup === "restore") return restore(root.querySelector("#restoreCode").value);
        if (btn.dataset.backup === "persist") {
          btn.disabled = true;
          const ok = await askPersist();
          btn.disabled = false;
          await showPersistStatus(root);
          return say(ok ? "Der Browser hat dauerhaften Speicher zugesagt." : "Der Browser hat dauerhaften Speicher nicht zugesagt. Sichere deinen Fortschritt selbst.", ok);
        }
        const data = exportProgress();
        if (btn.dataset.backup === "copy") {
          const code = encodeBackup(data);
          try {
            await navigator.clipboard.writeText(code);
            backupDone(data);
            say("Sicherungscode kopiert. Speichere ihn z. B. in deinen Notizen.");
          } catch (error) {
            const area = root.querySelector("#restoreCode");
            root.querySelector(".restore").open = true;
            area.value = code;
            /* Zählt erst, wenn der ganze Code wirklich von Hand kopiert wurde. */
            area.oncopy = () => {
              if (area.value !== code || area.selectionEnd - area.selectionStart < code.length) return;
              backupDone(data);
              say("Sicherungscode kopiert. Speichere ihn z. B. in deinen Notizen.");
            };
            area.select();
            say("Kopieren nicht erlaubt – der Code steht unten im Feld, bitte manuell kopieren.");
          }
        }
        if (btn.dataset.backup === "share") {
          const name = `lernwelt-sicherung-${dayKey(new Date())}.json`;
          const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
          try {
            const file = new File([blob], name, { type: "application/json" });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({ files: [file], title: "Lernwelt-Sicherung" });
              backupDone(data);
              say("Sicherung erstellt.");
              return;
            }
          } catch (error) {
            if (error && error.name === "AbortError") return say("Abgebrochen. Es wurde keine Sicherung gespeichert.", false);
          }
          try {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
            backupDone(data);
            say(`Sicherung als „${name}“ heruntergeladen. Prüfe kurz, ob die Datei angekommen ist.`);
          } catch (error) {
            say("Die Sicherung konnte nicht gespeichert werden. Nimm den Sicherungscode.", false);
          }
        }
      });

      root.querySelector("#restoreFile").addEventListener("change", async (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = "";
        if (!file) return;
        let text = "";
        try {
          text = await file.text();
        } catch (error) {
          return say("Die Datei konnte nicht gelesen werden. Dein Fortschritt ist unverändert.", false);
        }
        restore(text || " ");
      });
    }
  };
}

function exportProgress() {
  const data = { app: "lernwelt", version: 1, datum: new Date().toISOString(), daten: {} };
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("lernapp-"))
      .forEach((k) => {
        data.daten[k] = localStorage.getItem(k);
      });
  } catch (error) {
    /* kein Speicher verfügbar */
  }
  unsaved.forEach((text, k) => {
    if (k.startsWith("lernapp-")) data.daten[k] = text;
  });
  return data;
}

function encodeBackup(obj) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(obj))));
}

function decodeBackup(text) {
  const raw = String(text || "").trim();
  if (!raw) throw new Error("Bitte zuerst einen Sicherungscode einfügen.");
  let obj;
  try {
    obj = JSON.parse(raw.startsWith("{") ? raw : decodeURIComponent(escape(atob(raw.replace(/\s+/g, "")))));
  } catch (error) {
    throw new Error("Das ist kein gültiger Lernwelt-Sicherungscode.");
  }
  checkBackup(obj);
  return obj;
}

/* ---------- Sicherung prüfen und einspielen ---------- */

const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const isTextList = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");
const isDay = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);
const isCount = (v) => v === undefined || (Number.isFinite(v) && v >= 0);

/* Erwartete Form der wichtigsten Speicher-Schlüssel. */
const BACKUP_SHAPES = {
  "lernapp-learned-modules": (v) => Array.isArray(v),
  "lernapp-known-cards": isTextList,
  "lernapp-mistakes": isTextList,
  "lernapp-abzeichen": isTextList,
  "lernapp-begriffe-merk": isTextList,
  "lernapp-decks": isPlainObject,
  "lernapp-plan": isPlainObject,
  "lernapp-ausgesetzt": isPlainObject,
  "lernapp-tagesstand": isPlainObject,
  "lernapp-erfolge": isPlainObject,
  "lernapp-vortest": isPlainObject,
  "lernapp-fehler-tage": (v) => isPlainObject(v) && Object.values(v).every((e) => isPlainObject(e) && isTextList(e.tage)),
  "lernapp-srs": (v) => isPlainObject(v) && Object.values(v).every((e) => isPlainObject(e) && Number.isFinite(e.box) && isDay(e.due)),
  "lernapp-aktivitaet": (v) =>
    isPlainObject(v) && Object.entries(v).every(([k, e]) => isDay(k) && isPlainObject(e) && [e.f, e.r, e.k, e.p].every(isCount)),
  "lernapp-eigene": (v) => Array.isArray(v) && v.every(isPlainObject)
};

/* Wirft einen Fehler, wenn irgendetwas an der Sicherung nicht stimmt. Ändert nichts am Speicher. */
function checkBackup(obj) {
  if (!isPlainObject(obj) || obj.app !== "lernwelt" || !isPlainObject(obj.daten)) {
    throw new Error("Das ist kein gültiger Lernwelt-Sicherungscode. Dein Fortschritt ist unverändert.");
  }
  if (obj.version !== undefined && obj.version !== 1) {
    throw new Error("Diese Sicherung stammt aus einer anderen App-Version und kann hier nicht gelesen werden. Dein Fortschritt ist unverändert.");
  }
  const entries = Object.entries(obj.daten).filter(([k]) => k.startsWith("lernapp-"));
  if (!entries.length) throw new Error("In dieser Sicherung ist kein Fortschritt enthalten. Dein Fortschritt ist unverändert.");
  entries.forEach(([key, raw]) => {
    let ok = typeof raw === "string";
    if (ok && (BACKUP_SHAPES[key] || /^\s*[[{]/.test(raw))) {
      try {
        const value = JSON.parse(raw);
        ok = !BACKUP_SHAPES[key] || BACKUP_SHAPES[key](value);
      } catch (error) {
        ok = false;
      }
    }
    if (!ok) throw new Error(`Die Sicherung ist beschädigt (${key}). Es wurde nichts geändert, dein Fortschritt ist unverändert.`);
  });
}

/* Spielt eine geprüfte Sicherung ein. Klappt das Schreiben nicht vollständig, wird der alte Stand zurückgeholt. */
function applyBackup(data) {
  const ownKeys = () => Object.keys(localStorage).filter((k) => k.startsWith("lernapp-"));
  let before;
  try {
    before = ownKeys().map((k) => [k, localStorage.getItem(k)]);
  } catch (error) {
    throw new Error("Der Speicher ist gesperrt. Die Sicherung kann hier nicht geladen werden.");
  }
  const next = Object.entries(data.daten).filter(([k]) => k.startsWith("lernapp-"));
  try {
    ownKeys().filter((k) => data.daten[k] === undefined).forEach((k) => localStorage.removeItem(k));
    next.forEach(([k, v]) => localStorage.setItem(k, v));
    if (next.some(([k, v]) => localStorage.getItem(k) !== v)) throw new Error("unvollständig");
  } catch (error) {
    ownKeys().forEach((k) => localStorage.removeItem(k));
    before.forEach(([k, v]) => localStorage.setItem(k, v));
    throw new Error("Die Sicherung konnte nicht vollständig gespeichert werden. Dein bisheriger Fortschritt ist wieder da.");
  }
  unsaved.clear();
  markBackup(data.datum, activityTotal());
  storageLocked = true;
}

/* ---------- Gerätestand: gehört nur zu diesem Gerät, nicht in die Sicherung ---------- */

const DEVICE_KEY = "lernwelt-geraet";
const BACKUP_REMIND_DAYS = 14;
const BACKUP_REMIND_MIN = 30;

function loadDevice() {
  const d = loadJSON(DEVICE_KEY, {});
  return isPlainObject(d) ? d : {};
}

function saveDevice(patch) {
  saveJSON(DEVICE_KEY, { ...loadDevice(), ...patch });
}

/* Beantwortete Fragen + bewertete Karten insgesamt */
function activityTotal(act = loadJSON(ACTIVITY_KEY, {})) {
  return Object.values(act).reduce((s, e) => s + (e.f || 0) + (e.k || 0), 0);
}

function markBackup(datum, stand) {
  if (Number.isNaN(new Date(datum).getTime())) return;
  saveDevice({ sicherung: datum, sicherungStand: stand, hinweisAb: "" });
}

function backupInfo() {
  const d = loadDevice();
  const act = loadJSON(ACTIVITY_KEY, {});
  const last = d.sicherung && !Number.isNaN(new Date(d.sicherung).getTime()) ? new Date(d.sicherung) : null;
  const firstDay = Object.keys(act).sort()[0];
  const since = last ? dayKey(last) : firstDay;
  return {
    last,
    days: since ? Math.round((new Date(`${todayStr()}T12:00:00`) - new Date(`${since}T12:00:00`)) / 86400000) : 0,
    fresh: Math.max(0, activityTotal(act) - (last ? d.sicherungStand || 0 : 0)),
    snoozed: !!d.hinweisAb && todayStr() < d.hinweisAb
  };
}

function backupStatusText() {
  const i = backupInfo();
  if (!i.last) return "Letzte Sicherung: auf diesem Gerät noch keine vermerkt.";
  return `Letzte Sicherung: ${i.last.toLocaleDateString("de-DE")}. Seitdem ${i.fresh === 1 ? "1 Antwort oder Karte" : `${i.fresh} Antworten und Karten`} dazugekommen.`;
}

function backupReminder() {
  const i = backupInfo();
  if (i.snoozed || i.days < BACKUP_REMIND_DAYS || i.fresh < BACKUP_REMIND_MIN) return "";
  return `
    <div class="backup-hint">
      <span class="quick-icon" style="--c:#c2410c;">${icon("save")}</span>
      <span class="quick-body">
        <strong>Lernstand sichern?</strong>
        <small>${i.last ? `Letzte Sicherung vor ${i.days} Tagen` : "Noch keine Sicherung vermerkt"}, ${i.last ? "seitdem" : "bisher"} ${i.fresh} Antworten und Karten.</small>
      </span>
      <span class="backup-hint-actions">
        <a class="btn btn-soft" href="${SETTINGS_HASH}">Sichern</a>
        <button class="btn btn-ghost" type="button" data-backup-later>Später</button>
      </span>
    </div>`;
}

/* ---------- Dauerhafter Speicher ---------- */

/* true = zugesagt, false = nicht zugesagt, null = vom Browser nicht unterstützt */
async function persistState() {
  try {
    if (!navigator.storage || !navigator.storage.persisted) return null;
    return await navigator.storage.persisted();
  } catch (error) {
    return null;
  }
}

async function askPersist() {
  try {
    if (!navigator.storage || !navigator.storage.persist) return false;
    if (await persistState()) return true;
    return await navigator.storage.persist();
  } catch (error) {
    return false;
  }
}

/* Von selbst erst fragen, wenn es etwas zu schützen gibt, und höchstens alle 14 Tage. */
let persistAsked = false;
function requestPersistOnce(act) {
  if (persistAsked || activityTotal(act) < 10) return;
  persistAsked = true;
  const last = loadDevice().persistGefragt;
  if (last && last > addDays(-14)) return;
  saveDevice({ persistGefragt: todayStr() });
  askPersist();
}

async function showPersistStatus(root) {
  const state = await persistState();
  const text = root.querySelector("[data-persist-status]");
  const btn = root.querySelector('[data-backup="persist"]');
  if (!text || !btn) return;
  btn.hidden = state !== false;
  text.textContent =
    state === true
      ? "Dauerhafter Speicher: zugesagt. Der Browser räumt deinen Lernstand bei Platzmangel nicht von selbst weg. Löschst du die App oder die Websitedaten, ist er trotzdem weg."
      : state === false
        ? "Dauerhafter Speicher: nicht zugesagt. Der Browser darf deinen Lernstand bei Platzmangel oder langer Pause löschen. Auf dem iPhone stehen die Chancen mit der App vom Home-Bildschirm besser."
        : "Dauerhafter Speicher: Dieser Browser gibt darüber keine Auskunft. Sichere deinen Fortschritt selbst.";
}

/* ---------- Zahl am App-Symbol ---------- */

const canAppBadge = typeof navigator.setAppBadge === "function" && typeof navigator.clearAppBadge === "function";
const badgePermission = () => ("Notification" in window ? window.Notification.permission : "granted");
let appBadgeTimer = null;

async function updateAppBadge() {
  clearTimeout(appBadgeTimer);
  if (!canAppBadge || !loadDevice().badge) return true;
  try {
    const s = buildTodaySession();
    const n = s.cards.length + s.questions.length;
    if (n) await navigator.setAppBadge(n);
    else await navigator.clearAppBadge();
    return true;
  } catch (error) {
    return false;
  }
}

function updateAppBadgeSoon() {
  if (!canAppBadge || !loadDevice().badge) return;
  clearTimeout(appBadgeTimer);
  appBadgeTimer = setTimeout(updateAppBadge, 1500);
}

function wireAppBadge(box) {
  const status = box.querySelector("[data-badge-status]");
  const btn = box.querySelector("[data-badge-toggle]");
  if (!canAppBadge) {
    status.textContent = "Hier nicht verfügbar. Auf dem iPhone geht es nur, wenn die Lernwelt auf dem Home-Bildschirm liegt und von dort geöffnet wird.";
    return;
  }
  const show = () => {
    const on = !!loadDevice().badge;
    const permission = badgePermission();
    btn.hidden = false;
    btn.textContent = on ? "Zahl ausschalten" : "Zahl einschalten";
    status.textContent =
      on && permission === "granted"
        ? "Eingeschaltet. Zu sehen ist die Zahl nur bei der installierten App, nicht in einem Browser-Tab."
        : permission === "denied"
          ? "Mitteilungen sind für die Lernwelt gesperrt, deshalb kann die Zahl fehlen. Erlauben kannst du sie in den Einstellungen deines Geräts oder Browsers."
          : on
            ? "Eingeschaltet, aber die Erlaubnis für Mitteilungen fehlt. Schalte die Zahl aus und wieder ein."
            : "Ausgeschaltet. Beim Einschalten fragt das Gerät nach der Erlaubnis für Mitteilungen, weil die Zahl dazugehört.";
  };
  btn.addEventListener("click", async () => {
    if (loadDevice().badge) {
      saveDevice({ badge: false });
      try {
        await navigator.clearAppBadge();
      } catch (error) {
        /* Symbol nicht erreichbar, die Einstellung gilt trotzdem. */
      }
      return show();
    }
    try {
      if ("Notification" in window && window.Notification.permission === "default") await window.Notification.requestPermission();
    } catch (error) {
      /* Erlaubnis nicht abfragbar */
    }
    if (badgePermission() !== "granted") return show();
    saveDevice({ badge: true });
    const ok = await updateAppBadge();
    show();
    if (!ok) status.textContent = "Das Gerät hat die Zahl nicht angenommen. Sie ist eingeschaltet, wird aber vielleicht nicht angezeigt.";
  });
  show();
}

/* ==========================================================================
   Vorlesen (Sprachausgabe des Geräts)
   ========================================================================== */

const canSpeak = "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance !== "undefined";
let speakingBtn = null;

function speakButton() {
  return canSpeak
    ? `<button class="icon-btn speak" type="button" data-action="speak" aria-label="Vorlesen" title="Vorlesen">${icon("volume")}</button>`
    : "";
}

function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel();
  if (speakingBtn) speakingBtn.classList.remove("is-speaking");
  speakingBtn = null;
}

function toggleSpeak(text, btn) {
  if (!canSpeak) return;
  if (speakingBtn === btn) {
    stopSpeaking();
    return;
  }
  stopSpeaking();
  const clean = stripTags(text)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
  const utterance = new SpeechSynthesisUtterance(clean);
  utterance.lang = "de-DE";
  const voice = window.speechSynthesis.getVoices().find((v) => /^de/i.test(v.lang));
  if (voice) utterance.voice = voice;
  const done = () => {
    if (speakingBtn === btn) {
      btn.classList.remove("is-speaking");
      speakingBtn = null;
    }
  };
  utterance.onend = done;
  utterance.onerror = done;
  speakingBtn = btn;
  btn.classList.add("is-speaking");
  window.speechSynthesis.speak(utterance);
}

/* ==========================================================================
   Vollbild-Ansichten innerhalb der App (bleiben in der App, mit Schließen)
   ========================================================================== */

let overlayKeyHandler = null;

function openOverlay(contentHtml, { title = "", onKey = null } = {}) {
  closeOverlay();
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.innerHTML = `
    <div class="overlay-bar">
      <button class="btn btn-soft overlay-close" type="button">${icon("x")} Schließen</button>
      <strong class="overlay-title">${esc(title)}</strong>
      <span class="overlay-extra"></span>
    </div>
    <div class="overlay-body">${contentHtml}</div>`;
  document.body.appendChild(overlay);
  document.body.classList.add("has-overlay");
  overlay.querySelector(".overlay-close").addEventListener("click", closeOverlay);
  overlayKeyHandler = (event) => {
    if (event.key === "Escape") closeOverlay();
    else if (onKey) onKey(event);
  };
  document.addEventListener("keydown", overlayKeyHandler);
  return overlay;
}

function closeOverlay() {
  document.querySelectorAll(".overlay").forEach((el) => {
    if (typeof el.onClose === "function") el.onClose();
    el.remove();
  });
  document.body.classList.remove("has-overlay");
  if (overlayKeyHandler) document.removeEventListener("keydown", overlayKeyHandler);
  overlayKeyHandler = null;
}

function addSwipe(el, go) {
  let startX = 0;
  let startY = 0;
  el.addEventListener(
    "touchstart",
    (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    },
    { passive: true }
  );
  el.addEventListener(
    "touchend",
    (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    },
    { passive: true }
  );
}

function openImageOverlay(src, title) {
  const overlay = openOverlay(`<div class="zoom-scroll"><img src="${src}" alt="${esc(title)}" /></div>`, { title });
  const levels = [1, 1.5, 2, 3, 4];
  let level = 0;
  const img = overlay.querySelector("img");
  const extra = overlay.querySelector(".overlay-extra");
  extra.innerHTML = `
    <button class="btn btn-soft icon-only" type="button" data-z="-1" aria-label="Verkleinern">${icon("minus")}</button>
    <button class="btn btn-soft icon-only" type="button" data-z="1" aria-label="Vergrößern">${icon("plus")}</button>`;
  const apply = () => {
    img.style.width = `${levels[level] * 100}%`;
    img.style.maxWidth = level === 0 ? "100%" : "none";
  };
  extra.addEventListener("click", (e) => {
    const b = e.target.closest("[data-z]");
    if (!b) return;
    level = Math.min(levels.length - 1, Math.max(0, level + Number(b.dataset.z)));
    apply();
  });
  img.addEventListener("dblclick", () => {
    level = level === 0 ? 2 : 0;
    apply();
  });
  apply();
}

/* ---------- Präsentation (PDF) mit pdf.js in der App ---------- */

const PDFJS_BASE = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
const PDF_POS_KEY = "lernapp-pdf-seite";
let pdfjsPromise = null;
const pdfDocs = new Map();
const renderTasks = new WeakMap();

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (!pdfjsPromise) {
    pdfjsPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${PDFJS_BASE}pdf.min.js`;
      script.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_BASE}pdf.worker.min.js`;
        resolve(window.pdfjsLib);
      };
      script.onerror = () => {
        pdfjsPromise = null;
        reject(new Error("PDF-Anzeige nicht verfügbar"));
      };
      document.head.appendChild(script);
    });
  }
  return pdfjsPromise;
}

function getPdf(src) {
  if (!pdfDocs.has(src)) {
    pdfDocs.set(
      src,
      loadPdfJs()
        .then((lib) => lib.getDocument(src).promise)
        .catch((error) => {
          pdfDocs.delete(src);
          throw error;
        })
    );
  }
  return pdfDocs.get(src);
}

async function drawPdfPage(doc, number, canvas, maxWidth, maxHeight = 0) {
  const page = await doc.getPage(number);
  const base = page.getViewport({ scale: 1 });
  let scale = maxWidth / base.width;
  if (maxHeight) scale = Math.min(scale, maxHeight / base.height);
  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  const viewport = page.getViewport({ scale: scale * ratio });
  const previous = renderTasks.get(canvas);
  if (previous) {
    try {
      previous.cancel();
    } catch (error) {
      /* schon fertig */
    }
  }
  const off = document.createElement("canvas");
  off.width = Math.floor(viewport.width);
  off.height = Math.floor(viewport.height);
  const task = page.render({ canvasContext: off.getContext("2d"), viewport });
  renderTasks.set(canvas, task);
  try {
    await task.promise;
  } catch (error) {
    if (error && error.name === "RenderingCancelledException") return;
    throw error;
  }
  canvas.width = off.width;
  canvas.height = off.height;
  canvas.style.width = `${Math.floor(viewport.width / ratio)}px`;
  canvas.style.height = `${Math.floor(viewport.height / ratio)}px`;
  canvas.getContext("2d").drawImage(off, 0, 0);
}

function mountPdf(viewer, fullBtn, src, title) {
  if (!viewer) return;
  const canvas = viewer.querySelector("canvas");
  const status = viewer.querySelector(".pdf-status");
  const label = viewer.querySelector(".pdf-page");
  const stage = viewer.querySelector(".pdf-stage");
  let doc = null;
  let page = loadJSON(PDF_POS_KEY, {})[src] || 1;

  const show = () => {
    if (!doc || !viewer.isConnected) return;
    page = Math.min(Math.max(1, page), doc.numPages);
    label.textContent = `Folie ${page} / ${doc.numPages}`;
    const positions = loadJSON(PDF_POS_KEY, {});
    positions[src] = page;
    saveJSON(PDF_POS_KEY, positions);
    drawPdfPage(doc, page, canvas, stage.clientWidth).catch(() => {});
  };
  const go = (delta) => {
    page += delta;
    show();
  };

  viewer.querySelectorAll("[data-pdf-nav]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.pdfNav))));
  addSwipe(stage, go);
  stage.addEventListener("click", (e) => {
    const r = stage.getBoundingClientRect();
    go(e.clientX - r.left > r.width / 2 ? 1 : -1);
  });
  if (fullBtn) {
    fullBtn.addEventListener("click", () => {
      if (doc)
        openPdfOverlay(doc, title, page, (p) => {
          page = p;
          show();
        });
    });
  }
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(show, 200);
  });

  getPdf(src)
    .then((d) => {
      doc = d;
      status.remove();
      show();
    })
    .catch(() => {
      status.textContent = "Die Präsentation konnte nicht geladen werden. Bitte prüfe die Internetverbindung.";
    });
}

function openPdfOverlay(doc, title, startPage, onClose) {
  let page = startPage;
  const overlay = openOverlay(
    `<div class="pdf-full-stage"><canvas></canvas></div>
     <div class="overlay-nav">
       <button class="btn btn-soft" type="button" data-n="-1" aria-label="Vorherige Folie">${icon("chevLeft")}</button>
       <span class="pdf-page"></span>
       <button class="btn btn-soft" type="button" data-n="1" aria-label="Nächste Folie">${icon("chevRight")}</button>
     </div>`,
    {
      title,
      onKey: (e) => {
        if (e.key === "ArrowRight" || e.key === " ") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }
    }
  );
  overlay.onClose = () => onClose(page);
  const stage = overlay.querySelector(".pdf-full-stage");
  const canvas = stage.querySelector("canvas");
  const label = overlay.querySelector(".pdf-page");

  function show() {
    if (!overlay.isConnected) return;
    page = Math.min(Math.max(1, page), doc.numPages);
    label.textContent = `Folie ${page} / ${doc.numPages}`;
    drawPdfPage(doc, page, canvas, stage.clientWidth, stage.clientHeight).catch(() => {});
  }
  function go(delta) {
    page += delta;
    show();
  }

  overlay.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.n))));
  addSwipe(stage, go);
  stage.addEventListener("click", (e) => {
    const r = stage.getBoundingClientRect();
    go(e.clientX - r.left > r.width / 2 ? 1 : -1);
  });
  let resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(show, 200);
  });
  requestAnimationFrame(show);
}

/* ---------- Audio & Video: Tempo und Weiterhören ---------- */

const SPEED_KEY = "lernapp-tempo";
const MEDIA_POS_KEY = "lernapp-media-pos";

function speedControl() {
  const current = loadJSON(SPEED_KEY, 1);
  return `<div class="speed" role="group" aria-label="Abspieltempo"><span>Tempo</span>${[0.75, 1, 1.25, 1.5, 2]
    .map((r) => `<button type="button" data-speed="${r}" class="${r === current ? "is-active" : ""}">${String(r).replace(".", ",")}×</button>`)
    .join("")}</div>`;
}

function mountMedia(root) {
  const rate = loadJSON(SPEED_KEY, 1);
  root.querySelectorAll("audio[src], video[src]").forEach((media) => {
    const key = media.getAttribute("src");
    media.defaultPlaybackRate = rate;
    media.playbackRate = rate;
    media.addEventListener("loadedmetadata", () => {
      const saved = loadJSON(MEDIA_POS_KEY, {})[key];
      if (saved > 5 && saved < media.duration - 5) media.currentTime = saved;
      media.playbackRate = loadJSON(SPEED_KEY, 1);
    });
    let last = 0;
    media.addEventListener("timeupdate", () => {
      if (Math.abs(media.currentTime - last) < 5) return;
      last = media.currentTime;
      const positions = loadJSON(MEDIA_POS_KEY, {});
      positions[key] = media.currentTime;
      saveJSON(MEDIA_POS_KEY, positions);
    });
    media.addEventListener("ended", () => {
      const positions = loadJSON(MEDIA_POS_KEY, {});
      delete positions[key];
      saveJSON(MEDIA_POS_KEY, positions);
    });
  });
  root.querySelectorAll(".speed").forEach((group) =>
    group.addEventListener("click", (e) => {
      const b = e.target.closest("[data-speed]");
      if (!b) return;
      const r = Number(b.dataset.speed);
      saveJSON(SPEED_KEY, r);
      root.querySelectorAll("audio, video").forEach((m) => {
        m.defaultPlaybackRate = r;
        m.playbackRate = r;
      });
      root.querySelectorAll("[data-speed]").forEach((x) => x.classList.toggle("is-active", Number(x.dataset.speed) === r));
    })
  );
}

/* ==========================================================================
   Von der Frage zur Quelle: passende Karteikarte / Bericht zum Nachlesen
   ========================================================================== */

const STOPWORDS = new Set(
  "der die das den dem des und ist ein eine mit von zum zur bei aus auf fuer wie was wer wo man sich auch nur noch als hat sie ihr ihm wir uns welche welcher welches wird werden wurde nicht diese dieser dieses einer einem eines einen durch sowie beim dabei oder haben immer gibt sind warum wieso wofuer womit dafuer damit dass deren denen ihrer ihren unter ueber gegen zwischen innerhalb ausserhalb bitte richtig falsch beide andere anderen mehrere welchen".split(" ")
);
let cardsByGroup = null;

function cardsForGroup(group) {
  if (!cardsByGroup) {
    cardsByGroup = new Map();
    allCards().forEach((c) => {
      if (!cardsByGroup.has(c.label)) cardsByGroup.set(c.label, []);
      cardsByGroup.get(c.label).push(c);
    });
  }
  return cardsByGroup.get(group) || [];
}

function wordSet(text) {
  return new Set(
    foldText(text)
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
  );
}

function findRelatedCard(group, q) {
  const cards = cardsForGroup(group);
  if (!cards.length) return null;
  const words = wordSet(`${q.prompt} ${solutionText(q)}`);
  if (!words.size) return null;
  let best = null;
  let bestScore = 0;
  cards.forEach((c) => {
    const front = wordSet(c.front);
    const back = wordSet(c.back);
    let score = 0;
    words.forEach((w) => {
      if (front.has(w)) score += 3;
      else if (back.has(w)) score += 1;
    });
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  });
  return bestScore >= 3 ? best : null;
}

/* Begriffe, die in Frage/Lösung/Erklärung vorkommen. */
function glossaryForQuestion(item, q) {
  const text = ` ${foldText(`${q.prompt} ${solutionText(q)} ${q.explanation || ""}`).replace(/[^a-z0-9]+/g, " ")} `;
  const area = item.themeId ? item.themeId : null;
  const moduleTitle = item.group || item.label || "";
  const mod = wbModules.find((m) => m.title === moduleTitle);
  const hits = [];
  glossaryEntries().forEach((e) => {
    const names = [e.begriff.split("(")[0], (e.begriff.match(/\(([^)]+)\)/) || [])[1] || ""]
      .map((n) => foldText(n).replace(/[^a-z0-9]+/g, " ").trim())
      .filter((n) => n.length >= 3);
    if (!names.some((n) => text.includes(` ${n} `))) return;
    let score = Math.max(...names.map((n) => n.length));
    if ((area && e.bereich === area) || (mod && e.gruppe === `wb-${mod.id}`)) score += 100;
    hits.push({ e, score });
  });
  const seen = new Set();
  return hits
    .sort((a, b) => b.score - a.score)
    .filter(({ e }) => {
      const core = foldText(e.begriff.split("(")[0]).trim();
      if (seen.has(core)) return false;
      seen.add(core);
      return true;
    })
    .slice(0, 3)
    .map(({ e }) => e);
}

function explainHtml(item, q) {
  const terms = glossaryForQuestion(item, q);
  const related = relatedHtml(item, q);
  const termHtml = terms.length
    ? `<div class="explain-terms">${terms
        .map(
          (e) => `<div class="explain-term" style="--c:${e.color};"><strong>${esc(e.begriff)}</strong><p>${esc(e.kurz)}</p>${e.mehr ? `<p class="explain-more">${esc(e.mehr)}</p>` : ""}</div>`
        )
        .join("")}</div>`
    : "";
  if (!termHtml && !related) {
    return `<div class="explain"><p class="hint">Zu dieser Frage gibt es keine weitere Erklärung. Schau in die Lernkarten oder unter „Begriffe“ nach.</p></div>`;
  }
  return `<div class="explain">${termHtml ? `<small class="explain-label">Die wichtigsten Begriffe dazu</small>${termHtml}` : ""}${related}</div>`;
}

function relatedHtml(item, q) {
  const group = item.group || item.label;
  const parts = [];
  if (q.quelle && item.themeId) {
    parts.push(
      `<a class="hit-link" href="#/thema/${encodeURIComponent(item.themeId)}/berichte">${icon("report")} Nachlesen im Bericht „${esc(q.quelle)}“</a>`
    );
  }
  const card = group ? findRelatedCard(group, q) : null;
  if (card) {
    parts.unshift(`
      <div class="related-card">
        <small>Passende Karteikarte</small>
        <strong>${card.front}</strong>
        <p>${card.back}</p>
      </div>`);
  }
  if (!parts.length && item.href) parts.push(`<a class="hit-link" href="${item.href}">Zum Thema ${icon("arrowRight")}</a>`);
  return parts.length ? `<div class="related">${parts.join("")}</div>` : "";
}

/* ==========================================================================
   Training aus Karteikarten: abwechslungsreiche Aufgaben automatisch
   ========================================================================== */

function cutText(text, max) {
  const clean = stripTags(text).replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()} …` : clean;
}

function buildTraining(cards, count = 10) {
  const pool = cards.filter((c) => stripTags(c.front).length <= 180 && stripTags(c.back).length >= 8);
  if (pool.length < 4) return [];
  const pickOthers = (card, n) => sample(pool.filter((c) => c !== card && c.back !== card.back), n);
  const tasks = [];
  const kinds = shuffle(["pick", "fit", "match", "pick", "fit", "match", "pick", "fit", "pick", "match"]).slice(0, count);
  kinds.forEach((kind) => {
    if (kind === "match") {
      const set = sample(pool, Math.min(4, pool.length));
      tasks.push({
        q: {
          type: "match",
          kind: "match",
          prompt: "Ordne jedem Begriff die passende Erklärung zu.",
          pairs: set.map((c) => [cutText(c.front, 90), cutText(c.back, 110)]),
          explanation: ""
        }
      });
      return;
    }
    const card = pool[Math.floor(Math.random() * pool.length)];
    if (kind === "pick") {
      const others = pickOthers(card, 3);
      const options = shuffle([card, ...others]);
      tasks.push({
        q: {
          type: "single",
          kind: "pick",
          prompt: cutText(card.front, 180),
          options: options.map((c) => cutText(c.back, 160)),
          correct: [options.indexOf(card)],
          explanation: ""
        }
      });
      return;
    }
    const isTrue = Math.random() < 0.5;
    const other = pickOthers(card, 1)[0] || card;
    tasks.push({
      q: {
        type: "single",
        kind: "fit",
        prompt: `<span class="fit-term">${cutText(card.front, 140)}</span><span class="fit-def">${cutText(isTrue ? card.back : other.back, 220)}</span>`,
        options: ["Passt", "Passt nicht"],
        correct: [isTrue ? 0 : 1],
        explanation: isTrue ? "" : `Richtig wäre: ${cutText(card.back, 260)}`
      }
    });
  });
  return tasks;
}

function mountTraining(el, cards, color, options = {}) {
  const tasks = buildTraining(cards);
  if (!tasks.length) {
    el.innerHTML = `<div class="empty small">Für das Training braucht es mindestens 4 Karteikarten.</div>`;
    return;
  }
  mountQuiz(el, tasks, { color, record: false, ...options, onReshuffle: () => mountTraining(el, cards, color, options) });
}

/* ==========================================================================
   Vortest: 5 Fragen, bevor man ein Modul / Thema durcharbeitet
   ========================================================================== */

const PRETEST_KEY = "lernapp-vortest";

function pretestPool(kind, id) {
  if (kind === "modul") {
    const m = wbModules.find((x) => String(x.id) === String(id));
    if (!m) return null;
    return {
      title: m.topic,
      color: m.color,
      href: moduleHref(m),
      items: m.questions.map(normalizeQuestion).filter(isChoice)
    };
  }
  const t = themen.find((x) => x.id === id);
  if (!t) return null;
  return {
    title: t.titel,
    color: t.farbe || "#0f766e",
    href: `#/thema/${encodeURIComponent(t.id)}`,
    items: (t.quiz || []).map(normalizeQuestion).filter(isChoice)
  };
}

function pretestBanner(kind, id) {
  const done = loadJSON(PRETEST_KEY, {});
  const key = `${kind}:${id}`;
  if (done[key]) return "";
  const pool = pretestPool(kind, id);
  if (!pool || pool.items.length < 5) return "";
  if (pool.items.some((q) => srs[questionId(q)])) return "";
  return `
    <div class="pretest" data-pretest="${esc(key)}">
      <span class="quick-icon" style="--c:#7c3aed;">${icon("target")}</span>
      <span class="quick-body">
        <strong>Erst mal raten? Vortest mit 5 Fragen</strong>
        <small>Wer vorher kurz testet, lernt danach nachweislich mehr, auch wenn die Antworten noch falsch sind.</small>
      </span>
      <span class="pretest-actions">
        <a class="btn btn-primary" style="--c:#7c3aed;" href="#/vortest/${encodeURIComponent(kind)}/${encodeURIComponent(id)}">Start</a>
        <button class="btn btn-ghost" type="button" data-pretest-skip>Später</button>
      </span>
    </div>`;
}

function wirePretestSkip(root) {
  root.querySelectorAll("[data-pretest-skip]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const box = btn.closest("[data-pretest]");
      const done = loadJSON(PRETEST_KEY, {});
      done[box.dataset.pretest] = "übersprungen";
      saveJSON(PRETEST_KEY, done);
      box.remove();
    })
  );
}

function viewPretest(kind, id) {
  const pool = pretestPool(kind, id);
  if (!pool) return viewNotFound();
  return {
    title: `Vortest · ${stripTags(pool.title)}`,
    back: pool.href.replace(/\/quiz$/, ""),
    crumbs: [{ label: "Start", href: "#/" }, { label: stripTags(pool.title), href: pool.href.replace(/\/quiz$/, "") }, { label: "Vortest" }],
    html: `
      ${pageHead({
        eyebrow: "Vortest",
        title: pool.title,
        text: "5 Fragen, bevor du loslegst. Rate ruhig! Falsche Antworten zählen hier nicht als Fehler, sie machen dich nur neugierig auf die Lösung.",
        color: "#7c3aed"
      })}
      <div id="pretestMount"></div>`,
    mount(root) {
      mountQuiz(root.querySelector("#pretestMount"), sample(pool.items, 5).map((q) => ({ q })), {
        color: "#7c3aed",
        record: false,
        run: { close: pool.href.replace(/\/quiz$/, "") },
        onFinish: ({ extra }) => {
          const done = loadJSON(PRETEST_KEY, {});
          done[`${kind}:${id}`] = todayStr();
          saveJSON(PRETEST_KEY, done);
          if (extra) extra.innerHTML = `<a class="btn btn-primary" style="--c:${pool.color};" href="${pool.href}">Jetzt richtig lernen ${icon("arrowRight")}</a>`;
        }
      });
    }
  };
}

/* ==========================================================================
   Schwachstellen-Ampel
   ========================================================================== */

function groupHealth(ids, mistakeCount) {
  /* Begonnen ist ein Bereich erst mit einem eigenen Eintrag, nicht schon durch eine gleiche Karte aus einem anderen. */
  const seen = ids.some((id) => srs[id]) ? ids.map(srsOf).filter(Boolean) : [];
  if (!seen.length && !mistakeCount) return { status: "grau", label: "Noch nicht begonnen", coverage: 0 };
  const avg = seen.reduce((s, e) => s + (e.box || 0), 0) / Math.max(seen.length, 1);
  const coverage = seen.length / Math.max(ids.length, 1);
  if (mistakeCount >= 5 || (seen.length >= 5 && avg < 1.8)) return { status: "rot", label: "Hier hakt es noch", coverage, avg };
  if (coverage >= 0.6 && avg >= 3) return { status: "gruen", label: "Sitzt gut", coverage, avg };
  return { status: "gelb", label: "Auf gutem Weg", coverage, avg };
}

function allGroupHealth() {
  const mistakeByGroup = new Map();
  /* Ein Fehler zählt weniger, je näher er an „erledigt“ ist (0/1/2 Tage richtig = 3/3, 2/3, 1/3). */
  mistakeEntries().forEach((e) =>
    mistakeByGroup.set(e.label, (mistakeByGroup.get(e.label) || 0) + MISTAKE_GOAL - mistakeProgress(questionId(e.q)))
  );
  mistakeByGroup.forEach((n, label) => mistakeByGroup.set(label, n / MISTAKE_GOAL));
  const rows = wbModules.map((m) => ({
    name: m.topic,
    group: m.title,
    color: m.color,
    href: moduleHref(m),
    module: m,
    health: groupHealth(
      [...m.flashcards.map(cardId), ...m.questions.map((q) => questionId(normalizeQuestion(q)))],
      mistakeByGroup.get(m.title) || 0
    )
  }));
  themen.forEach((t) => {
    const cards = (t.lernkarten || []).map((k) => cardId({ front: esc(k.vorne), back: esc(k.hinten) }));
    const ids = [
      ...cards,
      ...(t.quiz || []).map(normalizeQuestion).filter(Boolean).map(questionId)
    ];
    rows.push({ name: esc(t.titel), group: t.titel, cards, color: t.farbe || "#0f766e", href: `#/thema/${encodeURIComponent(t.id)}`, health: groupHealth(ids, mistakeByGroup.get(t.titel) || 0) });
  });
  return rows;
}

function healthDot(health) {
  return `<span class="health health-${health.status}" title="${esc(health.label)}" aria-label="${esc(health.label)}"></span>`;
}

/* ==========================================================================
   Eigene Karten & Merksätze
   ========================================================================== */

const OWN_KEY = "lernapp-eigene";

function ownCards() {
  return loadJSON(OWN_KEY, []);
}

function viewOwn() {
  const cards = ownCards();
  return {
    title: "Meine Karten",
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Meine Karten" }],
    html: `
      ${pageHead({
        eyebrow: "Selbst gemacht",
        title: "Meine Karten",
        text: "Eigene Karteikarten und Merksätze, z. B. aus deinem Arbeitsalltag. Sie laufen auch in „Heute dran“, in der Suche und in der Sicherung mit.",
        color: "#0f766e"
      })}
      <form class="card own-form" id="ownForm">
        <label>Vorderseite (Begriff oder Frage)<input id="ownFront" type="text" maxlength="200" required placeholder="z. B. Was ist ein Canonical-Tag?" /></label>
        <label>Rückseite (Erklärung oder Merksatz)<textarea id="ownBack" rows="3" maxlength="800" required placeholder="z. B. Zeigt Google die Original-URL bei doppelten Inhalten."></textarea></label>
        <button class="btn btn-primary" type="submit" style="--c:#0f766e;">${icon("plus")} Karte speichern</button>
        <p class="backup-msg" aria-live="polite"></p>
      </form>
      ${
        cards.length
          ? `<h2 class="section-title spaced">${icon("cards")} Lernen <small class="count">${cards.length}</small></h2>
             <div id="ownDeck"></div>
             <details class="card own-list">
               <summary>Alle Karten verwalten (${cards.length})</summary>
               <ul>${cards
                 .map(
                   (c) => `<li><span><strong>${esc(c.front)}</strong><small>${esc(c.back)}</small></span><button class="icon-btn" type="button" data-own-delete="${esc(c.id)}" aria-label="Löschen">${icon("x")}</button></li>`
                 )
                 .join("")}</ul>
             </details>`
          : `<div class="empty small">Noch keine eigenen Karten. Leg oben deine erste an.</div>`
      }`,
    mount(root) {
      root.querySelector("#ownForm").addEventListener("submit", (event) => {
        event.preventDefault();
        const front = root.querySelector("#ownFront").value.trim();
        const back = root.querySelector("#ownBack").value.trim();
        if (!front || !back) return;
        const list = ownCards();
        list.unshift({ id: `e${Date.now().toString(36)}`, front, back, datum: todayStr() });
        saveJSON(OWN_KEY, list);
        cardsByGroup = null;
        checkBadgesSoon();
        render();
        toast("Karte gespeichert", "check");
      });
      root.querySelectorAll("[data-own-delete]").forEach((btn) =>
        btn.addEventListener("click", () => {
          if (!window.confirm("Diese Karte wirklich löschen?")) return;
          saveJSON(OWN_KEY, ownCards().filter((c) => c.id !== btn.dataset.ownDelete));
          cardsByGroup = null;
          render();
        })
      );
      const deck = root.querySelector("#ownDeck");
      if (deck) mountDeck(deck, cards.map((c) => ({ front: esc(c.front), back: esc(c.back) })), { key: "eigene", color: "#0f766e" });
    }
  };
}

/* ==========================================================================
   Fokus-Timer (Pomodoro): 25 Minuten lernen, 5 Minuten Pause
   ========================================================================== */

const FOCUS_DURATION = { lernen: 25 * 60, pause: 5 * 60 };
const focusState = { running: false, mode: "lernen", remaining: FOCUS_DURATION.lernen, endsAt: 0, timer: null };

function formatClock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function focusTick() {
  if (!focusState.running) return;
  focusState.remaining = Math.max(0, (focusState.endsAt - Date.now()) / 1000);
  if (focusState.remaining <= 0) focusComplete();
  updateFocusUI();
}

function focusStart() {
  focusState.running = true;
  focusState.endsAt = Date.now() + focusState.remaining * 1000;
  clearInterval(focusState.timer);
  focusState.timer = setInterval(focusTick, 1000);
  updateFocusUI();
}

function focusPause() {
  if (focusState.running) focusState.remaining = Math.max(0, (focusState.endsAt - Date.now()) / 1000);
  focusState.running = false;
  clearInterval(focusState.timer);
  updateFocusUI();
}

function focusReset(mode = focusState.mode) {
  focusPause();
  focusState.mode = mode;
  focusState.remaining = FOCUS_DURATION[mode];
  updateFocusUI();
}

function focusComplete() {
  focusState.running = false;
  clearInterval(focusState.timer);
  playChime();
  if (focusState.mode === "lernen") {
    trackActivity("fokus");
    toast("Fokus-Einheit geschafft! Gönn dir 5 Minuten Pause.", "check");
    focusState.mode = "pause";
  } else {
    toast("Pause vorbei. Weiter geht's!", "play");
    focusState.mode = "lernen";
  }
  focusState.remaining = FOCUS_DURATION[focusState.mode];
  checkBadgesSoon();
}

function playChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [660, 880, 990].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.22;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  } catch (error) {
    /* kein Ton möglich */
  }
}

function updateFocusUI() {
  const pill = document.getElementById("focusPill");
  const active = focusState.running || focusState.remaining < FOCUS_DURATION[focusState.mode];
  if (pill) {
    pill.hidden = !active;
    pill.classList.toggle("is-pause", focusState.mode === "pause");
    pill.innerHTML = `${icon(focusState.running ? "flame" : "stop")}<span>${formatClock(focusState.remaining)}</span>`;
  }
  const page = document.querySelector("[data-focus-page]");
  if (!page) return;
  const total = FOCUS_DURATION[focusState.mode];
  page.style.setProperty("--p", `${(1 - focusState.remaining / total) * 100}%`);
  page.querySelector("[data-focus-time]").textContent = formatClock(focusState.remaining);
  page.querySelector("[data-focus-mode]").textContent = focusState.mode === "lernen" ? "Lernzeit" : "Pause";
  page.classList.toggle("is-pause", focusState.mode === "pause");
  page.querySelector("[data-focus-toggle]").innerHTML = focusState.running ? `${icon("stop")} Pausieren` : `${icon("play")} ${focusState.remaining < total ? "Weiter" : "Starten"}`;
  page.querySelectorAll("[data-focus-mode-btn]").forEach((b) => b.classList.toggle("is-active", b.dataset.focusModeBtn === focusState.mode));
}

function viewFocus() {
  const today = loadJSON(ACTIVITY_KEY, {})[todayStr()] || {};
  return {
    title: "Fokus-Timer",
    back: SETTINGS_HASH,
    crumbs: settingsCrumbs("Fokus-Timer"),
    html: `
      ${pageHead({ eyebrow: "Konzentriert lernen", title: "Fokus-Timer", text: "25 Minuten lernen, 5 Minuten Pause. Der Timer läuft weiter, während du in der App lernst. Oben siehst du die Restzeit.", color: "#dc2626" })}
      <div class="focus" data-focus-page>
        <div class="focus-ring"><div class="focus-inner"><span data-focus-mode>Lernzeit</span><strong data-focus-time>25:00</strong></div></div>
        <div class="seg focus-modes">
          <button type="button" data-focus-mode-btn="lernen">Lernen 25</button>
          <button type="button" data-focus-mode-btn="pause">Pause 5</button>
        </div>
        <div class="focus-actions">
          <button class="btn btn-primary btn-wide" type="button" data-focus-toggle style="--c:#dc2626;">Starten</button>
          <button class="btn btn-ghost" type="button" data-focus-reset>Zurücksetzen</button>
        </div>
        <p class="hint center">Heute geschafft: ${plural(today.p || 0, "Fokus-Einheit", "Fokus-Einheiten")} · insgesamt ${badgeStats().focus}</p>
        <a class="btn btn-soft" href="#/heute">${icon("play")} Direkt mit „Heute dran“ loslegen</a>
      </div>`,
    mount(root) {
      root.querySelector("[data-focus-toggle]").addEventListener("click", () => (focusState.running ? focusPause() : focusStart()));
      root.querySelector("[data-focus-reset]").addEventListener("click", () => focusReset());
      root.querySelectorAll("[data-focus-mode-btn]").forEach((b) => b.addEventListener("click", () => focusReset(b.dataset.focusModeBtn)));
      updateFocusUI();
    }
  };
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) focusTick();
});

/* ==========================================================================
   Abzeichen & kleine Hinweise (Toast)
   ========================================================================== */

const BADGE_KEY = "lernapp-abzeichen";
const SUCCESS_KEY = "lernapp-erfolge";

const BADGES = [
  { id: "serie3", title: "Dranbleiber", text: "3 Tage in Folge gelernt", icon: "flame", test: (s) => s.best >= 3 },
  { id: "serie7", title: "Wochen-Serie", text: "7 Tage in Folge gelernt", icon: "flame", test: (s) => s.best >= 7 },
  { id: "serie30", title: "Lern-Gewohnheit", text: "30 Tage in Folge gelernt", icon: "flame", test: (s) => s.best >= 30 },
  { id: "karten10", title: "Erste Schritte", text: "10 Karten gewusst", icon: "cards", test: (s) => s.known >= 10 },
  { id: "karten100", title: "Kartenprofi", text: "100 Karten gewusst", icon: "cards", test: (s) => s.known >= 100 },
  { id: "karten500", title: "Wissensspeicher", text: "500 Karten gewusst", icon: "cards", test: (s) => s.known >= 500 },
  { id: "fragen50", title: "Neugierig", text: "50 Fragen beantwortet", icon: "quiz", test: (s) => s.questions >= 50 },
  { id: "fragen250", title: "Quizmaster", text: "250 Fragen beantwortet", icon: "quiz", test: (s) => s.questions >= 250 },
  { id: "fragen1000", title: "Tausender", text: "1.000 Fragen beantwortet", icon: "quiz", test: (s) => s.questions >= 1000 },
  { id: "fokus1", title: "Fokussiert", text: "Erste Fokus-Einheit geschafft", icon: "target", test: (s) => s.focus >= 1 },
  { id: "fokus10", title: "Tiefenarbeit", text: "10 Fokus-Einheiten geschafft", icon: "target", test: (s) => s.focus >= 10 },
  { id: "pruefung", title: "Bestanden!", text: "Eine Prüfung bestanden", icon: "award", test: (s) => s.examPassed },
  { id: "eigene", title: "Selbermacher", text: "Eigene Karte angelegt", icon: "pencil", test: (s) => s.own >= 1 },
  { id: "fehlerfrei", title: "Aufgeräumt", text: "Keine offenen Fehler (nach mind. 20 Fragen)", icon: "check", test: (s) => s.questions >= 20 && s.mistakes === 0 }
];

function badgeStats() {
  const act = loadJSON(ACTIVITY_KEY, {});
  const days = Object.values(act);
  return {
    best: Math.max(bestStreak(act), currentStreak(act)),
    known: knownCount(),
    questions: days.reduce((s, e) => s + (e.f || 0), 0),
    focus: days.reduce((s, e) => s + (e.p || 0), 0),
    examPassed: !!loadJSON(SUCCESS_KEY, {}).pruefung,
    own: ownCards().length,
    mistakes: mistakes.length
  };
}

function savedBadges() {
  const saved = loadJSON(BADGE_KEY, []);
  return Array.isArray(saved) ? saved : [];
}

function unlockedBadges() {
  return new Set(savedBadges().filter((id) => BADGES.some((b) => b.id === id)));
}

/* Abzeichen werden still gesammelt. Gemeldet wird nur am Ende einer Runde oder auf einer
   Hauptseite (say), und dann alle neuen zusammen in einer kurzen Zeile. */
let badgeTimer = null;
let badgeSay = false;
let badgeNews = [];
function checkBadgesSoon(say = false) {
  badgeSay = badgeSay || say;
  clearTimeout(badgeTimer);
  badgeTimer = setTimeout(checkBadges, 400);
}

function checkBadges() {
  const unlocked = unlockedBadges();
  const stats = badgeStats();
  const fresh = BADGES.filter((b) => !unlocked.has(b.id) && b.test(stats));
  if (fresh.length) {
    saveJSON(BADGE_KEY, [...savedBadges(), ...fresh.map((b) => b.id)]);
    badgeNews.push(...fresh);
  }
  const say = badgeSay;
  badgeSay = false;
  if (!say || !badgeNews.length || document.body.classList.contains("is-run") || document.body.classList.contains("has-overlay")) return;
  toast(badgeNews.length === 1 ? `Neues Abzeichen: ${badgeNews[0].title}` : `${badgeNews.length} neue Abzeichen unter „Fortschritt“`, "award");
  badgeNews = [];
}

function badgesHtml() {
  const unlocked = unlockedBadges();
  return `<div class="badges">${BADGES.map(
    (b) => `
      <div class="badge-item ${unlocked.has(b.id) ? "is-on" : ""}" title="${esc(b.text)}">
        <span class="badge-icon">${icon(b.icon)}</span>
        <strong>${esc(b.title)}</strong>
        <small>${esc(b.text)}</small>
      </div>`
  ).join("")}</div>`;
}

function toast(message, iconName = "check") {
  const el = document.createElement("div");
  el.className = "toast";
  el.setAttribute("role", "status");
  el.innerHTML = `${icon(iconName)}<span>${esc(message)}</span>`;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add("is-out"), 3200);
  setTimeout(() => el.remove(), 3700);
}

/* ==========================================================================
   Begriffe
   Einträge: window.LERN_GLOSSAR_WB (Weiterbildung) + Feld `begriffe` je Thema.
   Ein Begriff kann mehrere Einträge haben. Zusammengeführt wird in verknuepfung.js,
   dort steht auch die Seite eines Begriffs (#/verknuepfung/<begriff>).
   Liste: #/begriffe/<filter>[/lernen|/training]
     filter = alle | gemerkt | wb | wb-<modulId> | <themaId> | gebiet-<gruppe der Fachgebiete>
   Gelernt und gemerkt werden weiterhin Einträge: Ihre IDs und Kartentexte dürfen sich nicht ändern.
   ========================================================================== */

const GLOSSAR_STAR_KEY = "lernapp-begriffe-merk";
let glossaryCache = null;

function glossaryEntries() {
  if (glossaryCache) return glossaryCache;
  const list = [];
  (Array.isArray(window.LERN_GLOSSAR_WB) ? window.LERN_GLOSSAR_WB : []).forEach((b) => {
    if (!b || !b.begriff || !b.kurz) return;
    const m = wbModules.find((x) => x.id === Number(b.modul));
    list.push({
      begriff: String(b.begriff),
      kurz: String(b.kurz),
      mehr: b.mehr ? String(b.mehr) : "",
      siehe: Array.isArray(b.siehe) ? b.siehe : [],
      gruppe: m ? `wb-${m.id}` : "wb",
      bereich: "wb",
      quelle: m ? `Modul ${m.id}: ${m.topic}` : WEITERBILDUNG.titel,
      color: m ? m.color : WEITERBILDUNG.farbe,
      href: m ? `#/weiterbildung/modul/${m.id}/karten` : "#/weiterbildung"
    });
  });
  themen.forEach((t) =>
    (Array.isArray(t.begriffe) ? t.begriffe : []).forEach((b) => {
      if (!b || !b.begriff || !b.kurz) return;
      list.push({
        begriff: String(b.begriff),
        kurz: String(b.kurz),
        mehr: b.mehr ? String(b.mehr) : "",
        siehe: Array.isArray(b.siehe) ? b.siehe : [],
        gruppe: t.id,
        bereich: t.id,
        quelle: t.titel,
        color: t.farbe || "#0f766e",
        href: `#/thema/${encodeURIComponent(t.id)}`
      });
    })
  );
  list.forEach((e) => {
    e.id = `g${hashText(`${e.gruppe}|${e.begriff}`)}`;
    e.letter = glossaryLetter(e.begriff);
  });
  list.sort((a, b) => a.begriff.localeCompare(b.begriff, "de", { sensitivity: "base" }));
  glossaryCache = list;
  return list;
}

function glossaryLetter(text) {
  const c = foldText(text).replace(/^[^a-z0-9]+/, "").charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : "#";
}

function starredTerms() {
  return new Set(loadJSON(GLOSSAR_STAR_KEY, []));
}

function glossaryFilterInfo(filter) {
  if (!filter || filter === "alle") return { key: "alle", label: "Alle Begriffe", match: () => true };
  if (filter === "gemerkt") {
    const stars = starredTerms();
    return { key: "gemerkt", label: "Gemerkte Begriffe", match: (e) => stars.has(e.id) };
  }
  if (filter === "wb") return { key: "wb", label: WEITERBILDUNG.titel, match: (e) => e.bereich === "wb" };
  if (filter.startsWith("wb-")) {
    const m = wbModules.find((x) => `wb-${x.id}` === filter);
    return m ? { key: filter, label: `Modul ${m.id}: ${decodeText(m.topic)}`, match: (e) => e.gruppe === filter } : null;
  }
  const g = RUNDUM_GRUPPEN.find((x) => `gebiet-${x.id}` === filter);
  if (g) return { key: filter, label: g.titel, gebiet: g.id, match: () => false };
  const t = themen.find((x) => x.id === filter);
  return t ? { key: filter, label: t.titel, match: (e) => e.bereich === filter } : null;
}

/* Begriffe eines Filters. Ein Begriff zählt einmal, auch wenn er mehrere Einträge hat. */
function termRows(filter) {
  const info = glossaryFilterInfo(filter);
  return lookup().liste().filter((z) => (info.key === "alle" ? true : info.gebiet ? z.gebiete.includes(info.gebiet) : z.glossar.some(info.match)));
}

/* Begriffe als Karteikarten (für Lernen/Training und „Heute dran“). */
function termToCard(e) {
  return {
    front: esc(e.begriff),
    back: `${esc(e.kurz)}${e.mehr ? `<br /><small class="card-more">${esc(e.mehr)}</small>` : ""}`,
    label: `Begriff · ${esc(e.quelle)}`,
    color: e.color,
    href: glossaryHref(e)
  };
}

/* ---------- Stern: Gemerkt ist ein Begriff, wenn irgendein Eintrag gemerkt ist ---------- */

function isStarred(c, stars = starredTerms()) {
  return c.glossar.some((e) => stars.has(e.id));
}

/* Nur Begriffe mit Glossareintrag haben einen Stern: Gemerkt wird die Karte dieses Eintrags. */
function starButton(c, wide = false, on = isStarred(c)) {
  if (!c.glossar.length) return "";
  return `<button class="star ${wide ? "star-wide" : ""} ${on ? "is-on" : ""}" type="button" data-star="${c.slug}" aria-pressed="${on}"${wide ? "" : ` aria-label="${esc(c.name)} merken"`}><span aria-hidden="true">★</span>${wide ? `<span data-star-text>${on ? "Gemerkt" : "Merken"}</span>` : ""}</button>`;
}

function wireStars(box) {
  box.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-star]");
    if (!btn) return;
    const { c } = lookup().liste().find((z) => z.c.slug === btn.dataset.star);
    const stars = starredTerms();
    const on = !isStarred(c, stars);
    if (on) stars.add(lookup().hauptEintrag(c).id);
    else c.glossar.forEach((e) => stars.delete(e.id));
    saveJSON(GLOSSAR_STAR_KEY, [...stars]);
    btn.classList.toggle("is-on", on);
    btn.setAttribute("aria-pressed", on);
    const text = btn.querySelector("[data-star-text]");
    if (text) text.textContent = on ? "Gemerkt" : "Merken";
    const count = document.querySelector("[data-star-count]");
    if (count) count.textContent = termRows("gemerkt").length;
  });
}

/* ---------- Liste ---------- */

const TERMS_AT_ONCE = 40;
/* Stand der Liste beim Antippen eines Begriffs, für den Rückweg. */
let termListState = null;
let termReturn = null;
let termListLeave = null;

/* Von welcher Liste aus wurde ein Begriff geöffnet? */
document.addEventListener(
  "click",
  (event) => {
    const a = event.target.closest && event.target.closest('a[href^="#/verknuepfung/"]');
    if (!a) return;
    const [area, part, sub] = currentRoute();
    const list = area === "begriffe" || area === "rundum" || (area === "thema" && sub === "begriffe");
    if (!list) return;
    const place = area === "rundum" ? RUNDUM.find((b) => b.id === part) : area === "thema" ? themen.find((t) => t.id === part) : null;
    termReturn = { hash: location.hash, label: place ? place.titel : part && part !== "alle" ? glossaryFilterInfo(part).label : "Begriffe" };
    termListState = termListLeave && area !== "rundum" ? termListLeave(a) : null;
  },
  true
);

/* Suchfeld, Buchstaben und Liste. Aufgebaut wird immer nur ein Buchstabe oder ein Teil der Treffer. */
function termList(filter) {
  const N = lookup();
  const rows = termRows(filter);
  const groups = new Map();
  const put = (letter, item) => groups.set(letter, [...(groups.get(letter) || []), item]);
  const few = rows.length <= TERMS_AT_ONCE;
  rows.forEach((z) => {
    put(z.letter, { name: z.name, z });
    if (!few) z.zweit.forEach((name) => put(glossaryLetter(name), { name, z, see: true }));
  });
  const sorter = new Intl.Collator("de", { sensitivity: "base" });
  groups.forEach((list) => list.sort((a, b) => sorter.compare(a.name, b.name)));
  const letters = [...groups.keys()].sort();
  const first = letters.find((l) => l !== "#") || letters[0];

  const rowHtml = ({ name, z, see }, stars) =>
    see
      ? `<div class="term" style="--c:${z.color};"><a class="term-main" href="${z.href}"><strong>${esc(name)}</strong><span class="term-kurz">siehe ${esc(z.name)}</span></a></div>`
      : `<div class="term" style="--c:${z.color};"><a class="term-main" href="${z.href}"><strong>${esc(z.name)}</strong><span class="term-kurz">${esc(z.text)}</span></a>${starButton(z.c, false, isStarred(z.c, stars))}</div>`;
  const groupHtml = (letter, stars) => `<section class="term-group"><h2 class="term-letter">${letter}</h2><div class="term-list">${groups.get(letter).map((i) => rowHtml(i, stars)).join("")}</div></section>`;
  const entryCount = glossaryEntries().filter(glossaryFilterInfo(filter).match).length;
  const base = `#/begriffe/${encodeURIComponent(filter)}`;

  const html = !rows.length
    ? `<div class="empty small">Noch nichts gemerkt. Tippe bei einem Begriff auf ★, dann steht er hier und kommt in „Heute dran“.</div>`
    : `
      <div class="glossary-tools">
        <form class="search-box" role="search" onsubmit="return false;">
          ${icon("search")}
          <input id="termSearch" type="search" placeholder="Begriff suchen, z. B. Funnel" aria-label="Begriff suchen" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" />
        </form>
        ${
          entryCount >= 4
            ? `<div class="glossary-learn">
                <a class="btn btn-primary" style="--c:#0f766e;" href="${base}/lernen">${icon("cards")} Lernen</a>
                <a class="btn btn-soft" href="${base}/training">${icon("shuffle")} Training</a>
              </div>`
            : ""
        }
      </div>
      ${few ? "" : `<nav class="az-bar" aria-label="Buchstaben">${letters.map((l) => `<button type="button" data-letter="${l}">${l}</button>`).join("")}</nav>`}
      <div id="termList"></div>`;

  let state = { hash: "", letter: first, q: "", shown: TERMS_AT_ONCE };
  let draw = () => {};

  function mount(root) {
    const box = root.querySelector("#termList");
    if (!box) return;
    const input = root.querySelector("#termSearch");
    const bar = root.querySelector(".az-bar");
    let timer = null;
    draw = () => {
      const stars = starredTerms();
      if (bar) {
        bar.hidden = !!state.q;
        bar.querySelectorAll("button").forEach((b) => {
          const on = b.dataset.letter === state.letter;
          b.classList.toggle("is-active", on);
          if (on) b.setAttribute("aria-current", "true");
          else b.removeAttribute("aria-current");
          if (on) bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2;
        });
      }
      if (!state.q) {
        const next = letters[letters.indexOf(state.letter) + 1];
        box.innerHTML = few ? `<div class="term-list">${letters.flatMap((l) => groups.get(l)).map((i) => rowHtml(i, stars)).join("")}</div>` : `${groupHtml(state.letter, stars)}${next ? `<button class="btn btn-soft btn-wide" type="button" data-letter="${next}">Weiter mit ${next} ${icon("arrowRight")}</button>` : ""}`;
        return;
      }
      const hits = N.filtere(state.q, rows);
      const rest = hits.length - state.shown;
      box.innerHTML = hits.length
        ? `<div class="term-list">${hits.slice(0, state.shown).map((z) => rowHtml({ z }, stars)).join("")}</div>${rest > 0 ? `<button class="btn btn-soft btn-wide" type="button" data-more>${plural(Math.min(rest, TERMS_AT_ONCE), "weiteren Begriff", "weitere Begriffe")} zeigen</button>` : ""}`
        : `<div class="empty small"><p>Kein Begriff gefunden für „${esc(shortText(state.q, 60))}“.</p><a class="btn btn-soft" href="${esc(searchHash(state.q))}">Überall suchen</a></div>`;
      clearTimeout(timer);
      timer = setTimeout(() => box.isConnected && announce(hits.length ? plural(hits.length, "Begriff", "Begriffe") : "Kein Begriff gefunden"), 700);
    };
    const onClick = (event) => {
      const letter = event.target.closest("[data-letter]");
      if (letter) {
        state.letter = letter.dataset.letter;
        draw();
        announce(`Buchstabe ${state.letter}, ${plural(groups.get(state.letter).length, "Zeile", "Zeilen")}`);
        const top = bar.getBoundingClientRect().top - parseFloat(getComputedStyle(bar).top);
        if (box.contains(letter) || box.getBoundingClientRect().top < 0) window.scrollTo(0, box.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - bar.getBoundingClientRect().top + Math.min(0, top) - 8);
        if (!letter.isConnected) box.querySelector("a").focus({ preventScroll: true });
      } else if (event.target.closest("[data-more]")) {
        const n = state.shown;
        state.shown += TERMS_AT_ONCE;
        draw();
        const row = box.querySelectorAll(".term a")[n];
        if (row) row.focus({ preventScroll: true });
      }
    };
    box.addEventListener("click", onClick);
    if (bar) bar.addEventListener("click", onClick);
    wireStars(box);
    input.addEventListener("input", () => {
      state.q = input.value.trim();
      state.shown = TERMS_AT_ONCE;
      draw();
    });
    termListLeave = (a) => (box.contains(a) ? { ...state, hash: location.hash, y: window.scrollY, focus: a.getAttribute("href") } : null);
    draw();
  }

  function after(from, root) {
    const s = termListState;
    if (!s || s.hash !== location.hash || !from.startsWith("#/verknuepfung/")) return;
    state = { hash: s.hash, letter: groups.has(s.letter) ? s.letter : first, q: s.q, shown: s.shown };
    const input = root.querySelector("#termSearch");
    if (!input) return;
    input.value = s.q;
    draw();
    window.scrollTo(0, s.y);
    const link = s.focus && [...root.querySelectorAll("#termList a")].find((a) => a.getAttribute("href") === s.focus);
    if (link) link.focus({ preventScroll: true });
  }

  return { html, mount, after };
}

/* Kleine Einstiege zum Stöbern. Erst beim Aufklappen berechnet. */
function termDoors(box) {
  const d = lookup().einstiege();
  const chips = (list) => `<div class="vk-chips">${list.map((x) => `<a class="chip" href="${x.href}">${esc(x.name)}${x.n ? ` <small>${x.n}</small>` : ""}</a>`).join("")}</div>`;
  box.innerHTML = `
    ${d.fehler.length ? `<h2>Hier hattest du Fehler</h2>${chips(d.fehler)}` : ""}
    <h2>Nach Gebiet</h2>${chips(RUNDUM_GRUPPEN.map((g) => ({ href: `#/begriffe/gebiet-${g.id}`, name: g.titel, n: termRows(`gebiet-${g.id}`).length })).filter((x) => x.n))}
    <h2>Besonders gut vernetzt</h2>${chips(d.vernetzt)}`;
}

function viewGlossary(filter, mode) {
  const info = glossaryFilterInfo(filter);
  const base = info.key === "alle" ? "#/begriffe" : `#/begriffe/${encodeURIComponent(info.key)}`;
  const start = [{ label: "Start", href: "#/" }];
  const crumbs = info.key === "alle" ? [...start, { label: "Begriffe", href: "#/begriffe" }] : [...start, { label: "Begriffe", href: "#/begriffe" }, { label: info.label, href: base }];

  if (mode) {
    const cards = glossaryEntries().filter(info.match).map(termToCard);
    return {
      title: `${mode === "lernen" ? "Begriffe lernen" : "Begriffe-Training"} · ${info.label}`,
      back: base,
      crumbs: [...crumbs, { label: mode === "lernen" ? "Lernen" : "Training" }],
      html: `
        ${pageHead({
          eyebrow: esc(info.label),
          title: mode === "lernen" ? "Begriffe lernen" : "Begriffe-Training",
          text: mode === "lernen" ? `${plural(cards.length, "Karte", "Karten")} mit Wiederholung in Abständen.` : "Zuordnen, passt/passt nicht und die richtige Erklärung wählen. Jede Runde ist anders.",
          color: "#0f766e"
        })}
        <div id="glossaryMount"></div>`,
      mount(root) {
        const el = root.querySelector("#glossaryMount");
        if (mode === "lernen") mountDeck(el, cards, { key: `begriffe-${info.key}`, color: "#0f766e" });
        else mountTraining(el, cards, "#0f766e");
      }
    };
  }

  const rows = termRows(info.key);
  const themes = themen.filter((t) => (t.begriffe || []).length).map((t) => [t.id, t.titel]);
  const known = [["alle", "Alle"], ["gemerkt", "★ Gemerkt"], ["wb", "Weiterbildung"], ...themes];
  const filters = known.some(([key]) => key === info.key) ? known : [known[0], [info.key, info.label], ...known.slice(1)];
  const list = termList(info.key);
  const alle = info.key === "alle";

  return {
    title: alle ? "Begriffe" : info.key === "gemerkt" ? info.label : `Begriffe · ${info.label}`,
    back: "#/",
    crumbs: [...crumbs.slice(0, -1), { label: alle ? "Begriffe" : info.label }],
    html: `
      ${pageHead({
        eyebrow: alle ? "Nachschlagen" : "Begriffe",
        title: alle ? "Begriffe" : esc(info.label),
        text: rows.length && `${plural(rows.length, "Begriff", "Begriffe")}. Tippe einen an, dann siehst du alles dazu. ★ merkt ihn dir für „Heute dran“.`,
        color: "#0f766e"
      })}
      <nav class="chips glossary-filters" aria-label="Filter">${filters
        .map(([key, label]) => `<a class="chip ${key === info.key ? "is-active" : ""}"${key === info.key ? ' aria-current="page"' : ""} href="#/begriffe${key === "alle" ? "" : `/${encodeURIComponent(key)}`}">${esc(label)} <small${key === "gemerkt" ? " data-star-count" : ""}>${termRows(key).length}</small></a>`)
        .join("")}</nav>
      ${list.html}
      ${alle ? `<details class="card hit term-doors"><summary><strong>Stöbern</strong><span>Nach Gebiet, nach Fehlern, gut vernetzt</span></summary><div data-doors></div></details>` : ""}`,
    mount(root) {
      list.mount(root);
      const doors = root.querySelector(".term-doors");
      if (doors) doors.addEventListener("toggle", () => doors.open && termDoors(doors.querySelector("[data-doors]")), { once: true });
    },
    after: list.after
  };
}

/* ==========================================================================
   Version & Neuigkeiten
   ========================================================================== */

const CHANGELOG = Array.isArray(window.LERN_CHANGELOG) ? window.LERN_CHANGELOG : [];
const APP_VERSION = CHANGELOG.length ? CHANGELOG[0].version : "";
const VERSION_SEEN_KEY = "lernapp-version-gesehen";
/* Wer die App schon vor der Versionsanzeige hatte, bekommt die Neuigkeiten ab hier gezeigt. */
const VERSION_FALLBACK_SEEN = "2.1";

function compareVersions(a, b) {
  const pa = String(a).split(".").map(Number);
  const pb = String(b).split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d) return d;
  }
  return 0;
}

function changelogEntryHtml(entry, open = true) {
  return `
    <article class="card news-entry">
      <div class="news-head">
        <span class="news-version">Version ${esc(entry.version)}</span>
        <span class="news-date">${esc(entry.datum || "")}</span>
      </div>
      ${entry.titel ? `<h3>${esc(entry.titel)}</h3>` : ""}
      ${open ? `<ul class="news-list">${(entry.neu || []).map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}
    </article>`;
}

function viewNews() {
  return {
    title: "Was ist neu?",
    back: SETTINGS_HASH,
    crumbs: settingsCrumbs("Was ist neu?"),
    html: `
      ${pageHead({
        eyebrow: APP_VERSION ? `Aktuell: Version ${APP_VERSION}` : "Versionen",
        title: "Was ist neu?",
        text: "Alle Updates der Lernwelt, das neueste zuerst.",
        color: "#4f46e5"
      })}
      <div class="stack">${CHANGELOG.map((e) => changelogEntryHtml(e)).join("")}</div>`
  };
}

function versionFooter() {
  if (!APP_VERSION) return "";
  return `<a class="version-tag" href="#/neuigkeiten">Lernwelt · Version ${esc(APP_VERSION)} · Was ist neu?</a>`;
}

function showWhatsNewIfUpdated() {
  if (!APP_VERSION) return;
  let seen = null;
  try {
    seen = window.localStorage.getItem(VERSION_SEEN_KEY);
  } catch (error) {
    return;
  }
  const markSeen = () => {
    try {
      window.localStorage.setItem(VERSION_SEEN_KEY, APP_VERSION);
    } catch (error) {
      /* egal */
    }
  };
  /* Wer neu ist, hat kein Update bekommen. */
  if (!seen && FIRST_VISIT) return markSeen();
  const baseline = seen || VERSION_FALLBACK_SEEN;
  const fresh = CHANGELOG.filter((e) => compareVersions(e.version, baseline) > 0);
  if (!fresh.length) {
    if (seen !== APP_VERSION) markSeen();
    return;
  }

  const modal = document.createElement("div");
  modal.className = "modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.innerHTML = `
    <div class="modal-card">
      <div class="modal-badge">${icon("sparkle")}</div>
      <p class="eyebrow">Update installiert</p>
      <h2>Neu in Version ${esc(APP_VERSION)}</h2>
      <div class="modal-scroll">${fresh.map((e) => changelogEntryHtml(e)).join("")}</div>
      <button class="btn btn-primary btn-wide" type="button" data-modal-close>Alles klar</button>
    </div>`;
  const close = () => {
    markSeen();
    modal.remove();
    document.body.classList.remove("has-overlay");
  };
  modal.addEventListener("click", (event) => {
    if (event.target === modal || event.target.closest("[data-modal-close]")) close();
  });
  document.body.appendChild(modal);
  document.body.classList.add("has-overlay");
}

/* ---------- Start ---------- */

window.addEventListener("hashchange", render);
appEl.addEventListener("click", (event) => {
  const lead = event.target.closest(".page-head .lead");
  if (lead) lead.classList.toggle("is-open");
  const action = event.target.closest("[data-plan-action]");
  if (action) planAction(action.dataset.planAction);
});
linkCoreTwins();
render();
showWhatsNewIfUpdated();
updateAppBadge();

/* Zurück aus dem Hintergrund: Stand eines anderen Fensters übernehmen und an einem neuen Tag neu zeichnen,
   außer mitten in einer Runde oder beim Tippen. */
function onReturn() {
  if (document.hidden) return;
  syncState();
  const busy = document.body.classList.contains("is-run") || document.body.classList.contains("is-typing") || document.querySelector(".modal, .overlay");
  if (renderedDay && renderedDay !== todayStr() && !busy) render();
  updateAppBadge();
}
document.addEventListener("visibilitychange", onReturn);
window.addEventListener("pageshow", onReturn);
window.addEventListener("focus", onReturn);
/* Ein anderes Fenster hat gespeichert. */
window.addEventListener("storage", (event) => {
  if (!event.key || event.key.startsWith("lernapp-")) syncState();
});
