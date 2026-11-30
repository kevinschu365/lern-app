"use strict";

/* ==========================================================================
   Master-Teil von „Online-Marketing rundum“
     #/rundum/ganzes   Das große Ganze: eine Kampagne durch alle Bereiche
     #/rundum/test     Master-Test mit Auswertung je Bereich
   ========================================================================== */

const RUNDUM_TEST_KEY = "lernapp-rundum-test";

/* Welche Themen-Pakete passen zu welchem Bereich? */
const RUNDUM_THEMEN = {
  strategie: ["marketing-trends-2026"],
  funnel: ["seo-tutorial-2026", "analytics-kennzahlen"],
  website: ["analytics-kennzahlen", "recht-datenschutz-2026"],
  recht: ["recht-datenschutz-2026"],
  content: ["marketing-trends-2026", "seo-tutorial-2026"],
  social: ["social-kurzvideo-2026", "marketing-trends-2026"],
  seo: ["seo-tutorial-2026", "marketing-trends-2026"],
  geo: ["ki-aktuell-2026", "marketing-trends-2026", "seo-tutorial-2026"],
  sea: ["analytics-kennzahlen"],
  socialads: ["social-kurzvideo-2026", "analytics-kennzahlen"],
  partner: ["recht-datenschutz-2026", "marketing-trends-2026"],
  crm: ["marketing-trends-2026", "recht-datenschutz-2026"],
  shop: ["recht-datenschutz-2026", "analytics-kennzahlen"],
  marktplatz: ["analytics-kennzahlen"],
  texten: ["prompt-werkstatt", "seo-tutorial-2026"],
  visuals: ["social-kurzvideo-2026", "prompt-werkstatt"],
  video: ["social-kurzvideo-2026"],
  wordpress: ["seo-tutorial-2026"],
  analyse: ["analytics-kennzahlen"],
  projekt: ["prompt-werkstatt"],
  ki: ["ki-aktuell-2026", "prompt-werkstatt"]
};

