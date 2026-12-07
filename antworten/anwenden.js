"use strict";
/* Ersetzt Antworttexte, ohne die Originaldateien oder die Speicher-IDs (Typ + Fragetext) zu ändern.
   window.LERN_ANTWORTEN[quelle][fragetext] = { richtig: ["..."], falsch: ["...", "..."] }
   quelle: "m1".."m18", "t:<thema-id>", "master". Siehe antworten/FORMAT.md */
(() => {
  const P = window.LERN_ANTWORTEN || {};
  const fehler = [];
  const gueltig = (p, r, f) => {
    const alle = [...((p && p.richtig) || []), ...((p && p.falsch) || [])].map((x) => String(x).trim());
    return p && p.richtig.length === r && p.falsch.length === f && alle.every(Boolean) && new Set(alle).size === alle.length;
  };
  const setze = (p, laenge, richtige) => {
    const r = [...p.richtig];
    const f = [...p.falsch];
    return Array.from({ length: laenge }, (_, i) => (richtige.includes(i) ? r.shift() : f.shift()));
  };
  const patch = (quelle, frage, optionen, richtige) => {
    const p = P[quelle] && P[quelle][frage];
    if (!p) return optionen;
    /* Beim Import abgeschnittene Frage (Index zeigt ins Leere, unter 4 Optionen oder gar keine falsche): Optionen kommen komplett aus dem Ersatz. */
    if (richtige.some((i) => i >= optionen.length) || ((optionen.length < 4 || richtige.length === optionen.length) && p.falsch.length > optionen.length - richtige.length)) {
      const n = p.richtig.length + p.falsch.length;
      if (gueltig(p, richtige.length, p.falsch.length) && p.falsch.length && richtige.every((i) => i < n)) return setze(p, n, richtige);
    }
    if (!gueltig(p, richtige.length, optionen.length - richtige.length)) {
      fehler.push(`${quelle}: ${frage}`);
      return optionen;
    }
    return setze(p, optionen.length, richtige);
  };
  /* Zusätzliche falsche Antworten nur für Mehrfach-Fragen. Sie kommen ans Ende, die Nummern der richtigen bleiben gültig. */
  const Z = window.LERN_ZUSATZ || {};
  const ergaenze = (quelle, frage, optionen, richtige) => {
    const z = Z[quelle] && Z[quelle][frage];
    if (!z) return optionen;
    const alle = [...optionen, ...z.falsch].map((x) => String(x).trim());
    if (richtige.length < 2 || !z.falsch.length || !alle.every(Boolean) || new Set(alle).size !== alle.length) {
      fehler.push(`Zusatz ${quelle}: ${frage}`);
      return optionen;
    }
    return [...optionen, ...z.falsch];
  };
  (window.modules || []).forEach((m) =>
    m.questions.forEach((q) => {
      const richtige = q.type === "single" ? [q.correctIndex] : q.correctIndices;
      if (Array.isArray(q.options) && Array.isArray(richtige)) q.options = ergaenze(`m${m.id}`, q.prompt, patch(`m${m.id}`, q.prompt, q.options, richtige), richtige);
      const p = P[`m${m.id}`] && P[`m${m.id}`][q.prompt];
      if (p && p.erklaerung) q.explanation = p.erklaerung;
      const z = Z[`m${m.id}`] && Z[`m${m.id}`][q.prompt];
      if (z && z.erklaerung) q.explanation = z.erklaerung;
    })
  );
  (window.LERN_THEMEN || []).forEach((t) =>
    (t.quiz || []).forEach((q) => {
      if (!Array.isArray(q.optionen)) return;
      const richtige = (Array.isArray(q.richtig) ? q.richtig : [q.richtig]).map(Number);
      /* Gleiche Frage zu mehreren Fällen: Schlüssel „Frage || Fall“ geht vor */
      const genau = `${q.frage} || ${q.fall}`;
      const quelle = `t:${t.id}`;
      q.optionen = ergaenze(quelle, q.frage || q.text, patch(quelle, q.fall && P[quelle] && P[quelle][genau] ? genau : q.frage || q.text, q.optionen, richtige), richtige);
    })
  );
  if (window.LERN_RUNDUM_TEST)
    window.LERN_RUNDUM_TEST.forEach((z) => {
      const [r, ...f] = patch("master", z[1], [z[2], z[3], z[4], z[5]], [0]);
      z.splice(2, 4, r, ...f);
    });
  /* Berichtigungen (antworten/berichtigt.js). Die Speicher-ID rechnet weiter mit dem alten Text
     (cardId und questionId in main.js), der Lernstand bleibt also erhalten. */
  const B = window.LERN_BERICHTIGT || { karten: [], fragen: [] };
  const altKarten = (window.LERN_KARTEN_ALT = {});
  const altFragen = (window.LERN_FRAGEN_ALT = {});
  const modul = (id) => (window.modules || []).find((m) => m.id === id) || { flashcards: [], questions: [] };
  B.karten.forEach((k) => {
    const treffer = modul(k.modul).flashcards.filter((c) => c.front === k.vorn && c.back.startsWith(k.anfang));
    if (treffer.length !== 1) return fehler.push(`Karte m${k.modul}: ${k.vorn} (${treffer.length}x)`);
    const c = treffer[0];
    const alt = `${c.front}|${c.back}`;
    if (k.vornNeu) c.front = k.vornNeu;
    if (k.hinten) c.back = k.hinten;
    altKarten[`${c.front}|${c.back}`] = alt;
  });
  B.fragen.forEach((f) => {
    const treffer = modul(f.modul).questions.filter((q) => q.prompt === f.frage);
    if (treffer.length !== 1) return fehler.push(`Frage m${f.modul}: ${f.frage} (${treffer.length}x)`);
    const q = treffer[0];
    if (f.frageNeu) {
      altFragen[f.frageNeu] = f.frage;
      q.prompt = f.frageNeu;
    }
    if (f.erklaerung) q.explanation = f.erklaerung;
    Object.entries(f.antworten || {}).forEach(([von, nach]) => {
      const n = (q.options || []).indexOf(von);
      if (n < 0) fehler.push(`Antwort m${f.modul}: ${von}`);
      else q.options[n] = nach;
    });
  });
  /* Themen-Fragen, Themen-Karten und Begriffe (seit 3.4). main.js maskiert Themen-Texte mit esc(), die Speicher-IDs
     rechnen mit diesem Text, deshalb hier dieselbe Maskierung. */
  const maske = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const begriffRueckseite = (b) => `${maske(b.kurz)}${b.mehr ? `<br /><small class="card-more">${maske(b.mehr)}</small>` : ""}`;
  (B.themen || []).forEach((k) => {
    const t = (window.LERN_THEMEN || []).find((x) => x && x.id === k.thema);
    if (!t) return fehler.push(`Thema ${k.thema} fehlt`);
    if (k.frage) {
      const treffer = (t.quiz || []).filter((q) => q.frage === k.frage);
      if (treffer.length !== 1) return fehler.push(`Frage ${k.thema}: ${k.frage} (${treffer.length}x)`);
      const q = treffer[0];
      if (k.frageNeu) {
        altFragen[maske(k.frageNeu)] = maske(k.frage);
        q.frage = k.frageNeu;
      }
      if (k.erklaerung) q.erklaerung = k.erklaerung;
    } else if (k.vorne) {
      const treffer = (t.lernkarten || []).filter((c) => c.vorne === k.vorne);
      if (treffer.length !== 1) return fehler.push(`Karte ${k.thema}: ${k.vorne} (${treffer.length}x)`);
      const c = treffer[0];
      const alt = `${maske(c.vorne)}|${maske(c.hinten)}`;
      c.hinten = k.hinten;
      altKarten[`${maske(c.vorne)}|${maske(c.hinten)}`] = alt;
    } else if (k.begriff) {
      const treffer = (t.begriffe || []).filter((b) => b && b.begriff === k.begriff);
      if (treffer.length !== 1) return fehler.push(`Begriff ${k.thema}: ${k.begriff} (${treffer.length}x)`);
      const b = treffer[0];
      const alt = `${maske(b.begriff)}|${begriffRueckseite(b)}`;
      if (k.kurz) b.kurz = k.kurz;
      if (k.mehr) b.mehr = k.mehr;
      altKarten[`${maske(b.begriff)}|${begriffRueckseite(b)}`] = alt;
    }
  });
  if (fehler.length) console.warn("Antwort-Ersatz ungültig:", fehler);
})();
