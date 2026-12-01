"use strict";
/* Arbeitshelfer: Rechner, Zeichenzähler, UTM-Baukasten, Kontrast-Prüfer, Checklisten.
   Aufbau: 1. Rechenkern (ohne DOM, per Node testbar)  2. Werkzeug-Daten  3. Oberfläche
   Zum Testen: global.HELFER_TEST = {} setzen, dann die Datei laden. */
(() => {
  /* ======================================================================
     1. Rechenkern
     ====================================================================== */

  /* ---------- Zahlen lesen und schreiben ---------- */

  const MAX_ZAHL = 1e12;

  /* Liefert { leer } | { fehler } | { wert, hinweis }.
     Beide Zeichen: das hintere ist das Komma. Nur Komma: Dezimalkomma.
     Ein Punkt vor genau drei Ziffern: Tausenderpunkt (Deutsch), sonst Dezimalpunkt. */
  function leseZahl(text) {
    let s = String(text ?? "").replace(/[\s\u00a0\u202f\u2009]/g, "").replace(/^[+]/, "").replace(/[−–]/g, "-");
    if (!s) return { leer: true };
    s = s.replace(/^(-?)(?:€|EUR)/i, "$1").replace(/(?:€|EUR|%)$/i, "").replace(/(\d)['’](?=\d{3})/g, "$1");
    const unklar = { fehler: "Das lese ich nicht als Zahl. Schreib zum Beispiel 1.234,56 oder 1234,56." };
    if (!/^-?[\d.,]+$/.test(s) || !/\d/.test(s)) return unklar;
    const minus = s.startsWith("-");
    if (minus) s = s.slice(1);
    const punkte = (s.match(/\./g) || []).length;
    const kommas = (s.match(/,/g) || []).length;
    const gruppiert = (t, z) => new RegExp(`^\\d{1,3}(\\${z}\\d{3})+$`).test(t);
    let norm;
    let hinweis = false;
    if (punkte && kommas) {
      const dez = s.lastIndexOf(",") > s.lastIndexOf(".") ? "," : ".";
      const tsd = dez === "," ? "." : ",";
      const teile = s.split(dez);
      if (teile.length !== 2 || !teile[1] || !gruppiert(teile[0], tsd)) return unklar;
      norm = `${teile[0].split(tsd).join("")}.${teile[1]}`;
    } else if (kommas === 1) {
      hinweis = /^[1-9]\d{0,2},\d{3}$/.test(s);
      norm = s.replace(",", ".");
    } else if (kommas > 1) {
      if (!gruppiert(s, ",")) return unklar;
      norm = s.replace(/,/g, "");
      hinweis = true;
    } else if (punkte === 1) {
      if (/^[1-9]\d{0,2}\.\d{3}$/.test(s)) {
        norm = s.replace(".", "");
        hinweis = true;
      } else norm = s;
    } else if (punkte > 1) {
      if (!gruppiert(s, ".")) return unklar;
      norm = s.replace(/\./g, "");
    } else norm = s;
    const wert = Number(norm) * (minus ? -1 : 1);
    if (!Number.isFinite(wert)) return unklar;
    if (Math.abs(wert) > MAX_ZAHL) return { fehler: "Die Zahl ist zu groß. Bitte prüfen." };
    return { wert: wert === 0 ? 0 : wert, hinweis };
  }

  /* Höchstens zwei Nachkommastellen, bei kleinen Werten drei gültige Ziffern. */
  function zahl(x, stellen) {
    if (!Number.isFinite(x)) return "–";
    if (Object.is(x, -0)) x = 0;
    const opt = stellen !== undefined ? { maximumFractionDigits: stellen } : Math.abs(x) > 0 && Math.abs(x) < 0.1 ? { maximumSignificantDigits: 3 } : { maximumFractionDigits: 2 };
    return new Intl.NumberFormat("de-DE", opt).format(x).replace(/^-/, "−");
  }
  const genau = (x) => new Intl.NumberFormat("de-DE", { maximumFractionDigits: 6 }).format(x).replace(/^-/, "−");
  const euro = (x) => (Math.abs(x) >= 0.005 || x === 0 ? `${new Intl.NumberFormat("de-DE", { minimumFractionDigits: Number.isInteger(x) ? 0 : 2, maximumFractionDigits: 2 }).format(x).replace(/^-/, "−")}\u00a0€` : `${zahl(x)}\u00a0€`);
  const proz = (x) => `${zahl(x)}\u00a0%`;
  /* Aufrunden ohne Fehler durch Gleitkomma-Reste (z. B. 0,1 + 0,2). */
  const auf = (x) => Math.ceil(x - Math.max(1e-9, Math.abs(x) * 1e-12));
  const ab = (x) => Math.floor(x + Math.max(1e-9, Math.abs(x) * 1e-12));

  class Stopp extends Error {}
  const stopp = (text) => { throw new Stopp(text); };

  /* ---------- Rechner ----------
     Feld: [schlüssel, Beschriftung, Art, Beispiel, Zusatz]
     Art: n = Anzahl, e = Euro, p = Prozent, z = Zahl. Zusatz: opt (darf leer sein), null (0 erlaubt), neg.
     rechne(v) → { werte: [[Name, Anzeige]], weg: [Zeilen], satz, warn? }  */

  const geteilt = (titel, obenT, untenT, oben, unten, erg, mal = "") => `${titel} = ${obenT} ÷ ${untenT}${mal} = ${oben} ÷ ${unten}${mal} = ${erg}`;
  const quote = (t, o, u, a, b) => geteilt(t, o, u, genau(a), genau(b), proz((a / b) * 100), " × 100");
  const von100 = (x, was, hundert = "100") => `Von ${hundert} ${was}`;
  const zuViel = (a, b, ta, tb) => (a > b ? `${ta} sind mehr als ${tb}. Prüfe, ob die Zahlen vertauscht sind oder Mehrfachzählungen enthalten.` : "");
  const hundertProzent = (p, name) => { if (p > 100) stopp(`${name} über 100 % ist hier nicht möglich.`); };
  const je100 = (p) => (p >= 1 ? ["100", zahl(p, 1)] : p >= 0.01 ? ["10.000", zahl(p * 100, 1)] : ["1.000.000", zahl(p * 10000, 1)]);

  const RECHNER = [
    {
      id: "ctr", titel: "CTR", kurz: "Klickrate: Wie viele Einblendungen führen zu einem Klick?", rundum: "sea", suche: "Click-Through-Rate Klickrate",
      modi: [
        { name: "CTR berechnen", felder: [["k", "Klicks", "n", "300", "null"], ["i", "Impressionen", "n", "10.000"]],
          rechne: ({ k, i }) => { const r = (k / i) * 100, j = je100(r); return { werte: [["CTR", proz(r)]], weg: [quote("CTR", "Klicks", "Impressionen", k, i)], satz: k ? `Von ${j[0]} Einblendungen führen rechnerisch etwa ${j[1]} zu einem Klick.` : "Bisher hat niemand geklickt.", warn: zuViel(k, i, "Die Klicks", "die Impressionen") }; } },
        { name: "Impressionen für Ziel-Klicks", felder: [["k", "Gewünschte Klicks", "n", "300"], ["r", "CTR", "p", "3"]],
          rechne: ({ k, r }) => { hundertProzent(r, "Eine CTR"); const i = auf((k / r) * 100); return { werte: [["Nötige Impressionen", zahl(i)]], weg: [`Impressionen = Klicks ÷ CTR = ${genau(k)} ÷ ${genau(r)} % = ${zahl(i)}`], satz: `Bei gleichbleibender CTR brauchst du rund ${zahl(i)} Einblendungen für ${zahl(k)} Klicks.` }; } },
        { name: "Klicks abschätzen", felder: [["i", "Impressionen", "n", "10.000"], ["r", "CTR", "p", "3"]],
          rechne: ({ i, r }) => { hundertProzent(r, "Eine CTR"); const k = (i * r) / 100; return { werte: [["Erwartete Klicks", zahl(k, 1)]], weg: [`Klicks = Impressionen × CTR = ${genau(i)} × ${genau(r)} % = ${zahl(k, 1)}`], satz: `Bleibt die CTR gleich, kannst du mit etwa ${zahl(k, 0)} Klicks rechnen.` }; } }
      ]
    },
    {
      id: "cpc", titel: "CPC", kurz: "Was kostet dich ein Klick?", rundum: "sea", suche: "Cost per Click Klickpreis Budget",
      modi: [
        { name: "CPC berechnen", felder: [["c", "Kosten", "e", "600", "null"], ["k", "Klicks", "n", "300"]],
          rechne: ({ c, k }) => ({ werte: [["CPC", euro(c / k)]], weg: [geteilt("CPC", "Kosten", "Klicks", euro(c), genau(k), euro(c / k))], satz: `Ein Klick hat dich im Schnitt ${euro(c / k)} gekostet.` }) },
        { name: "Budget für Ziel-Klicks", felder: [["k", "Gewünschte Klicks", "n", "500"], ["p", "CPC", "e", "2"]],
          rechne: ({ k, p }) => ({ werte: [["Nötiges Budget", euro(k * p)]], weg: [`Budget = Klicks × CPC = ${genau(k)} × ${euro(p)} = ${euro(k * p)}`], satz: `Für ${zahl(k)} Klicks solltest du etwa ${euro(k * p)} einplanen, wenn der Klickpreis stabil bleibt.` }) },
        { name: "Klicks aus Budget", felder: [["c", "Budget", "e", "600"], ["p", "CPC", "e", "2"]],
          rechne: ({ c, p }) => ({ werte: [["Mögliche Klicks", zahl(ab(c / p))]], weg: [`Klicks = Budget ÷ CPC = ${euro(c)} ÷ ${euro(p)} = ${zahl(c / p)}`], satz: `Dein Budget reicht für rund ${zahl(ab(c / p))} Klicks.` }) },
        { name: "Maximaler CPC", felder: [["a", "Was eine Conversion höchstens kosten darf", "e", "40"], ["r", "Conversion Rate", "p", "5"]],
          rechne: ({ a, r }) => { hundertProzent(r, "Diese Conversion Rate"); const m = (a * r) / 100; return { werte: [["Maximaler CPC", euro(m)]], weg: [`Max. CPC = Ziel-CPA × Conversion Rate = ${euro(a)} × ${genau(r)} % = ${euro(m)}`], satz: `Zahlst du im Schnitt mehr als ${euro(m)} pro Klick, wird die Conversion teurer als geplant.` }; } }
      ]
    },
    {
      id: "cpm", titel: "CPM", kurz: "Was kosten 1.000 Einblendungen?", rundum: "socialads", suche: "Tausender-Kontakt-Preis TKP Cost per Mille",
      modi: [
        { name: "CPM berechnen", felder: [["c", "Kosten", "e", "600", "null"], ["i", "Impressionen", "n", "10.000"]],
          rechne: ({ c, i }) => { const r = (c / i) * 1000; return { werte: [["CPM", euro(r)]], weg: [geteilt("CPM", "Kosten", "Impressionen", euro(c), genau(i), euro(r), " × 1.000")], satz: `1.000 Einblendungen kosten dich ${euro(r)}.` }; } },
        { name: "Budget für Impressionen", felder: [["i", "Gewünschte Impressionen", "n", "50.000"], ["p", "CPM", "e", "12"]],
          rechne: ({ i, p }) => { const c = (i / 1000) * p; return { werte: [["Nötiges Budget", euro(c)]], weg: [`Budget = Impressionen ÷ 1.000 × CPM = ${genau(i)} ÷ 1.000 × ${euro(p)} = ${euro(c)}`], satz: `Für ${zahl(i)} Einblendungen solltest du etwa ${euro(c)} einplanen.` }; } },
        { name: "Impressionen aus Budget", felder: [["c", "Budget", "e", "600"], ["p", "CPM", "e", "12"]],
          rechne: ({ c, p }) => { const i = ab((c / p) * 1000); return { werte: [["Mögliche Impressionen", zahl(i)]], weg: [`Impressionen = Budget ÷ CPM × 1.000 = ${euro(c)} ÷ ${euro(p)} × 1.000 = ${zahl(i)}`], satz: `Dein Budget reicht für rund ${zahl(i)} Einblendungen. Das sind nicht automatisch so viele Personen.` }; } }
      ]
    },
    {
      id: "cr", titel: "Conversion Rate", kurz: "Wie viele Besuche werden zu einer Anfrage oder einem Kauf?", rundum: "analyse", suche: "CR Conversionrate Umwandlungsrate",
      modi: [
        { name: "Conversion Rate berechnen", felder: [["c", "Conversions", "n", "15", "null"], ["b", "Besuche oder Klicks", "n", "300"]],
          rechne: ({ c, b }) => { const r = (c / b) * 100, j = je100(r); return { werte: [["Conversion Rate", proz(r)]], weg: [quote("Conversion Rate", "Conversions", "Besuche", c, b)], satz: c ? `Von ${j[0]} Besuchen führen rechnerisch etwa ${j[1]} zum Ziel.` : "Bisher gibt es keine Conversion.", warn: zuViel(c, b, "Die Conversions", "die Besuche") }; } },
        { name: "Besuche für Ziel-Conversions", felder: [["c", "Gewünschte Conversions", "n", "20"], ["r", "Conversion Rate", "p", "5"]],
          rechne: ({ c, r }) => { hundertProzent(r, "Diese Conversion Rate"); const b = auf((c / r) * 100); return { werte: [["Nötige Besuche", zahl(b)]], weg: [`Besuche = Conversions ÷ Conversion Rate = ${genau(c)} ÷ ${genau(r)} % = ${zahl(b)}`], satz: `Für ${zahl(c)} Conversions brauchst du bei gleicher Quote mindestens ${zahl(b)} Besuche.` }; } },
        { name: "Conversions abschätzen", felder: [["b", "Besuche", "n", "1.000"], ["r", "Conversion Rate", "p", "3"]],
          rechne: ({ b, r }) => { hundertProzent(r, "Diese Conversion Rate"); const c = (b * r) / 100; return { werte: [["Erwartete Conversions", zahl(c, 1)]], weg: [`Conversions = Besuche × Conversion Rate = ${genau(b)} × ${genau(r)} % = ${zahl(c, 1)}`], satz: `Bleibt die Quote gleich, kannst du mit etwa ${zahl(c, 1)} Conversions rechnen.` }; } }
      ]
    },
    {
      id: "cpa", titel: "CPA / CPL", kurz: "Was kostet eine Conversion oder ein Lead, und welches Budget brauchst du?", rundum: "sea", suche: "Cost per Acquisition Cost per Lead Anfrage Budget Ziel-Leads",
      modi: [
        { name: "CPA / CPL berechnen", felder: [["c", "Kosten", "e", "600", "null"], ["l", "Conversions oder Leads", "n", "15"]],
          rechne: ({ c, l }) => ({ werte: [["CPA / CPL", euro(c / l)]], weg: [geteilt("CPL", "Kosten", "Leads", euro(c), genau(l), euro(c / l))], satz: `Ein Lead hat dich im Schnitt ${euro(c / l)} gekostet.` }) },
        { name: "Budget für Ziel-Leads", felder: [["l", "Gewünschte Leads", "n", "20"], ["p", "CPL", "e", "40"]],
          rechne: ({ l, p }) => ({ werte: [["Nötiges Budget", euro(l * p)]], weg: [`Budget = Leads × CPL = ${genau(l)} × ${euro(p)} = ${euro(l * p)}`], satz: `Für ${zahl(l)} Leads solltest du etwa ${euro(l * p)} einplanen, wenn der CPL gleich bleibt.` }) },
        { name: "Budget über CPC und Conversion Rate", felder: [["l", "Gewünschte Leads", "n", "20"], ["p", "CPC", "e", "2"], ["r", "Conversion Rate", "p", "5"]],
          rechne: ({ l, p, r }) => { hundertProzent(r, "Diese Conversion Rate"); const k = auf((l / r) * 100), b = k * p; return { werte: [["Nötiges Budget", euro(b)], ["Nötige Klicks", zahl(k)], ["CPL", euro((p / r) * 100)]], weg: [`Klicks = Leads ÷ Conversion Rate = ${genau(l)} ÷ ${genau(r)} % = ${zahl(k)}`, `Budget = Klicks × CPC = ${zahl(k)} × ${euro(p)} = ${euro(b)}`], satz: `Für ${zahl(l)} Leads brauchst du rund ${zahl(k)} Klicks und etwa ${euro(b)} Budget.` }; } },
        { name: "Leads aus Budget", felder: [["c", "Budget", "e", "800"], ["p", "CPL", "e", "40"]],
          rechne: ({ c, p }) => ({ werte: [["Mögliche Leads", zahl(c / p, 1)]], weg: [`Leads = Budget ÷ CPL = ${euro(c)} ÷ ${euro(p)} = ${zahl(c / p, 1)}`], satz: c < p ? "Das Budget reicht rechnerisch nicht für einen ganzen Lead." : `Dein Budget reicht für etwa ${zahl(ab(c / p))} Leads.` }) },
        { name: "Wie teuer darf ein Lead sein?", felder: [["d", "Deckungsbeitrag je neuem Kunden", "e", "500"], ["r", "Anteil der Leads, die Kunden werden", "p", "10"]],
          rechne: ({ d, r }) => { hundertProzent(r, "Diese Quote"); const m = (d * r) / 100; return { werte: [["Break-even-CPL", euro(m)]], weg: [`Break-even-CPL = Deckungsbeitrag × Abschlussquote = ${euro(d)} × ${genau(r)} % = ${euro(m)}`], satz: `Bei ${euro(m)} pro Lead bleibt vom Deckungsbeitrag nichts übrig. Dein Ziel muss darunter liegen.` }; } }
      ]
    },
    {
      id: "roas", titel: "ROAS", kurz: "Wie viel Umsatz bringt ein Euro Werbung?", rundum: "sea", suche: "Return on Ad Spend Werbeumsatz",
      modi: [
        { name: "ROAS berechnen", felder: [["u", "Umsatz aus Werbung", "e", "3.000", "null"], ["c", "Werbekosten", "e", "600"]],
          rechne: ({ u, c }) => ({ werte: [["ROAS", zahl(u / c)], ["In Prozent", proz((u / c) * 100)]], weg: [geteilt("ROAS", "Umsatz", "Werbekosten", euro(u), euro(c), zahl(u / c))], satz: `Jeder Euro Werbung brachte ${euro(u / c)} Umsatz. Ob das Gewinn ist, zeigt erst der Break-even-ROAS.` }) },
        { name: "Nötiger Umsatz", felder: [["c", "Werbebudget", "e", "600"], ["r", "Ziel-ROAS (z. B. 5 für 500 %)", "z", "5"]],
          rechne: ({ c, r }) => ({ werte: [["Nötiger Umsatz", euro(c * r)]], weg: [`Umsatz = Budget × ROAS = ${euro(c)} × ${genau(r)} = ${euro(c * r)}`], satz: `Mit ${euro(c)} Budget brauchst du ${euro(c * r)} Umsatz für dein Ziel.`, warn: r >= 100 ? "Der Ziel-ROAS wird hier als Faktor gelesen. 500 % gibst du als 5 ein." : "" }) },
        { name: "Maximale Werbekosten", felder: [["u", "Geplanter Umsatz aus Werbung", "e", "3.000"], ["r", "Ziel-ROAS (z. B. 5 für 500 %)", "z", "5"]],
          rechne: ({ u, r }) => ({ werte: [["Maximale Werbekosten", euro(u / r)]], weg: [`Werbekosten = Umsatz ÷ ROAS = ${euro(u)} ÷ ${genau(r)} = ${euro(u / r)}`], satz: `Gib höchstens ${euro(u / r)} aus, sonst verfehlst du den Ziel-ROAS.`, warn: r >= 100 ? "Der Ziel-ROAS wird hier als Faktor gelesen. 500 % gibst du als 5 ein." : "" }) }
      ]
    },
    {
      id: "break-even-roas", titel: "Break-even-ROAS", kurz: "Ab welchem ROAS machst du keinen Verlust mehr?", rundum: "shop", suche: "Deckungsbeitrag Marge Gewinnschwelle",
      modi: [
        { name: "Aus der Marge", felder: [["m", "Deckungsbeitrag vor Werbung, in % vom Umsatz", "p", "40"]],
          rechne: ({ m }) => { hundertProzent(m, "Eine Deckungsbeitragsquote"); const r = 100 / m; return { werte: [["Break-even-ROAS", zahl(r)], ["In Prozent", proz(r * 100)]], weg: [`Break-even-ROAS = 1 ÷ Deckungsbeitragsquote = 1 ÷ ${genau(m / 100)} = ${zahl(r)}`], satz: `Unter einem ROAS von ${zahl(r)} verlierst du mit der Werbung Geld, darüber bleibt etwas übrig (Fixkosten nicht eingerechnet).` }; } },
        { name: "Aus Preis und Kosten", felder: [["p", "Verkaufspreis netto", "e", "50"], ["k", "Variable Kosten je Stück", "e", "30", "null"]],
          rechne: ({ p, k }) => { if (k >= p) stopp("Die variablen Kosten sind so hoch wie der Preis oder höher. Dann gibt es keinen ROAS, bei dem du ohne Verlust wirbst."); const d = p - k, r = p / d; return { werte: [["Break-even-ROAS", zahl(r)], ["Deckungsbeitrag", `${euro(d)} (${proz((d / p) * 100)})`], ["Maximaler CPA", euro(d)]], weg: [`Deckungsbeitrag = ${euro(p)} − ${euro(k)} = ${euro(d)}`, `Break-even-ROAS = Preis ÷ Deckungsbeitrag = ${euro(p)} ÷ ${euro(d)} = ${zahl(r)}`], satz: `Ein Verkauf darf höchstens ${euro(d)} Werbung kosten, das entspricht einem ROAS von ${zahl(r)}.` }; } },
        { name: "Mit Wunschgewinn", felder: [["m", "Deckungsbeitrag vor Werbung, in % vom Umsatz", "p", "40"], ["g", "Gewünschter Rest nach Werbung, in % vom Umsatz", "p", "10", "null"]],
          rechne: ({ m, g }) => { hundertProzent(m, "Eine Deckungsbeitragsquote"); if (g >= m) stopp("Der gewünschte Rest ist so hoch wie der Deckungsbeitrag oder höher. Dafür reicht die Marge nicht."); const r = 100 / (m - g); return { werte: [["Nötiger ROAS", zahl(r)], ["Werbekosten höchstens", `${proz(m - g)} vom Umsatz`]], weg: [`Für Werbung übrig: ${genau(m)} % − ${genau(g)} % = ${zahl(m - g)} %`, `Nötiger ROAS = 1 ÷ ${genau((m - g) / 100)} = ${zahl(r)}`], satz: `Ab einem ROAS von ${zahl(r)} bleiben nach Werbung noch ${proz(g)} vom Umsatz.` }; } }
      ]
    },
    {
      id: "roi", titel: "ROI", kurz: "Hat sich die Investition gelohnt?", rundum: "analyse", suche: "Return on Investment Rendite",
      modi: [
        { name: "ROI berechnen", felder: [["g", "Gewinn vor Abzug der Investition", "e", "1.500", "null"], ["i", "Investition", "e", "1.000"]],
          rechne: ({ g, i }) => { const r = ((g - i) / i) * 100; return { werte: [["ROI", proz(r)], ["Überschuss", euro(g - i)]], weg: [`ROI = (Gewinn − Investition) ÷ Investition × 100 = (${euro(g)} − ${euro(i)}) ÷ ${euro(i)} × 100 = ${proz(r)}`], satz: r > 0 ? `Je investiertem Euro bleiben zusätzlich ${euro((g - i) / i)} übrig.` : r < 0 ? `Du hast je investiertem Euro ${euro((i - g) / i)} verloren.` : "Du hast genau deine Investition zurückbekommen." }; } },
        { name: "Nötiger Gewinn", felder: [["i", "Investition", "e", "1.000"], ["r", "Ziel-ROI", "p", "50", "null"]],
          rechne: ({ i, r }) => { const g = i * (1 + r / 100); return { werte: [["Nötiger Gewinn vor Investition", euro(g)]], weg: [`Gewinn = Investition × (1 + ROI) = ${euro(i)} × ${genau(1 + r / 100)} = ${euro(g)}`], satz: `Die Maßnahme muss ${euro(g)} Gewinn vor Abzug der Investition bringen. Gemeint ist Gewinn, nicht Umsatz.` }; } },
        { name: "Maximale Investition", felder: [["g", "Erwarteter Gewinn vor Investition", "e", "1.500"], ["r", "Ziel-ROI", "p", "50", "null"]],
          rechne: ({ g, r }) => { const i = g / (1 + r / 100); return { werte: [["Maximale Investition", euro(i)]], weg: [`Investition = Gewinn ÷ (1 + ROI) = ${euro(g)} ÷ ${genau(1 + r / 100)} = ${euro(i)}`], satz: `Investiere höchstens ${euro(i)}, um das Ziel zu erreichen.` }; } }
      ]
    },
    {
      id: "cac", titel: "CAC", kurz: "Was kostet ein neuer Kunde insgesamt?", rundum: "analyse", suche: "Customer Acquisition Cost Neukunde Mandat",
      modi: [
        { name: "CAC berechnen", felder: [["c", "Marketing- und Vertriebskosten", "e", "2.000", "null"], ["k", "Neukunden", "n", "20"]],
          rechne: ({ c, k }) => ({ werte: [["CAC", euro(c / k)]], weg: [geteilt("CAC", "Kosten", "Neukunden", euro(c), genau(k), euro(c / k))], satz: `Ein neuer Kunde hat dich im Schnitt ${euro(c / k)} gekostet.` }) },
        { name: "Budget für Ziel-Kunden", felder: [["k", "Gewünschte Neukunden", "n", "20"], ["p", "CAC", "e", "100"]],
          rechne: ({ k, p }) => ({ werte: [["Nötiges Budget", euro(k * p)]], weg: [`Budget = Neukunden × CAC = ${genau(k)} × ${euro(p)} = ${euro(k * p)}`], satz: `Für ${zahl(k)} Neukunden solltest du etwa ${euro(k * p)} einplanen.` }) },
        { name: "Aus CPL und Abschlussquote", felder: [["p", "CPL", "e", "40", "null"], ["r", "Anteil der Leads, die Kunden werden", "p", "10"]],
          rechne: ({ p, r }) => { hundertProzent(r, "Eine Abschlussquote"); const c = (p / r) * 100; return { werte: [["Werbekosten je Kunde", euro(c)]], weg: [`Kosten je Kunde = CPL ÷ Abschlussquote = ${euro(p)} ÷ ${genau(r)} % = ${euro(c)}`], satz: `Du brauchst im Schnitt ${zahl(100 / r, 1)} Leads für einen Kunden. Vertriebskosten kommen für den vollen CAC noch dazu.` }; } }
      ]
    },
    {
      id: "clv", titel: "CLV", kurz: "Was bringt ein Kunde über die ganze Beziehung?", rundum: "crm", suche: "Customer Lifetime Value Kundenwert",
      modi: [
        { name: "Einfach (Umsatz)", felder: [["w", "Durchschnittlicher Kaufwert", "e", "50"], ["h", "Käufe pro Jahr", "z", "4"], ["j", "Jahre als Kunde", "z", "3"]],
          rechne: ({ w, h, j }) => ({ werte: [["CLV (Umsatz)", euro(w * h * j)]], weg: [`CLV = Kaufwert × Käufe pro Jahr × Jahre = ${euro(w)} × ${genau(h)} × ${genau(j)} = ${euro(w * h * j)}`], satz: `Ein Kunde bringt über ${zahl(j)} Jahre im Schnitt ${euro(w * h * j)} Umsatz, aber noch keinen Gewinn.` }) },
        { name: "Mit Marge", felder: [["w", "Durchschnittlicher Kaufwert", "e", "50"], ["h", "Käufe pro Jahr", "z", "4"], ["j", "Jahre als Kunde", "z", "3"], ["m", "Deckungsbeitrag in % vom Umsatz", "p", "40"]],
          rechne: ({ w, h, j, m }) => { hundertProzent(m, "Eine Marge"); const c = (w * h * j * m) / 100; return { werte: [["CLV (Deckungsbeitrag)", euro(c)], ["CLV (Umsatz)", euro(w * h * j)]], weg: [`Umsatz = ${euro(w)} × ${genau(h)} × ${genau(j)} = ${euro(w * h * j)}`, `CLV = ${euro(w * h * j)} × ${genau(m)} % = ${euro(c)}`], satz: `Nach variablen Kosten bleiben über die Kundenbeziehung ${euro(c)}. Diesen Wert vergleichst du mit dem CAC.` }; } },
        { name: "Über die Churn Rate", felder: [["d", "Deckungsbeitrag je Kunde und Jahr", "e", "80"], ["c", "Churn Rate pro Jahr", "p", "20"]],
          rechne: ({ d, c }) => { hundertProzent(c, "Eine Churn Rate"); return { werte: [["CLV", euro((d / c) * 100)], ["Durchschnittliche Kundendauer", `${zahl(100 / c, 1)} Jahre`]], weg: [`CLV = Deckungsbeitrag pro Jahr ÷ Churn Rate = ${euro(d)} ÷ ${genau(c)} % = ${euro((d / c) * 100)}`], satz: `Bleibt die Abwanderung konstant, ist ein Kunde im Schnitt ${zahl(100 / c, 1)} Jahre da. Das ist ein vereinfachtes Modell ohne Zinsen.` }; } }
      ]
    },
    {
      id: "clv-cac", titel: "CLV : CAC", kurz: "Steht der Kundenwert im Verhältnis zu den Gewinnungskosten?", rundum: "analyse", suche: "Verhältnis Kundenwert",
      modi: [
        { name: "Verhältnis berechnen", felder: [["v", "CLV", "e", "300", "null"], ["c", "CAC", "e", "100"]],
          rechne: ({ v, c }) => { const r = v / c; return { werte: [["CLV : CAC", `${zahl(r)} : 1`]], weg: [geteilt("CLV : CAC", "CLV", "CAC", euro(v), euro(c), zahl(r))], satz: r < 1 ? "Ein Kunde kostet mehr, als er einbringt." : r === 1 ? "Ein Kunde bringt genau so viel ein, wie er kostet." : `Ein Kunde bringt das ${zahl(r)}-Fache seiner Gewinnungskosten ein.`, warn: "Aussagekräftig nur, wenn der CLV als Deckungsbeitrag gerechnet ist. „Mindestens 3“ ist eine verbreitete Faustregel, kein Gesetz: Marge und Branche entscheiden." }; } },
        { name: "Maximaler CAC", felder: [["v", "CLV", "e", "300"], ["r", "Ziel-Verhältnis (z. B. 3 für 3 : 1)", "z", "3"]],
          rechne: ({ v, r }) => ({ werte: [["Maximaler CAC", euro(v / r)]], weg: [`Max. CAC = CLV ÷ Ziel-Verhältnis = ${euro(v)} ÷ ${genau(r)} = ${euro(v / r)}`], satz: `Ein neuer Kunde darf höchstens ${euro(v / r)} kosten.` }) }
      ]
    },
    {
      id: "aov", titel: "AOV", kurz: "Durchschnittlicher Bestellwert und Umsatzformel", rundum: "shop", suche: "Average Order Value Warenkorb Umsatz Bestellungen",
      modi: [
        { name: "AOV berechnen", felder: [["u", "Umsatz", "e", "12.000", "null"], ["b", "Bestellungen", "n", "200"]],
          rechne: ({ u, b }) => ({ werte: [["AOV", euro(u / b)]], weg: [geteilt("AOV", "Umsatz", "Bestellungen", euro(u), genau(b), euro(u / b))], satz: `Eine Bestellung ist im Schnitt ${euro(u / b)} wert.` }) },
        { name: "Bestellungen für Ziel-Umsatz", felder: [["u", "Ziel-Umsatz", "e", "12.000"], ["w", "AOV", "e", "60"]],
          rechne: ({ u, w }) => ({ werte: [["Nötige Bestellungen", zahl(auf(u / w))]], weg: [`Bestellungen = Umsatz ÷ AOV = ${euro(u)} ÷ ${euro(w)} = ${zahl(u / w)}`], satz: `Du brauchst mindestens ${zahl(auf(u / w))} Bestellungen.` }) },
        { name: "Umsatz vorhersagen", felder: [["s", "Sitzungen", "n", "10.000"], ["r", "Conversion Rate", "p", "2"], ["w", "AOV", "e", "60"]],
          rechne: ({ s, r, w }) => { hundertProzent(r, "Diese Conversion Rate"); const u = ((s * r) / 100) * w; return { werte: [["Umsatz", euro(u)], ["Bestellungen", zahl((s * r) / 100, 1)]], weg: [`Umsatz = Sitzungen × Conversion Rate × AOV = ${genau(s)} × ${genau(r)} % × ${euro(w)} = ${euro(u)}`], satz: `Mit diesen Werten kannst du rund ${euro(u)} Umsatz erwarten.` }; } },
        { name: "Sitzungen für Ziel-Umsatz", felder: [["u", "Ziel-Umsatz", "e", "12.000"], ["r", "Conversion Rate", "p", "2"], ["w", "AOV", "e", "60"]],
          rechne: ({ u, r, w }) => { hundertProzent(r, "Diese Conversion Rate"); const b = u / w, s = auf((b / r) * 100); return { werte: [["Nötige Sitzungen", zahl(s)], ["Nötige Bestellungen", zahl(auf(b))]], weg: [`Bestellungen = ${euro(u)} ÷ ${euro(w)} = ${zahl(b)}`, `Sitzungen = Bestellungen ÷ Conversion Rate = ${zahl(b)} ÷ ${genau(r)} % = ${zahl(s)}`], satz: `Für ${euro(u)} Umsatz brauchst du rund ${zahl(s)} Sitzungen.` }; } }
      ]
    },
    {
      id: "engagement", titel: "Engagement Rate", kurz: "Wie stark reagieren Menschen auf einen Beitrag?", rundum: "social", suche: "Interaktionsrate ER Likes Kommentare",
      modi: [
        ...[["Nach Reichweite", "Reichweite", "der erreichten Personen", "1.000"], ["Nach Followern", "Follower", "deiner Follower", "800"], ["Nach Impressionen", "Impressionen", "der Einblendungen", "1.500"]].map(([name, basis, wovon, bsp]) => ({
          name, felder: [["a", "Interaktionen (Likes, Kommentare, Shares, Saves)", "n", "50", "null"], ["b", basis, "n", bsp]],
          rechne: ({ a, b }) => { const r = (a / b) * 100; return { werte: [["Engagement Rate", proz(r)]], weg: [quote("Engagement Rate", "Interaktionen", basis, a, b)], satz: `Auf 100 ${basis === "Follower" ? "Follower" : basis === "Reichweite" ? "erreichte Personen" : "Einblendungen"} kommen rechnerisch ${zahl(r, 1)} Interaktionen. Vergleiche nur Werte mit derselben Bezugsgröße.`, warn: a > b ? "Mehr Interaktionen als die Bezugsgröße: möglich, weil eine Person mehrfach reagieren kann. Prüfe trotzdem die Zahlen." : "" }; } })),
        { name: "Nötige Interaktionen", felder: [["b", "Erwartete Reichweite", "n", "1.000"], ["r", "Ziel-Engagement-Rate", "p", "5"]],
          rechne: ({ b, r }) => ({ werte: [["Nötige Interaktionen", zahl(auf((b * r) / 100))]], weg: [`Interaktionen = Reichweite × Rate = ${genau(b)} × ${genau(r)} % = ${zahl((b * r) / 100)}`], satz: `Für dein Ziel brauchst du mindestens ${zahl(auf((b * r) / 100))} Interaktionen.` }) }
      ]
    },
    {
      id: "frequenz", titel: "Frequenz", kurz: "Wie oft sieht eine Person deinen Inhalt im Schnitt?", rundum: "social", suche: "Reichweite Impressionen Ad Fatigue",
      modi: [
        { name: "Frequenz berechnen", felder: [["i", "Impressionen", "n", "3.000"], ["r", "Reichweite (Personen)", "n", "1.000"]],
          rechne: ({ i, r }) => { if (i < r) stopp("Die Reichweite kann nicht größer sein als die Impressionen. Sind die Zahlen vertauscht?"); return { werte: [["Frequenz", zahl(i / r)]], weg: [geteilt("Frequenz", "Impressionen", "Reichweite", genau(i), genau(r), zahl(i / r))], satz: `Jede erreichte Person hat den Inhalt im Schnitt ${zahl(i / r)}-mal gesehen.` }; } },
        { name: "Nötige Impressionen", felder: [["r", "Reichweite (Personen)", "n", "1.000"], ["f", "Ziel-Frequenz", "z", "3"]],
          rechne: ({ r, f }) => { if (f < 1) stopp("Eine Frequenz unter 1 gibt es nicht: Wer erreicht wurde, hat den Inhalt mindestens einmal gesehen."); return { werte: [["Nötige Impressionen", zahl(auf(r * f))]], weg: [`Impressionen = Reichweite × Frequenz = ${genau(r)} × ${genau(f)} = ${zahl(r * f)}`], satz: `Du brauchst rund ${zahl(auf(r * f))} Einblendungen.` }; } },
        { name: "Mögliche Reichweite", felder: [["i", "Impressionen", "n", "3.000"], ["f", "Frequenz", "z", "3"]],
          rechne: ({ i, f }) => { if (f < 1) stopp("Eine Frequenz unter 1 gibt es nicht."); return { werte: [["Reichweite", zahl(ab(i / f))]], weg: [`Reichweite = Impressionen ÷ Frequenz = ${genau(i)} ÷ ${genau(f)} = ${zahl(i / f)}`], satz: `Damit erreichst du etwa ${zahl(ab(i / f))} Personen.` }; } }
      ]
    },
    {
      id: "newsletter", titel: "Newsletter-Raten", kurz: "Öffnungsrate, Klickrate und CTOR auf einen Blick", rundum: "crm", suche: "Öffnungsrate Klickrate CTOR Zustellrate Abmelderate E-Mail",
      modi: [
        { name: "Raten berechnen", felder: [["s", "Versendet (freiwillig)", "n", "1.000", "opt"], ["z", "Zugestellt", "n", "980"], ["o", "Öffnungen (einzelne Personen)", "n", "294", "null"], ["k", "Klicks (einzelne Personen)", "n", "49", "null"], ["a", "Abmeldungen (freiwillig)", "n", "5", "opt null"]],
          rechne: ({ s, z, o, k, a }) => {
            if (o > z || k > z) stopp("Öffnungen und Klicks können nicht höher sein als die zugestellten Mails. Nimm die Zahlen einzelner Personen (unique).");
            if (s !== undefined && z > s) stopp("Es können nicht mehr Mails zugestellt als versendet worden sein.");
            if (a !== undefined && a > z) stopp("Es können sich nicht mehr Personen abmelden, als die Mail erhalten haben.");
            const w = [["Öffnungsrate", proz((o / z) * 100)], ["Klickrate", proz((k / z) * 100)], ["CTOR", o ? proz((k / o) * 100) : "nicht berechenbar"]];
            const weg = [quote("Öffnungsrate", "Öffnungen", "Zugestellt", o, z), quote("Klickrate", "Klicks", "Zugestellt", k, z), o ? quote("CTOR", "Klicks", "Öffnungen", k, o) : "CTOR = Klicks ÷ Öffnungen: ohne Öffnungen nicht berechenbar"];
            if (s !== undefined) { w.push(["Zustellrate", proz((z / s) * 100)]); weg.push(quote("Zustellrate", "Zugestellt", "Versendet", z, s)); }
            if (a !== undefined) { w.push(["Abmelderate", proz((a / z) * 100)]); weg.push(quote("Abmelderate", "Abmeldungen", "Zugestellt", a, z)); }
            return { werte: w, weg, satz: o && k ? `Von 100 zugestellten Mails werden rechnerisch ${zahl((o / z) * 100, 1)} geöffnet und ${zahl((k / z) * 100, 1)} geklickt. Öffnungen sind ungenau, Klicks verlässlicher.` : "Noch fehlt eine Reaktion, um den Inhalt zu beurteilen.", warn: k > o ? "Mehr Klicks als Öffnungen: kommt vor, wenn Mail-Apps das Zählpixel blockieren. Die CTOR ist dann nicht aussagekräftig." : "" };
          } },
        { name: "Empfänger für Ziel-Klicks", felder: [["k", "Gewünschte Klicks", "n", "50"], ["r", "Klickrate", "p", "5"]],
          rechne: ({ k, r }) => { hundertProzent(r, "Eine Klickrate"); const e = auf((k / r) * 100); return { werte: [["Nötige zugestellte Mails", zahl(e)]], weg: [`Zugestellt = Klicks ÷ Klickrate = ${genau(k)} ÷ ${genau(r)} % = ${zahl(e)}`], satz: `Bei gleicher Klickrate brauchst du rund ${zahl(e)} Empfänger mit Einwilligung.` }; } }
      ]
    },
    {
      id: "churn", titel: "Churn Rate", kurz: "Wie viele Kunden gehen verloren?", rundum: "crm", suche: "Abwanderung Kündigung Retention",
      modi: [
        { name: "Churn berechnen", felder: [["v", "Verlorene Kunden im Zeitraum", "n", "10", "null"], ["a", "Kunden am Anfang", "n", "200"]],
          rechne: ({ v, a }) => { if (v > a) stopp("Es können nicht mehr Kunden vom Anfang verloren gehen, als da waren. Neue Kunden im Zeitraum zählen hier nicht mit."); const r = (v / a) * 100; return { werte: [["Churn Rate", proz(r)], ["Retention Rate", proz(100 - r)]], weg: [quote("Churn Rate", "Verlorene Kunden", "Kunden am Anfang", v, a)], satz: `Von 100 Kunden hast du im Zeitraum ${zahl(r, 1)} verloren und ${zahl(100 - r, 1)} gehalten.` }; } },
        { name: "Monat auf Jahr", felder: [["m", "Churn Rate pro Monat", "p", "2", "null"]],
          rechne: ({ m }) => { hundertProzent(m, "Eine Churn Rate"); const j = (1 - (1 - m / 100) ** 12) * 100; return { werte: [["Churn pro Jahr", proz(j)]], weg: [`Jahres-Churn = 1 − (1 − ${genau(m / 100)})¹² = ${proz(j)}`], satz: `Bleibt die monatliche Quote gleich, sind nach einem Jahr ${proz(j)} der Kunden weg. Einfach mal 12 zu nehmen wäre falsch.` }; } },
        { name: "Erlaubte Verluste", felder: [["a", "Kunden am Anfang", "n", "200"], ["r", "Ziel-Churn", "p", "5", "null"]],
          rechne: ({ a, r }) => { hundertProzent(r, "Eine Churn Rate"); return { werte: [["Höchstens verlieren", zahl(ab((a * r) / 100))]], weg: [`Verluste = Kunden × Churn Rate = ${genau(a)} × ${genau(r)} % = ${zahl((a * r) / 100)}`], satz: `Du darfst im Zeitraum höchstens ${zahl(ab((a * r) / 100))} Kunden verlieren.` }; } }
      ]
    },
    {
      id: "acos", titel: "ACoS / TACoS", kurz: "Werbekostenanteil auf Amazon und anderen Marktplätzen", rundum: "marktplatz", suche: "Advertising Cost of Sales Amazon",
      modi: [
        { name: "ACoS und TACoS", felder: [["c", "Werbekosten", "e", "100", "null"], ["w", "Umsatz aus Werbung", "e", "400"], ["g", "Gesamtumsatz (freiwillig)", "e", "1.000", "opt"]],
          rechne: ({ c, w, g }) => {
            if (g !== undefined && g < w) stopp("Der Gesamtumsatz kann nicht kleiner sein als der Umsatz aus Werbung.");
            const werte = [["ACoS", proz((c / w) * 100)]], weg = [geteilt("ACoS", "Werbekosten", "Werbeumsatz", euro(c), euro(w), proz((c / w) * 100), " × 100")];
            if (g !== undefined) { werte.push(["TACoS", proz((c / g) * 100)]); weg.push(geteilt("TACoS", "Werbekosten", "Gesamtumsatz", euro(c), euro(g), proz((c / g) * 100), " × 100")); }
            if (c) werte.push(["ROAS", zahl(w / c)]);
            return { werte, weg, satz: `Von 100 € Werbeumsatz gehen ${euro((c / w) * 100)} für Werbung weg. Liegt deine Marge vor Werbung darunter, machst du Verlust.` };
          } },
        { name: "Maximale Werbekosten", felder: [["w", "Umsatz aus Werbung", "e", "400"], ["r", "Ziel-ACoS", "p", "25"]],
          rechne: ({ w, r }) => ({ werte: [["Maximale Werbekosten", euro((w * r) / 100)]], weg: [`Werbekosten = Werbeumsatz × ACoS = ${euro(w)} × ${genau(r)} % = ${euro((w * r) / 100)}`], satz: `Gib höchstens ${euro((w * r) / 100)} für Werbung aus.` }) },
        { name: "Break-even-ACoS", felder: [["m", "Deckungsbeitrag vor Werbung, in % vom Umsatz", "p", "30"], ["a", "Aktueller ACoS (freiwillig)", "p", "25", "opt null"]],
          rechne: ({ m, a }) => { hundertProzent(m, "Eine Marge"); const werte = [["Break-even-ACoS", proz(m)], ["Break-even-ROAS", zahl(100 / m)]]; if (a !== undefined) werte.push(["Rest nach Werbung", proz(m - a)]); return { werte, weg: ["Break-even-ACoS = Deckungsbeitragsquote vor Werbung", ...(a !== undefined ? [`Rest = ${genau(m)} % − ${genau(a)} % = ${zahl(m - a)} %`] : [])], satz: a === undefined ? `Bis zu einem ACoS von ${proz(m)} machst du mit dem Werbeverkauf keinen Verlust.` : a > m ? "Dein ACoS liegt über der Marge: Jeder Werbeverkauf kostet dich Geld." : a === m ? "Du landest mit dem Werbeverkauf genau bei null." : `Nach Werbung bleiben dir ${proz(m - a)} vom Werbeumsatz.` }; } }
      ]
    },
    {
      id: "uplift", titel: "Uplift", kurz: "Prozent oder Prozentpunkte? Veränderung richtig benennen", rundum: "analyse", suche: "Prozentpunkte Veränderung Wachstum Vergleich",
      modi: [
        { name: "Zwei Raten vergleichen", felder: [["a", "Rate vorher", "p", "2", "null"], ["n", "Rate nachher", "p", "3", "null"]],
          rechne: ({ a, n }) => { const d = n - a, u = a ? (d / a) * 100 : NaN, plus = d > 0 ? "+" : ""; return { werte: [["Prozentpunkte", `${plus}${zahl(d)}`], ["Uplift relativ", a ? `${plus}${proz(u)}` : "nicht berechenbar"]], weg: [`Prozentpunkte = Neu − Alt = ${genau(n)} % − ${genau(a)} % = ${zahl(d)}`, a ? `Uplift = (Neu − Alt) ÷ Alt × 100 = ${zahl(d)} ÷ ${genau(a)} × 100 = ${proz(u)}` : "Uplift: Von 0 % aus lässt sich keine relative Veränderung berechnen."], satz: !d ? "Es hat sich nichts verändert." : a ? `Die Rate ist um ${zahl(Math.abs(d))} Prozentpunkte ${d > 0 ? "gestiegen" : "gesunken"}, das sind ${proz(Math.abs(u))} ${d > 0 ? "mehr" : "weniger"} als vorher. Beides ist richtig, aber nicht dasselbe.` : `Die Rate ist um ${zahl(d)} Prozentpunkte gestiegen.`, warn: d ? "Ob der Unterschied Zufall ist, sagt diese Rechnung nicht. Dafür brauchst du genug Daten (Stichprobenrechner)." : "" }; } },
        { name: "Zwei Werte vergleichen", felder: [["a", "Wert vorher", "z", "200", "neg null"], ["n", "Wert nachher", "z", "250", "neg null"]],
          rechne: ({ a, n }) => { if (a <= 0) stopp("Der Ausgangswert muss größer als 0 sein, sonst gibt es keine sinnvolle prozentuale Veränderung."); const u = ((n - a) / a) * 100, plus = u > 0 ? "+" : ""; return { werte: [["Veränderung", `${plus}${proz(u)}`], ["Differenz", `${plus}${zahl(n - a)}`]], weg: [`Veränderung = (Neu − Alt) ÷ Alt × 100 = (${genau(n)} − ${genau(a)}) ÷ ${genau(a)} × 100 = ${proz(u)}`], satz: u ? `Der Wert ist um ${proz(Math.abs(u))} ${u > 0 ? "gestiegen" : "gesunken"}.` : "Es hat sich nichts verändert." }; } },
        { name: "Neue Rate berechnen", felder: [["a", "Rate vorher", "p", "2"], ["u", "Uplift relativ (auch negativ)", "p", "50", "neg null"]],
          rechne: ({ a, u }) => { if (u < -100) stopp("Um mehr als 100 % kann eine Rate nicht sinken."); const n = a * (1 + u / 100); return { werte: [["Neue Rate", proz(n)], ["Prozentpunkte", `${n > a ? "+" : ""}${zahl(n - a)}`]], weg: [`Neu = Alt × (1 + Uplift) = ${genau(a)} % × ${genau(1 + u / 100)} = ${proz(n)}`], satz: `Aus ${proz(a)} werden ${proz(n)}, also ${zahl(Math.abs(n - a))} Prozentpunkte ${n >= a ? "mehr" : "weniger"}.`, warn: n > 100 ? "Über 100 %: Bei Anteilen wie einer Conversion Rate ist das nicht möglich." : "" }; } }
      ]
    },
    {
      id: "stichprobe", titel: "Stichprobe A/B-Test", kurz: "Wie viele Besucher braucht dein Test?", rundum: "analyse", suche: "Signifikanz Testdauer Konfidenz Power Stichprobengröße",
      annahmen: ["Zwei Varianten, Besucher zufällig je zur Hälfte verteilt", "Zweiseitiger Test mit 95 % Konfidenz (α = 5 %, z = 1,96)", "80 % Power (z = 0,84): Ein echter Effekt dieser Größe wird in 4 von 5 Tests gefunden", "Besucher sind unabhängig, jede Person zählt einmal, Ziel ist Ja oder Nein", "Ergebnis erst am Ende auswerten, nicht zwischendurch abbrechen", "Normalverteilungs-Näherung, bei sehr wenigen Conversions nur grob"],
      modi: [
        { name: "Relative Verbesserung", felder: [["p", "Heutige Conversion Rate", "p", "5"], ["u", "Kleinster Effekt, der sich lohnt (relativ)", "p", "20", "neg"], ["t", "Besucher am Tag, beide Varianten (freiwillig)", "n", "500", "opt"]],
          rechne: ({ p, u, t }) => stichprobeErgebnis(p, p * (1 + u / 100), t) },
        { name: "In Prozentpunkten", felder: [["p", "Heutige Conversion Rate", "p", "5"], ["d", "Kleinster Effekt, der sich lohnt (Prozentpunkte)", "z", "1", "neg"], ["t", "Besucher am Tag, beide Varianten (freiwillig)", "n", "500", "opt"]],
          rechne: ({ p, d, t }) => stichprobeErgebnis(p, p + d, t) },
        { name: "Was kann ich nachweisen?", felder: [["p", "Heutige Conversion Rate", "p", "5"], ["n", "Besucher je Variante", "n", "5.000"]],
          rechne: ({ p, n }) => {
            if (p >= 100) stopp("Die heutige Conversion Rate muss unter 100 % liegen.");
            const p2 = nachweisbar(p / 100, n);
            if (p2 === null) stopp("Mit so wenigen Besuchern lässt sich keine Verbesserung verlässlich nachweisen.");
            const d = p2 * 100 - p;
            return { werte: [["Kleinste nachweisbare Verbesserung", `+${proz((d / p) * 100)}`], ["In Prozentpunkten", `+${zahl(d)}`], ["Neue Rate", proz(p2 * 100)]], weg: ["Gesucht ist die Zielrate p₂, bei der die Stichprobenformel genau deine Besucherzahl ergibt (numerisch gelöst)."], satz: `Mit ${zahl(n)} Besuchern je Variante findest du nur Verbesserungen ab etwa ${proz((d / p) * 100)} zuverlässig. Kleinere Effekte bleiben oft unentdeckt.` };
          } }
      ]
    }
  ];

  /* ---------- Stichprobe: Zwei-Anteile-Test ---------- */

  const Z_ALPHA = 1.959964;
  const Z_BETA = 0.841621;
  function stichprobeRoh(p1, p2) {
    const m = (p1 + p2) / 2;
    const z = Z_ALPHA * Math.sqrt(2 * m * (1 - m)) + Z_BETA * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2));
    return (z * z) / ((p2 - p1) ** 2);
  }
  function nachweisbar(p1, n) {
    let lo = p1, hi = 1;
    if (stichprobeRoh(p1, 1) > n) return null;
    for (let i = 0; i < 200; i += 1) {
      const m = (lo + hi) / 2;
      if (m === p1 || stichprobeRoh(p1, m) > n) lo = m;
      else hi = m;
    }
    return hi;
  }
  function stichprobeErgebnis(p, p2, t) {
    if (p >= 100) stopp("Die heutige Conversion Rate muss unter 100 % liegen.");
    if (p2 === p) stopp("Der Effekt darf nicht 0 sein.");
    if (p2 >= 100 || p2 <= 0) stopp(`Mit diesem Effekt läge die neue Rate bei ${proz(p2)}. Sie muss zwischen 0 und 100 % liegen.`);
    const n = auf(stichprobeRoh(p / 100, p2 / 100));
    const werte = [["Besucher je Variante", zahl(n)], ["Besucher insgesamt", zahl(n * 2)], ["Erwartete neue Rate", proz(p2)]];
    const weg = ["n = (1,96 × √(2 × p̄ × (1 − p̄)) + 0,84 × √(p₁ × (1 − p₁) + p₂ × (1 − p₂)))² ÷ (p₂ − p₁)²", `p₁ = ${proz(p)}, p₂ = ${proz(p2)}, p̄ = ${proz((p + p2) / 2)}`, `n = ${zahl(n)} je Variante (aufgerundet)`];
    let satz = `Für einen Unterschied von ${proz(p)} auf ${proz(p2)} brauchst du ${zahl(n)} Besucher je Variante, zusammen ${zahl(n * 2)}.`;
    let warn = "";
    if (t !== undefined) {
      const tage = auf((n * 2) / t), wochen = Math.max(2, auf(tage / 7));
      werte.push(["Empfohlene Laufzeit", `${zahl(wochen)} Wochen`]);
      weg.push(`Laufzeit = ${zahl(n * 2)} ÷ ${genau(t)} am Tag = ${zahl(tage)} ${tage === 1 ? "Tag" : "Tage"}, auf volle Wochen aufgerundet, mindestens zwei`);
      satz += ` Plane ${zahl(wochen)} volle Wochen ein.`;
      if (wochen > 8) warn = "Das dauert lange. Teste eine größere Änderung oder eine Seite mit mehr Besuchern, oder frage Nutzer direkt.";
    }
    if (n * Math.min(p, p2, 100 - p, 100 - p2) / 100 < 10) warn = "Je Variante sind weniger als 10 Conversions (oder Nicht-Conversions) zu erwarten. Die Näherung ist hier ungenau.";
    return { werte, weg, satz, warn };
  }

  /* Rohe Eingaben prüfen und rechnen: { fehler:{feld:text} } | { leer } | Ergebnis | { stopp } */
  function rechneModus(modus, roh) {
    const v = {}, fehler = {}, gelesen = {};
    let leer = 0;
    modus.felder.forEach(([k, , art, , zusatz = ""]) => {
      const r = leseZahl(roh[k]);
      if (r.leer) { if (!zusatz.includes("opt")) leer += 1; return; }
      if (r.fehler) { fehler[k] = r.fehler; return; }
      if (r.wert < 0 && !zusatz.includes("neg")) { fehler[k] = "Hier geht nur eine Zahl ab 0."; return; }
      if (r.wert === 0 && !zusatz.includes("null")) { fehler[k] = "Hier muss die Zahl größer als 0 sein."; return; }
      if (r.hinweis) gelesen[k] = genau(r.wert);
      v[k] = r.wert;
    });
    if (Object.keys(fehler).length) return { fehler, gelesen };
    if (leer) return { leer: true, gelesen };
    try {
      return { ...modus.rechne(v), gelesen };
    } catch (e) {
      if (e instanceof Stopp) return { stopp: e.message, gelesen };
      throw e;
    }
  }

  /* ---------- Funnel ---------- */

  /* stufen: [{ name, n, vgl }]  vgl = Vergleichsquote in % für den Schritt ZU dieser Stufe (oder undefined) */
  function funnel(stufen) {
    const schritte = stufen.slice(1).map((s, i) => {
      const vor = stufen[i];
      const q = vor.n > 0 ? (s.n / vor.n) * 100 : null;
      return { von: vor.name, zu: s.name, quote: q, verloren: vor.n - s.n, vgl: s.vgl, verh: q !== null && s.vgl > 0 ? q / s.vgl : null, index: i, ungueltig: q === null || q > 100 };
    });
    const ok = schritte.filter((s) => !s.ungueltig);
    const mitVgl = ok.filter((s) => s.verh !== null);
    const unter = mitVgl.filter((s) => s.verh < 1);
    let schwach = null, grund = "";
    if (mitVgl.length) {
      if (unter.length) { schwach = unter.reduce((a, b) => (b.verh < a.verh ? b : a)); grund = "vergleich"; }
      else grund = "alle-ok";
    } else if (ok.length) { schwach = ok.reduce((a, b) => (b.quote < a.quote ? b : a)); grund = "quote"; }
    const erste = stufen[0], letzte = stufen[stufen.length - 1];
    return { schritte, schwach, grund, gesamt: erste.n > 0 ? (letzte.n / erste.n) * 100 : null };
  }
  /* Ein Schritt bekommt eine neue Quote, alle anderen Quoten bleiben gleich. */
  function funnelWasWaere(stufen, index, neu) {
    const f = funnel(stufen);
    let n = stufen[0].n;
    for (const s of f.schritte) {
      const q = s.index === index ? neu : s.quote;
      if (q === null) return null;
      n = (n * q) / 100;
    }
    return n;
  }
  /* Nötige Menge je Stufe für ein Ziel in der letzten Stufe. */
  function funnelRueckwaerts(stufen, ziel) {
    const f = funnel(stufen);
    const out = [ziel];
    for (let i = f.schritte.length - 1; i >= 0; i -= 1) {
      const q = f.schritte[i].quote;
      if (!q) return null;
      out.unshift((out[0] / q) * 100);
    }
    return out.map(auf);
  }

  /* ---------- UTM ---------- */

  const UTM = ["source", "medium", "campaign", "term", "content", "id"];
  function utmWert(text) {
    return String(text ?? "").normalize("NFC").trim().toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/\s+/g, "-").replace(/-{2,}/g, "-");
  }
  const kodiere = (s) => encodeURIComponent(s.toWellFormed ? s.toWellFormed() : s.replace(/[\ud800-\udfff]/g, "")).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);
  const dekodiere = (s) => { try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch (e) { return s; } };

  function pruefeUrl(text) {
    let u = String(text ?? "").trim();
    if (!u) return { leer: true };
    if (/\s/.test(u)) return { fehler: "In der Adresse ist ein Leerzeichen. Kopiere sie noch einmal." };
    if (u.startsWith("//")) u = `https:${u}`;
    if (!/^https?:\/\//i.test(u)) {
      if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(u)) return { fehler: "Nur Adressen mit http:// oder https:// sind möglich." };
      u = `https://${u}`;
    }
    let p;
    try { p = new URL(u); } catch (e) { return { fehler: "Das ist keine gültige Webadresse." }; }
    if (p.username || p.password) return { fehler: "In der Adresse stehen Zugangsdaten. Die gehören nicht in einen Link." };
    if (!/\.[^.\d]/.test(p.hostname) || p.hostname.endsWith(".") || p.hostname.includes("..")) return { fehler: "Der Adresse fehlt die Domain, zum Beispiel beispiel.de." };
    return { url: u, host: p.hostname };
  }

  function baueUtm(roh) {
    const u = pruefeUrl(roh.url);
    const w = {};
    UTM.forEach((k) => { w[k] = utmWert(roh[k]); });
    const hinweise = [];
    const warn = [];
    if (u.fehler || u.leer) return { w, fehlerUrl: u.fehler || "", fehlt: true, hinweise, warn };
    const raute = u.url.indexOf("#");
    const anker = raute < 0 ? "" : u.url.slice(raute);
    let basis = raute < 0 ? u.url : u.url.slice(0, raute);
    const frage = basis.indexOf("?");
    let teile = [];
    if (frage >= 0) { teile = basis.slice(frage + 1).split("&").filter(Boolean); basis = basis.slice(0, frage); }
    const istUtm = (t) => /^utm_/i.test(dekodiere(t.split("=")[0]));
    if (teile.some(istUtm)) hinweise.push("Vorhandene UTM-Parameter in der Adresse wurden ersetzt.");
    const rest = teile.filter((t) => !istUtm(t));
    const neu = UTM.filter((k) => w[k]).map((k) => `utm_${k}=${kodiere(w[k])}`);
    const link = `${basis}${rest.length || neu.length ? "?" : ""}${[...rest, ...neu].join("&")}${anker}`;
    if (anker) hinweise.push("Die UTM-Parameter stehen vor dem #-Anker. Dahinter würden sie nicht gemessen.");
    if (/[?&]utm_/i.test(anker)) warn.push("Hinter dem # stehen schon UTM-Parameter. Entferne sie von Hand, sie werden dort meist nicht gemessen.");
    if (/^http:/i.test(u.url)) hinweise.push("Die Adresse beginnt mit http://. Nimm nach Möglichkeit https://, sonst können bei der Weiterleitung Parameter verloren gehen.");
    if (UTM.some((k) => String(roh[k] ?? "").trim() && String(roh[k]).trim() !== w[k])) hinweise.push("Werte wurden vereinheitlicht: klein geschrieben, Leerzeichen zu Bindestrichen, Umlaute ausgeschrieben.");
    const host = u.host.replace(/^www\./, "");
    const quelle = w.source.replace(/^www\./, "");
    const intern = roh.ort === "intern" || (quelle && (quelle === host || quelle === host.split(".").slice(0, -1).join(".") || ["intern", "website", "homepage", "startseite", "eigene-website"].includes(quelle)));
    if (intern) warn.push("Das sieht nach einem internen Link aus. Setze auf der eigenen Website keine UTM-Parameter: Sie überschreiben die echte Herkunft des Besuchs.");
    const pii = personenbezug([...rest.map(dekodiere), dekodiere(basis), dekodiere(anker), ...UTM.map((k) => w[k])], rest, [...UTM.map((k) => w[k])]);
    if (pii.length) warn.push(`Mögliche personenbezogene Daten: ${pii.join(", ")}. Solche Daten gehören nicht in Links, sie landen in Analyse-Tools, Protokollen und Verläufen.`);
    if (w.medium && !MEDIEN.test(w.medium)) hinweise.push(`„${w.medium}“ ist kein übliches Medium. GA4 könnte den Besuch als „Unassigned“ einordnen. Gängig sind email, social, cpc, referral, display, affiliate.`);
    if (/^(newsletter|brevo|mailchimp|email|e-mail)$/.test(w.medium) && !/^e-?mail$/.test(w.medium)) hinweise.push("Für Newsletter passt: utm_source=newsletter und utm_medium=email.");
    return { w, link, fehlt: !(w.source && w.medium && w.campaign), hinweise, warn, pii: pii.length > 0 };
  }
  const MEDIEN = /^(e-?mail|e_mail|social(-network|-media)?|sm|cpc|ppc|cpm|paid.*|retargeting|display|banner|expandable|interstitial|referral|app|link|affiliate|organic|audio|sms|push|.*video.*|qr.*|print|offline)$/;

  function personenbezug(texte, parameter, utmWerte) {
    const f = new Set();
    texte.forEach((t) => {
      if (/[^\s@/?&=]+@[^\s@/?&=]+\.[a-z]{2,}/i.test(t) || /[a-z0-9._-]+(%40|\[at\]|\(at\))[a-z0-9-]+\.[a-z]{2,}/i.test(t)) f.add("E-Mail-Adresse");
      if (/(^|[^\da-z])(\+|00)\d{1,3}[\d\s()/-]{6,}\d/i.test(t) || /(^|[^\da-z.])0\d{2,5}[\s/-]?\d{4,}/i.test(t)) f.add("Telefonnummer");
      if (/(^|[^a-z])[a-z]{2}\d{2}[\s-]?(\d{4}[\s-]?){4}\d{2}/i.test(t)) f.add("IBAN");
      if (/(^|[^\da-z])\d{1,4}[\s_-]?[a-z]{1,3}[\s_-]?\d{1,6}[/_]\d{2}(?!\d)/i.test(t)) f.add("Aktenzeichen");
    });
    utmWerte.forEach((t) => { if (/(^|[-_])(herr|frau|mandant|mandantin|patient|patientin|kundennr|aktenzeichen)[-_:]/.test(t)) f.add("Personen- oder Mandatsbezug"); });
    parameter.forEach((p) => {
      const n = dekodiere(p.split("=")[0]).toLowerCase();
      if (/^(e-?mail|mail|name|vorname|nachname|firstname|lastname|first_name|last_name|fname|lname|tel|telefon|phone|handy|geburtsdatum|birthday|adresse|address|strasse|iban|mandant|aktenzeichen|kundennummer|user|username|customer_id|user_id|userid)$/.test(n) && p.includes("=") && p.split("=")[1]) f.add(`Parameter „${n}“`);
    });
    return [...f];
  }

  /* ---------- Zeichen ---------- */

  const grapheme = (t) => { try { return [...new Intl.Segmenter("de", { granularity: "grapheme" }).segment(t)].map((s) => s.segment); } catch (e) { return Array.from(t); } };
  /* Google Ads: doppelt breite Zeichen (z. B. Chinesisch) zählen 2, {KeyWord:Text} zählt nur den Text. */
  function rsaLaenge(t) {
    const s = t.replace(/\{keyword:([^}]*)\}/gi, "$1");
    return Array.from(s).reduce((n, c) => n + (/[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/.test(c) ? 2 : 1), 0);
  }
  /* X: Links zählen 23, Emojis und viele nicht-lateinische Zeichen 2. */
  function xLaenge(t) {
    let n = 0;
    const s = t.normalize("NFC").replace(/https?:\/\/[^\s]+/gi, () => { n += 23; return ""; });
    grapheme(s).forEach((g) => {
      if (/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(g) && !/^[\d#*©®™]$/u.test(g)) { n += 2; return; }
      Array.from(g).forEach((c) => { const p = c.codePointAt(0); n += p <= 4351 || (p >= 8192 && p <= 8205) || (p >= 8208 && p <= 8223) || (p >= 8242 && p <= 8247) ? 1 : 2; });
    });
    return n;
  }
  const hashtags = (t) => t.match(/(?<![\p{L}\p{N}_&/])#[\p{L}\p{N}_]+/gu) || [];
  const woerter = (t) => (t.match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu) || []).length;

  /* ---------- Kontrast (WCAG 2) ---------- */

  function leseFarbe(t) {
    const s = String(t ?? "").trim().toLowerCase();
    let m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
    if (m) { const h = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]; return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
    m = /^rgb\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*\)$/.exec(s);
    if (m) { const r = m.slice(1).map(Number); return r.every((x) => x <= 255) ? r : null; }
    return null;
  }
  const hex = (c) => `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
  const leuchtdichte = (c) => { const [r, g, b] = c.map((x) => { const s = x / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  function kontrast(a, b) { const x = leuchtdichte(a), y = leuchtdichte(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  /* Nächste Textfarbe in Richtung Schwarz oder Weiß, die das Ziel erreicht. */
  function bessereFarbe(text, grund, ziel) {
    const kandidaten = [[0, 0, 0], [255, 255, 255]].map((e) => {
      for (let i = 1; i <= 100; i += 1) {
        const c = text.map((x, j) => Math.round(x + ((e[j] - x) * i) / 100));
        if (kontrast(c, grund) >= ziel) return { c, i };
      }
      return null;
    }).filter(Boolean);
    return kandidaten.length ? kandidaten.reduce((a, b) => (b.i < a.i ? b : a)).c : null;
  }

  if (globalThis.HELFER_TEST) Object.assign(globalThis.HELFER_TEST, { leseZahl, zahl, euro, RECHNER, rechneModus, stichprobeRoh, nachweisbar, funnel, funnelWasWaere, funnelRueckwaerts, baueUtm, utmWert, rsaLaenge, xLaenge, hashtags, woerter, leseFarbe, kontrast, bessereFarbe, hex, personenbezug });
  if (typeof window === "undefined") return;

  /* ======================================================================
     2. Werkzeug-Daten
     ====================================================================== */

  /* Checkliste: [id, Text, Hinweis]. Die id nie ändern, daran hängen die Häkchen. */
  const LISTEN = [
    { id: "check-blog", titel: "Blogartikel", kurz: "Vom Briefing bis nach der Veröffentlichung", rundum: "content", teile: [
      ["Vorbereiten", [["frage", "Zielgruppe und ihre Frage stehen fest"], ["keyword", "Hauptkeyword und Suchintention geprüft", "Suchbegriff googeln: Welche Seitentypen stehen oben?"], ["kanni", "Kein eigener Artikel zielt schon auf dieses Keyword"], ["quellen", "Primärquellen gesammelt", "Gesetz, Urteil, Behörde, Originalstudie"]]],
      ["Schreiben", [["antwort", "Die Antwort steht im ersten Absatz"], ["h", "Eine H1, logische H2 und H3"], ["scan", "Kurze Absätze, Listen, sparsame Fettungen"], ["intern", "Interne Links zu passenden Seiten, mit sprechendem Linktext"], ["cta", "Ein klarer nächster Schritt (CTA)"]]],
      ["Prüfen", [["fakten", "Zahlen, Paragrafen, Aktenzeichen und Zitate an der Quelle geprüft"], ["fach", "Fachliche Freigabe liegt vor"], ["ki", "KI-Texte von einem Menschen geprüft, keine vertraulichen Daten eingegeben"], ["meta", "Title und Meta Description geschrieben"], ["alt", "Bilder: Rechte geklärt, komprimiert, Alt-Text"], ["recht", "Rechtschreibung geprüft, einmal laut gelesen"]]],
      ["Veröffentlichen", [["mobil", "Darstellung am Handy geprüft"], ["links", "Alle Links angeklickt"], ["autor", "Autor und Datum sichtbar"], ["index", "Seite ist indexierbar und in der Sitemap"], ["teilen", "Für Newsletter und Social eingeplant"], ["termin", "Termin zum Auswerten notiert", "Zum Beispiel nach 8 bis 12 Wochen"]]]
    ] },
    { id: "check-landingpage", titel: "Landingpage", kurz: "Ein Ziel, eine Botschaft, ein Weg", rundum: "website", teile: [
      ["Inhalt", [["ziel", "Die Seite hat genau ein Ziel"], ["match", "Überschrift greift die Aussage der Anzeige oder Mail auf"], ["nutzen", "Nutzen und Angebot ohne Scrollen verständlich"], ["cta", "CTA sagt, was passiert", "„Termin anfragen“ statt „Absenden“"], ["beweis", "Vertrauen belegt", "Echte Bewertungen, Qualifikation, Gesicht. Verschwiegenheit beachten"], ["einwand", "Häufige Einwände und Fragen beantwortet"]]],
      ["Formular", [["felder", "Nur nötige Felder abgefragt"], ["label", "Jedes Feld hat eine sichtbare Beschriftung"], ["fehler", "Fehlermeldungen sagen, was zu tun ist"], ["daten", "Datenschutzhinweis am Formular verlinkt"], ["danke", "Danke-Seite oder Bestätigung nennt den nächsten Schritt"], ["test", "Testanfrage gesendet und beim richtigen Empfänger angekommen"]]],
      ["Technik", [["mobil", "Auf echtem Handy getestet"], ["tempo", "Core Web Vitals geprüft", "Gut: LCP bis 2,5 s, INP bis 200 ms, CLS bis 0,1"], ["kontrast", "Kontrast und Tastaturbedienung geprüft"], ["tracking", "Conversion wird einmal gezählt, erst nach Einwilligung"], ["impressum", "Impressum und Datenschutzerklärung erreichbar"]]]
    ] },
    { id: "check-newsletter", titel: "Newsletter-Versand", kurz: "Damit kurz vor dem Senden nichts fehlt", rundum: "crm", teile: [
      ["Empfänger", [["liste", "Richtige Liste und richtiges Segment gewählt"], ["einw", "Nachweisbare Einwilligung (Double-Opt-in)"], ["abm", "Abgemeldete und gesperrte Adressen ausgeschlossen"]]],
      ["Inhalt", [["absender", "Absender erkennbar, Antwortadresse funktioniert"], ["betreff", "Betreff passt zum Inhalt, Wichtiges vorn"], ["pre", "Preheader ergänzt den Betreff"], ["cta", "Ein Hauptthema mit klarem CTA"], ["alt", "Alt-Texte vorhanden, auch ohne Bilder verständlich"], ["person", "Platzhalter wie Anrede haben einen Ersatzwert"]]],
      ["Pflicht", [["abmelde", "Abmeldelink funktioniert"], ["impr", "Impressum enthalten"], ["dns", "SPF, DKIM und DMARC eingerichtet"]]],
      ["Test und Versand", [["testmail", "Testmail an mehrere Postfächer, am Handy und im Dunkelmodus"], ["links", "Alle Links geklickt, externe Kampagnenlinks mit UTM"], ["gegen", "Zweite Person hat gegengelesen"], ["zeit", "Versandzeit und Zeitzone stimmen"], ["ausw", "Nach dem Versand: Klicks, Abmeldungen und Bounces notiert"]]]
    ] },
    { id: "check-social", titel: "Social-Post", kurz: "Vor dem Veröffentlichen", rundum: "social", teile: [
      ["Inhalt", [["ziel", "Ein Ziel: Reichweite, Vertrauen oder Anfragen"], ["hook", "Der Anfang macht klar, warum sich das Lesen lohnt"], ["bot", "Eine Botschaft pro Beitrag"], ["fakt", "Fakten geprüft, Quelle notiert"], ["cta", "Nächster Schritt oder Frage am Ende"]]],
      ["Bild und Video", [["format", "Richtiges Format, wichtige Teile im sicheren Bereich"], ["kontrast", "Text am Handy gut lesbar, Kontrast geprüft"], ["unter", "Untertitel geprüft"], ["alt", "Alt-Text eingetragen"], ["rechte", "Rechte an Bild, Ton und Schrift geklärt, gewerbliche Musiknutzung erlaubt"], ["person", "Abgebildete Personen sind einverstanden"]]],
      ["Veröffentlichen", [["caption", "Caption-Länge geprüft, wenige passende Hashtags"], ["werbung", "Werbung gekennzeichnet, falls nötig"], ["konto", "Richtiges Konto und richtige Uhrzeit"], ["link", "Link funktioniert und hat UTM-Parameter"], ["antwort", "Jemand beantwortet Kommentare, ohne Mandatsdetails öffentlich zu besprechen"]]]
    ] },
    { id: "check-ads", titel: "Ads-Start", kurz: "Bevor Geld fließt", rundum: "sea", teile: [
      ["Grundlage", [["ziel", "Kampagnenziel passt zum echten Ziel"], ["cpa", "Maximaler CPA oder Ziel-ROAS ausgerechnet"], ["conv", "Conversion mit einer Testanfrage geprüft"], ["consent", "Einwilligung (Consent) wirkt, Tags warten darauf"]]],
      ["Kampagne", [["ort", "Ort, Sprache und Zeiten stimmen", "Ort: „anwesend“ statt „interessiert an“ prüfen"], ["budget", "Tagesbudget und Enddatum geprüft"], ["keys", "Keywords eng zum Thema (Suche) bzw. Zielgruppen sauber getrennt (Social)"], ["neg", "Ausschließende Keywords oder Ausschlüsse eingetragen"], ["netz", "Netzwerke und Platzierungen bewusst gewählt"]]],
      ["Anzeige", [["rsa", "Mehrere verschiedene Headlines und Beschreibungen, Zeichenlimits geprüft"], ["assets", "Passende Assets (Sitelinks, Anruf, Standort)"], ["match", "Anzeige und Landingpage sagen dasselbe"], ["recht", "Aussagen belegbar, Anwaltswerbung sachlich, keine Erfolgsversprechen"], ["url", "Finale URL öffnet sich, Tracking-Parameter funktionieren"]]],
      ["Nach dem Start", [["tag1", "Am ersten Tag: Auslieferung und Ausgaben prüfen"], ["such", "Suchbegriffe bzw. Platzierungen in der ersten Woche mehrmals prüfen"], ["ruhe", "In der Lernphase nicht ständig ändern"], ["notiz", "Änderungen mit Datum notieren"]]]
    ] },
    { id: "check-recht", titel: "Rechts-Check vor Veröffentlichung", kurz: "Lernhilfe, keine Rechtsberatung", rundum: "recht", teile: [
      ["Urheber- und Persönlichkeitsrechte", [["bild", "Lizenz für Bilder, Videos, Schriften und Musik liegt vor und deckt die Nutzung"], ["urheber", "Urheber nach Lizenzvorgabe genannt"], ["person", "Abgebildete Personen sind einverstanden, bei Mitarbeitenden schriftlich"], ["zitat", "Zitate korrekt, mit Quelle und Zitatzweck"], ["marke", "Fremde Marken nur, wenn erlaubt"]]],
      ["Wettbewerbsrecht", [["beleg", "Tatsachen und Superlative belegbar"], ["werb", "Werbung klar als „Werbung“ oder „Anzeige“ gekennzeichnet"], ["preis", "Preise vollständig und richtig"], ["bewert", "Bei Bewertungen: Echtheit und Hinweis zur Prüfung beachtet"]]],
      ["Datenschutz", [["daten", "Zweck und Rechtsgrundlage für erhobene Daten klar"], ["hinweis", "Datenschutzerklärung deckt die Verarbeitung ab"], ["cookie", "Nicht notwendige Cookies und Pixel erst nach Einwilligung"], ["av", "AV-Vertrag mit Dienstleistern, Drittland geprüft"], ["anonym", "Keine Daten in Screenshots, Dateinamen oder Metadaten"]]],
      ["Kanzlei", [["verschw", "Keine Rückschlüsse auf Mandate, außer mit Einwilligung"], ["sachlich", "Werbung sachlich und berufsbezogen (BRAO, BORA)"], ["titel", "Bezeichnungen wie Fachanwalt stimmen"], ["erfolg", "Keine Erfolgsversprechen"]]],
      ["Abschluss", [["impr", "Impressum leicht erreichbar, auch auf Social"], ["ki", "Kennzeichnungspflicht für KI-Inhalte geprüft", "AI Act Art. 50"], ["bfsg", "Barrierefreiheit geprüft, falls das BFSG gilt"], ["frei", "Freigabe dokumentiert"], ["frage", "Bei Zweifeln Fachanwalt oder Datenschutzbeauftragte gefragt"]]]
    ] },
    { id: "check-website", titel: "Website-Update", kurz: "WordPress sicher aktualisieren", rundum: "wordpress", teile: [
      ["Vorher", [["backup", "Backup von Dateien und Datenbank, an einem anderen Ort"], ["wieder", "Wiederherstellung ist erprobt"], ["notes", "Änderungshinweise und Anforderungen (PHP-Version) gelesen"], ["staging", "Update zuerst in der Testumgebung (Staging)"], ["zeit", "Ruhiger Zeitpunkt, nicht Freitagabend"]]],
      ["Update", [["plugins", "Plugins einzeln oder in kleinen Gruppen"], ["theme", "Theme, eigene Anpassungen liegen im Child-Theme"], ["core", "WordPress-Core"], ["cache", "Cache geleert"]]],
      ["Danach testen", [["seiten", "Startseite, wichtigste Leistungsseite und ein Artikel"], ["form", "Formulare abgeschickt und Mail angekommen"], ["mobil", "Menü und Darstellung am Handy"], ["consent", "Cookie-Banner erscheint und blockiert Tracking"], ["index", "Indexierung noch erlaubt (kein noindex, robots.txt geprüft)"], ["konsole", "Keine Fehler in der Browser-Konsole, Weiterleitungen gehen"], ["tempo", "Ladezeit nicht schlechter als vorher"]]],
      ["Aufräumen", [["alt", "Ungenutzte Plugins und Konten gelöscht"], ["doku", "Was wurde wann aktualisiert? Notiert"]]]
    ] },
    { id: "check-abtest", titel: "A/B-Test", kurz: "Von der Hypothese bis zur Dokumentation", rundum: "analyse", teile: [
      ["Planen", [["problem", "Problem mit Daten oder Nutzerfeedback belegt"], ["hypo", "Hypothese: Wenn wir …, dann steigt …, weil …"], ["eine", "Nur eine Änderung"], ["kpi", "Eine Hauptkennzahl festgelegt, dazu Schutz-Kennzahlen"], ["stich", "Stichprobe und Laufzeit vorher berechnet"]]],
      ["Aufsetzen", [["zufall", "Verteilung zufällig, jede Person sieht immer dieselbe Variante"], ["qs", "Beide Varianten auf Handy und Desktop geprüft"], ["track", "Conversion wird in beiden Varianten gleich gezählt"], ["consent", "Einwilligung für das Testtool geklärt"], ["intern", "Eigene Zugriffe ausgeschlossen"]]],
      ["Laufen lassen", [["wochen", "Volle Wochen, mindestens ein bis zwei"], ["stopp", "Nicht vorzeitig wegen eines Zwischenstands gestoppt"], ["aend", "Während des Tests nichts anderes an der Seite geändert"]]],
      ["Auswerten", [["verteil", "Aufteilung der Besucher stimmt (kein Verteilungsfehler)"], ["sig", "Geplante Stichprobe erreicht, 95 % Konfidenz geprüft"], ["neben", "Nebenwirkungen und Anfragequalität angesehen"], ["doku", "Ergebnis dokumentiert, auch wenn es kein Gewinner war"], ["um", "Entscheidung umgesetzt, alter Testcode entfernt"]]]
    ] },
    { id: "check-tracking", titel: "Tracking", kurz: "Sauber messen, rechtlich und technisch", rundum: "analyse", teile: [
      ["Konzept", [["ziele", "Drei bis fünf KPIs, die zu einer Entscheidung führen"], ["events", "Liste der Events mit Namen, Auslöser und Parametern"], ["doppelt", "Keine doppelte Messung (Plugin und Tag Manager zugleich)"]]],
      ["Recht", [["consent", "Tags laden erst nach Einwilligung, Ablehnen ist gleich leicht"], ["mode", "Consent Mode überträgt den richtigen Status", "Ersetzt keine Einwilligung"], ["av", "AV-Vertrag und Datenschutzerklärung aktuell"], ["pii", "Keine personenbezogenen Daten in URLs, Events oder Parametern"], ["dauer", "Speicherdauer bewusst eingestellt"]]],
      ["Einrichten", [["key", "Wichtige Events als Key Event markiert"], ["intern", "Interner Verkehr gefiltert"], ["domain", "Zahlungsanbieter und eigene Domains als unerwünschte Verweise bzw. domainübergreifend eingerichtet"], ["verkn", "Google Ads und Search Console verknüpft"], ["utm", "UTM-Regeln festgelegt, intern keine UTM"]]],
      ["Testen", [["vorsch", "Vorschaumodus im Tag Manager und DebugView geprüft"], ["ablehn", "Mit „Ablehnen“ getestet: Es feuert nichts Unerlaubtes"], ["formular", "Testanfrage: Event kommt genau einmal an"], ["geraete", "Handy und mehrere Browser getestet"], ["abgleich", "Zahlen mit echten Anfragen oder Bestellungen abgeglichen"], ["doku", "Version veröffentlicht, benannt und dokumentiert"]]]
    ] }
  ];

  const UTM_VORLAGEN = [
    ["Newsletter", { source: "newsletter", medium: "email", ort: "email" }],
    ["Instagram", { source: "instagram", medium: "social", ort: "social" }],
    ["LinkedIn", { source: "linkedin", medium: "social", ort: "social" }],
    ["Facebook Ads", { source: "facebook", medium: "paid-social", ort: "ads" }],
    ["Google Unternehmensprofil", { source: "google", medium: "organic", content: "unternehmensprofil", ort: "andere" }],
    ["QR-Code", { source: "flyer", medium: "qr", ort: "andere" }]
  ];

  const PLATTFORMEN = [
    ["instagram", "Instagram", 2200, 125], ["facebook", "Facebook", 63206, 0], ["linkedin", "LinkedIn", 3000, 140],
    ["tiktok", "TikTok", 2200, 0], ["threads", "Threads", 500, 0], ["x", "X", 280, 0],
    ["youtube-titel", "YouTube-Titel", 100, 0], ["youtube", "YouTube-Beschreibung", 5000, 0], ["google", "Google-Unternehmensbeitrag", 1500, 0]
  ];

  const FARBE = "#0f766e";
  const KEY = "lernapp-helfer";
  const GRUPPEN = [["rechnen", "Rechnen"], ["texte", "Texte & Links"], ["listen", "Checklisten"]];

  const WERKZEUGE = [
    ...RECHNER.map((r) => ({ ...r, gruppe: "rechnen", suche: `${r.suche} ${r.modi.map((m) => m.name).join(" ")}`, icon: r.id === "stichprobe" ? "target" : "hfRechner", seite: () => seiteRechner(r) })),
    { id: "funnel", titel: "Funnel-Durchrechner", kurz: "Quoten je Stufe, schwächste Stelle und Was-wäre-wenn", rundum: "funnel", gruppe: "rechnen", icon: "chart", suche: "Trichter Übergangsquote Simulation Prognose", seite: () => seiteFunnel() },
    { id: "utm", titel: "UTM-Baukasten", kurz: "Kampagnenlinks sauber bauen und kopieren", rundum: "analyse", gruppe: "texte", icon: "external", suche: "Link Kampagne Tracking Parameter", seite: () => seiteUtm() },
    { id: "rsa", titel: "Google-Anzeige (RSA)", kurz: "15 Headlines, 4 Beschreibungen, Pfad: Zeichen zählen", rundum: "sea", gruppe: "texte", icon: "search", suche: "Zeichenzähler Responsive Suchanzeige Headline", seite: () => seiteRsa() },
    { id: "snippet", titel: "Title & Meta Description", kurz: "Vorschau des Google-Treffers mit Längen-Richtwert", rundum: "seo", gruppe: "texte", icon: "pencil", suche: "Zeichenzähler Snippet SERP Pixelbreite", seite: () => seiteSnippet() },
    { id: "betreff", titel: "Betreff & Preheader", kurz: "Vorschau im Posteingang", rundum: "crm", gruppe: "texte", icon: "book", suche: "Zeichenzähler Newsletter E-Mail", seite: () => seiteBetreff() },
    { id: "caption", titel: "Social-Caption", kurz: "Zeichen, Hashtags und sichtbarer Anfang je Plattform", rundum: "social", gruppe: "texte", icon: "cards", suche: "Zeichenzähler Instagram LinkedIn TikTok Hashtag", seite: () => seiteCaption() },
    { id: "kontrast", titel: "Kontrast-Prüfer", kurz: "Ist die Schrift lesbar? Prüfung nach WCAG", rundum: "visuals", gruppe: "texte", icon: "bulb", suche: "Farbe Barrierefreiheit Accessibility AA AAA", seite: () => seiteKontrast() },
    ...LISTEN.map((l) => ({ ...l, gruppe: "listen", icon: "check", suche: `Checkliste ${l.teile.map(([t, p]) => `${t} ${p.map((x) => x.slice(1).join(" ")).join(" ")}`).join(" ")}`, seite: () => seiteListe(l) }))
  ];
  const werkzeug = (id) => WERKZEUGE.find((w) => w.id === id);
  const anker = (w) => `#/helfer/${w.id}`;
  const punkte = (l) => l.teile.flatMap(([, p]) => p);

  /* ---------- Speicher: immer frisch lesen, weil andere Tabs mitschreiben ---------- */

  function stand() {
    const s = loadJSON(KEY, {});
    const o = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
    const q = o(s);
    return { ...q, fav: Array.isArray(q.fav) ? q.fav : [], ein: o(q.ein), check: o(q.check), utm: Array.isArray(q.utm) ? q.utm.filter((x) => x && typeof x === "object") : [] };
  }
  function aendern(fn) { const s = stand(); fn(s); saveJSON(KEY, s); return s; }
  const eingaben = (id) => { const e = stand().ein[id]; return e && typeof e === "object" ? e : {}; };
  const merke = (id, werte) => aendern((s) => { s.ein[id] = werte; });

  /* ======================================================================
     3. Oberfläche
     ====================================================================== */

  const $ = (root, sel) => root.querySelector(sel);
  const $$ = (root, sel) => [...root.querySelectorAll(sel)];
  const stern = (w, an) => `<button type="button" class="hf-stern${an ? " is-an" : ""}" data-hf-fav="${w.id}" aria-pressed="${an}" aria-label="${esc(w.titel)} als Favorit">${icon("hfStern")}</button>`;
  const icons = () => Object.assign(ICONS, {
    hfStern: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/>',
    hfRechner: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
    hfKopie: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    hfKorb: '<path d="M3 6h18M8 6V4h8v2m2 0-1 14H7L6 6"/>'
  });

  function favKlick(root, danach) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-hf-fav]");
      if (!b) return;
      const id = b.dataset.hfFav;
      const s = aendern((x) => { x.fav = x.fav.includes(id) ? x.fav.filter((f) => f !== id) : [...x.fav, id]; });
      const an = s.fav.includes(id);
      b.classList.toggle("is-an", an);
      b.setAttribute("aria-pressed", an);
      if (danach) danach(id);
    });
  }

  async function kopieren(text, meldung = "Kopiert") {
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
      document.body.appendChild(t);
      t.select();
      t.setSelectionRange(0, text.length);
      try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
      t.remove();
    }
    toast(ok ? meldung : "Kopieren ging nicht. Markiere den Text und kopiere ihn von Hand.", ok ? "check" : "x");
    return ok;
  }

  const rundumTitel = (id) => (typeof RUNDUM !== "undefined" ? (RUNDUM.find((b) => b.id === id) || {}).titel : "") || "Fachgebiete";
  const box = (art, text) => (text ? `<p class="hf-box is-${art}">${icon(art === "warn" ? "bulb" : art === "fehler" ? "x" : art === "ok" ? "check" : "bulb")}<span>${esc(text)}</span></p>` : "");
  const zaehler = (n, max) => `<span class="hf-zahl${n > max ? " is-zu" : ""}">${n} / ${max}${n > max ? `, ${n - max} zu viel` : ""}</span>`;
  const feld = (id, label, attr, hilfe = "") => `<div class="hf-feld"><label for="hf-${id}">${esc(label)}</label><input id="hf-${id}" data-f="${id}" ${attr} aria-describedby="hf-${id}-h" /><small id="hf-${id}-h" class="hf-hilfe" data-h="${id}">${hilfe}</small></div>`;
  const textAttr = 'type="text" autocomplete="off"';
  const linkAttr = `${textAttr} autocapitalize="off" autocorrect="off" spellcheck="false"`;
  const zahlAttr = (bsp, neg) => `type="text" inputmode="${neg ? "text" : "decimal"}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="z. B. ${esc(bsp)}"`;
  const leerKnopf = () => `<button type="button" class="btn btn-ghost" data-hf-leer>${icon("hfKorb")} Leeren</button>`;
  /* Letzte Eingaben eines Werkzeugs lesen und in Felder schreiben (nie per HTML, damit nichts ausbricht). */
  const fuelle = (root, w) => $$(root, "[data-f]").forEach((i) => { if (typeof w[i.dataset.f] === "string") i.value = w[i.dataset.f]; });
  const werte = (root) => Object.fromEntries($$(root, "[data-f]").map((i) => [i.dataset.f, i.value]));
  function hilfe(root, k, text, art = "") {
    const h = $(root, `[data-h="${k}"]`), i = $(root, `[data-f="${k}"]`);
    if (h) { if (h.textContent !== text) h.textContent = text; h.className = `hf-hilfe${art ? ` is-${art}` : ""}`; }
    if (i) i.setAttribute("aria-invalid", art === "fehler");
  }
  const setze = (el, html) => { if (el && el._html !== html) { el._html = html; el.innerHTML = html; } };

  /* Gemeinsames Verhalten: bei jeder Eingabe rechnen und merken, Enter schließt die Tastatur. */
  function lebendig(root, id, neu, vorher) {
    fuelle(root, vorher || eingaben(id));
    root.addEventListener("input", () => neu(true));
    root.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input[data-f]")) e.target.blur(); });
    const leer = $(root, "[data-hf-leer]");
    if (leer) leer.addEventListener("click", () => { $$(root, "[data-f]").forEach((i) => { i.value = i.tagName === "SELECT" ? i.options[0].value : ""; }); neu(true); const i = $(root, "input[data-f], textarea[data-f]"); if (i) i.focus(); });
    neu(false);
  }

  /* ---------- Muster, Link zur Werkstatt und Kurz-Vorschau am Handy ---------- */

  /* Muster stehen nur einmal in der App: bei der Aufgabe in der Werkstatt. Fehlt die Werkstatt, entfallen Knopf und Link. */
  function werkstattMuster(id) {
    const p = (window.LERN_PLUGINS || []).find((x) => x.id === "werkstatt");
    return (p && p.muster && p.muster(id)) || null;
  }
  const musterLeiste = (hinweis, knopf, aufgabe, linkText) => `<div class="hf-muster">${knopf ? `<button type="button" class="btn btn-soft" data-hf-muster>${icon("pencil")} Muster einsetzen</button>` : ""}${aufgabe ? `<a class="btn btn-ghost" href="#/werkstatt/${aufgabe}">${icon("book")} ${esc(linkText)}</a>` : ""}${knopf ? `<small>${esc(hinweis)}</small>` : ""}</div>`;
  /* Alle Felder ersetzen. Steht schon etwas anderes drin, wird vorher gefragt. */
  function musterKnopf(root, muster, danach) {
    const b = $(root, "[data-hf-muster]");
    if (!b || !muster) return;
    b.addEventListener("click", () => {
      const ziel = (i) => muster[i.dataset.f] || "";
      const eigen = $$(root, "[data-f]").some((i) => i.value.trim() && i.value !== ziel(i) && !(i.tagName === "SELECT" && i.selectedIndex === 0));
      if (eigen && !window.confirm("Du hast hier schon etwas eingetragen. Durch das Muster ersetzen?")) return;
      $$(root, "[data-f]").forEach((i) => { i.value = ziel(i); });
      danach();
      toast("Muster eingesetzt");
    });
  }
  /* Schmale Leiste über den Feldern, nur am Handy. Antippen springt zum Ergebnis, ein Knopf dort wieder zurück. */
  function kurzVorschau(root, aus) {
    const form = $(root, "form");
    const leiste = document.createElement("button"), zurueck = document.createElement("button");
    leiste.type = zurueck.type = "button";
    leiste.className = "hf-kurz";
    leiste.innerHTML = `<span><strong></strong><small></small></span><b>Ansehen ${icon("arrowRight")}</b>`;
    zurueck.className = "btn btn-ghost hf-zurueck";
    zurueck.textContent = "Zurück zu den Feldern";
    form.prepend(leiste);
    aus.after(zurueck);
    aus.tabIndex = -1;
    let letztes = null;
    form.addEventListener("focusin", (e) => { if (e.target.matches("[data-f]")) letztes = e.target; });
    leiste.addEventListener("click", () => { aus.focus({ preventScroll: true }); aus.scrollIntoView({ block: "start" }); });
    zurueck.addEventListener("click", () => { const f = letztes || $(form, "[data-f]"); f.focus({ preventScroll: true }); f.closest(".hf-feld").scrollIntoView({ block: "center" }); });
    return (oben, unten) => { $(leiste, "strong").textContent = oben; $(leiste, "small").textContent = unten; };
  }

  /* ---------- Übersicht ---------- */

  let filterText = "";
  let filterGruppe = "alle";

  function uebersicht() {
    const such = (w) => foldText(`${w.titel} ${w.kurz} ${w.suche || ""}`);
    const listeHtml = () => {
      const s = stand();
      const terme = foldText(filterText).split(" ").filter(Boolean);
      const treffer = WERKZEUGE.filter((w) => (filterGruppe === "alle" || (filterGruppe === "fav" ? s.fav.includes(w.id) : w.gruppe === filterGruppe)) && terme.every((t) => such(w).includes(t)));
      if (!treffer.length) return `<div class="empty small">${filterGruppe === "fav" && !terme.length ? "Noch keine Favoriten. Tippe bei einem Helfer auf den Stern." : `Kein Helfer passt${filterText ? ` zu „${esc(filterText)}“` : ""}.`}</div>`;
      const karte = (w) => {
        const p = w.teile ? punkte(w) : null;
        const c = s.check[w.id] || {};
        const fertig = p ? p.filter((x) => c[x[0]]).length : 0;
        return `<li class="hf-karte"><a href="${anker(w)}"><span class="hf-karte-icon">${icon(w.icon)}</span><span class="hf-karte-text"><strong>${esc(w.titel)}</strong><span>${esc(w.kurz)}</span>${p ? `<small class="${fertig === p.length ? "is-fertig" : ""}">${fertig} von ${p.length} erledigt</small>` : ""}</span></a>${stern(w, s.fav.includes(w.id))}</li>`;
      };
      const block = (titel, l) => (l.length ? `<h2 class="section-title spaced">${titel} <small class="count">${l.length}</small></h2><ul class="hf-karten">${l.map(karte).join("")}</ul>` : "");
      if (filterGruppe === "alle" && !terme.length) {
        const fav = s.fav.map(werkzeug).filter(Boolean);
        return block("Favoriten", fav) + GRUPPEN.map(([g, t]) => block(esc(t), treffer.filter((w) => w.gruppe === g && !s.fav.includes(w.id)))).join("");
      }
      return GRUPPEN.map(([g, t]) => block(esc(t), treffer.filter((w) => w.gruppe === g))).join("");
    };
    return {
      title: "Arbeitshelfer", back: "#/", crumbs: [{ label: "Start", href: "#/" }, { label: "Arbeitshelfer" }],
      html: `<div class="hf" style="--c:${FARBE}">${pageHead({ eyebrow: "Anwenden", title: "Arbeitshelfer", text: "Rechnen, Links bauen, Texte prüfen und nichts vergessen.", color: FARBE })}
        <div class="search-box hf-suche">${icon("search")}<input type="search" placeholder="Helfer suchen, z. B. Budget" aria-label="Helfer suchen" autocomplete="off" enterkeyhint="search" value="${esc(filterText)}" /></div>
        <div class="hf-filter" role="group" aria-label="Bereich">${[["alle", "Alle"], ["fav", "Favoriten"], ...GRUPPEN].map(([k, t]) => `<button type="button" data-g="${k}" aria-pressed="${filterGruppe === k}">${esc(t)}</button>`).join("")}</div>
        <div data-liste>${listeHtml()}</div></div>`,
      mount(root) {
        const l = $(root, "[data-liste]");
        const neu = () => { l.innerHTML = listeHtml(); };
        $(root, ".hf-suche input").addEventListener("input", (e) => { filterText = e.target.value; neu(); });
        $$(root, "[data-g]").forEach((b) => b.addEventListener("click", () => { filterGruppe = b.dataset.g; $$(root, "[data-g]").forEach((x) => x.setAttribute("aria-pressed", x === b)); neu(); }));
        favKlick($(root, ".hf"), (id) => { neu(); const b = $(l, `[data-hf-fav="${id}"]`); if (b) b.focus({ preventScroll: true }); });
      }
    };
  }

  /* ---------- Rahmen jeder Werkzeugseite ---------- */

  function rahmen(w) {
    const { html, mount } = w.seite();
    return {
      title: w.titel, back: "#/helfer", crumbs: [{ label: "Start", href: "#/" }, { label: "Arbeitshelfer", href: "#/helfer" }, { label: w.titel }],
      html: `<div class="hf hf-werkzeug" style="--c:${FARBE}">${pageHead({ eyebrow: (GRUPPEN.find(([g]) => g === w.gruppe) || [])[1], title: esc(w.titel), text: esc(w.kurz), color: FARBE, aside: stern(w, stand().fav.includes(w.id)) })}
        ${html}
        <p class="hf-erklaerung"><a href="#/rundum/${w.rundum}">${icon("book")} Erklärung lesen: ${esc(rundumTitel(w.rundum))}</a></p></div>`,
      mount(root) { const h = $(root, ".hf"); favKlick(h); mount(h); }
    };
  }

  /* ---------- Rechner ---------- */

  const EINHEIT = { n: "", e: " in €", p: " in %", z: "" };

  function seiteRechner(r) {
    const alt = eingaben(r.id);
    let m = Number.isInteger(alt.modus) && r.modi[alt.modus] ? alt.modus : 0;
    /* Gleiche Schlüssel haben je Modus andere Bedeutung, darum je Modus eigene Werte. */
    const alle = alt.w && typeof alt.w === "object" ? { ...alt.w } : {};
    const formular = () => r.modi[m].felder.map(([k, label, art, bsp, z = ""]) => feld(k, label + (/ in €| in %/.test(label) || (art === "p" && /%/.test(label)) ? "" : EINHEIT[art]), zahlAttr(bsp, z.includes("neg")))).join("");
    return {
      html: `${r.modi.length > 1 ? `<div class="hf-feld"><label for="hf-modus">Was willst du ausrechnen?</label><select id="hf-modus">${r.modi.map((x, i) => `<option value="${i}"${i === m ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></div>` : ""}
        <div class="hf-zwei"><form class="card hf-form" novalidate><div data-felder></div><div class="hf-knoepfe"><button type="button" class="btn btn-soft" data-bsp>Beispiel einsetzen</button>${leerKnopf()}</div></form>
        <div class="card hf-ergebnis" data-aus></div></div>
        ${r.annahmen ? `<section class="card hf-annahmen"><h2>Annahmen</h2><ul>${r.annahmen.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></section>` : ""}`,
      mount(root) {
        const aus = $(root, "[data-aus]"), felder = $(root, "[data-felder]"), form = $(root, "form");
        const neu = (speichern) => {
          const roh = werte(felder);
          if (speichern) { alle[m] = roh; merke(r.id, { modus: m, w: alle }); }
          const e = rechneModus(r.modi[m], roh);
          r.modi[m].felder.forEach(([k]) => {
            const f = e.fehler && e.fehler[k];
            hilfe(root, k, f || (e.gelesen && e.gelesen[k] ? `Gelesen als ${e.gelesen[k]}` : ""), f ? "fehler" : "");
          });
          setze(aus, e.fehler || e.leer ? `<p class="hf-leer">${e.fehler ? "Bitte die markierten Felder prüfen." : "Trag deine Zahlen ein. Das Ergebnis erscheint sofort."}</p>`
            : e.stopp ? box("fehler", e.stopp)
            : `<dl class="hf-werte">${e.werte.map(([t, w], i) => `<div class="${i ? "" : "is-haupt"}"><dt>${esc(t)}</dt><dd>${esc(w)}</dd></div>`).join("")}</dl><p class="hf-satz">${esc(e.satz)}</p>${box("warn", e.warn)}<h2>Rechenweg</h2><ol class="hf-weg">${e.weg.map((x) => `<li>${esc(x)}</li>`).join("")}</ol><p class="hf-hinweis">Angezeigte Werte sind gerundet, gerechnet wird genau.</p>`);
        };
        const felderNeu = () => { felder.innerHTML = formular(); fuelle(felder, alle[m] && typeof alle[m] === "object" ? alle[m] : {}); };
        felderNeu();
        form.addEventListener("submit", (e) => e.preventDefault());
        const sel = $(root, "#hf-modus");
        if (sel) sel.addEventListener("input", (e) => { e.stopPropagation(); m = Number(sel.value); felderNeu(); neu(true); });
        $(root, "[data-bsp]").addEventListener("click", () => { r.modi[m].felder.forEach(([k, , , bsp]) => { $(felder, `[data-f="${k}"]`).value = bsp; }); neu(true); });
        lebendig(form, r.id, neu, {});
        fuelle(felder, alle[m] && typeof alle[m] === "object" ? alle[m] : {});
        neu(false);
      }
    };
  }

  /* ---------- Funnel ---------- */

  function seiteFunnel() {
    const standard = () => [["Impressionen", ""], ["Klicks", ""], ["Leads", ""], ["Kunden", ""]].map(([name, n]) => ({ name, n, v: "" }));
    const alt = eingaben("funnel");
    const str = (x) => (typeof x === "string" ? x : "");
    let st = Array.isArray(alt.st) && alt.st.length >= 2 ? alt.st.slice(0, 8).map((s) => ({ name: str(s && s.name), n: str(s && s.n), v: str(s && s.v) })) : standard();
    let schritt = 0;
    const stufeHtml = (s, i) => `<fieldset class="hf-stufe"><legend>Stufe ${i + 1}</legend>
      ${feld(`name${i}`, "Name", `${textAttr} maxlength="40"`)}${feld(`n${i}`, "Anzahl", zahlAttr("400"))}
      ${i ? feld(`v${i}`, "Vergleichsquote in % (freiwillig)", zahlAttr("5")) : ""}
      ${st.length > 2 ? `<button type="button" class="btn btn-ghost hf-weg-knopf" data-weg="${i}">${icon("hfKorb")} Stufe entfernen</button>` : ""}</fieldset>`;
    return {
      html: `<p class="hf-einleitung">Trag ein, wie viele Menschen in jeder Stufe waren. Die Vergleichsquote ist dein eigener früherer Wert, zum Beispiel aus dem letzten Quartal. Ohne sie zählt nur die niedrigste Quote, und die ist oben im Funnel von Natur aus klein.</p>
        <div class="hf-zwei"><form class="card hf-form" novalidate><div data-stufen></div><div class="hf-knoepfe"><button type="button" class="btn btn-soft" data-plus>${icon("plus")} Stufe</button><button type="button" class="btn btn-soft" data-bsp>Beispiel einsetzen</button>${leerKnopf()}</div></form>
        <div class="hf-spalte"><div class="card hf-ergebnis" data-aus></div>
        <section class="card hf-form" data-wenn><h2>Was wäre, wenn …</h2><div class="hf-feld"><label for="hf-schritt">Welcher Schritt wird besser?</label><select id="hf-schritt"></select></div>${feld("neuq", "Neue Quote in %", zahlAttr("8"))}${feld("kosten", "Kosten gesamt in € (freiwillig)", zahlAttr("600"))}<div data-wasaus></div></section>
        <section class="card hf-form" data-rueck><h2>Rückwärts rechnen</h2>${feld("ziel", "Ziel in der letzten Stufe", zahlAttr("80"))}<div data-rueckaus></div></section></div></div>`,
      mount(root) {
        const stufenEl = $(root, "[data-stufen]"), aus = $(root, "[data-aus]"), sel = $(root, "#hf-schritt");
        const zeichne = () => {
          stufenEl.innerHTML = st.map(stufeHtml).join("");
          st.forEach((s, i) => { $(root, `[data-f="name${i}"]`).value = s.name; $(root, `[data-f="n${i}"]`).value = s.n; if (i) $(root, `[data-f="v${i}"]`).value = s.v; });
        };
        const lies = (k, { null0 = true, max = Infinity, opt = true } = {}) => {
          const r = leseZahl($(root, `[data-f="${k}"]`).value);
          const f = r.fehler || (r.wert < 0 ? "Hier geht nur eine Zahl ab 0." : !null0 && r.wert === 0 ? "Hier muss die Zahl größer als 0 sein." : r.wert > max ? `Höchstens ${max} %.` : "");
          hilfe(root, k, f || (r.hinweis ? `Gelesen als ${genau(r.wert)}` : ""), f ? "fehler" : "");
          return f ? NaN : r.leer ? (opt ? undefined : NaN) : r.wert;
        };
        const neu = (speichern) => {
          st = st.map((s, i) => ({ name: $(root, `[data-f="name${i}"]`).value, n: $(root, `[data-f="n${i}"]`).value, v: i ? $(root, `[data-f="v${i}"]`).value : "" }));
          const extra = { neuq: $(root, '[data-f="neuq"]').value, kosten: $(root, '[data-f="kosten"]').value, ziel: $(root, '[data-f="ziel"]').value };
          if (speichern) merke("funnel", { st, ...extra });
          const stufen = st.map((s, i) => ({ name: s.name.trim() || `Stufe ${i + 1}`, n: lies(`n${i}`, { opt: false }), vgl: i ? lies(`v${i}`, { null0: false, max: 100 }) : undefined }));
          if (schritt > st.length - 2) schritt = st.length - 2;
          const opt = stufen.slice(1).map((s, i) => `<option value="${i}"${i === schritt ? " selected" : ""}>${esc(stufen[i].name)} → ${esc(s.name)}</option>`).join("");
          setze(sel, opt);
          sel.value = String(schritt);
          const neuq = lies("neuq", { max: 100 }), kosten = lies("kosten"), ziel = lies("ziel", { null0: false });
          const was = $(root, "[data-wasaus]"), rueck = $(root, "[data-rueckaus]");
          if (stufen.some((s) => Number.isNaN(s.n) || Number.isNaN(s.vgl))) {
            setze(aus, '<p class="hf-leer">Fülle die Anzahl in jeder Stufe aus. Das Ergebnis erscheint sofort.</p>');
            setze(was, ""); setze(rueck, "");
            return;
          }
          const f = funnel(stufen);
          const erste = stufen[0], letzte = stufen[stufen.length - 1];
          const groesste = Math.max(...stufen.map((s) => s.n)) || 1;
          const zeile = (s, i) => { const sch = f.schritte[i - 1]; return `<li class="${sch && f.schwach === sch ? "is-schwach" : ""}">${sch ? `<span class="hf-quote">${sch.quote === null ? "Quote nicht berechenbar (0 in der Stufe davor)" : `${esc(proz(sch.quote))}${sch.quote > 100 ? ", über 100 %: bitte prüfen" : ""}${sch.vgl > 0 ? ` (Vergleich ${esc(proz(sch.vgl))})` : ""}`}${f.schwach === sch ? " <b>schwächste Stufe</b>" : ""}</span>` : ""}<span class="hf-balken"><i style="width:${Math.max(1, (s.n / groesste) * 100)}%"></i></span><span class="hf-balken-text"><strong>${esc(s.name)}</strong> ${esc(zahl(s.n))}</span></li>`; };
          const sw = f.schwach;
          const satz = f.gesamt === null ? "In der ersten Stufe steht 0. Darum gibt es noch nichts auszuwerten."
            : f.grund === "vergleich" ? `Am meisten verlierst du gegenüber deinem Vergleichswert bei „${sw.von} → ${sw.zu}“: ${proz(sw.quote)} statt ${proz(sw.vgl)}.`
            : f.grund === "alle-ok" ? "Alle Schritte mit Vergleichswert erreichen ihn oder liegen darüber."
            : sw ? `Die niedrigste Quote hat „${sw.von} → ${sw.zu}“ mit ${proz(sw.quote)}. Ob das schlecht ist, zeigt erst ein eigener Vergleichswert.` : "Keine gültige Quote berechenbar.";
          const teilVgl = f.grund !== "quote" && f.schritte.some((s) => s.verh === null && !s.ungueltig);
          setze(aus, `<dl class="hf-werte"><div class="is-haupt"><dt>Gesamtquote</dt><dd>${f.gesamt === null ? "–" : esc(proz(f.gesamt))}</dd></div></dl><ol class="hf-funnel">${stufen.map(zeile).join("")}</ol><p class="hf-satz">${esc(satz)}</p>${box("warn", f.schritte.some((s) => s.quote > 100) ? "Mindestens eine Stufe ist größer als die davor. Solche Schritte werden nicht als schwächste Stufe gewertet." : teilVgl ? "Schritte ohne Vergleichsquote sind in diesem Urteil nicht berücksichtigt." : "")}<h2>Rechenweg</h2><ol class="hf-weg">${f.schritte.map((s, i) => `<li>${esc(`${s.von} → ${s.zu} = ${genau(stufen[i + 1].n)} ÷ ${genau(stufen[i].n)} × 100 = ${s.quote === null ? "nicht berechenbar" : proz(s.quote)}`)}</li>`).join("")}<li>${esc(`Gesamt = ${genau(letzte.n)} ÷ ${genau(erste.n)} × 100 = ${f.gesamt === null ? "nicht berechenbar" : proz(f.gesamt)}`)}</li></ol>`);
          const z = neuq === undefined || Number.isNaN(neuq) ? null : funnelWasWaere(stufen, schritt, neuq);
          const kost = (n) => (kosten > 0 && n > 0 ? euro(kosten / n) : "–");
          setze(was, neuq === undefined ? '<p class="hf-leer">Trag die neue Quote ein. Alle anderen Quoten bleiben gleich.</p>' : Number.isNaN(neuq) ? "" : z === null ? box("warn", "Eine andere Quote ist nicht berechenbar, weil eine Stufe 0 ist.")
            : `<dl class="hf-werte"><div class="is-haupt"><dt>${esc(letzte.name)} neu</dt><dd>${esc(zahl(z, 1))}</dd></div><div><dt>Heute</dt><dd>${esc(zahl(letzte.n))}</dd></div><div><dt>Unterschied</dt><dd>${z >= letzte.n ? "+" : ""}${esc(zahl(z - letzte.n, 1))}</dd></div>${kosten > 0 ? `<div><dt>Kosten je Ergebnis</dt><dd>${esc(kost(letzte.n))} → ${esc(kost(z))}</dd></div>` : ""}</dl><p class="hf-satz">${esc(`Mit ${proz(neuq)} statt ${f.schritte[schritt].quote === null ? "–" : proz(f.schritte[schritt].quote)} bei „${f.schritte[schritt].von} → ${f.schritte[schritt].zu}“ kämen am Ende etwa ${zahl(z, 1)} heraus, wenn alles andere gleich bleibt.`)}</p>`);
          const rw = ziel === undefined || Number.isNaN(ziel) ? null : funnelRueckwaerts(stufen, ziel);
          setze(rueck, ziel === undefined ? '<p class="hf-leer">Wie viele Ergebnisse möchtest du erreichen?</p>' : Number.isNaN(ziel) ? "" : !rw ? box("warn", "Mit einer Quote von 0 % lässt sich kein Ziel erreichen.")
            : `<dl class="hf-werte">${rw.map((n, i) => `<div><dt>${esc(stufen[i].name)}</dt><dd>${esc(zahl(n))}</dd></div>`).join("")}</dl><p class="hf-satz">${esc(`Mit den heutigen Quoten brauchst du rund ${zahl(rw[0])} in der Stufe „${erste.name}“ (aufgerundet).`)}</p>`);
        };
        zeichne();
        ["neuq", "kosten", "ziel"].forEach((k) => { $(root, `[data-f="${k}"]`).value = str(alt[k]); });
        root.addEventListener("input", (e) => { if (e.target === sel) schritt = Number(sel.value); neu(true); });
        root.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); e.target.blur(); } });
        $(root, "form").addEventListener("submit", (e) => e.preventDefault());
        root.addEventListener("click", (e) => {
          const weg = e.target.closest("[data-weg]");
          if (weg) { st.splice(Number(weg.dataset.weg), 1); zeichne(); neu(true); $(root, "[data-plus]").focus({ preventScroll: true }); }
          if (e.target.closest("[data-plus]")) { if (st.length >= 8) { toast("Mehr als acht Stufen werden unübersichtlich.", "x"); return; } st.push({ name: "", n: "", v: "" }); zeichne(); neu(true); $(root, `[data-f="name${st.length - 1}"]`).focus(); }
          if (e.target.closest("[data-bsp]")) { st = [["Besucher", "10.000", ""], ["Leads", "400", "3,5"], ["Termine", "100", "40"], ["Kunden", "40", "40"]].map(([name, n, v]) => ({ name, n, v })); zeichne(); neu(true); }
          if (e.target.closest("[data-hf-leer]")) { st = standard(); $$(root, "[data-f]").forEach((i) => { i.value = ""; }); zeichne(); neu(true); }
        });
        neu(false);
      }
    };
  }

  /* ---------- UTM ---------- */

  function seiteUtm() {
    const orte = [["andere", "Andere Website, QR-Code, Sonstiges"], ["email", "E-Mail oder Newsletter"], ["social", "Social Media"], ["ads", "Anzeige"], ["intern", "Auf der eigenen Website"]];
    const MUSTER = { url: "https://beispiel.de/checkliste-aufhebungsvertrag", ort: "email", source: "newsletter", medium: "email", campaign: "checkliste-aufhebungsvertrag", content: "button-oben" };
    return {
      html: `${musterLeiste("Ausgedachter Link einer Kanzlei im Newsletter.", true)}<div class="hf-zwei"><form class="card hf-form" novalidate>
        <div class="hf-filter" role="group" aria-label="Schnellstart">${UTM_VORLAGEN.map(([t], i) => `<button type="button" data-vorlage="${i}">${esc(t)}</button>`).join("")}</div>
        ${feld("url", "Zielseite", `type="url" inputmode="url" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="https://beispiel.de/checkliste"`)}
        <div class="hf-feld"><label for="hf-ort">Wo wird der Link stehen?</label><select id="hf-ort" data-f="ort">${orte.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></div>
        ${feld("source", "Quelle (utm_source), Pflicht", `${linkAttr} placeholder="z. B. newsletter"`, "Woher kommt der Besuch?")}
        ${feld("medium", "Medium (utm_medium), Pflicht", `${linkAttr} list="hf-medien" placeholder="z. B. email"`, "Welche Art von Kanal?")}
        <datalist id="hf-medien">${["email", "social", "paid-social", "cpc", "display", "affiliate", "referral", "qr"].map((x) => `<option value="${x}"></option>`).join("")}</datalist>
        ${feld("campaign", "Kampagne (utm_campaign), Pflicht", `${linkAttr} placeholder="z. B. kuendigung-mai-2026"`, "Welche Aktion?")}
        <details class="hf-mehr"><summary>Weitere Angaben (freiwillig)</summary>${feld("content", "Element (utm_content)", `${linkAttr} placeholder="z. B. button-oben"`)}${feld("term", "Keyword (utm_term)", linkAttr)}${feld("id", "Kampagnen-ID (utm_id)", linkAttr)}</details>
        <div class="hf-knoepfe">${leerKnopf()}</div></form>
        <div class="hf-spalte"><div class="card hf-ergebnis" data-aus></div><button type="button" class="btn btn-primary btn-wide" data-kopie>${icon("hfKopie")} Link kopieren</button><section class="card hf-form" data-letzte></section></div></div>
        <p class="hf-hinweis">Nur für Links von außen auf deine Website. Bei Google Ads übernimmt die automatische Tag-Kennzeichnung (gclid) diese Aufgabe meist selbst. Die Warnung zu personenbezogenen Daten erkennt typische Muster, aber nicht jeden Namen.</p>`,
      mount(root) {
        const aus = $(root, "[data-aus]"), kopie = $(root, "[data-kopie]"), letzte = $(root, "[data-letzte]");
        const kurz = kurzVorschau(root, aus);
        let erg;
        const listeNeu = () => {
          const l = stand().utm;
          letzte.innerHTML = `<h2>Letzte Vorlagen</h2>${l.length ? `<ul class="hf-vorlagen">${l.map((v, i) => `<li><button type="button" data-nimm="${i}"><strong>${esc(v.campaign)}</strong><span>${esc(v.source)} / ${esc(v.medium)}</span></button><button type="button" class="hf-loesch" data-loesch="${i}" aria-label="Vorlage ${esc(v.campaign)} löschen">${icon("x")}</button></li>`).join("")}</ul>` : '<p class="hf-leer">Beim Kopieren wird die Vorlage hier gemerkt (ohne Zielseite).</p>'}`;
        };
        const neu = (speichern) => {
          const w = werte(root);
          erg = baueUtm(w);
          /* Nichts mit möglichem Personenbezug auf dem Gerät ablegen. */
          if (speichern && !erg.pii) merke("utm", erg.fehlerUrl ? { ...w, url: "" } : w);
          hilfe(root, "url", erg.fehlerUrl || "", erg.fehlerUrl ? "fehler" : "");
          [["source", "Woher kommt der Besuch?"], ["medium", "Welche Art von Kanal?"], ["campaign", "Welche Aktion?"], ["content", ""], ["term", ""], ["id", ""]].forEach(([k, t]) => hilfe(root, k, w[k].trim() && w[k] !== erg.w[k] ? `Wird zu: ${erg.w[k]}` : t));
          const fertig = !!erg.link && !erg.fehlt;
          kopie.disabled = !fertig;
          kurz(fertig ? erg.link : "Dein Link", erg.fehlerUrl ? "Bitte die Zielseite prüfen" : erg.warn.length ? plural(erg.warn.length, "Warnung", "Warnungen") : fertig ? "Fertig zum Kopieren" : "Noch nicht vollständig");
          setze(aus, `<h2>Dein Link</h2>${fertig ? `<p class="hf-link">${esc(erg.link)}</p>` : `<p class="hf-leer">${erg.fehlerUrl ? "Bitte die Zielseite prüfen." : "Zielseite, Quelle, Medium und Kampagne eintragen."}</p>`}${erg.warn.map((t) => box("fehler", t)).join("")}${erg.hinweise.map((t) => box("info", t)).join("")}`);
        };
        root.addEventListener("click", (e) => {
          const v = e.target.closest("[data-vorlage]"), n = e.target.closest("[data-nimm]"), l = e.target.closest("[data-loesch]");
          if (v) { fuelle(root, { term: "", content: "", id: "", ...UTM_VORLAGEN[Number(v.dataset.vorlage)][1] }); neu(true); }
          if (n) { const x = stand().utm[Number(n.dataset.nimm)]; if (x) { fuelle(root, { term: "", content: "", id: "", ...x }); if (x.term || x.content || x.id) $(root, ".hf-mehr").open = true; neu(true); toast("Vorlage eingesetzt"); } }
          if (l) { aendern((s) => { s.utm.splice(Number(l.dataset.loesch), 1); }); listeNeu(); }
        });
        kopie.addEventListener("click", async () => {
          const link = erg.link, merkbar = !erg.pii, v = { ...erg.w, ort: werte(root).ort };
          await kopieren(link, merkbar ? "Link kopiert" : "Link kopiert, aber nicht als Vorlage gespeichert");
          if (merkbar) { const gleich = (a) => [...UTM, "ort"].every((k) => (a[k] || "") === (v[k] || "")); aendern((s) => { s.utm = [v, ...s.utm.filter((a) => !gleich(a))].slice(0, 8); }); listeNeu(); }
        });
        $(root, "form").addEventListener("submit", (e) => e.preventDefault());
        listeNeu();
        lebendig(root, "utm", neu);
        const mehrAuf = () => { if (["content", "term", "id"].some((k) => werte(root)[k])) $(root, ".hf-mehr").open = true; };
        mehrAuf();
        musterKnopf(root, MUSTER, () => { mehrAuf(); neu(true); });
      }
    };
  }

  /* ---------- Zeichenzähler ---------- */

  const SCHREI = (t) => { const w = (t.match(/(?<![\p{L}])\p{Lu}{5,}(?![\p{L}])/gu) || []).filter((x) => !["DSGVO", "TDDDG", "BFSG"].includes(x)); return w.length ? w.join(", ") : ""; };

  function seiteRsa() {
    const H = Array.from({ length: 15 }, (_, i) => `h${i}`), D = Array.from({ length: 4 }, (_, i) => `d${i}`);
    const m = werkstattMuster("suchanzeige");
    const MUSTER = m && { dom: "beispiel.de", p0: m["k.3.0"], p1: m["k.4.0"], ...Object.fromEntries([...H.map((k, i) => [k, m[`t.${i}.0`]]), ...D.map((k, i) => [k, m[`d.${i}.0`]])]) };
    return {
      html: `${musterLeiste("Ausgedachtes Kanzlei-Beispiel: Aufhebungsvertrag prüfen.", MUSTER, MUSTER && "suchanzeige", "So schreibt man gute Titel")}<p class="hf-einleitung">Tipp: Mehrere Zeilen auf einmal einfügen verteilt sie auf die Felder. {KeyWord:Standardtext} zählt nur mit dem Standardtext.</p><div class="hf-zwei"><form class="card hf-form" novalidate>
        <h2>Headlines (je 30 Zeichen)</h2>${H.map((k, i) => feld(k, `Headline ${i + 1}`, textAttr)).join("")}<button type="button" class="btn btn-soft btn-wide hf-weitere" data-weitere></button>
        <h2>Beschreibungen (je 90 Zeichen)</h2>${D.map((k, i) => feld(k, `Beschreibung ${i + 1}`, textAttr)).join("")}
        <h2>Anzeige-URL</h2>${feld("dom", "Domain für die Vorschau", `${linkAttr} inputmode="url" placeholder="beispiel.de"`)}${feld("p0", "Pfad 1 (15 Zeichen)", linkAttr)}${feld("p1", "Pfad 2 (15 Zeichen)", linkAttr)}
        <div class="hf-knoepfe"><button type="button" class="btn btn-soft" data-kopie>${icon("hfKopie")} Alles kopieren</button>${leerKnopf()}</div></form>
        <div class="hf-spalte hf-klebt"><div class="card hf-ergebnis" data-aus></div><button type="button" class="btn btn-soft btn-wide" data-misch>${icon("shuffle")} Andere Kombination</button></div></div>`,
      mount(root) {
        let dreh = 0, offen = 5;
        const aus = $(root, "[data-aus]"), weitere = $(root, "[data-weitere]");
        const kurz = kurzVorschau(root, aus);
        /* Am Handy erst 5 Headlines. Gefüllte sind immer zu sehen, einmal gezeigte bleiben es. */
        const felderZeigen = (w) => {
          H.forEach((k, i) => { if (w[k].trim()) offen = Math.max(offen, i + 1); });
          H.forEach((k, i) => $(root, `[data-f="${k}"]`).closest(".hf-feld").classList.toggle("hf-spaeter", i >= offen));
          weitere.hidden = offen >= H.length;
          weitere.textContent = `Weitere Headlines (${H.length - offen})`;
        };
        weitere.addEventListener("click", () => {
          const erstes = H[offen];
          offen = Math.min(H.length, offen + 5);
          felderZeigen(werte(root));
          $(root, `[data-f="${erstes}"]`).focus({ preventScroll: true });
        });
        const neu = (speichern) => {
          const w = werte(root);
          if (speichern) merke("rsa", w);
          felderZeigen(w);
          const probleme = [], hinweise = [];
          const zeig = (k, max, name) => { const n = rsaLaenge(w[k].trim()); hilfe(root, k, `${n} / ${max}${n > max ? `, ${n - max} zu viel` : ""}`, n > max ? "fehler" : ""); if (n > max) probleme.push(`${name} ist ${n - max} Zeichen zu lang.`); };
          H.forEach((k, i) => zeig(k, 30, `Headline ${i + 1}`));
          D.forEach((k, i) => zeig(k, 90, `Beschreibung ${i + 1}`));
          zeig("p0", 15, "Pfad 1"); zeig("p1", 15, "Pfad 2");
          const h = H.map((k) => w[k].trim()).filter(Boolean), d = D.map((k) => w[k].trim()).filter(Boolean);
          if (h.length && h.length < 3) probleme.push("Google verlangt mindestens 3 Headlines.");
          if (h.length && d.length < 2) probleme.push("Google verlangt mindestens 2 Beschreibungen.");
          const doppelt = (l) => l.filter((x, i) => l.findIndex((y) => y.toLowerCase() === x.toLowerCase()) !== i);
          [...doppelt(h), ...doppelt(d)].forEach((x) => probleme.push(`Doppelt: „${x}“`));
          if (h.some((x) => x.includes("!"))) probleme.push("Ausrufezeichen sind in Headlines nicht erlaubt.");
          if ([...h, ...d].some((x) => /[!?.]{2,}/.test(x.replace(/\.\.\./g, "…")))) probleme.push("Mehrere Satzzeichen hintereinander werden abgelehnt.");
          if ([...h, ...d].some((x) => /(\+49|\b0\d{2,5})[\s/-]?\d{3,}/.test(x))) probleme.push("Telefonnummern gehören ins Anruf-Asset, nicht in den Text.");
          if ([...h, ...d].some((x) => /\p{Extended_Pictographic}/u.test(x) && !/^[^\p{Extended_Pictographic}]*[©®™][^\p{Extended_Pictographic}]*$/u.test(x))) probleme.push("Emojis sind in Suchanzeigen nicht erlaubt.");
          const gross = SCHREI([...h, ...d].join(" "));
          if (gross) hinweise.push(`Durchgehende Großschreibung wird oft abgelehnt: ${gross}`);
          if (/[\/\s]/.test(w.p0.trim() + w.p1.trim())) hinweise.push("Im Pfad keine Leerzeichen und keine Schrägstriche verwenden.");
          if (/\b(garantiert|garantie|beste[rns]?|nr\.? ?1|nummer 1|führende[rns]?|100 ?%)/i.test([...h, ...d].join(" "))) hinweise.push("Spitzen- oder Garantieaussage gefunden. Nur verwenden, wenn sie belegbar ist. In der Anwaltswerbung keine Erfolgsversprechen.");
          const klar = (t) => t.replace(/\{keyword:([^}]*)\}/gi, "$1");
          const dreiH = h.length ? Array.from({ length: Math.min(3, h.length) }, (_, i) => h[(i + dreh) % h.length]) : [];
          const zweiD = d.length ? Array.from({ length: Math.min(2, d.length) }, (_, i) => d[(i + dreh) % d.length]) : [];
          const dom = w.dom.trim().replace(/^https?:\/\//i, "").split("/")[0] || "beispiel.de";
          kurz(dreiH.length ? dreiH.map(klar).join(" | ") : "Deine Headlines", `${plural(h.length, "Headline", "Headlines")}, ${plural(d.length, "Beschreibung", "Beschreibungen")}${probleme.length ? `, ${plural(probleme.length, "Problem", "Probleme")}` : ""}`);
          setze(aus, `<h2>Mögliche Kombination</h2><div class="hf-serp"><p class="hf-serp-url">Gesponsert · ${esc(dom)}${[w.p0, w.p1].filter((x) => x.trim()).map((x) => `/${esc(x.trim())}`).join("")}</p><p class="hf-serp-titel">${dreiH.length ? dreiH.map((x) => esc(klar(x))).join(" | ") : "Deine Headlines"}</p><p class="hf-serp-text">${zweiD.length ? zweiD.map((x) => esc(klar(x))).join(" ") : "Deine Beschreibungen"}</p></div><p class="hf-hinweis">${h.length} von 15 Headlines, ${d.length} von 4 Beschreibungen. Google kombiniert selbst und zeigt oft weniger Teile.</p>${probleme.map((t) => box("fehler", t)).join("")}${hinweise.map((t) => box("warn", t)).join("")}${h.length >= 3 && d.length >= 2 && !probleme.length ? box("ok", "Zeichenlimits und Grundregeln passen. Die Freigabe entscheidet Google.") : ""}`);
        };
        root.addEventListener("paste", (e) => {
          const k = e.target.dataset && e.target.dataset.f;
          const reihe = H.includes(k) ? H : D.includes(k) ? D : null;
          const zeilen = ((e.clipboardData && e.clipboardData.getData("text")) || "").split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
          if (!reihe || zeilen.length < 2) return;
          e.preventDefault();
          const start = reihe.indexOf(k), platz = reihe.length - start;
          zeilen.slice(0, platz).forEach((z, i) => { $(root, `[data-f="${reihe[start + i]}"]`).value = z; });
          if (zeilen.length > platz) toast(`${zeilen.length - platz} Zeilen hatten keinen Platz mehr.`, "x");
          neu(true);
        });
        $(root, "[data-misch]").addEventListener("click", () => { dreh += 1; neu(false); });
        $(root, "[data-kopie]").addEventListener("click", () => { const w = werte(root); kopieren(["Headlines:", ...H.map((k) => w[k].trim()).filter(Boolean), "", "Beschreibungen:", ...D.map((k) => w[k].trim()).filter(Boolean), "", `Pfad: ${w.p0.trim()}/${w.p1.trim()}`].join("\n")); });
        $(root, "form").addEventListener("submit", (e) => e.preventDefault());
        lebendig(root, "rsa", neu);
        musterKnopf(root, MUSTER, () => { dreh = 0; neu(true); });
      }
    };
  }

  let messCtx = null;
  function pixel(text, font) {
    messCtx = messCtx || document.createElement("canvas").getContext("2d");
    messCtx.font = font;
    return messCtx.measureText(text).width;
  }
  function kuerze(text, font, max) {
    if (pixel(text, font) <= max) return text;
    const g = grapheme(text);
    let lo = 0, hi = g.length;
    while (lo < hi) { const m = Math.ceil((lo + hi) / 2); if (pixel(`${g.slice(0, m).join("")} …`, font) <= max) lo = m; else hi = m - 1; }
    const s = g.slice(0, lo).join("");
    const wort = s.lastIndexOf(" ");
    return `${(wort > s.length * 0.6 ? s.slice(0, wort) : s).trim()} …`;
  }
  const leiste = (x, max) => `<span class="hf-leiste${x > max ? " is-zu" : ""}"><i style="width:${Math.min(100, (x / max) * 100)}%"></i></span>`;

  function seiteSnippet() {
    const TF = "20px Arial, Helvetica, sans-serif", DF = "14px Arial, Helvetica, sans-serif", TM = 600, DM = 920;
    const m = werkstattMuster("title-meta");
    const MUSTER = m && { title: m["t.0.0"], desc: m["t.2.0"], url: `https://beispiel.de${m["t.4.0"]}`, key: m["v.0.0"] };
    return {
      html: `${musterLeiste("Ausgedachtes Beispiel: Produktseite für einen Kinderrucksack.", MUSTER, MUSTER && "title-meta", "So schreibt man gute Titles")}<div class="hf-zwei"><form class="card hf-form" novalidate>${feld("title", "Title", textAttr)}<div class="hf-feld"><label for="hf-desc">Meta Description</label><textarea id="hf-desc" data-f="desc" rows="4" aria-describedby="hf-desc-h"></textarea><small id="hf-desc-h" class="hf-hilfe" data-h="desc"></small></div>${feld("url", "Adresse für die Vorschau", `type="url" inputmode="url" ${linkAttr.replace('type="text"', "")} placeholder="https://beispiel.de/ratgeber"`)}${feld("key", "Hauptkeyword (freiwillig)", textAttr)}<div class="hf-knoepfe">${leerKnopf()}</div></form><div class="card hf-ergebnis" data-aus></div></div>
        <p class="hf-hinweis">Pixelbreiten sind Richtwerte (Title etwa ${TM} px, Description etwa ${DM} px am Desktop), gemessen mit einer ähnlichen Schrift. Google nennt keine festen Grenzen, kürzt je Gerät anders und schreibt Title oder Description manchmal selbst um.</p>`,
      mount(root) {
        const aus = $(root, "[data-aus]");
        const kurz = kurzVorschau(root, aus);
        const neu = (speichern) => {
          const w = werte(root);
          if (speichern) merke("snippet", w);
          const t = w.title.replace(/\s+/g, " ").trim(), d = w.desc.replace(/\s+/g, " ").trim(), k = w.key.trim();
          const nt = grapheme(t).length, nd = grapheme(d).length, pt = Math.round(pixel(t, TF)), pd = Math.round(pixel(d, DF));
          hilfe(root, "title", `${nt} Zeichen, etwa ${pt} px`, pt > TM ? "warn" : "");
          hilfe(root, "desc", `${nd} Zeichen, etwa ${pd} px`, pd > DM ? "warn" : "");
          const p = pruefeUrl(w.url);
          hilfe(root, "url", p.fehler || "", p.fehler ? "fehler" : "");
          let pfad = "beispiel.de";
          if (p.url) pfad = [p.host, ...p.url.replace(/^https?:\/\/[^/?#]*/i, "").split(/[?#]/)[0].split("/").filter(Boolean).map(dekodiere)].join(" › ");
          const tipps = [];
          if (t && pt > TM) tipps.push("Der Title wird am Desktop vermutlich abgeschnitten.");
          if (t && nt < 25) tipps.push("Der Title ist kurz. Da ist noch Platz für Nutzen oder Marke.");
          if (d && pd > DM) tipps.push("Die Description wird vermutlich abgeschnitten. Das Wichtigste nach vorn.");
          if (d && nd < 70) tipps.push("Die Description ist kurz. Google ergänzt sie dann eher selbst.");
          if (k && t && !foldText(esc(t)).includes(foldText(esc(k)))) tipps.push("Das Hauptkeyword fehlt im Title.");
          if (k && d && !foldText(esc(d)).includes(foldText(esc(k)))) tipps.push("Das Hauptkeyword fehlt in der Description (kein direkter Rankingfaktor, kann aber fett erscheinen).");
          if (t && d && t.toLowerCase() === d.toLowerCase()) tipps.push("Title und Description sind gleich.");
          kurz(t || "Dein Title", `Title ${nt} Zeichen, Description ${nd} Zeichen${tipps.length ? `, ${plural(tipps.length, "Tipp", "Tipps")}` : ""}`);
          setze(aus, `<h2>Vorschau (Richtwert)</h2><div class="hf-serp"><p class="hf-serp-url">${esc(pfad)}</p><p class="hf-serp-titel">${esc(t ? kuerze(t, TF, TM) : "Dein Title")}</p><p class="hf-serp-text">${esc(d ? kuerze(d, DF, DM) : "Deine Meta Description")}</p></div><dl class="hf-werte is-klein"><div><dt>Title: ${nt} Zeichen, Richtwert 50–60</dt><dd>${leiste(pt, TM)}</dd></div><div><dt>Description: ${nd} Zeichen, Richtwert etwa 150</dt><dd>${leiste(pd, DM)}</dd></div></dl>${tipps.map((x) => box("warn", x)).join("")}${t && d && !tipps.length ? box("ok", "Länge passt nach Richtwert.") : ""}`);
        };
        $(root, "form").addEventListener("submit", (e) => e.preventDefault());
        lebendig(root, "snippet", neu);
        musterKnopf(root, MUSTER, () => neu(true));
      }
    };
  }

  function seiteBetreff() {
    return {
      html: `<div class="hf-zwei"><form class="card hf-form" novalidate>${feld("ab", "Absendername", textAttr)}${feld("be", "Betreff", textAttr)}${feld("pr", "Preheader", textAttr)}<div class="hf-knoepfe">${leerKnopf()}</div></form><div class="card hf-ergebnis" data-aus></div></div>
        <p class="hf-hinweis">Es gibt kein festes Limit. Wie viel sichtbar ist, hängt von Mail-App, Schriftgröße und Gerät ab. Richtwert: das Wichtigste in die ersten 35 bis 40 Zeichen.</p>`,
      mount(root) {
        const aus = $(root, "[data-aus]");
        const neu = (speichern) => {
          const w = werte(root);
          if (speichern) merke("betreff", w);
          const b = w.be.trim(), p = w.pr.trim(), nb = grapheme(b).length, np = grapheme(p).length;
          hilfe(root, "be", `${nb} Zeichen${nb > 40 ? ", der Teil ab Zeichen 41 ist am Handy oft unsichtbar" : ""}`, nb > 60 ? "warn" : "");
          hilfe(root, "pr", `${np} Zeichen`);
          const tipps = [];
          if (nb > 60) tipps.push("Der Betreff ist lang. Steht das Wichtigste vorn?");
          if (b && p && (p.toLowerCase().startsWith(b.toLowerCase()) || b.toLowerCase() === p.toLowerCase())) tipps.push("Der Preheader wiederholt den Betreff. Ergänze ihn lieber.");
          if (b && !p) tipps.push("Ohne Preheader zeigt die Mail-App irgendeinen Text an, zum Beispiel „Im Browser ansehen“.");
          if (/^(re|aw|fwd|wg)\s*:/i.test(b)) tipps.push("„Re:“ oder „Fwd:“ täuscht eine bestehende Unterhaltung vor. Das ist irreführend.");
          if (/!{2,}|!.*!/.test(b)) tipps.push("Mehrere Ausrufezeichen wirken reißerisch und können Spamfilter stören.");
          if (SCHREI(b)) tipps.push(`Durchgehende Großschreibung wirkt wie Schreien: ${SCHREI(b)}`);
          if ((b.match(/\p{Extended_Pictographic}/gu) || []).length > 1) tipps.push("Höchstens ein Emoji, und nur wenn es zur Marke passt.");
          const zeig = (t, n) => { const g = grapheme(t); return g.length > n ? `${g.slice(0, n).join("").trim()}…` : t; };
          const vorschau = (name, nB, nP) => `<h2>${name}</h2><div class="hf-mail"><strong>${esc(w.ab.trim() || "Dein Absender")}</strong><span>${esc(zeig(b || "Dein Betreff", nB))}</span><small>${esc(zeig(p || "Dein Preheader", nP))}</small></div>`;
          setze(aus, `${vorschau("Handy (Richtwert)", 40, 80)}${vorschau("Desktop (Richtwert)", 60, 100)}${tipps.map((x) => box("warn", x)).join("")}${b && p && !tipps.length ? box("ok", "Keine typischen Fehler gefunden.") : ""}`);
        };
        $(root, "form").addEventListener("submit", (e) => e.preventDefault());
        lebendig(root, "betreff", neu);
      }
    };
  }

  function seiteCaption() {
    return {
      html: `<div class="hf-zwei"><form class="card hf-form" novalidate><div class="hf-feld"><label for="hf-pl">Plattform</label><select id="hf-pl" data-f="pl">${PLATTFORMEN.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></div><div class="hf-feld"><label for="hf-cap">Text</label><textarea id="hf-cap" data-f="cap" rows="10" aria-describedby="hf-cap-h"></textarea><small id="hf-cap-h" class="hf-hilfe" data-h="cap"></small></div><div class="hf-knoepfe"><button type="button" class="btn btn-soft" data-kopie>${icon("hfKopie")} Kopieren</button>${leerKnopf()}</div></form><div class="card hf-ergebnis" data-aus></div></div>
        <p class="hf-hinweis">Limits sind Richtwerte und ändern sich. Für TikTok nennen Quellen 2.200 bis 4.000 Zeichen, hier gilt der vorsichtige Wert. Maßgeblich ist, was die App annimmt. Emojis zählen technisch oft mehrfach, deshalb zählt der Helfer vorsichtig.</p>`,
      mount(root) {
        const aus = $(root, "[data-aus]");
        const neu = (speichern) => {
          const w = werte(root);
          if (speichern) merke("caption", w);
          const [id, name, max, sicht] = PLATTFORMEN.find((p) => p[0] === w.pl) || PLATTFORMEN[0];
          const t = w.cap, n = id === "x" ? xLaenge(t) : t.length, tags = hashtags(t), links = t.match(/https?:\/\/\S+|\bwww\.\S+/gi) || [];
          hilfe(root, "cap", `${n} / ${zahl(max)}${n > max ? `, ${n - max} zu viel` : ""}`, n > max ? "fehler" : "");
          const tipps = [];
          if (id === "instagram" && tags.length > 5) tipps.push("Mehr als 5 Hashtags: Instagram begrenzt sie laut Berichten seit Dezember 2025 auf 5 je Beitrag. Prüfe es in der App.");
          if (id === "instagram" && links.length) tipps.push("Links in der Instagram-Caption sind nicht anklickbar. Nutze Profil, Story-Link oder DM.");
          if (/(^|\s)#\S*[-.]\S/.test(t)) tipps.push("Ein Hashtag endet am Bindestrich oder Punkt. Schreib ihn zusammen.");
          const klein = tags.filter((x) => /^#[a-zäöüß0-9]{15,}$/.test(x));
          if (klein.length) tipps.push(`Lange Hashtags mit Großbuchstaben je Wort schreiben (für Screenreader): ${klein.join(", ")}`);
          const doppelt = tags.filter((x, i) => tags.findIndex((y) => y.toLowerCase() === x.toLowerCase()) !== i);
          if (doppelt.length) tipps.push(`Doppelter Hashtag: ${doppelt.join(", ")}`);
          const g = grapheme(t);
          setze(aus, `<dl class="hf-werte"><div class="is-haupt"><dt>${esc(name)}</dt><dd>${zaehler(n, max)}</dd></div><div><dt>Wörter</dt><dd>${woerter(t)}</dd></div><div><dt>Hashtags</dt><dd>${tags.length}</dd></div><div><dt>Links</dt><dd>${links.length}</dd></div></dl>${leiste(n, max)}${sicht && t.trim() ? `<h2>Sichtbar vor „mehr“ (Richtwert etwa ${sicht} Zeichen)</h2><p class="hf-vorschau">${esc(g.slice(0, sicht).join(""))}${g.length > sicht ? " <b>… mehr</b>" : ""}</p>` : ""}${tipps.map((x) => box("warn", x)).join("")}`);
        };
        $(root, "[data-kopie]").addEventListener("click", () => { if (werte(root).cap) kopieren(werte(root).cap); else toast("Noch kein Text da.", "x"); });
        $(root, "form").addEventListener("submit", (e) => e.preventDefault());
        lebendig(root, "caption", neu);
      }
    };
  }

  /* ---------- Kontrast ---------- */

  function seiteKontrast() {
    const farbfeld = (k, t) => `<div class="hf-farbe"><label class="hf-wahl"><span class="hf-unsichtbar">${t} auswählen</span><input type="color" data-w="${k}" /></label>${feld(k, t, `${linkAttr} placeholder="#1f2937"`)}</div>`;
    return {
      html: `<div class="hf-zwei"><form class="card hf-form" novalidate>${farbfeld("text", "Textfarbe")}${farbfeld("grund", "Hintergrundfarbe")}<div class="hf-knoepfe"><button type="button" class="btn btn-soft" data-tausch>${icon("shuffle")} Tauschen</button></div></form><div class="card hf-ergebnis" data-aus></div></div>
        <p class="hf-hinweis">Nach WCAG 2.1/2.2. Große Schrift heißt: ab 24 px oder ab 18,66 px in Fett. Logos und reine Dekoration sind ausgenommen. Bei Text auf Fotos prüfst du die hellste und die dunkelste Stelle unter dem Text.</p>`,
      mount(root) {
        const aus = $(root, "[data-aus]");
        const f = (k) => $(root, `[data-f="${k}"]`);
        const neu = (speichern) => {
          const w = werte(root);
          if (speichern) merke("kontrast", w);
          const [a, b] = ["text", "grund"].map((k) => {
            const c = leseFarbe(w[k]);
            hilfe(root, k, c ? "" : w[k].trim() ? "Bitte als #RRGGBB, #RGB oder rgb(1, 2, 3) eingeben (ohne Transparenz)." : "Farbe eintragen oder links auswählen.", c || !w[k].trim() ? "" : "fehler");
            if (c) $(root, `[data-w="${k}"]`).value = hex(c);
            return c;
          });
          if (!a || !b) { setze(aus, '<p class="hf-leer">Trag zwei Farben ein.</p>'); return; }
          const r = kontrast(a, b);
          /* Immer abrunden: 4,499 ist nicht bestanden und darf nicht als 4,5 erscheinen. */
          const text = zahl(Math.floor(r * 100 + 1e-9) / 100, 2);
          const regel = (name, ziel) => `<li class="${r >= ziel ? "is-ja" : "is-nein"}">${icon(r >= ziel ? "check" : "x")}<span>${name}<small>mindestens ${zahl(ziel)} : 1</small></span><b>${r >= ziel ? "bestanden" : "nicht bestanden"}</b></li>`;
          const tipp = (ziel) => { const c = bessereFarbe(a, b, ziel); return c ? `<button type="button" class="btn btn-soft" data-nimm="${hex(c)}"><i class="hf-klecks" style="background:${hex(c)}"></i>Textfarbe ${hex(c)} (${zahl(Math.floor(kontrast(c, b) * 100) / 100)} : 1)</button>` : box("info", `Auf diesem Hintergrund erreicht keine Textfarbe ${zahl(ziel)} : 1.`); };
          const ziel = r < 4.5 ? 4.5 : r < 7 ? 7 : 0;
          setze(aus, `<dl class="hf-werte"><div class="is-haupt"><dt>Kontrast</dt><dd>${text} : 1</dd></div></dl><div class="hf-probe" style="color:${hex(a)};background:${hex(b)}"><p class="hf-probe-gross">Große Überschrift</p><p>Normaler Text, so wie er auf der Seite steht.</p></div><ul class="hf-regeln">${regel("AA: normaler Text", 4.5)}${regel("AA: große Schrift", 3)}${regel("AA: Bedienelemente und Grafiken", 3)}${regel("AAA: normaler Text", 7)}${regel("AAA: große Schrift", 4.5)}</ul><p class="hf-satz">${r >= 4.5 ? "Für normalen Text reicht der Kontrast nach AA." : r >= 3 ? "Nur für große Schrift und Bedienelemente geeignet, nicht für normalen Text." : "Für Text und Bedienelemente zu schwach."}</p>${ziel ? `<h2>Vorschlag für ${ziel === 7 ? "AAA" : "AA"}</h2>${tipp(ziel)}` : ""}<h2>Rechenweg</h2><ol class="hf-weg"><li>${esc(`Kontrast = (L hell + 0,05) ÷ (L dunkel + 0,05) = (${zahl(Math.max(leuchtdichte(a), leuchtdichte(b)), 4)} + 0,05) ÷ (${zahl(Math.min(leuchtdichte(a), leuchtdichte(b)), 4)} + 0,05) = ${text} (abgerundet)`)}</li></ol>`);
        };
        $$(root, "[data-w]").forEach((i) => i.addEventListener("input", () => { f(i.dataset.w).value = i.value; }));
        $(root, "[data-tausch]").addEventListener("click", () => { const t = f("text").value; f("text").value = f("grund").value; f("grund").value = t; neu(true); });
        aus.addEventListener("click", (e) => { const b = e.target.closest("[data-nimm]"); if (b) { f("text").value = b.dataset.nimm; neu(true); } });
        $(root, "form").addEventListener("submit", (e) => e.preventDefault());
        lebendig(root, "kontrast", neu, { text: "#6b7b93", grund: "#ffffff", ...eingaben("kontrast") });
      }
    };
  }

  /* ---------- Checklisten ---------- */

  function seiteListe(l) {
    const alle = punkte(l);
    const c = stand().check[l.id] || {};
    return {
      html: `<div class="card hf-form hf-kopf"><div class="hf-feld"><label for="hf-fuer">Wofür? (freiwillig)</label><input id="hf-fuer" type="text" autocomplete="off" maxlength="80" placeholder="z. B. Artikel Kündigungsfrist" aria-describedby="hf-fuer-h" /><small id="hf-fuer-h" class="hf-hilfe">Bitte keine Mandantennamen. Die Notiz bleibt auf diesem Gerät und ist in der Sicherung enthalten.</small></div><div data-stand></div></div>
        ${l.teile.map(([t, p]) => `<section class="card hf-liste"><h2>${esc(t)}</h2><ul>${p.map(([id, text, tipp]) => `<li><label><input type="checkbox" data-c="${id}"${c[id] ? " checked" : ""} /><span>${esc(text)}${tipp ? `<small>${esc(tipp)}</small>` : ""}</span></label></li>`).join("")}</ul></section>`).join("")}
        <div class="hf-knoepfe"><button type="button" class="btn btn-soft" data-neu>${icon("shuffle")} Neu beginnen</button></div>`,
      mount(root) {
        const fuer = $(root, "#hf-fuer"), st = $(root, "[data-stand]"), knopf = $(root, "[data-neu]");
        fuer.value = typeof c._fuer === "string" ? c._fuer : "";
        let timer = 0;
        const zeig = () => {
          const n = $$(root, "[data-c]:checked").length;
          setze(st, `<p class="hf-stand">${n === alle.length ? "Alles erledigt." : `${n} von ${alle.length} erledigt`}</p>${leiste(n, alle.length)}`);
        };
        const ruhe = () => { clearTimeout(timer); timer = 0; knopf.innerHTML = `${icon("shuffle")} Neu beginnen`; };
        root.addEventListener("change", (e) => {
          const k = e.target.dataset && e.target.dataset.c;
          if (!k) return;
          aendern((s) => { const x = { ...(s.check[l.id] || {}) }; if (e.target.checked) x[k] = 1; else delete x[k]; s.check[l.id] = x; });
          ruhe();
          zeig();
        });
        fuer.addEventListener("input", () => aendern((s) => { s.check[l.id] = { ...(s.check[l.id] || {}), _fuer: fuer.value }; }));
        fuer.addEventListener("keydown", (e) => { if (e.key === "Enter") fuer.blur(); });
        knopf.addEventListener("click", () => {
          if (!timer) { knopf.innerHTML = `${icon("x")} Wirklich alle Häkchen löschen?`; timer = setTimeout(ruhe, 5000); return; }
          aendern((s) => { delete s.check[l.id]; });
          $$(root, "[data-c]").forEach((i) => { i.checked = false; });
          fuer.value = "";
          ruhe();
          zeig();
          window.scrollTo({ top: 0 });
          toast("Checkliste zurückgesetzt");
        });
        zeig();
      }
    };
  }

  /* ---------- Anschlüsse ---------- */

  /* Begriffe, deren Werkzeug anders heißt. */
  const ZU_BEGRIFF = {
    newsletter: ["Öffnungsrate", "CTOR", "Zustellrate", "Abmelderate"],
    stichprobe: ["A/B-Test", "Statistische Signifikanz"],
    funnel: ["Funnel"],
    utm: ["UTM-Parameter"],
    rsa: ["RSA"],
    snippet: ["Title Tag"],
    betreff: ["Betreffzeile"],
    caption: ["Caption"],
    kontrast: ["Kontrast", "Kontrastverhältnis"]
  };

  window.LERN_PLUGINS.push({
    id: "helfer",
    route: "helfer",
    view(teile) {
      icons();
      if (!teile.length) return uebersicht();
      const w = werkzeug(teile[0]);
      return w ? rahmen(w) : null;
    },
    home() {
      icons();
      const s = stand();
      const fav = s.fav.map(werkzeug).filter(Boolean);
      return { href: "#/helfer", title: "Arbeitshelfer", text: "Rechner, UTM-Links, Zeichenzähler, Kontrast und Checklisten", meta: fav.length ? `Favoriten: ${fav.slice(0, 3).map((w) => w.titel).join(", ")}` : `${WERKZEUGE.length} Werkzeuge für die Arbeit`, iconName: "hfRechner", color: FARBE };
    },
    rundum(b) {
      icons();
      const l = WERKZEUGE.filter((w) => w.rundum === b.id);
      return l.length ? `<section class="rd-sec hf" style="--c:${FARBE}"><h2>Damit arbeiten</h2><ul class="hf-links">${l.map((w) => `<li><a href="${anker(w)}">${icon(w.icon)}<span>${esc(w.gruppe === "listen" ? `Checkliste: ${w.titel}` : w.titel)}</span></a></li>`).join("")}</ul></section>` : "";
    },
    /* Werkzeug zu einem Begriff, für die Antwortkarte der Suche. */
    fuerBegriff(namen) {
      const glatt = (t) => foldText(t).replace(/[^a-z0-9]/g, "");
      const n = new Set(namen.map(glatt));
      const w = WERKZEUGE.find((x) => [x.titel, ...x.titel.split(/ [/&] /), ...(ZU_BEGRIFF[x.id] || [])].some((t) => n.has(glatt(t))));
      return w ? { href: anker(w), label: w.gruppe === "rechnen" ? "Rechner öffnen" : w.gruppe === "listen" ? "Checkliste öffnen" : "Werkzeug öffnen" } : null;
    },
    suche: (matches) => WERKZEUGE.filter((w) => matches(`${w.titel} ${w.kurz} ${w.suche || ""} Arbeitshelfer ${w.gruppe === "rechnen" ? "Rechner berechnen" : ""}`)).map((w) => ({ titel: w.titel, text: w.kurz, href: anker(w), quelle: w.gruppe === "listen" ? "Checkliste" : "Arbeitshelfer", color: FARBE }))
  });
})();