function rundumThemenHtml(b) {
  const liste = (RUNDUM_THEMEN[b.id] || []).map((id) => themen.find((t) => t.id === id)).filter(Boolean);
  if (!liste.length) return "";
  return `<section class="rd-sec"><h2>Mehr dazu in deinen Themen</h2><div class="tile-grid">${liste
    .map((t) => tile({ href: `#/thema/${encodeURIComponent(t.id)}`, title: t.titel, text: t.untertitel, meta: themaSections(t).map((s) => s.short).filter((s) => /Audio|video|Mindmap|Präsentation|Quiz|Berichte/i.test(s)).join(" · "), iconName: "sparkle", color: t.farbe || "#0f766e" }))
    .join("")}</div></section>`;
}

/* ---------- Das große Ganze ---------- */

const RUNDUM_REISE = [
  ["Planen", "Vor dem Start", [
    ["Ziel und Zielgruppe festlegen", "Die Kanzlei will in drei Monaten neun neue Mandate im Arbeitsrecht. Persona ist Sabine, 42, die gerade gekündigt wurde.", "Ein SMART-Ziel und eine Persona", ["strategie"], "Ohne Persona weiß später niemand, welche Fragen die Inhalte beantworten sollen."],
    ["Weg der Kundin aufzeichnen", "Welche Fragen hat Sabine nacheinander? Erst „Was tun?“, dann „Was kostet das?“, dann „Wer macht das?“. Daraus werden TOFU, MOFU und BOFU.", "Journey-Map mit Inhalt und CTA je Stufe", ["funnel"], "Die Journey-Map ist die Einkaufsliste für alle Inhalte."],
    ["Aufgaben und Termine verteilen", "Wer schreibt, wer prüft fachlich, wer gestaltet? Ein Board mit festen Verantwortlichen.", "Kanban-Board, RACI, Starttermin", ["projekt", "ki"], "KI hilft bei Entwürfen. Wer prüft, steht vorher fest."],
    ["Rechtlich absichern", "Cookie-Banner, Double-Opt-in, Bildrechte, sachliche Werbung und das Berufsrecht.", "Abgehakte Rechts-Checkliste", ["recht"], "Danach sind die Grenzen klar, bevor jemand Arbeit investiert."]]],
  ["Vorbereiten", "Das Fundament bauen", [
    ["Keywords recherchieren", "Aus Sabines Fragen werden Suchbegriffe, nach Absicht sortiert und zu Clustern zusammengefasst.", "Keyword-Map mit einer URL je Cluster", ["seo", "geo"], "Dieselbe Liste nutzen danach Blog, Ads, Social und Newsletter."],
    ["Seiten bauen", "Ein Ratgeber (TOFU), eine Kostenseite (MOFU) und eine Landingpage mit Formular (BOFU).", "Drei verbundene Seiten mit je einem CTA", ["website", "wordpress", "texten"], "Erst wenn das Ziel steht, lohnt sich Werbung dorthin."],
    ["Messung einrichten", "Formularversand und Checklisten-Download als Key Events, UTM-Schema, Testlauf.", "Funktionierendes Tracking mit Einwilligung", ["analyse"], "Was vor dem Start nicht gemessen wird, fehlt später im Vergleich."],
    ["Newsletter-Strecke anlegen", "Wer die Checkliste holt, bekommt nach der Bestätigung fünf Mails.", "Automatische Welcome-Strecke", ["crm"], "Sie holt alle ab, die noch nicht entscheiden wollen."]]],
  ["Starten", "Menschen erreichen", [
    ["Inhalt veröffentlichen und zerlegen", "Aus dem Ratgeber entstehen ein Karussell, zwei Reels, ein Newsletter und FAQ-Antworten.", "Content für vier Wochen", ["content", "visuals", "video"], "Ein gut geprüfter Text versorgt alle Kanäle."],
    ["Organisch verbreiten", "Kurze Antworten auf Social, Keywords in Hook und Caption, Gespräche in Kommentaren.", "Reichweite und erste Besucher", ["social"], "Die Kommentare liefern neue Fragen für Blog und FAQ."],
    ["Vorhandene Nachfrage abholen", "Suchanzeigen nur auf kaufnahe Begriffe, Ziel ist die Landingpage.", "Schnelle erste Anfragen", ["sea"], "Suchbegriffe mit vielen Anfragen werden zu SEO-Themen."],
    ["Nachfrage wecken", "Social Ads bewerben die Checkliste. Wer zugestimmt hat und Interesse zeigt, sieht später passendere Anzeigen.", "Neue Leads", ["socialads"], "Die Hooks mit der besten CTR werden zu Headlines und Betreffzeilen."],
    ["Vertrauen leihen", "Gastbeitrag im Fachportal, Erwähnung in der Lokalpresse.", "Backlinks und Bekanntheit", ["partner"], "Das stärkt SEO, GEO und die Entscheidung bei BOFU."]]],
  ["Auswerten", "Lernen und verbessern", [
    ["Funnel nachrechnen", "Stufe für Stufe die Übergangsquote bilden und die schwächste suchen.", "Eine klare Schwachstelle", ["analyse", "funnel"], "Du verbesserst gezielt eine Stufe statt alles gleichzeitig."],
    ["Testen", "Hypothese: Wenn die Kosten auf der Landingpage stehen, steigen die Anfragen, weil Unsicherheit wegfällt.", "A/B-Test oder Nutzertest", ["analyse", "website"], "Das Ergebnis fließt in Anzeigen und Texte zurück."],
    ["Binden und empfehlen lassen", "Gute Begleitung, Newsletter und eine Bitte um eine ehrliche Bewertung.", "Bewertungen, Empfehlungen", ["crm", "strategie"], "Bewertungen helfen der nächsten Sabine. Der Kreis beginnt von vorn."]]]
];

const RUNDUM_WIRKUNG = [
  ["Keyword-Recherche", "Content, SEA, Social, Newsletter", "Alle nutzen dieselbe Sprache der Zielgruppe"],
  ["SEA", "SEO", "Suchbegriffe mit Conversions werden zu Artikeln und Leistungsseiten"],
  ["SEO und Social", "CRM", "Besucher werden über den Lead Magnet zu Kontakten"],
  ["Social-Kommentare", "Content", "Echte Fragen werden zu Themen und FAQ"],
  ["Social Ads", "Texten", "Gewinner-Hooks werden zu Headlines und Betreffzeilen"],
  ["CRM", "Strategie", "Wer kauft wirklich? Die Persona wird genauer"],
  ["PR und Bewertungen", "SEO, GEO, Website", "Erwähnungen und Vertrauen wirken überall"],
  ["Analyse", "Alle Bereiche", "Zeigt, welche Stufe als Nächstes verbessert wird"],
  ["Recht", "Alle Bereiche", "Setzt die Grenzen, bevor etwas online geht"]
];

const RUNDUM_KANAELE = [
  ["SEO / GEO", "Ratgeber", "Vergleich, Kosten", "Leistungsseite, Local", "Hilfe, FAQ"],
  ["Social Media", "Reel, Tipp", "Karussell, Q&A", "Team, Ablauf", "Community"],
  ["SEA", "Selten sinnvoll", "Vergleichs-Keywords", "Anbieter-Keywords", "Eigene Marke"],
  ["Social Ads", "Problem-Video", "Lead Magnet", "Retargeting", "Upsell"],
  ["E-Mail", "Anmeldung", "Welcome-Strecke", "Konkretes Angebot", "Newsletter, Winback"],
  ["Website", "Blog", "Kostenseite", "Landingpage", "Kundenbereich"],
  ["PR / Partner", "Presse, Creator", "Fachbeitrag", "Bewertungen", "Empfehlung"]
];

function viewRundumGanzes(sub) {
  let nr = 0;
  const link = (id) => {
    const b = RUNDUM.find((x) => x.id === id);
    return b ? `<a class="rd-link" href="#/rundum/${b.id}" style="--c:${rundumGruppe(b).color};">${icon(b.icon)}${esc(b.titel)}</a>` : "";
  };
  const zusammen = [
    { art: "tabelle", titel: "Wer füttert wen?", text: "Kein Bereich arbeitet für sich. Links steht, wer etwas liefert, in der Mitte, wer es nutzt, und rechts, was dadurch besser wird.", spalten: ["Liefert", "Nutzt es", "Was passiert"], zeilen: RUNDUM_WIRKUNG },
    { art: "tabelle", titel: "Jeder Kanal in jeder Stufe", text: "Derselbe Kanal hat je nach Stufe eine andere Aufgabe. Lies senkrecht, um eine Stufe zu planen, und waagerecht, um einen Kanal zu planen.", spalten: ["Kanal", "TOFU", "MOFU", "BOFU", "Bindung"], zeilen: RUNDUM_KANAELE },
    { art: "funnel", titel: "Die Kampagne in Zahlen", text: "Ausgedachte Zahlen bei 1.800 € Gesamtkosten. So rechnest du deine eigene Kampagne Stufe für Stufe durch.", stufen: [["60.000", "Impressionen", "TOFU: Menschen sehen Anzeige, Post oder Suchergebnis.", ""], ["1.800", "Besucher", "3 % kommen auf die Seite.", "1 € pro Besucher"], ["180", "Leads", "MOFU: 10 % holen die Checkliste.", "10 € pro Lead"], ["27", "Anfragen", "BOFU: 15 % der Leads fragen an.", "66,67 € pro Anfrage"], ["9", "Mandate", "Ein Drittel der Anfragen wird zum Mandat.", "200 € pro Mandat"]] },
    { art: "erklaerung", titel: "Was sagen dir diese Zahlen?", text: "Eine Zahl allein ist weder gut noch schlecht. Erst mit dem Ziel und dem Wert eines Mandats kannst du entscheiden.", teile: [["Hat es sich gelohnt?", [["Rechnung", "Wenn ein Mandat nach allen übrigen Kosten im Schnitt 500 € einbringt, sind das 9 × 500 = 4.500 €. Bei 1.800 € Werbekosten bleiben 2.700 €. Der ROI beträgt 2.700 ÷ 1.800 = 150 %."]]], ["Wo zuerst verbessern?", [["Rechnung", "Steigt die Leadquote von 10 auf 12 %, werden aus 180 Leads 216 und bei gleichen weiteren Quoten rund 10,8 statt 9 Mandate, also 20 % mehr ohne zusätzliches Werbebudget."], ["Merke", "Eine Verbesserung in einer Stufe wirkt in allen Stufen darunter weiter."]]]] }
  ];
  const reiter = RUNDUM_REISE.map(([titel, text, schritte], i) => [
    titel.toLowerCase(),
    titel,
    `${i === 0 ? `<div class="rd-sec">${rundumKlapp({ art: "kreislauf", titel: "Vier Etappen, ein Kreislauf", text: "Planen legt fest, wohin es geht. Vorbereiten baut das Ziel. Starten bringt Menschen dorthin. Auswerten zeigt, was besser werden muss, und damit beginnt die nächste Planung.", schritte: RUNDUM_REISE.map(([t, d]) => [t, d]) }, "kreislauf", false)}</div>` : ""}<section class="rd-sec"><h2>${esc(titel)} <small>${esc(text)}</small></h2><ol class="rd-reise" start="${nr + 1}">${schritte
      .map(([t, d, e, ids, w]) => {
        nr += 1;
        return `<li class="card"><b class="rd-reise-nr">${nr}</b><div><h3>${esc(t)}</h3><p>${esc(d)}</p><dl><dt>Ergebnis</dt><dd>${esc(e)}</dd><dt>Warum jetzt</dt><dd>${esc(w)}</dd></dl><p class="rd-links">${ids.map(link).join("")}</p></div></li>`;
      })
      .join("")}</ol></section>`
  ]);
  reiter.push(["zusammenspiel", "Zusammenspiel", `<section class="rd-sec"><h2>So greift alles ineinander</h2>${rundumGrafiken(zusammen, null, 0)}</section>
      <section class="rd-sec"><h2>Und wenn du Produkte verkaufst?</h2><article class="card rd-reise"><p>Der Weg bleibt gleich. Nur das Ziel ändert sich: Statt einer Anfrage steht am Ende der Kauf. Aus der Landingpage wird die Produktseite, aus dem Formular der Checkout, und statt Mandaten rechnest du mit Bestellungen, Warenkorbwert und ROAS. Auf einem Marktplatz übernimmt die Plattform Reichweite und Kasse, dafür gelten ihre Regeln und Gebühren.</p><p class="rd-links">${link("shop")}${link("marktplatz")}</p></article></section>`]);
  const aktiv = reiter.some((r) => r[0] === sub) ? sub : reiter[0][0];
  const label = aktiv === reiter[0][0] ? "" : reiter.find((r) => r[0] === aktiv)[1];
  return {
    title: "Das große Ganze",
    lastSub: label ? `Rundum · ${label}` : "Rundum",
    back: "#/rundum",
    crumbs: rundumCrumbs({ label: "Das große Ganze" }),
    html: `<div class="rd" style="--c:#0f766e;">
      ${pageHead({ eyebrow: "Online-Marketing rundum", title: "Das große Ganze", text: "Wie alle Bereiche zusammenarbeiten, gezeigt an einer Kampagne von der Idee bis zur Auswertung.", color: "#0f766e" })}
      <p class="rd-merke">${icon("bulb")}<span><strong>Das Beispiel</strong>Eine Kanzlei möchte mehr Mandate im Arbeitsrecht. Fall und Zahlen sind ausgedacht. Jeder Schritt nutzt das Ergebnis des vorherigen.</span></p>
      <div class="rd-reiter-start"></div>
      ${rundumReiterHtml(reiter, aktiv, "Das große Ganze")}
      <div class="rd-actions"><a class="btn btn-primary" href="#/rundum/test">${icon("award")} Zum Master-Test</a><a class="btn btn-soft" href="#/rundum/funnel">${icon("journey")} Funnel im Detail</a></div>
    </div>`,
    mount(root) {
      rundumReiterMount(root, { basis: "#/rundum/ganzes", start: reiter[0][0], titel: "Das große Ganze", sub: "Rundum" });
    }
  };
}

/* ---------- Master-Test: [Bereich, Frage, richtig, falsch, falsch, falsch, Erklärung] ---------- */

const RUNDUM_TEST = window.LERN_RUNDUM_TEST = [
  ["strategie", "Womit beginnt eine gute Marketing-Strategie?", "Mit Analyse, Ziel und Zielgruppe", "Mit der Auswahl der Kanäle", "Mit dem Design der Anzeigen", "Mit dem Kauf eines CRM-Systems", "Kanäle und Maßnahmen folgen erst, wenn klar ist, wen du wofür erreichen willst."],
  ["strategie", "Welches Ziel ist SMART formuliert?", "20 statt 12 Anfragen pro Monat bis 30. Juni", "Deutlich bekannter werden als die Konkurrenz", "Bis zum Jahresende möglichst viele Anfragen", "Regelmäßig hochwertige Beiträge posten", "Nur hier sind Messgröße, Zielwert und Termin eindeutig."],
  ["funnel", "Jemand sucht „Abfindung Höhe Vergleich“. Welche Stufe ist das am ehesten?", "MOFU", "TOFU", "BOFU", "Bindung", "Die Person kennt ihr Problem und wägt Lösungen ab."],
  ["funnel", "Viele Besucher, aber kaum Leads. Was prüfst du zuerst?", "Das Angebot und den CTA zwischen TOFU und MOFU", "Die Zahl der Follower", "Den Ablauf nach Vertragsschluss", "Das Logo", "Das Leck liegt beim Übergang vom Besuch zum Lead, also bei Lead Magnet und CTA."],
  ["website", "Was beschreibt Message Match?", "Anzeige und Landingpage versprechen dasselbe", "Alle Seiten haben dieselbe Überschrift", "Das Logo steht auf jeder Seite", "Die Seite lädt überall gleich schnell", "Wer klickt, soll sofort wiederfinden, was die Anzeige versprochen hat."],
  ["website", "Welcher Core Web Vital misst die Reaktion auf Eingaben?", "INP", "LCP", "CLS", "CTR", "INP misst die Reaktionszeit, LCP das Laden, CLS die Layout-Sprünge."],
  ["recht", "Wann dürfen nicht notwendige Analyse-Cookies gesetzt werden?", "Nach aktiver Einwilligung", "Sofort, wenn es in der Datenschutzerklärung steht", "Nach zehn Sekunden auf der Seite", "Immer, wenn die Daten in der EU bleiben", "§ 25 TDDDG verlangt vor dem Zugriff aufs Endgerät eine Einwilligung."],
  ["recht", "Wozu dient der zweite Schritt beim Double-Opt-in?", "Nachweis, dass die Person die Anmeldung selbst bestätigt", "Versand eines Rabattcodes", "Ersatz für den Abmeldelink", "Abfrage des vollständigen Namens", "Nur wer Zugriff auf das Postfach hat, kann bestätigen."],
  ["content", "Was ist Hygiene Content?", "Dauerhaft gesuchte Antworten und Ratgeber", "Eine seltene große Kampagne", "Bezahlte Werbeanzeigen", "Interne Arbeitsanweisungen", "Hygiene ist die Basis, Hub die regelmäßigen Formate, Hero das Highlight."],
  ["content", "Ein Fachportal berichtet unbezahlt über deine Studie. Welche Medienart?", "Earned Media", "Paid Media", "Owned Media", "Gated Content", "Die Berichterstattung ist verdient, weder bezahlt noch auf eigener Plattform."],
  ["social", "3.000 Impressionen bei 1.000 erreichten Personen: Was bedeutet das?", "Jede Person sah es im Schnitt dreimal", "3.000 Personen sahen es", "Die Engagement Rate beträgt 3 %", "1.000 Personen haben interagiert", "Frequenz = Impressionen ÷ Reichweite = 3."],
  ["social", "Wo findest du am schnellsten echte Suchbegriffe für Instagram?", "In den Suchvorschlägen von Instagram", "Im Impressum der Konkurrenz", "In der XML-Sitemap", "Im Qualitätsfaktor", "Die Suchleiste der Plattform schlägt vor, wonach Menschen dort suchen."],
  ["seo", "Wie prüfst du die Suchintention eines Keywords?", "Googeln und die Seitentypen auf Seite 1 ansehen", "Das Keyword im Text zählen", "Die Domain-Endung prüfen", "Die Zahl der Backlinks der eigenen Seite zählen", "Die Suchergebnisse zeigen, welches Format Google für passend hält."],
  ["seo", "Zwei Keywords haben dieselbe Absicht und fast gleiche Ergebnisse. Was tust du?", "Beide auf einer Seite bündeln", "Zwei getrennte Seiten erstellen", "Eines per robots.txt sperren", "Beide als negative Keywords setzen", "Gleiche Absicht gehört auf eine Seite, sonst droht Kannibalisierung."],
  ["geo", "Was macht einen Absatz besonders zitierfähig?", "Frage als Überschrift und direkte, belegte Antwort", "Eine lange Einleitung vor der Antwort", "Möglichst viele Keywords", "Text als Bild", "KI-Systeme nutzen Textstellen, die allein verständlich und belegt sind."],
  ["geo", "Wie ist die Wirkung von llms.txt einzuordnen?", "Freiwillig, Wirkung bisher nicht belegt", "Pflicht für Google-Rankings", "Ersetzt die robots.txt", "Garantiert Nennungen in KI-Antworten", "Sie kann ergänzen, ist aber kein belegter Hebel."],
  ["sea", "600 € Kosten und 15 Conversions: Wie hoch ist der CPA?", "40 €", "15 €", "90 €", "9.000 €", "CPA = Kosten ÷ Conversions = 600 ÷ 15."],
  ["sea", "Warum kann eine Anzeige mit niedrigerem Gebot oben stehen?", "Wegen höherer Qualität und Relevanz", "Weil sie älter ist", "Weil ihr Text länger ist", "Weil die Domain günstiger war", "Der Anzeigenrang berücksichtigt neben dem Gebot auch die Qualität."],
  ["socialads", "Die CTR ist gut, die Conversion Rate schlecht. Wo liegt das Problem vermutlich?", "Landingpage oder Message Match", "Zu wenige Follower", "Zu niedrige Frequenz", "Falsches Bildformat im Feed", "Die Anzeige überzeugt zum Klick, danach geht es verloren."],
  ["socialads", "Was ist eine Lookalike Audience?", "Neue Menschen, die bestehenden Kunden ähneln", "Alle bisherigen Website-Besucher", "Alle Follower der Seite", "Personen, die ausgeschlossen werden", "Besucher und Kundenlisten wären Custom Audiences."],
  ["partner", "Wann wird beim CPO-Modell bezahlt?", "Bei einer Bestellung", "Pro 1.000 Einblendungen", "Pro Klick", "Pro Newsletter-Anmeldung", "CPO heißt Cost per Order."],
  ["partner", "Was zählt bei der Auswahl von Influencern am meisten?", "Passung zur Zielgruppe und echte Interaktion", "Die höchste Followerzahl", "Der günstigste Preis", "Die meisten Hashtags", "Ohne Passung bringt Reichweite wenig Wirkung."],
  ["crm", "98 Öffnungen, 14 Klicks. Wie hoch ist die CTOR?", "Rund 14,3 %", "14 %", "84 %", "7 %", "CTOR = 14 ÷ 98 × 100 ≈ 14,3 %."],
  ["crm", "Was ist ein SQL im Lead-Prozess?", "Ein Lead, den der Vertrieb als kaufbereit bewertet", "Ein neuer, unbekannter Besucher", "Eine Newsletter-Vorlage", "Ein abgewanderter Kunde", "SQL steht hier für Sales Qualified Lead."],
  ["shop", "Deckungsbeitrag vor Werbung 40 %. Wie hoch ist der Break-even-ROAS?", "2,5", "4", "0,4", "1,4", "1 ÷ 0,40 = 2,5."],
  ["shop", "Zum Handy wird eine passende Hülle angeboten. Was ist das?", "Cross-Selling", "Upselling", "Dropshipping", "Retargeting", "Eine Ergänzung ist Cross-Selling, eine bessere Variante wäre Upselling."],
  ["marktplatz", "100 € Werbekosten, 400 € Werbeumsatz, 1.000 € Gesamtumsatz. Wie hoch ist der TACoS?", "10 %", "25 %", "40 %", "4 %", "TACoS = Werbekosten ÷ Gesamtumsatz. Der ACoS wäre 25 %."],
  ["marktplatz", "Was kennzeichnet einen Vendor?", "Er verkauft an Amazon, Amazon verkauft weiter", "Er verkauft direkt an Endkunden", "Er versendet immer selbst", "Er darf keine Werbung schalten", "Vendor (1P) ist Lieferant, Seller (3P) ist Händler."],
  ["texten", "Welcher Satz nennt einen Nutzen statt nur ein Merkmal?", "Du buchst abends in zwei Minuten, ohne Warteschleife", "Unsere Website hat eine Online-Buchung", "Das System läuft in der Cloud", "Wir nutzen moderne Software", "Der Nutzen beschreibt, was die Person davon hat."],
  ["texten", "Wofür steht PAS?", "Problem, Agitate, Solution", "Plan, Action, Success", "Product, Audience, Sales", "Promise, Attention, Story", "Problem benennen, spürbar machen, Lösung zeigen."],
  ["visuals", "Welches Format ist für ein Logo im Web am besten?", "SVG", "JPG", "GIF", "RAW", "SVG ist ein Vektorformat und bleibt in jeder Größe scharf."],
  ["visuals", "Ein Layout wirkt zusammenhanglos. Welche CRAP-Regel hilft beim Gruppieren?", "Proximity", "Contrast", "Repetition", "Compression", "Nähe zeigt, was zusammengehört."],
  ["video", "Viele steigen in den ersten drei Sekunden aus. Was verbesserst du?", "Den Hook", "Den Abspann", "Den Codec", "Die Hashtags", "Die ersten Sekunden entscheiden über das Weiterschauen."],
  ["video", "Was passiert bei einem J-Cut?", "Der Ton der nächsten Szene beginnt vor dem Bild", "Das Bild wird schwarz", "Die Person springt im selben Bild", "Das Video läuft rückwärts", "Beim L-Cut läuft dagegen der alte Ton weiter."],
  ["wordpress", "Warum nutzt man ein Child Theme?", "Damit Anpassungen Theme-Updates überstehen", "Damit die Seite ohne Hosting läuft", "Damit Plugins automatisch aktualisiert werden", "Damit Beiträge zu Seiten werden", "Ein Update des Eltern-Themes überschreibt das Child Theme nicht."],
  ["wordpress", "Was machst du vor einem größeren Update zuerst?", "Ein Backup", "Alle Plugins löschen", "Das Theme wechseln", "Die Sitemap leeren", "Erst Backup, dann Update, dann testen."],
  ["analyse", "Die Conversion Rate steigt von 2 auf 3 %. Was stimmt?", "Plus 1 Prozentpunkt und plus 50 %", "Plus 1 %", "Plus 5 Prozentpunkte", "Plus 33 %", "Absolut 1 Prozentpunkt, relativ (3 − 2) ÷ 2 = 50 %."],
  ["analyse", "Was gehört zu einem sauberen A/B-Test?", "Eine Hypothese, eine Änderung, geplante Stichprobe", "Viele Änderungen gleichzeitig", "Sofort stoppen, wenn eine Variante führt", "Varianten in verschiedenen Monaten zeigen", "Nur so weißt du, was gewirkt hat und ob es mehr als Zufall ist."],
  ["projekt", "Wichtig, aber nicht dringend: Was sagt die Eisenhower-Matrix?", "Termin setzen und einplanen", "Sofort erledigen", "Delegieren", "Streichen", "Diese Aufgaben bringen viel, gehen aber ohne Termin leicht unter."],
  ["projekt", "Wofür steht das A in RACI?", "Accountable: trägt die Gesamtverantwortung", "Available: hat gerade Zeit", "Active: arbeitet aktiv mit", "Assistant: unterstützt", "Pro Aufgabe sollte genau eine Person accountable sein."],
  ["ki", "Eine KI nennt ein Urteil mit Aktenzeichen. Was tust du?", "An der Originalquelle prüfen", "Übernehmen, weil es konkret ist", "Die KI fragen, ob sie sicher ist, und dann veröffentlichen", "Nur die Rechtschreibung prüfen", "Auch erfundene Angaben können sehr konkret aussehen."],
  ["ki", "Was ist Few-Shot Prompting?", "Einige gute Beispiele im Prompt mitgeben", "Besonders kurze Prompts schreiben", "Nur eine Antwort zulassen", "Ein Modell neu trainieren", "Beispiele zeigen der KI den gewünschten Stil und das Muster."]
];

/* Als normale Quizfragen, damit Fehler in „Meine Fehler“ landen. Die Antworten werden fest rotiert. */
let rundumTestCache = null;
function rundumTestItems() {
  if (rundumTestCache) return rundumTestCache;
  rundumTestCache = RUNDUM_TEST.map(([id, frage, r, f1, f2, f3, erklaerung], i) => {
    const b = RUNDUM.find((x) => x.id === id);
    const optionen = [f1, f2, f3];
    const richtig = (i * 7 + 2) % 4;
    optionen.splice(richtig, 0, r);
    return { b, frage, optionen, richtig, erklaerung, q: normalizeQuestion({ frage, optionen, richtig: [richtig], erklaerung }) };
  });
  return rundumTestCache;
}

function rundumTestQuestions() {
  return rundumTestItems().map((x) => ({ q: x.q, label: "Master-Test", group: "Master-Test", color: "#0f766e", href: `#/rundum/${x.b.id}` }));
}

