"use strict";

/* ==========================================================================
   KI fragen: baut fertige Prompts zum Einfügen in Claude oder ChatGPT.
   Es wird nichts automatisch gesendet, kein Inhalt landet in einer URL.

   Für andere Bereiche:
     window.lernKiFragen({ titel, kontext, aufgabe, antwort, kriterien })
   Alle Felder sind reiner Text (kein HTML), optional bis auf eines von
   titel/aufgabe. kriterien darf Text oder eine Liste von Texten sein.
   ========================================================================== */
(() => {
  const KEY = "lernapp-kifragen";
  const FARBE = "#4f46e5";
  const MAX_VERLAUF = 20;
  const MAX_ZEICHEN = 150000;
  const MAX_VORLAGEN = 50;

  const REGELN = [
    "Regeln für deine Antwort:",
    "- Antworte auf Deutsch, knapp und leicht verständlich.",
    "- Markiere alles, was unsicher, umstritten oder möglicherweise veraltet ist, mit „Unsicher:“.",
    "- Erfinde keine Quellen, Zahlen oder Zitate. Wenn du etwas nicht weißt, sag das.",
    "- Wenn die Lösung oder Angaben aus meiner Lern-App fachlich falsch wirken, weise mich darauf hin."
  ].join("\n");

  const ICON = '<path d="M21 11.5a8 8 0 0 1-8 8H4l2-3.4a8 8 0 1 1 15-4.6z"/><path d="M13 7.5l1.1 2.9 2.9 1.1-2.9 1.1L13 15.500l-1.1-2.900L9 11.500l2.900-1.100z"/>';
  const ic = (name) => {
    if (!ICONS.kifragen) ICONS.kifragen = ICON;
    if (!ICONS.kifragenCopy) ICONS.kifragenCopy = '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>';
    if (!ICONS.kifragenShare) ICONS.kifragenShare = '<path d="M12 15V3m-4 4 4-4 4 4"/><path d="M7 11H5v10h14V11h-2"/>';
    return icon(name);
  };

  /* ---------- Text ---------- */

  const txt = (v) => String(v ?? "").replace(/\r\n?/g, "\n").trim();

  /* HTML aus Fragen zu lesbarem Text. DOMParser führt nichts aus und lädt nichts. */
  function klar(html) {
    const doc = new DOMParser().parseFromString(`<body>${String(html ?? "")}</body>`, "text/html");
    doc.querySelectorAll("script, style").forEach((el) => el.remove());
    doc.querySelectorAll("br").forEach((el) => el.replaceWith("\n"));
    doc.querySelectorAll("li").forEach((el) => el.prepend("\n- "));
    doc.querySelectorAll("p, div, ul, ol, .case-box").forEach((el) => el.append("\n"));
    const text = doc.body.textContent
      .replace(/[^\S\n]+/g, " ")
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return text || txt(html);
  }

  const abschnitte = (...teile) => teile.filter(Boolean).join("\n\n");
  const block = (titel, inhalt) => (txt(inhalt) ? `${titel}:\n${txt(inhalt)}` : "");
  const zitat = (text) => txt(text).split("\n").map((z) => `> ${z}`).join("\n");
  const kurz = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

  /* ---------- Speicher ---------- */

  function lade() {
    const d = loadJSON(KEY, {}) || {};
    const liste = (x) => (Array.isArray(x) ? x.filter((e) => e && typeof e.id === "string" && typeof e.text === "string") : []);
    return {
      vorlagen: liste(d.vorlagen).map((v) => ({ id: v.id, name: txt(v.name) || "Ohne Namen", text: v.text })),
      verlauf: liste(d.verlauf).map((v) => ({ id: v.id, zeit: Number(v.zeit) || 0, titel: txt(v.titel) || "Prompt", text: v.text, entwurf: !!v.entwurf }))
    };
  }

  function sichere(d) {
    saveJSON(KEY, d);
    try {
      return window.localStorage.getItem(KEY) === JSON.stringify(d);
    } catch (error) {
      return false;
    }
  }

  const neueId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

  function merkeVerlauf(titel, text, entwurf = false) {
    if (!txt(text)) return;
    const d = lade();
    const alt = d.verlauf.find((v) => v.text === text);
    if (alt && entwurf) return;
    d.verlauf = [{ id: neueId(), zeit: Date.now(), titel, text, entwurf }, ...d.verlauf.filter((v) => v.text !== text)].slice(0, MAX_VERLAUF);
    let summe = 0;
    d.verlauf = d.verlauf.filter((v, i) => (summe += v.text.length) <= MAX_ZEICHEN || i === 0);
    sichere(d);
    zeichneVerlauf();
  }

  /* ---------- Frage und Antwort als Text, je Fragetyp ---------- */

  const TYP_NAMEN = { single: "Auswahlfrage", multi: "Auswahlfrage (mehrere Antworten möglich)", match: "Zuordnen", number: "Rechenaufgabe", order: "Reihenfolge", spot: "Fehler finden", open: "Offene Frage" };
  const ART_NAMEN = { tf: "Richtig oder falsch", gap: "Lückentext", case: "Fallbeispiel", fit: "Passt das zusammen?", pick: "Passende Erklärung finden" };
  const SICHER = { geraten: "geraten", unsicher: "unsicher", sicher: "sicher" };

  function frageText(q) {
    const doc = new DOMParser().parseFromString(`<body>${String(q.prompt ?? "")}</body>`, "text/html");
    const fall = doc.querySelector(".case-box");
    if (!fall) return block(q.kind === "tf" ? "Aussage" : "Frage", klar(q.prompt));
    const fallText = klar(fall.innerHTML);
    fall.remove();
    return abschnitte(block("Fall", fallText), block("Frage", klar(doc.body.innerHTML)));
  }

  function frageKontext(item, q, a) {
    const teile = [];
    const leer = "(keine Angabe)";
    let aufgabe = "";
    let mein = "";
    let loesung = "";

    if (q.type === "match") {
      const pairs = q.pairs.map((p) => p.map(klar));
      const wahl = a.match || {};
      aufgabe = block("Auswahl zum Zuordnen", `Links: ${pairs.map((p) => p[0]).join(" | ")}\nRechts: ${(a.rightOrder || pairs.map((_, i) => i)).map((i) => pairs[i][1]).join(" | ")}`);
      mein = pairs.map((p, i) => `- ${p[0]} → ${pairs[wahl[i]] ? pairs[wahl[i]][1] : leer}${wahl[i] === i ? "" : " (falsch)"}`).join("\n");
      loesung = pairs.map((p) => `- ${p[0]} → ${p[1]}`).join("\n");
    } else if (q.type === "order") {
      const steps = q.steps.map(klar);
      aufgabe = block("Zu ordnende Schritte", [...steps].sort((x, y) => x.localeCompare(y, "de")).map((s) => `- ${s}`).join("\n"));
      mein = (a.order || []).map((si, i) => `${i + 1}. ${steps[si]}${si === i ? "" : " (falsche Stelle)"}`).join("\n");
      loesung = steps.map((s, i) => `${i + 1}. ${s}`).join("\n");
    } else if (q.type === "number") {
      const einheit = klar(q.unit || "");
      mein = txt(a.num) ? `${txt(a.num)}${einheit && !txt(a.num).endsWith(einheit) ? ` ${einheit}` : ""}` : leer;
      loesung = klar(solutionText(q));
      if (q.tolerance) loesung += ` (akzeptierte Abweichung: ${String(Number(q.tolerance.toFixed(4))).replace(".", ",")})`;
    } else if (q.type === "spot") {
      const gewaehlt = a.spot || [];
      aufgabe = block("Textstellen (gesucht sind die falschen oder problematischen)", q.segments.map((s, i) => `${i + 1}. ${klar(s.text)}`).join("\n"));
      const zeile = (i) => `- ${i + 1}. ${klar(q.segments[i].text)}`;
      mein = gewaehlt.length
        ? [...gewaehlt].sort((x, y) => x - y).map((i) => `${zeile(i)} (${q.segments[i].bad ? "richtig erkannt" : "ist kein Fehler"})`).join("\n")
        : leer;
      const fehlt = q.segments.map((s, i) => (s.bad && !gewaehlt.includes(i) ? i + 1 : 0)).filter(Boolean);
      if (fehlt.length) mein += `\nÜbersehen: Stelle ${fehlt.join(", ")}`;
      loesung = q.segments.map((s, i) => (s.bad ? `${zeile(i)}${s.why ? `: ${klar(s.why)}` : ""}` : "")).filter(Boolean).join("\n");
    } else if (q.type === "open") {
      mein = txt(a.text) || leer;
      loesung = klar(q.sample);
    } else {
      const opt = (i) => `${i + 1}) ${klar(q.options[i])}`;
      const alle = (list) => list.filter((i) => q.options[i] !== undefined).sort((x, y) => x - y).map(opt).join("\n");
      aufgabe = block("Antwortmöglichkeiten", q.options.map((_, i) => opt(i)).join("\n"));
      mein = alle([...(a.selected || [])]) || leer;
      loesung = alle([...(q.correct || [])]) || "(fehlt in der Lern-App, bitte selbst ermitteln)";
    }

    const herkunft = item && item.label ? klar(item.label) : "";
    teile.push(`Fragetyp: ${ART_NAMEN[q.kind] || TYP_NAMEN[q.type] || "Frage"}${herkunft ? `\nThema: ${herkunft}` : ""}`);
    teile.push(frageText(q), aufgabe, block("Meine Antwort", mein));
    if (q.type !== "open") teile.push(`Ergebnis laut Lern-App: ${a.correct ? "richtig" : "nicht richtig"}${SICHER[a.conf] ? ` (ich war mir: ${SICHER[a.conf]})` : ""}`);
    teile.push(block(q.type === "open" ? "Musterantwort" : "Richtige Lösung laut Lern-App", loesung));
    teile.push(q.explanation ? block("Erklärung in der Lern-App", klar(q.explanation)) : "");
    teile.push(txt(a.why) ? block("Meine eigene Notiz dazu", a.why) : "");
    return abschnitte(...teile);
  }

  const promptAus = (auftrag, kontext) => abschnitte(`Du bist mein geduldiger Lernbegleiter für Online-Marketing.\n\n${auftrag}`, kontext, REGELN);

  const AUFTRAG = {
    einfach: "Erkläre mir die folgende Frage und ihre Lösung so einfach, dass ich sie ohne Vorwissen verstehe. Nutze ein kurzes Alltagsbild und schließe mit einem Merksatz.",
    falsch: "Erkläre mir, warum meine Antwort nicht richtig ist. Nenne zuerst den Denkfehler, der wahrscheinlich dahintersteckt, dann warum die richtige Lösung stimmt, und zum Schluss, woran ich das beim nächsten Mal erkenne.",
    richtig: "Meine Antwort war richtig. Erkläre mir, warum sie stimmt und warum die Alternativen oder typische andere Antworten nicht passen. Prüfe mit einer kurzen Frage, ob ich das Prinzip verstanden habe.",
    praxis: "Gib mir ein konkretes Praxisbeispiel aus dem Marketing-Alltag zu dieser Frage: Ausgangslage, was man tut, warum und woran man den Erfolg erkennt. Kennzeichne ausgedachte Zahlen und Firmen als Beispiel.",
    test: "Teste mich mit drei Nachfragen zum Thema dieser Frage, von leicht nach schwer. Stelle immer nur EINE Frage und warte auf meine Antwort. Gib danach kurz Rückmeldung und erst dann die nächste Frage. Verrate die Lösung nicht vorher.",
    verstehen: "Prüfe mein Verständnis. Unten steht, wie ich es in eigenen Worten verstehe. Sag mir, was daran stimmt, was ungenau oder falsch ist und was fehlt. Stelle mir danach eine Frage, mit der ich die größte Lücke schließen kann."
  };

  const FELD_VERSTEHEN = { label: "So verstehe ich es", platzhalter: "Erkläre es in deinen eigenen Worten …" };
  const eigeneWorte = (wert, name = "Mein Verständnis in eigenen Worten") => `${name}:\n${txt(wert) ? zitat(wert) : "(noch leer – bitte mich zuerst, es in eigenen Worten zu erklären)"}`;

  function frageDialog({ item, q, a }, opener) {
    const kontext = frageKontext(item, q, a);
    const p = (k) => () => promptAus(AUFTRAG[k], kontext);
    const warum = q.type === "open" ? null : a.correct ? { id: "richtig", label: "Warum ist meine Antwort richtig?", bau: p("richtig") } : { id: "falsch", label: "Warum ist meine Antwort falsch?", bau: p("falsch") };
    oeffne({
      titel: "KI zu dieser Frage",
      verlaufTitel: kurz(klar(q.prompt).replace(/\s+/g, " "), 80),
      start: q.type === "open" || a.correct ? "einfach" : "falsch",
      wert: txt(a.why),
      opener,
      modi: [
        { id: "einfach", label: "Einfach erklären", bau: p("einfach") },
        warum,
        { id: "praxis", label: "Praxisbeispiel", bau: p("praxis") },
        { id: "test", label: "Teste mich mit Nachfragen", bau: p("test") },
        { id: "verstehen", label: "Mein Verständnis prüfen", feld: FELD_VERSTEHEN, bau: (w) => promptAus(AUFTRAG.verstehen, abschnitte(kontext, eigeneWorte(w))) }
      ].filter(Boolean)
    });
  }

  /* ---------- Rundum-Bereich ---------- */

  function rundumModi(b) {
    const liste = (x, f) => (Array.isArray(x) ? x.map(f).join("\n") : "");
    const kontext = abschnitte(
      `Themenbereich: ${txt(b.titel)}`,
      block("Worum es geht", b.kurz),
      block("Merksatz", b.merke),
      block("Begriffe", (Array.isArray(b.begriffe) ? b.begriffe : []).map((x) => x[0]).join(", ")),
      b.vorgehen ? block(`Vorgehen (${txt(b.vorgehen.titel)})`, liste(b.vorgehen.schritte, ([t, d], i) => `${i + 1}. ${t}: ${d}`)) : "",
      block("Typische Fehler", liste(b.fehler, ([f, r]) => `- Falsch: ${f}. Besser: ${r}.`))
    );
    const fragen = block("Prüffragen aus meiner Lern-App (als Orientierung)", liste(b.check, ([f, l]) => `- ${f}\n  Lösung: ${l}`));
    return [
      { id: "erklaeren", label: "Erklären", bau: () => promptAus("Erkläre mir den folgenden Themenbereich von Grund auf: erst das Wichtigste in drei Sätzen, dann die Zusammenhänge zwischen den Begriffen mit einem durchgehenden Beispiel, zum Schluss drei Merksätze.", kontext) },
      { id: "abfragen", label: "Abfragen", bau: () => promptAus("Frag mich zum folgenden Themenbereich ab: fünf Fragen, von leicht nach schwer, gemischt aus Wissen und Anwendung. Stelle immer nur EINE Frage, warte auf meine Antwort und gib kurz Rückmeldung. Fasse am Ende zusammen, was sitzt und was ich wiederholen sollte.", abschnitte(kontext, fragen)) },
      { id: "praxisfall", label: "Praxisfall", bau: () => promptAus("Erfinde einen realistischen Praxisfall zum folgenden Themenbereich (ausgedachte Firma, Ziel, Budget, ein paar Zahlen, ein Problem). Lass mich Schritt für Schritt entscheiden, was ich tue. Gib nach jeder Entscheidung die Folge und eine kurze Einschätzung, erst dann geht es weiter. Verrate keine Musterlösung vorab.", kontext) },
      {
        id: "feynman",
        label: "Ich erkläre, du findest Lücken",
        feld: { label: "Meine Erklärung", platzhalter: "Erkläre den Bereich so, als würdest du ihn jemandem ohne Vorwissen beibringen …" },
        bau: (w) => promptAus("Wir arbeiten mit der Feynman-Methode: Ich erkläre, du findest die Lücken. Sag mir, was an meiner Erklärung stimmt, was falsch oder ungenau ist, welche wichtigen Punkte fehlen und wo ich nur Fachwörter wiederhole, ohne sie zu erklären. Schreib mir keine fertige Erklärung, sondern stelle mir zu den zwei größten Lücken je eine Frage.", abschnitte(kontext, eigeneWorte(w, "Meine Erklärung")))
      }
    ];
  }

  const bereiche = new Map();
  const feynman = new Map();

  function rundumHtml(b) {
    bereiche.set(b.id, b);
    const id = esc(b.id);
    return `
      <section class="rd-sec kf-rundum" aria-label="KI fragen">
        <h2>Mit KI vertiefen</h2>
        <p class="rd-text">Fertige Prompts zu „${esc(b.titel)}“ zum Kopieren.</p>
        <div class="kf-reihe">
          ${rundumModi(b).filter((m) => !m.feld).map((m) => `<button class="btn btn-soft" type="button" data-kifragen-rundum="${m.id}" data-kifragen-bereich="${id}">${esc(m.label)}</button>`).join("")}
        </div>
        <div class="card kf-feynman">
          <label for="kfFeynman"><strong>Feynman: Ich erkläre, du findest Lücken</strong><span>Schreib auf, was du noch weißt, ohne oben nachzusehen.</span></label>
          <textarea id="kfFeynman" class="kf-feld" rows="4" data-kifragen-feynman="${id}" placeholder="In meinen Worten …">${esc(feynman.get(b.id) || "")}</textarea>
          <button class="btn btn-soft" type="button" data-kifragen-rundum="feynman" data-kifragen-bereich="${id}">${ic("kifragen")} Lücken finden lassen</button>
        </div>
      </section>`;
  }

  /* ---------- Öffentliche Funktion ---------- */

  window.lernKiFragen = (angaben = {}) => {
    const d = angaben && typeof angaben === "object" ? angaben : {};
    const titel = txt(d.titel) || "KI fragen";
    const kriterien = Array.isArray(d.kriterien) ? d.kriterien.map((k) => `- ${txt(k)}`).filter((k) => k !== "- ").join("\n") : txt(d.kriterien);
    const basis = abschnitte(txt(d.titel) ? `Titel: ${titel}` : "", block("Kontext", d.kontext), block("Aufgabe", d.aufgabe), block("Kriterien", kriterien));
    const feld = { label: "Meine Antwort", platzhalter: "Deine Antwort oder dein Entwurf …" };
    const mit = (w) => abschnitte(basis, eigeneWorte(w, "Meine Antwort"));
    const bau = (auftrag, immer) => (w) => promptAus(auftrag, immer || txt(w) ? mit(w) : basis);
    const start = txt(d.antwort) ? "pruefen" : "einfach";
    oeffne({
      titel,
      start,
      wert: txt(d.antwort),
      opener: document.activeElement,
      modi: [
        { id: "pruefen", label: "Meine Antwort prüfen", feld, bau: bau(`Prüfe meine Antwort auf die folgende Aufgabe${kriterien ? " anhand der genannten Kriterien" : ""}. Sag mir erst, was gelungen ist, dann was falsch ist oder fehlt, und nenne die eine Änderung, die am meisten bringt. Schreib sie nicht komplett für mich neu.`, true) },
        { id: "verbessern", label: "Tipps statt Lösung", feld, bau: bau("Gib mir zu meiner Antwort auf die folgende Aufgabe drei konkrete Tipps, mit denen ich sie selbst verbessern kann. Verrate die Lösung nicht.", true) },
        { id: "einfach", label: "Einfach erklären", bau: bau("Erkläre mir die folgende Aufgabe und das Wissen dahinter so einfach, dass ich sie ohne Vorwissen verstehe. Löse sie nicht vollständig für mich.") },
        { id: "praxis", label: "Praxisbeispiel", bau: bau("Zeig mir an einem konkreten, anderen Praxisbeispiel, wie man bei so einer Aufgabe vorgeht. Kennzeichne ausgedachte Zahlen und Firmen als Beispiel.") },
        { id: "test", label: "Teste mich mit Nachfragen", bau: bau("Teste mich mit drei Nachfragen zur folgenden Aufgabe. Stelle immer nur EINE Frage, warte auf meine Antwort und gib kurz Rückmeldung.") }
      ]
    });
  };

  /* ---------- Vorlagen ---------- */

  const THEMA = /\[thema\]/gi;
  const VORLAGEN = [
    ["frei", "Freie Frage", "Frag, was du willst, die Lernregeln sind dabei", "Beantworte mir diese Frage zu Online-Marketing:\n\n[Thema]"],
    ["einfach", "Einfach erklären", "Für den Einstieg in ein Thema", "Erkläre mir [Thema] so einfach, dass ich es ohne Vorwissen verstehe. Nutze ein Alltagsbild, ein Beispiel aus dem Marketing und einen Merksatz."],
    ["abfragen", "Abfragen lassen", "Fünf Fragen, eine nach der anderen", "Frag mich zu [Thema] ab: fünf Fragen, von leicht nach schwer. Stelle immer nur EINE Frage, warte auf meine Antwort und gib kurz Rückmeldung. Sag mir am Ende, was ich wiederholen sollte."],
    ["vergleich", "Begriffe unterscheiden", "Für leicht verwechselbare Begriffe", "Erkläre mir den Unterschied: [Thema]. Vergleiche in einer kleinen Tabelle (Bedeutung, wofür, Beispiel, typische Verwechslung) und gib mir eine Eselsbrücke."],
    ["praxis", "Praxisfall üben", "Schritt für Schritt entscheiden", "Erfinde einen realistischen Praxisfall zu [Thema]. Lass mich Schritt für Schritt entscheiden und gib nach jeder Entscheidung die Folge und eine kurze Einschätzung. Verrate keine Musterlösung vorab."],
    ["sokrates", "Sokratisch lernen", "Die KI fragt, du kommst selbst darauf", "Hilf mir, [Thema] selbst zu verstehen. Erkläre es nicht, sondern führe mich mit kurzen Fragen hin, immer nur eine. Gib einen Hinweis, wenn ich feststecke."],
    ["karten", "Karteikarten erstellen", "Für „Meine Karten“ in der App", "Erstelle zehn Karteikarten zu [Thema]: je eine Frage, die nur einen Gedanken prüft, und eine Antwort in höchstens zwei Sätzen. Mische Wissen und Anwendung."],
    ["plan", "Lernplan machen", "Eine Woche mit kurzen Einheiten", "Erstelle mir einen Lernplan für sieben Tage zu [Thema], 20 Minuten pro Tag. Plane Wiederholungen und Selbsttests ein. Frag mich zuerst, was ich schon kann."]
  ];

  function vorlageOeffnen(name, text, opener) {
    const hat = /\[thema\]/i.test(text);
    oeffne({
      titel: name,
      opener,
      wert: "",
      start: "v",
      modi: [{
        id: "v",
        label: name,
        feld: hat ? { label: "Thema oder Frage", platzhalter: "z. B. Suchintention", zeilen: 2 } : null,
        bau: (w) => abschnitte(text.replace(THEMA, () => txt(w) || "[Thema]"), text.includes("Regeln für deine Antwort") ? "" : REGELN)
      }]
    });
  }

  /* ---------- Dialog ---------- */

  let offen = null;

  function oeffne(cfg) {
    schliesse();
    const dlg = document.createElement("dialog");
    const z = { cfg, dlg, modus: cfg.modi.find((m) => m.id === cfg.start) || cfg.modi[0], wert: cfg.wert || "", texte: new Map(), geaendert: new Set(), weg: false };
    dlg.className = "kf-dialog";
    dlg.setAttribute("aria-labelledby", "kfTitel");
    dlg.setAttribute("aria-describedby", "kfHinweis");
    dlg.style.setProperty("--c", FARBE);
    dlg.innerHTML = `
      <div class="kf-kopf">
        <h2 id="kfTitel" tabindex="-1">${esc(cfg.titel)}</h2>
        <button class="btn btn-ghost icon-only" type="button" data-kf="zu" aria-label="Schließen">${ic("x")}</button>
      </div>
      <div class="kf-inhalt">
        ${hinweisHtml("kfHinweis")}
        ${cfg.modi.length > 1 ? `<div class="kf-modi" role="group" aria-label="Was soll die KI tun?">${cfg.modi.map((m) => `<button type="button" class="chip" data-kf-modus="${esc(m.id)}">${esc(m.label)}</button>`).join("")}</div>` : ""}
        <label class="kf-block" data-kf-feldblock hidden><span></span><textarea class="kf-feld" data-kf-feld></textarea></label>
        <label class="kf-block"><span>Prompt (du kannst ihn ändern)</span><textarea class="kf-feld kf-prompt" data-kf-prompt rows="11" spellcheck="false"></textarea></label>
        <button class="kf-neu" type="button" data-kf="neu" hidden>Prompt neu erzeugen</button>
      </div>
      <div class="kf-fuss">
        <p class="kf-status" role="status" aria-live="polite"></p>
        <div class="kf-reihe">
          <button class="btn btn-primary" type="button" data-kf="kopieren">${ic("kifragenCopy")} Kopieren</button>
          ${typeof navigator.share === "function" ? `<button class="btn btn-soft" type="button" data-kf="teilen">${ic("kifragenShare")} Teilen</button>` : ""}
        </div>
        <div class="kf-reihe kf-links" hidden>
          <a class="btn btn-soft" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Claude öffnen ${ic("external")}</a>
          <a class="btn btn-soft" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT öffnen ${ic("external")}</a>
        </div>
      </div>`;
    const $ = (s) => dlg.querySelector(s);
    const prompt = $("[data-kf-prompt]");
    const feld = $("[data-kf-feld]");
    const links = $(".kf-links");
    const status = (t) => {
      $(".kf-status").textContent = t;
    };
    const text = () => (z.texte.has(z.modus.id) ? z.texte.get(z.modus.id) : z.modus.bau(z.wert));
    const unkopiert = () => {
      if (!links.hidden) status("Geändert. Bitte noch einmal kopieren.");
      links.hidden = true;
    };
    const zeige = () => {
      dlg.querySelectorAll("[data-kf-modus]").forEach((b) => {
        const an = b.dataset.kfModus === z.modus.id;
        b.classList.toggle("is-active", an);
        b.setAttribute("aria-pressed", String(an));
      });
      const f = z.modus.feld;
      $("[data-kf-feldblock]").hidden = !f;
      if (f) {
        $("[data-kf-feldblock] span").textContent = f.label;
        feld.placeholder = f.platzhalter || "";
        feld.rows = f.zeilen || 4;
        if (feld.value !== z.wert) feld.value = z.wert;
      }
      prompt.value = text();
      $('[data-kf="neu"]').hidden = !z.texte.has(z.modus.id);
    };
    const fertig = (meldung) => {
      z.geaendert.delete(z.modus.id);
      merkeVerlauf(cfg.verlaufTitel || cfg.titel, prompt.value);
      links.hidden = false;
      status(meldung);
    };
    const kopieren = async () => {
      const inhalt = prompt.value;
      if (!inhalt.trim()) return status("Der Prompt ist leer.");
      let ok = false;
      try {
        await navigator.clipboard.writeText(inhalt);
        ok = true;
      } catch (error) {
        ok = false;
      }
      if (z.weg) return merkeVerlauf(cfg.verlaufTitel || cfg.titel, inhalt);
      /* Während des Wartens geändert: nicht als kopiert melden. */
      if (ok && prompt.value !== inhalt) return status("Geändert. Bitte noch einmal kopieren.");
      if (!ok) {
        prompt.focus();
        prompt.setSelectionRange(0, prompt.value.length);
        try {
          ok = document.execCommand("copy");
        } catch (error) {
          ok = false;
        }
      }
      fertig(ok ? "Kopiert. Öffne jetzt deine KI und füge den Text dort ein." : "Kopieren ging nicht automatisch. Der Text ist markiert: Halte ihn gedrückt oder drücke Strg/Cmd + C.");
    };
    const teilen = async () => {
      if (!prompt.value.trim()) return status("Der Prompt ist leer.");
      try {
        await navigator.share({ text: prompt.value });
        if (!z.weg) fertig("Geteilt.");
      } catch (error) {
        if (!z.weg && error.name !== "AbortError") status("Teilen ging nicht. Nutze stattdessen „Kopieren“.");
      }
    };

    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) {
        const r = dlg.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) schliesse();
        return;
      }
      const m = e.target.closest("[data-kf-modus]");
      if (m) {
        z.modus = cfg.modi.find((x) => x.id === m.dataset.kfModus) || z.modus;
        links.hidden = true;
        status("");
        return zeige();
      }
      const b = e.target.closest("[data-kf]");
      if (!b) return;
      if (b.dataset.kf === "zu") schliesse();
      else if (b.dataset.kf === "kopieren") kopieren();
      else if (b.dataset.kf === "teilen") teilen();
      else if (b.dataset.kf === "neu") {
        z.texte.delete(z.modus.id);
        z.geaendert.delete(z.modus.id);
        links.hidden = true;
        zeige();
        status("Prompt neu erzeugt.");
        prompt.focus();
      }
    });
    prompt.addEventListener("input", () => {
      z.texte.set(z.modus.id, prompt.value);
      z.geaendert.add(z.modus.id);
      $('[data-kf="neu"]').hidden = false;
      unkopiert();
    });
    feld.addEventListener("input", () => {
      z.wert = feld.value;
      if (cfg.beiFeld) cfg.beiFeld(z.wert);
      z.geaendert.add(z.modus.id);
      unkopiert();
      if (z.texte.has(z.modus.id)) status("Du hast den Prompt von Hand geändert. Tippe auf „Prompt neu erzeugen“, um dieses Feld zu übernehmen.");
      else prompt.value = text();
    });
    /* Tasten gehören dem Dialog: Karteikarten und Overlays dahinter reagieren sonst mit. */
    dlg.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        schliesse();
      } else if (e.key === "Tab") {
        const ziele = [...dlg.querySelectorAll("button, a[href], textarea")].filter((el) => el.getClientRects().length);
        const erstes = ziele[0];
        const letztes = ziele[ziele.length - 1];
        const akt = document.activeElement;
        if (e.shiftKey && (akt === erstes || !ziele.includes(akt))) {
          e.preventDefault();
          letztes.focus();
        } else if (!e.shiftKey && akt === letztes) {
          e.preventDefault();
          erstes.focus();
        }
      }
    });
    dlg.addEventListener("cancel", (e) => {
      e.preventDefault();
      schliesse();
    });
    /* „close“ kommt verzögert: nie einen inzwischen neu geöffneten Dialog treffen. */
    dlg.addEventListener("close", () => offen === z && schliesse());

    z.text = (id) => {
      const m = cfg.modi.find((x) => x.id === id);
      return z.texte.has(id) ? z.texte.get(id) : m ? m.bau(z.wert) : "";
    };
    offen = z;
    zeige();
    document.body.appendChild(dlg);
    document.documentElement.classList.add("kf-offen");
    if (typeof dlg.showModal === "function") dlg.showModal();
    else {
      dlg.setAttribute("open", "");
      dlg.setAttribute("role", "dialog");
      dlg.setAttribute("aria-modal", "true");
    }
    $("#kfTitel").focus({ preventScroll: true });
  }

  /* Ungesichert Getipptes geht nicht verloren, es landet als Entwurf im Verlauf. */
  function schliesse({ fokus = true } = {}) {
    const z = offen;
    if (!z) return;
    offen = null;
    z.weg = true;
    const titel = z.cfg.verlaufTitel || z.cfg.titel;
    z.geaendert.forEach((id) => merkeVerlauf(titel, z.text(id), true));
    if (z.dlg.open && typeof z.dlg.close === "function") z.dlg.close();
    z.dlg.remove();
    document.documentElement.classList.remove("kf-offen");
    if (!fokus) return;
    /* Der Auslöser kann inzwischen neu gezeichnet sein: dann den gleichen Knopf suchen. */
    let ziel = z.cfg.opener;
    if (ziel && !ziel.isConnected && ziel.dataset) {
      const attr = Object.keys(ziel.dataset).filter((k) => k.startsWith("kifragen"));
      ziel = attr.length
        ? [...document.querySelectorAll("button")].find((b) => attr.every((k) => b.dataset[k] === ziel.dataset[k]))
        : null;
    }
    if (ziel && ziel !== document.body && typeof ziel.focus === "function") ziel.focus({ preventScroll: true });
  }

  const hinweisHtml = (id = "") => `
    <p class="kf-hinweis" ${id ? `id="${id}"` : ""}>${ic("bulb")}<span><strong>Keine Mandanten- oder personenbezogenen Daten eingeben.</strong> Antworten der KI können falsch sein, prüfe Wichtiges nach. Die App sendet nichts automatisch.</span></p>`;

  /* ---------- Seite #/kifragen ---------- */

  let seite = null;

  function zeitText(ms) {
    const d = new Date(ms);
    return ms && !Number.isNaN(d.getTime()) ? `${d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" })}, ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr` : "";
  }

  function zeichneVerlauf() {
    const el = seite && seite.isConnected && seite.querySelector("[data-kf-verlauf]");
    if (!el) return;
    const { verlauf } = lade();
    el.innerHTML = verlauf.length
      ? `<ul class="kf-liste">${verlauf
          .map((v) => `<li class="card"><div><strong>${esc(v.titel)}</strong><small>${[v.entwurf ? "Entwurf" : "", zeitText(v.zeit)].filter(Boolean).join(" · ")}</small><p>${esc(kurz(v.text.replace(/\s+/g, " "), 140))}</p></div>
            <div class="kf-reihe"><button class="btn btn-soft" type="button" data-kifragen-verlauf="${esc(v.id)}">Öffnen</button><button class="btn btn-ghost" type="button" data-kifragen-weg="${esc(v.id)}" aria-label="${esc(`Löschen: ${v.titel}`)}">Löschen</button></div></li>`)
          .join("")}</ul><div class="kf-reihe"><button class="btn btn-ghost" type="button" data-kifragen-leeren data-kf-frage="Wirklich alle löschen?">Verlauf löschen</button></div>`
      : `<p class="kf-leer">Noch leer. Hier erscheinen Prompts, die du kopiert oder geändert hast (höchstens ${MAX_VERLAUF}).</p>`;
  }

  function zeichneEigene() {
    const el = seite && seite.isConnected && seite.querySelector("[data-kf-eigene]");
    if (!el) return;
    const { vorlagen } = lade();
    el.innerHTML = vorlagen.length
      ? `<ul class="kf-liste">${vorlagen
          .map((v) => `<li class="card"><div><strong>${esc(v.name)}</strong><p>${esc(kurz(v.text.replace(/\s+/g, " "), 140))}</p></div>
            <div class="kf-reihe"><button class="btn btn-soft" type="button" data-kifragen-eigene="${esc(v.id)}">Verwenden</button><button class="btn btn-ghost" type="button" data-kifragen-aendern="${esc(v.id)}" aria-label="${esc(`Ändern: ${v.name}`)}">Ändern</button><button class="btn btn-ghost" type="button" data-kifragen-vweg="${esc(v.id)}" data-kf-frage="Wirklich löschen?" aria-label="${esc(`Löschen: ${v.name}`)}">Löschen</button></div></li>`)
          .join("")}</ul>`
      : `<p class="kf-leer">Noch keine eigene Vorlage.</p>`;
  }

  /* Entwurf des Formulars, damit ein Neuzeichnen der Seite nichts löscht. */
  const formular = { id: "", name: "", text: "" };

  function zeigeFormular() {
    const form = seite && seite.querySelector("[data-kf-form]");
    if (!form) return;
    form.elements.kfName.value = formular.name;
    form.elements.kfText.value = formular.text;
    form.querySelector("[data-kf-formtitel]").textContent = formular.id ? "Vorlage ändern" : "Neue Vorlage";
    form.querySelector("[data-kifragen-abbrechen]").hidden = !formular.id;
  }

  function view(teile) {
    if (teile && teile.length) return viewNotFound();
    return {
      title: "KI fragen",
      back: "#/",
      crumbs: [{ label: "Start", href: "#/" }, { label: "KI fragen" }],
      html: `
        <div class="kf" style="--c:${FARBE};">
          ${pageHead({ eyebrow: "Anwenden & üben", title: "KI fragen", text: "Fertige Prompts zum Lernen: anpassen, kopieren und in Claude oder ChatGPT einfügen.", color: FARBE })}
          ${hinweisHtml()}
          <section class="kf-sec"><h2>Vorlagen</h2>
            <div class="kf-raster">${VORLAGEN.map(([id, name, text]) => `<button class="card kf-vorlage" type="button" data-kifragen-vorlage="${id}"><strong>${esc(name)}</strong><span>${esc(text)}</span></button>`).join("")}</div></section>
          <section class="kf-sec"><h2>Eigene Vorlagen</h2>
            <div data-kf-eigene></div>
            <form class="card kf-form" data-kf-form autocomplete="off">
              <h3 data-kf-formtitel>Neue Vorlage</h3>
              <label class="kf-block"><span>Name</span><input class="kf-feld" name="kfName" maxlength="80" required /></label>
              <label class="kf-block"><span>Text. [Thema] wird beim Verwenden abgefragt.</span><textarea class="kf-feld" name="kfText" rows="4" maxlength="8000" required placeholder="z. B. Erkläre mir [Thema] an drei Beispielen."></textarea></label>
              <p class="kf-status" role="status" aria-live="polite"></p>
              <div class="kf-reihe"><button class="btn btn-primary" type="submit">Speichern</button><button class="btn btn-ghost" type="button" data-kifragen-abbrechen hidden>Abbrechen</button></div>
            </form></section>
          <section class="kf-sec"><h2>Letzte Prompts</h2><div data-kf-verlauf></div>
            <p class="kf-leer">Vorlagen und Verlauf liegen nur auf diesem Gerät und sind in deiner Sicherung enthalten.</p></section>
        </div>`,
      mount(root) {
        seite = root.querySelector(".kf");
        zeichneEigene();
        zeichneVerlauf();
        zeigeFormular();
        const form = seite.querySelector("[data-kf-form]");
        const status = form.querySelector(".kf-status");
        form.addEventListener("input", () => {
          formular.name = form.elements.kfName.value;
          formular.text = form.elements.kfText.value;
          status.textContent = "";
        });
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const name = txt(formular.name);
          const text = txt(formular.text);
          if (!name || !text) {
            status.textContent = "Bitte Name und Text ausfüllen.";
            return;
          }
          const d = lade();
          const alt = d.vorlagen.find((v) => v.id === formular.id);
          if (alt) Object.assign(alt, { name, text });
          else if (d.vorlagen.length >= MAX_VORLAGEN) {
            status.textContent = `Es sind höchstens ${MAX_VORLAGEN} eigene Vorlagen möglich.`;
            return;
          } else d.vorlagen.push({ id: neueId(), name, text });
          if (!sichere(d)) {
            status.textContent = "Speichern ging nicht. Der Speicher ist voll oder gesperrt.";
            return;
          }
          Object.assign(formular, { id: "", name: "", text: "" });
          zeigeFormular();
          zeichneEigene();
          status.textContent = "Gespeichert.";
        });
      }
    };
  }

  /* Zweimal tippen statt Rückfrage-Fenster. */
  function bestaetigt(btn) {
    if (btn.dataset.kfSicher) return true;
    const alt = btn.textContent;
    const label = btn.getAttribute("aria-label");
    btn.dataset.kfSicher = "1";
    btn.textContent = btn.dataset.kfFrage;
    btn.removeAttribute("aria-label");
    setTimeout(() => {
      if (!btn.isConnected) return;
      delete btn.dataset.kfSicher;
      btn.textContent = alt;
      if (label) btn.setAttribute("aria-label", label);
    }, 4000);
    return false;
  }

  /* Nach dem Löschen verschwindet der Knopf: Fokus auf die Überschrift des Abschnitts. */
  function fokusTitel(sel) {
    const h = seite && seite.querySelector(sel)?.closest("section")?.querySelector("h2");
    if (!h) return;
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  }

  /* ---------- Quiz: Knöpfe kennen nur eine Nummer, die Daten liegen hier ---------- */

  const nummern = new WeakMap();
  const fragen = new Map();
  let naechste = 1;

  function quizFeedback(item, q, a) {
    if (!q || !a) return "";
    if (!nummern.has(a)) nummern.set(a, String((naechste += 1)));
    const id = nummern.get(a);
    fragen.delete(id);
    fragen.set(id, { item, q, a });
    while (fragen.size > 60) fragen.delete(fragen.keys().next().value);
    return `<button class="kf-knopf" type="button" data-kifragen-frage="${id}" aria-haspopup="dialog">${ic("kifragen")} KI fragen</button>`;
  }

  document.addEventListener("click", (event) => {
    const btn = event.target instanceof Element ? event.target.closest("button") : null;
    if (!btn) return;
    const d = btn.dataset;
    if (d.kifragenFrage) {
      const f = fragen.get(d.kifragenFrage);
      if (f) frageDialog(f, btn);
    } else if (d.kifragenRundum) {
      const b = bereiche.get(d.kifragenBereich);
      if (!b) return;
      oeffne({
        titel: txt(b.titel),
        verlaufTitel: `Rundum: ${txt(b.titel)}`,
        modi: rundumModi(b),
        start: d.kifragenRundum,
        wert: feynman.get(b.id) || "",
        opener: btn,
        beiFeld: (w) => {
          feynman.set(b.id, w);
          document.querySelectorAll("[data-kifragen-feynman]").forEach((el) => {
            if (el.dataset.kifragenFeynman === b.id) el.value = w;
          });
        }
      });
    } else if (d.kifragenVorlage) {
      const v = VORLAGEN.find((x) => x[0] === d.kifragenVorlage);
      if (v) vorlageOeffnen(v[1], v[3], btn);
    } else if (d.kifragenEigene) {
      const v = lade().vorlagen.find((x) => x.id === d.kifragenEigene);
      if (v) vorlageOeffnen(v.name, v.text, btn);
    } else if (d.kifragenAendern) {
      const v = lade().vorlagen.find((x) => x.id === d.kifragenAendern);
      if (!v) return;
      Object.assign(formular, v);
      zeigeFormular();
      seite.querySelector("[data-kf-form] .kf-status").textContent = "";
      seite.querySelector('[name="kfName"]').focus();
    } else if (d.kifragenAbbrechen !== undefined) {
      Object.assign(formular, { id: "", name: "", text: "" });
      zeigeFormular();
      seite.querySelector("[data-kf-form] .kf-status").textContent = "";
    } else if (d.kifragenVweg) {
      if (!bestaetigt(btn)) return;
      const s = lade();
      s.vorlagen = s.vorlagen.filter((v) => v.id !== d.kifragenVweg);
      sichere(s);
      if (formular.id === d.kifragenVweg) Object.assign(formular, { id: "", name: "", text: "" });
      zeigeFormular();
      zeichneEigene();
      fokusTitel("[data-kf-eigene]");
    } else if (d.kifragenVerlauf) {
      const v = lade().verlauf.find((x) => x.id === d.kifragenVerlauf);
      if (v) oeffne({ titel: v.titel, start: "v", opener: btn, modi: [{ id: "v", label: v.titel, bau: () => v.text }] });
    } else if (d.kifragenWeg) {
      const s = lade();
      s.verlauf = s.verlauf.filter((v) => v.id !== d.kifragenWeg);
      sichere(s);
      zeichneVerlauf();
      fokusTitel("[data-kf-verlauf]");
    } else if (d.kifragenLeeren !== undefined) {
      if (!bestaetigt(btn)) return;
      const s = lade();
      s.verlauf = [];
      sichere(s);
      zeichneVerlauf();
      fokusTitel("[data-kf-verlauf]");
    }
  });

  document.addEventListener("input", (event) => {
    const el = event.target;
    if (el && el.dataset && el.dataset.kifragenFeynman !== undefined) feynman.set(el.dataset.kifragenFeynman, el.value);
  });

  window.addEventListener("hashchange", () => schliesse({ fokus: false }));
  window.addEventListener("pagehide", () => {
    if (offen) offen.geaendert.forEach((id) => merkeVerlauf(offen.cfg.verlaufTitel || offen.cfg.titel, offen.text(id), true));
  });

  window.LERN_PLUGINS.push({
    id: "kifragen",
    route: "kifragen",
    view,
    home: () => {
      ic("kifragen");
      return { href: "#/kifragen", title: "KI fragen", text: "Fertige Prompts für Claude oder ChatGPT.", meta: "Vorlagen · Verlauf", iconName: "kifragen", color: FARBE };
    },
    quizFeedback,
    rundum: rundumHtml
  });
})();
