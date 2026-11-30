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
  (window.modules || []).forEach((m) =>
    m.questions.forEach((q) => {
      const richtige = q.type === "single" ? [q.correctIndex] : q.correctIndices;
      if (Array.isArray(q.options) && Array.isArray(richtige)) q.options = patch(`m${m.id}`, q.prompt, q.options, richtige);
      const p = P[`m${m.id}`] && P[`m${m.id}`][q.prompt];
      if (p && p.erklaerung) q.explanation = p.erklaerung;
    })
  );
  (window.LERN_THEMEN || []).forEach((t) =>
    (t.quiz || []).forEach((q) => {
      if (!Array.isArray(q.optionen)) return;
      const richtige = (Array.isArray(q.richtig) ? q.richtig : [q.richtig]).map(Number);
      /* Gleiche Frage zu mehreren Fällen: Schlüssel „Frage || Fall“ geht vor */
      const genau = `${q.frage} || ${q.fall}`;
      const quelle = `t:${t.id}`;
      q.optionen = patch(quelle, q.fall && P[quelle] && P[quelle][genau] ? genau : q.frage || q.text, q.optionen, richtige);
    })
  );
  if (window.LERN_RUNDUM_TEST)
    window.LERN_RUNDUM_TEST.forEach((z) => {
      const [r, ...f] = patch("master", z[1], [z[2], z[3], z[4], z[5]], [0]);
      z.splice(2, 4, r, ...f);
    });
  if (fehler.length) console.warn("Antwort-Ersatz ungültig:", fehler);
})();