function rundumTestStand() {
  const s = loadJSON(RUNDUM_TEST_KEY, null);
  return s && s.gesamt ? s : null;
}

function viewRundumTest() {
  const letzter = rundumTestStand();
  return {
    title: "Master-Test",
    back: "#/rundum",
    crumbs: rundumCrumbs({ label: "Master-Test" }),
    html: `<div class="rd" style="--c:#0f766e;">
      ${pageHead({ eyebrow: "Online-Marketing rundum", title: "Master-Test", text: "Gemischte Fragen aus allen 21 Bereichen. Danach siehst du, wo du sicher bist und wo du auffrischen solltest.", color: "#0f766e" })}
      <div id="rdTest"><div class="card">
        ${letzter ? `<p class="rd-text">Letzter Test am ${esc(letzter.datum.split("-").reverse().join("."))}: <strong>${letzter.richtig} von ${letzter.gesamt}</strong> richtig.</p>` : `<p class="rd-text">Jede Antwort wird sofort erklärt. Falsche Fragen landen auch in „Meine Fehler“.</p>`}
        <div class="rd-actions"><button class="btn btn-primary" type="button" data-start="1">Kurz: ${RUNDUM.length} Fragen</button><button class="btn btn-soft" type="button" data-start="2">Komplett: ${RUNDUM_TEST.length} Fragen</button></div>
      </div></div></div>`,
    mount(root) {
      const el = root.querySelector("#rdTest");
      el.querySelectorAll("[data-start]").forEach((btn) => btn.addEventListener("click", () => rundumTestStart(el, btn.dataset.start === "2")));
    }
  };
}

function rundumTestStart(el, komplett) {
  const alle = rundumTestItems();
  const fragen = shuffle(komplett ? alle : RUNDUM.map((b) => sample(alle.filter((x) => x.b === b), 1)[0]).filter(Boolean));
  const ergebnis = new Map();
  let i = 0;
  let richtige = 0;

  const zeige = () => {
    const x = fragen[i];
    const g = rundumGruppe(x.b);
    const reihe = shuffle([0, 1, 2, 3]);
    el.innerHTML = `<div class="card rd-test" style="--c:${g.color};">
      <div class="rd-test-kopf"><span class="source" style="--c:${g.color};">${esc(x.b.titel)}</span><span>Frage ${i + 1} von ${fragen.length}</span></div>
      <div class="rd-test-balken"><span style="width:${(i / fragen.length) * 100}%"></span></div>
      <h2>${esc(x.frage)}</h2>
      <div class="rd-test-opt">${reihe.map((o) => `<button type="button" data-o="${o}">${esc(x.optionen[o])}</button>`).join("")}</div>
      <div aria-live="polite" data-feedback></div>
    </div>`;
    const knoepfe = [...el.querySelectorAll("[data-o]")];
    knoepfe.forEach((btn) =>
      btn.addEventListener("click", () => {
        const ok = Number(btn.dataset.o) === x.richtig;
        richtige += ok ? 1 : 0;
        const e = ergebnis.get(x.b) || { ok: 0, n: 0 };
        ergebnis.set(x.b, { ok: e.ok + (ok ? 1 : 0), n: e.n + 1 });
        recordAnswer(x.q, ok);
        knoepfe.forEach((k) => {
          k.disabled = true;
          if (Number(k.dataset.o) === x.richtig) k.classList.add("is-ok");
          else if (k === btn) k.classList.add("is-falsch");
        });
        const fb = el.querySelector("[data-feedback]");
        fb.innerHTML = `<p class="rd-test-fb"><strong>${ok ? "Richtig." : "Nicht ganz."}</strong> ${esc(x.erklaerung)}</p><button class="btn btn-primary" type="button">${i + 1 < fragen.length ? "Weiter" : "Auswertung"} ${icon("arrowRight")}</button>`;
        const weiter = fb.querySelector("button");
        weiter.addEventListener("click", () => {
          i += 1;
          if (i < fragen.length) zeige();
          else auswerten();
        });
        weiter.focus({ preventScroll: true });
        weiter.scrollIntoView({ block: "nearest" });
      })
    );
  };

  const auswerten = () => {
    saveJSON(RUNDUM_TEST_KEY, { datum: todayStr(), richtig: richtige, gesamt: fragen.length });
    const luecken = [...ergebnis].filter(([, e]) => e.ok < e.n).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n);
    const gebiete = RUNDUM_GRUPPEN.map((g) => {
      const l = [...ergebnis].filter(([b]) => b.gruppe === g.id).map(([, e]) => e);
      return { g, ok: l.reduce((s, e) => s + e.ok, 0), n: l.reduce((s, e) => s + e.n, 0) };
    });
    el.innerHTML = `<div class="card"><h2>${richtige} von ${fragen.length} richtig</h2>
      <div class="rd-test-gebiete">${gebiete.map(({ g, ok, n }) => `<div style="--c:${g.color};"><strong>${esc(g.titel)}</strong><span class="rd-test-balken"><span style="width:${n ? (ok / n) * 100 : 0}%"></span></span><span>${ok} / ${n}</span></div>`).join("")}</div></div>
      <section class="rd-sec"><h2>${luecken.length ? "Hier lohnt sich Auffrischen" : "Keine Lücken in dieser Runde"}</h2>
        ${luecken.length ? `<div class="module-grid">${luecken.map(([b, e]) => `<a class="module-tile" href="#/rundum/${b.id}" style="--c:${rundumGruppe(b).color}; --c-soft:${hexToSoft(rundumGruppe(b).color)};"><span class="module-num">${icon(b.icon)}</span><span class="module-info"><strong>${esc(b.titel)}</strong><span>${e.ok} von ${e.n} richtig</span></span><span class="tile-arrow">${icon("arrowRight")}</span></a>`).join("")}</div>` : `<p class="rd-text">${komplett ? "Alle Fragen richtig beantwortet." : "Probier als Nächstes den kompletten Test."}</p>`}
        ${komplett ? "" : `<p class="source-note">Eine Frage je Bereich ist nur ein Hinweis. Genauer wird es mit dem kompletten Test.</p>`}
        <div class="rd-actions"><button class="btn btn-primary" type="button" data-neu>${icon("shuffle")} Neue Runde</button><a class="btn btn-soft" href="#/rundum">Zur Landkarte</a></div></section>`;
    el.querySelector("[data-neu]").addEventListener("click", () => rundumTestStart(el, komplett));
    window.scrollTo(0, 0);
  };

  zeige();
}
