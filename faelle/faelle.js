/* Fallstudien mit Entscheidungen. Plugin, siehe PLUGINS.md.
   Aufbau eines Falls:
   - z: Startzustand. Jede Option darf ihn über ihre Funktion verändern.
   - kpis(z): [Name, Wert, Format, Richtung]. Richtung 1 = mehr ist besser, -1 = weniger ist besser, 0 = neutral.
     Quoten werden immer aus den gerundeten, angezeigten Zahlen berechnet, damit man sie nachrechnen kann.
   - schritte: Optionen als [Text, Güte 2/1/0, Folge, Wirkung(z), nächster Schritt]. Ohne Ziel folgt der
     nächste Schritt ohne x (x = Umweg, der nur nach bestimmten Entscheidungen kommt).
   - haupt: Nummer der Kennzahl, an der das Ergebnis gemessen wird. Alle Firmen und Zahlen sind ausgedacht. */
(() => {
  "use strict";

  const R = Math.round;
  const num = (v, s = 0) => (Number.isFinite(v) ? v : 0).toLocaleString("de-DE", { minimumFractionDigits: s, maximumFractionDigits: s }).replace("-", "−");
  const FMT = {
    n: (v) => num(v),
    n1: (v) => num(v, 1),
    h: (v) => `${num(v)} Std.`,
    e: (v) => `${num(v)} €`,
    e2: (v) => `${num(v, 2)} €`,
    p: (v) => `${num(v * 100, 1)} %`,
    p0: (v) => `${num(v * 100)} %`,
    x: (v) => (v ? num(v, 2) : "–"),
    x2: (v) => `${num(v * 100, 2)} %`,
    p3: (v) => num(v, 3)
  };
  const teil = (a, b) => (b ? a / b : 0);
  const pz = (a, b) => FMT.p(teil(a, b));

  /* Zweiseitiger p-Wert zum z-Wert (Näherung nach Abramowitz und Stegun 7.1.26). */
  const pWert = (zw) => {
    const x = zw / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
  };

  const FAELLE = [];

  /* ---------- 1 Klicks ohne Anfragen ---------- */
  FAELLE.push({
    id: "klicks", titel: "Viele Klicks, kaum Anfragen", branche: "Kanzlei", icon: "target", color: "#2563eb", haupt: 0,
    kurz: "Die Anzeige hat eine starke Klickrate. Trotzdem klingelt das Telefon nicht.",
    ausgang: "Eine Kanzlei für Arbeitsrecht in einer mittelgroßen Stadt schaltet Google Ads. Der Chef freut sich über 8 % CTR und fragt, warum trotzdem nur vier Anfragen im Monat kommen. 350 der 500 Klicks stammen aus Suchen, die nicht zu einem Mandat führen.",
    tabelle: { titel: "Suchbegriffe im letzten Monat", spalten: ["Suchbegriff", "Klicks", "Kosten", "Anfragen"], zeilen: [
      ["anwalt kündigung + Ort", "100", "240 €", "3"], ["kündigung schreiben muster", "230", "552 €", "0"],
      ["kündigungsfrist rechner kostenlos", "120", "288 €", "0"], ["weitere passende Suchen", "50", "120 €", "1"], ["Summe", "500", "1.200 €", "4"]] },
    balken: { titel: "Klicks nach Suchbegriff", werte: [["anwalt kündigung + Ort", 100], ["kündigung schreiben muster", 230], ["kündigungsfrist rechner", 120], ["weitere passende", 50]] },
    z: { gk: 150, fk: 350, gi: 1500, fi: 4750, cr: 4 / 150, cpc: 2.4 },
    kpis: (z) => { const kl = R(z.gk) + R(z.fk), im = R(z.gi) + R(z.fi), a = R(z.gk * z.cr), ko = kl * z.cpc;
      return [["Anfragen im Monat", a, "n", 1], ["Klicks", kl, "n", 0], ["CTR", teil(kl, im), "p", 0], ["Kosten", ko, "e", -1], ["Kosten je Anfrage", teil(ko, a), "e2", -1]]; },
    schritte: [
      { id: "s1", titel: "Wo anfangen?", frage: "Du hast einen Nachmittag Zeit. Was machst du zuerst?", lage: "Im Konto läuft alles auf Broad Match. Eine Liste mit ausschließenden Keywords gibt es noch nicht.", o: [
        ["Suchbegriffe durchgehen und unpassende Anfragen ausschließen", 2, "Muster- und Rechner-Suchen fallen weg. Die Klickzahl bricht ein, und genau das ist gut: Wer ein Muster sucht, will meist keinen Anwalt beauftragen. Die CTR hätte das nie gezeigt.", (z) => { z.fk = 50; z.fi = 680; }, "s2"],
        ["Neue Überschriften testen, um die Klickrate weiter zu heben", 0, "Die CTR war nie das Problem. Mehr Klickreiz lockt noch mehr Leute an, die nur ein Muster suchen. Das Budget ist früher am Tag leer, gute Suchen gehen leer aus.", (z) => { z.fk = 430; z.gk = 135; }, "s1x"],
        ["Die Gebote um ein Fünftel senken, damit jeder Klick billiger ist", 1, "Du zahlst weniger je Klick und stoppst den Verlust etwas. Die falschen Klicks bleiben aber, und bei den wertvollen Suchen rutschst du nach unten.", (z) => { z.cpc = 1.92; z.gk = 120; z.fk = 320; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Nachsteuern", frage: "Zwei Wochen später ist die Lage kaum besser. Was jetzt?", lage: "Der Suchbegriffsbericht zeigt weiter vor allem „muster“, „vorlage“ und „kostenlos“.", o: [
        ["Unpassende Wörter wie „muster“ und „vorlage“ ausschließen", 2, "Jetzt triffst du die Ursache. Der Umweg hat etwas Budget und zwei Wochen gekostet.", (z) => { z.fk = 50; z.fi = 680; }, "s2"],
        ["Alle Keywords sofort auf Exact Match umstellen, sonst nichts", 1, "Die falschen Klicks sind fast weg. Mit ihnen aber auch gute Suchen in anderer Formulierung. Sauber, aber enger als nötig.", (z) => { z.fk = 10; z.fi = 140; z.gk *= 0.7; z.gi *= 0.7; }, "s2"],
        ["Die Kampagne auf 80 Klicks im Monat drosseln und abwarten", 0, "Weniger Schaden, aber auch fast keine Chance. Ohne Änderung an den Suchbegriffen bleibt das Verhältnis schlecht.", (z) => { z.gk = 30; z.fk = 50; z.gi = 300; z.fi = 680; }, "s2"]] },
      { id: "s2", titel: "Nach dem Klick", frage: "Wohin sollen die Klicks führen?", lage: "Alle Anzeigen führen bisher auf die Startseite. Dort stehen zehn Rechtsgebiete nebeneinander.", o: [
        ["Eigene Landingpage zur Kündigung mit den Worten der Anzeige", 2, "Message Match: Wer „Kündigung“ gesucht hat, sieht sofort Kündigung, Ablauf, Kosten und einen CTA. Die Conversion Rate steigt deutlich.", (z) => { z.cr *= 2.2; }],
        ["Ein großes Kontaktformular ganz oben auf der Startseite", 1, "Kürzerer Weg zur Anfrage, das hilft. Die Seite spricht aber weiter alle an und damit niemanden richtig.", (z) => { z.cr *= 1.4; }],
        ["Ein Pop-up mit Newsletter-Anmeldung gleich nach dem Laden", 0, "Menschen mit einer laufenden Frist wollen Hilfe, keinen Newsletter. Das Pop-up verdeckt den Weg zur Anfrage.", (z) => { z.cr *= 0.85; }]] },
      { id: "s3", titel: "Das Formular", frage: "Welche Änderung bringt jetzt am meisten?", lage: "78 von 100 Besuchen kommen vom Handy. Das Formular hat elf Pflichtfelder, der LCP liegt bei 5,1 Sekunden.", o: [
        ["Formular auf vier Felder kürzen und die Ladezeit verbessern", 2, "Zwei echte Hürden weniger. Unter 2,5 Sekunden LCP und vier Felder passen zur Handynutzung.", (z) => { z.cr *= 1.5; }],
        ["Einen Anruf-Knopf einbauen, der beim Scrollen sichtbar bleibt", 1, "Gut für eilige Fälle. Wer abends schreibt statt anruft, kämpft aber weiter mit elf Feldern und langer Ladezeit.", (z) => { z.cr *= 1.25; }],
        ["Ein Video der Kanzlei einbetten, das automatisch abgespielt wird", 0, "Das Video macht die Seite am Handy noch langsamer und beantwortet keine Frage der Besucher.", (z) => { z.cr *= 0.9; }]] },
      { id: "s4", titel: "Messen", frage: "Wie misst du, ob es wirklich besser wird?", lage: "Gezählt wird bisher nur das abgeschickte Formular. Das Sekretariat sagt, viele rufen einfach an.", o: [
        ["Formular und Anruf messen und notieren, was ein Mandat wurde", 2, "Jetzt lernt das Konto aus echten Anfragen statt aus Klicks, und du siehst, welche Suchen Mandate bringen. Messung nur im Rahmen der Einwilligung.", (z) => { z.cr *= 1.2; }],
        ["Auf automatische Gebote mit dem Ziel „Klicks maximieren“ gehen", 0, "Das System liefert, was du bestellst: viele günstige Klicks. Damit ziehst du wieder Leute ohne Auftrag an.", (z) => { z.fk += 120; z.fi += 1600; z.cr *= 0.95; }],
        ["Bei der Formular-Messung bleiben und jede Woche nachsehen", 1, "Besser als Blindflug. Da Anrufe fehlen, unterschätzt du aber gerade die eiligen und wertvollen Suchen.", (z) => { z.cr *= 1.02; }]] },
      { id: "s5", titel: "Budget", frage: "Die Kampagne läuft besser. Was machst du mit dem Budget?", lage: "Bei „anwalt kündigung + Ort“ gehen Einblendungen verloren, weil das Tagesbudget leer ist.", o: [
        ["Schrittweise mehr Budget nur für die nachweislich guten Suchen", 2, "Du wächst dort, wo Anfragen entstehen, und kannst jeden Schritt prüfen.", (z) => { z.gk *= 1.4; z.gi *= 1.4; }],
        ["Das Budget deutlich erhöhen und breitere Suchbegriffe zulassen", 0, "Etwas mehr gute Klicks, aber vor allem viele neue unpassende. Das Ausgangsproblem kommt zurück.", (z) => { z.gk *= 1.1; z.gi *= 1.1; z.fk += 300; z.fi += 4000; }],
        ["Alles so lassen und erst nächstes Quartal neu darüber reden", 1, "Kein Fehler, aber du verschenkst Anfragen bei Suchen, die sich schon bewährt haben.", () => {}]] }],
    lehre: "Die CTR misst nur, ob die Anzeige zum Klicken reizt. Ob die richtigen Menschen klicken, zeigen Suchbegriffe, Landingpage und Anfragen.",
    rundum: ["sea", "website", "analyse"]
  });

  /* ---------- 2 Funnel-Leck MOFU ---------- */
  FAELLE.push({
    id: "funnel-leck", titel: "Der Funnel hat ein Leck", branche: "Dienstleister", icon: "mindmap", color: "#7c3aed", haupt: 0,
    kurz: "Tausende Besucher, vier Kunden. Wo gehen die Menschen verloren?",
    ausgang: "Eine Energieberatung hat einen gut besuchten Blog. Die Inhaberin will mehr Werbung schalten, weil nur vier Aufträge im Monat entstehen. Du rechnest erst den Funnel durch.",
    tabelle: { titel: "Funnel im letzten Monat", spalten: ["Stufe", "Anzahl", "Übergang", "Frühere Werte"], zeilen: [
      ["Besuche (TOFU)", "8.000", "–", "–"], ["Leads (MOFU)", "64", pz(64, 8000), "3,0 %"], ["Erstgespräche", "16", pz(16, 64), "25,0 %"], ["Aufträge (BOFU)", "4", pz(4, 16), "25,0 %"]] },
    balken: { titel: "Übergangsquote in Prozent des früheren Werts", werte: [["Besuch zu Lead", R(0.8 / 3 * 100)], ["Lead zu Gespräch", 100], ["Gespräch zu Auftrag", 100]], einheit: " %" },
    z: { b: 8000, l: 0.008, t: 0.25, k: 0.25, geld: 0 },
    kpis: (z) => { const b = R(z.b), l = R(b * z.l), t = R(l * z.t), k = R(t * z.k);
      return [["Aufträge", k, "n", 1], ["Besuche", b, "n", 0], ["Leads", l, "n", 1], ["Besuch zu Lead", teil(l, b), "p", 1], ["Erstgespräche", t, "n", 1], ["Lead zu Gespräch", teil(t, l), "p", 1]]; },
    schritte: [
      { id: "s1", titel: "Die undichte Stelle", frage: "An welcher Stufe setzt du an?", lage: "Der Blog wächst weiter. Das Beratungsteam hat noch Termine frei.", o: [
        ["Bei den Leads, weil diese Quote weit unter dem alten Wert liegt", 2, "Richtig gerechnet: 0,8 statt 3 % ist der einzige Wert, der abgestürzt ist. Beim früheren Wert wären es 240 statt 64 Leads.", () => {}, "s2"],
        ["Bei den Besuchen, weil mehr Reichweite auch mehr Aufträge bringt", 0, "Die Werbung bringt 2.000 zusätzliche Besuche. Durch das Leck gehen sie fast alle verloren, und das neue Publikum ist weniger interessiert.", (z) => { z.b += 2000; z.l = 0.0072; z.t = 0.2; }, "s1x"],
        ["Beim Verkauf, weil aus Gesprächen nur jedes vierte Auftrag wird", 1, "Ein Leitfaden hilft dem Team etwas, kostet aber Zeit für Termine. Die Quote war stabil, und bei 16 Gesprächen ist wenig zu holen. Das Leck bleibt offen.", (z) => { z.k = 0.26; z.t = 0.24; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Zweiter Blick", frage: "Die Zahl der Aufträge bewegt sich kaum. Was jetzt?", lage: "Auf den Blogartikeln gibt es nur den Knopf „Jetzt beauftragen“. Zwischen Lesen und Kaufen liegt kein Schritt.", o: [
        ["Den Funnel Stufe für Stufe mit den früheren Werten vergleichen", 2, "Das hätte zuerst passieren sollen. Jetzt ist klar: Zwischen Besuch und Lead fehlt ein Angebot.", () => {}, "s2"],
        ["Den Knopf „Jetzt beauftragen“ größer und in Signalfarbe zeigen", 0, "Wer sich erst informiert, will noch nicht beauftragen. Ein größerer BOFU-Knopf löst kein MOFU-Problem.", (z) => { z.l *= 0.95; }, "s2"],
        ["Mitbewerber ansehen und deren Angebote für Leser übernehmen", 1, "Du findest den fehlenden Schritt, aber ohne eigene Daten. Das Kopierte passt nur halb zu deinen Lesern.", (z) => { z.t *= 0.95; }, "s2"]] },
      { id: "s2", titel: "Ein Angebot für MOFU", frage: "Was bietest du Menschen an, die noch abwägen?", lage: "Der meistgelesene Artikel heißt „Lohnt sich eine Wärmepumpe im Altbau?“.", o: [
        ["Einen Kurz-Check für Altbauten mit persönlicher Auswertung", 2, "Das Angebot führt die Frage des Artikels weiter und sortiert die Leser gleich vor. Die Leads passen zum Auftrag.", (z) => { z.l *= 2.6; }, "s3"],
        ["Ein Gewinnspiel, bei dem man ein Tablet gewinnen kann", 0, "Viele Adressen, fast kein Interesse an Beratung. Die Leadzahl glänzt, die Gespräche brechen ein.", (z) => { z.l *= 4; z.t = 0.04; }, "s2x"],
        ["Ein allgemeines E-Book über das Energiesparen im Haushalt", 1, "Solide, aber breit. Es zieht auch Mieter an, die keine Beratung brauchen.", (z) => { z.l *= 1.9; z.t *= 0.85; }, "s3"]] },
      { id: "s2x", x: 1, titel: "Viele, aber falsche Leads", frage: "Das Team telefoniert Gewinnspiel-Adressen ab. Was tust du?", lage: "Von 100 Kontakten wollen 96 nur wissen, ob sie gewonnen haben.", o: [
        ["Das Gewinnspiel beenden und einen Altbau-Check anbieten", 2, "Weniger Leads, dafür die richtigen. Die verlorene Zeit des Teams bekommst du nicht zurück.", (z) => { z.l *= 0.55; z.t = 0.24; }, "s3"],
        ["Beim Gewinnspiel Fragen zu Haus und Heizung ergänzen", 1, "Damit kannst du grob sortieren. Der Anreiz zieht aber weiter vor allem Gewinnspieler an.", (z) => { z.l *= 0.6; z.t = 0.12; }, "s3"],
        ["Die Adressen behalten und jede Woche Werbung schicken", 0, "Abmeldungen und Spam-Beschwerden häufen sich. Außerdem braucht Werbung eine passende Einwilligung.", (z) => { z.t = 0.03; }, "s3"]] },
      { id: "s3", titel: "Die Anmeldung", frage: "Wie gestaltest du die Hürde?", lage: "Das Formular fragt Name, Telefon, Adresse, Baujahr, Heizung, Budget, Einkommen und Wunschtermin ab.", o: [
        ["Nur E-Mail und Baujahr fragen, alles andere erst im Gespräch", 2, "Jedes Feld kostet Anmeldungen. Baujahr bleibt, weil es die Auswertung verbessert. So ist es auch datensparsam.", (z) => { z.l *= 1.35; }],
        ["Alle Felder behalten, aber das Formular auf zwei Seiten teilen", 1, "Wirkt kürzer und hilft ein wenig. Abgefragt wird aber weiterhin mehr, als du für den Check brauchst.", (z) => { z.l *= 1.12; }],
        ["Alle Felder behalten, damit nur ernste Interessenten durchkommen", 0, "Auch ernste Interessenten brechen ab, vor allem beim Einkommen. Hürden filtern nicht nur die Falschen heraus.", (z) => { z.l *= 0.8; }]] },
      { id: "s4", titel: "Nach der Anmeldung", frage: "Was passiert mit einem neuen Lead?", lage: "Bisher kommt nach der Anmeldung eine automatische Mail mit dem PDF. Danach nichts mehr.", o: [
        ["Vier Mails in zwei Wochen: Ergebnis, Beispiel, Kosten, Termin", 2, "Lead Nurturing: Jede Mail beantwortet die nächste Frage und führt zu einem klaren CTA.", (z) => { z.t *= 1.3; }],
        ["Jeden Lead noch am selben Tag anrufen und Termine anbieten", 1, "Schnell und persönlich, bei manchen wirkt das. Andere fühlen sich überrumpelt, und fürs Telefonieren braucht es eine Einwilligung.", (z) => { z.t *= 1.1; }],
        ["Alle Leads in den normalen Newsletter mit vier Terminen im Jahr", 0, "Das Interesse ist in den ersten Tagen am größten. Drei Monate später erinnert sich kaum jemand.", (z) => { z.t *= 0.9; }]] },
      { id: "s5", titel: "Wachsen", frage: "Das Leck ist kleiner. Was kommt als Nächstes?", lage: "Das Team kann noch etwa doppelt so viele Gespräche führen wie jetzt.", o: [
        ["Artikel mit hoher Lead-Quote ausbauen und gezielt bewerben", 2, "Jetzt lohnt Reichweite, weil unten etwas ankommt. Du verstärkst, was nachweislich Leads bringt.", (z) => { z.b *= 1.3; }],
        ["Breite Display-Werbung auf die Startseite schalten lassen", 0, "Viele Besuche ohne Absicht. Die Quote sinkt, der Gewinn daraus ist kaum messbar.", (z) => { z.b *= 1.4; z.l *= 0.72; }],
        ["Erst einmal einen Monat lang nichts ändern und nur messen", 1, "Eine saubere Grundlinie ist sinnvoll. Wachstum kostet dich das aber einen Monat.", () => {}]] }],
    lehre: "Nicht die kleinste Zahl zeigt das Leck, sondern der größte Abstand zum Vergleichswert. Erst abdichten, dann mehr hineinschütten.",
    rundum: ["funnel", "crm", "analyse"]
  });

  /* ---------- 3 Relaunch ---------- */
  FAELLE.push({
    id: "relaunch", titel: "Absturz nach dem Relaunch", branche: "Dienstleister", icon: "chart", color: "#0f766e", haupt: 0,
    kurz: "Neue Website, schöneres Design, 40 % weniger Klicks aus der Suche.",
    ausgang: "Ein Küchenstudio hat vor drei Wochen eine neue Website gestartet. Die Adressen wurden dabei „aufgeräumt“. Die Search Console zeigt 7.200 statt 12.000 Klicks im Monat.",
    tabelle: { titel: "Klicks vor und nach dem Relaunch", spalten: ["Bereich", "Vorher", "Nachher", "Veränderung"], zeilen: [
      ["Ratgeber", "5.000", "1.800", "−64,0 %"], ["Leistungen", "3.000", "2.300", "−23,3 %"], ["Referenzen", "1.500", "600", "−60,0 %"], ["Startseite (Marke)", "2.500", "2.500", "0,0 %"], ["Summe", "12.000", "7.200", "−40,0 %"]] },
    balken: { titel: "Verlorene Klicks je Bereich", werte: [["Ratgeber", 3200], ["Leistungen", 700], ["Referenzen", 900], ["Startseite", 0]] },
    z: { r: 1800, l: 2300, f: 600, m: 2500, n404: 180, std: 0 },
    kpis: (z) => { const r = R(z.r), l = R(z.l), f = R(z.f), m = R(z.m), s = r + l + f + m;
      return [["Klicks im Monat", s, "n", 1], ["Anteil vom alten Niveau", teil(s, 12000), "p", 1], ["Klicks Ratgeber", r, "n", 1], ["Klicks Leistungen", l, "n", 1], ["Klicks Referenzen", f, "n", 1], ["Alte Adressen mit 404", R(z.n404), "n", -1]]; },
    schritte: [
      { id: "s1", titel: "Diagnose", frage: "Wie gehst du vor?", lage: "Die Marke (Startseite) ist stabil. Verloren haben genau die Bereiche, deren Adressen geändert wurden.", o: [
        ["Alte und neue Adressen abgleichen und Statuscodes prüfen", 2, "Treffer: 180 alte Adressen liefern 404. Signale und Links laufen ins Leere. Die stabile Startseite passt genau dazu.", () => {}, "s2"],
        ["Abwarten, weil Schwankungen nach einem Relaunch normal sind", 0, "Kleine Schwankungen sind normal, minus 40 % nicht. Mit jeder Woche fallen mehr alte Adressen aus dem Index.", (z) => { z.r *= 0.85; z.f *= 0.85; }, "s1x"],
        ["Die Texte im Ratgeber überarbeiten und um Keywords ergänzen", 0, "Die Texte waren vorher gut genug. Du arbeitest an der falschen Stelle, während die alten Adressen weiter ins Leere führen.", (z) => { z.r *= 0.95; z.f *= 0.9; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Es wird schlimmer", frage: "Drei Wochen später fehlen noch mehr Klicks. Was jetzt?", lage: "In der Search Console steigt „Nicht gefunden (404)“ steil an.", o: [
        ["Den 404-Bericht nehmen und eine Liste alter Adressen bauen", 2, "Endlich an der Ursache. Einen Teil der Positionen musst du dir nun erst wieder erarbeiten.", () => {}, "s2"],
        ["Das alte Design komplett zurückholen und neu veröffentlichen", 1, "Die alten Adressen gehen wieder, aber auch alle Verbesserungen sind weg. Ein zweiter großer Umbau steht dir noch bevor.", (z) => { z.r = 1800; z.f = 600; z.l *= 0.95; z.n404 = 60; }, "s2"],
        ["Die Sitemap mehrmals am Tag bei Google neu einreichen", 0, "Die Sitemap nennt nur neue Adressen. Sie verbindet nicht alt mit neu und überträgt keine Signale.", (z) => { z.r *= 0.95; }, "s2"]] },
      { id: "s2", titel: "Weiterleiten", frage: "Wie leitest du die alten Adressen weiter?", lage: "Zu fast jeder alten Seite gibt es eine neue Entsprechung, nur unter anderer Adresse.", o: [
        ["Mit 301 jede alte Seite auf ihre passende neue Seite leiten", 2, "Google und Besucher finden die Entsprechung, die Signale wandern mit. Aufwendig, aber der größte Hebel.", (z) => { z.r += 1900; z.l += 350; z.f += 500; z.n404 = 4; }],
        ["Mit 301 alle alten Seiten gesammelt auf die Startseite leiten", 0, "Google wertet das oft wie eine nicht gefundene Seite (Soft 404). Besucher landen auf einer Seite, die ihre Frage nicht beantwortet.", (z) => { z.r += 250; z.l += 50; z.f += 50; z.n404 = 0; }],
        ["Mit 301 die 30 stärksten Seiten einzeln leiten, den Rest lassen", 1, "Vertretbar bei wenig Zeit: Die stärksten Seiten tragen das meiste. Der Rest geht verloren.", (z) => { z.r += 1300; z.l += 250; z.f += 250; z.n404 = Math.min(z.n404, 150); }]] },
      { id: "s3", titel: "Ein Rest bleibt", frage: "Leistungsseiten erholen sich nicht ganz. Was prüfst du?", lage: "Sechs neue Leistungsseiten tauchen in der Suche gar nicht auf. Die Testumgebung war mit noindex gesperrt.", o: [
        ["Im Quelltext und in der URL-Prüfung nach noindex suchen", 2, "Gefunden: Sechs Seiten tragen noch das noindex der Testumgebung. Entfernen, Indexierung beantragen, fertig.", (z) => { z.l += 350; z.r += 150; }],
        ["Für diese Seiten in Google Ads Anzeigen buchen lassen", 1, "Die Anfragen kommen wieder, kosten aber Geld. Die organische Ursache bleibt unentdeckt.", (z) => { z.l += 100; }],
        ["Auf andere Seiten viele Links zu diesen Seiten setzen", 0, "Interne Links helfen einer gesperrten Seite nicht. Solange noindex steht, bleibt sie draußen.", () => {}]] },
      { id: "s4", titel: "Interne Links", frage: "Der Ratgeber ist noch schwächer als früher. Woran arbeitest du?", lage: "Früher verlinkten Leistungen und Ratgeber aufeinander. Im neuen Menü fehlt der Ratgeber, viele Links zeigen noch auf alte Adressen.", o: [
        ["Ratgeber ins Menü nehmen und interne Links direkt setzen", 2, "Die Seiten sind wieder erreichbar, ohne Umweg über Weiterleitungen. Pillar und Cluster sind wieder verbunden.", (z) => { z.r += 800; z.f += 150; z.l += 50; }],
        ["Ratgeber nur im Fußbereich mit einem Sammellink verlinken", 1, "Besser als nichts. Der Zusammenhang zwischen Themen und Leistungen geht so aber nicht hervor.", (z) => { z.r += 350; }],
        ["Ratgeber auf eine eigene Subdomain legen und neu aufbauen", 0, "Wieder neue Adressen, wieder ein Umzug. Das wirft die Erholung zurück.", (z) => { z.r *= 0.7; z.n404 += 60; }]] },
      { id: "s5", titel: "Absichern", frage: "Wie verhinderst du, dass es beim nächsten Mal wieder passiert?", lage: "Nächstes Jahr soll ein Online-Planer dazukommen, wieder mit neuen Adressen.", o: [
        ["Eine Relaunch-Checkliste mit URL-Liste und Test vor dem Start", 2, "URL-Mapping, noindex-Prüfung, Crawl vorher und nachher, Messung. Dabei findest du gleich noch ein paar tote Links.", (z) => { z.r += 100; z.f += 100; z.n404 = Math.min(z.n404, 2); }],
        ["Nach dem Start vier Wochen lang täglich die Klicks ansehen", 1, "So merkst du Fehler schneller. Vermieden hast du sie damit noch nicht.", (z) => { z.f += 30; }],
        ["Der Agentur vertrauen, sie hat aus dem Fehler ja gelernt", 0, "Ohne schriftliche Prüfschritte hängt alles am Gedächtnis. Fehler dieser Art wiederholen sich.", () => {}]] }],
    lehre: "Bei einem Relaunch entscheidet die Verbindung von alt zu neu: 301 von jeder alten auf die passende neue Seite, noindex prüfen, interne Links nachziehen.",
    rundum: ["seo", "website", "wordpress"]
  });

  /* ---------- 4 Kannibalisierung ---------- */
  FAELLE.push({
    id: "kannibal", titel: "Zwei Seiten, ein Keyword", branche: "Kanzlei", icon: "search", color: "#0369a1", haupt: 0,
    kurz: "Drei Artikel zum selben Thema, keiner kommt auf Seite 1.",
    ausgang: "Die Kanzlei hat über die Jahre drei Beiträge zum Thema „Abfindung berechnen“ veröffentlicht. In der Search Console wechselt die Adresse, die Google zeigt, fast täglich.",
    tabelle: { titel: "Suchanfrage „abfindung berechnen“, 28 Tage", spalten: ["Seite", "Impressionen", "Klicks", "CTR", "Position"], zeilen: [
      ["/abfindung-berechnen", "9.000", "108", pz(108, 9000), "11,2"], ["/hoehe-der-abfindung", "4.000", "32", pz(32, 4000), "14,8"], ["/news-abfindung", "1.000", "5", pz(5, 1000), "21,0"], ["Summe", "14.000", "145", pz(145, 14000), "–"]] },
    balken: { titel: "Impressionen je Seite", werte: [["/abfindung-berechnen", 9000], ["/hoehe-der-abfindung", 4000], ["/news-abfindung", 1000]] },
    z: { im: 14000, ctr: 145 / 14000, pos: 11.2, seiten: 3 },
    kpis: (z) => { const im = R(z.im), k = R(z.im * z.ctr); return [["Klicks in 28 Tagen", k, "n", 1], ["Impressionen", im, "n", 1], ["CTR", teil(k, im), "p", 1], ["Position der stärksten Seite", z.pos, "n1", -1], ["Seiten zur selben Frage", z.seiten, "n", -1]]; },
    schritte: [
      { id: "s1", titel: "Ist es wirklich Kannibalisierung?", frage: "Wie prüfst du den Verdacht?", lage: "Mehrere Seiten zum selben Thema sind nicht automatisch ein Problem.", o: [
        ["Je Suchanfrage ansehen, welche Seiten ranken und sich abwechseln", 2, "Alle drei ranken für dieselben Anfragen, und Google wechselt zwischen ihnen. Die Absicht ist dieselbe: Das ist Kannibalisierung.", () => {}, "s2"],
        ["Sofort die zwei schwächeren Seiten löschen, um Klarheit zu haben", 0, "Damit verschwinden auch gute Links und ein hilfreicher Teil über Steuern. Ohne Weiterleitung landen Besucher auf 404.", (z) => { z.im = 10500; z.ctr *= 0.95; z.pos = 12.4; z.seiten = 1; }, "s1x"],
        ["Eine vierte, bessere Seite schreiben, die alle anderen überholt", 0, "Jetzt konkurrieren vier Seiten. Interne Links und Signale verteilen sich noch mehr.", (z) => { z.pos = 12.9; z.ctr *= 0.85; z.seiten = 4; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Schadensbegrenzung", frage: "Die Klicks fallen weiter. Wie reagierst du?", lage: "Die Search Console zeigt sinkende Positionen für das ganze Thema.", o: [
        ["Alle Beiträge sammeln und prüfen, was jeder Gutes enthält", 2, "Aus Sicherung und Archiv holst du die starken Absätze und Links zurück. Jetzt kannst du sauber zusammenführen.", (z) => { z.im = Math.max(z.im, 13000); z.pos = 11.8; }, "s2"],
        ["Das Thema vorerst ruhen lassen und andere Artikel schreiben", 0, "Das Thema hat Nachfrage und passt zur Kanzlei. Liegen lassen heißt, Klicks zu verschenken.", (z) => { z.im *= 0.92; }, "s2"],
        ["Die stärkste Seite nehmen und dort das Keyword öfter nennen", 1, "Auf eine Seite zu setzen stimmt. Mehr Wiederholungen des Keywords bringen aber nichts.", (z) => { z.pos = 12.1; }, "s2"]] },
      { id: "s2", titel: "Zusammenführen oder trennen?", frage: "Was passiert mit den Inhalten?", lage: "/abfindung-berechnen hat die meisten Links. /hoehe-der-abfindung erklärt Steuern gut. Die News ist von 2021. Gelöschtes liegt noch in der Sicherung.", o: [
        ["Das Beste in der stärksten Seite bündeln und die anderen auflösen", 2, "Eine Seite beantwortet jetzt alles zur selben Absicht: Formel, Beispiele, Steuern. Das ist die Grundlage für bessere Positionen.", (z) => { z.pos = Math.min(z.pos, 11.2) - 2.6; z.ctr *= 1.7; z.im *= 1.1; z.seiten = 1; }, "s3"],
        ["Alle drei Seiten behalten, aber per Canonical auf eine verweisen", 1, "Canonical ist für nahezu gleiche Seiten gedacht und nur ein Hinweis. Bei verschiedenen Texten folgt Google ihm nicht sicher.", (z) => { z.pos -= 1; z.ctr *= 1.25; z.seiten = 2; }, "s2x"],
        ["Alle drei Seiten behalten und jeweils andere Synonyme benutzen", 0, "Die Suchabsicht bleibt gleich, Google versteht Synonyme. Die Seiten konkurrieren weiter.", (z) => { z.ctr *= 1.02; }, "s2x"]] },
      { id: "s2x", x: 1, titel: "Noch einmal", frage: "Nach sechs Wochen ranken weiter mehrere Seiten. Und nun?", lage: "Die Seiten beantworten alle dieselbe Frage, nur mit anderem Aufbau.", o: [
        ["Doch zu einer Seite bündeln, Aufbau und Beispiele neu ordnen", 2, "Der richtige Schritt, sechs Wochen später.", (z) => { z.pos = Math.min(z.pos, 11.2) - 2.2; z.ctr *= 1.3; z.im *= 1.05; z.seiten = 1; }, "s3"],
        ["Eine Seite klar auf Steuern ausrichten, die News entfernen", 1, "Vertretbar: Zwei verschiedene Absichten dürfen zwei Seiten haben. Das Hauptthema gewinnt dadurch nur etwas.", (z) => { z.pos -= 1.2; z.ctr *= 1.15; z.seiten = 2; }, "s3"],
        ["Für jede der Seiten ein paar neue Backlinks besorgen lassen", 0, "Links verteilen sich auf mehrere Seiten, und gekaufte Links verstoßen gegen die Google-Richtlinien.", (z) => { z.ctr *= 0.97; }, "s3"]] },
      { id: "s3", titel: "Weiterleitung", frage: "Was geschieht mit den Adressen, die du nicht mehr brauchst?", lage: "Auf die alten Adressen zeigen Links von Portalen und aus deinem Newsletter.", o: [
        ["Dauerhafte 301-Weiterleitung auf die gebündelte Seite einrichten", 2, "Besucher und Signale kommen am richtigen Ort an.", (z) => { z.pos -= 1.6; z.ctr *= 1.5; z.im *= 1.05; z.seiten = 1; }],
        ["Vorübergehende 302-Weiterleitung, falls du sie wieder brauchst", 1, "Besucher kommen an. Google bekommt aber das Signal, dass die alte Adresse zurückkommt.", (z) => { z.pos -= 0.8; z.ctr *= 1.2; }],
        ["Seiten auf noindex setzen, damit sie nicht mehr gefunden werden", 0, "Die Seiten verschwinden, aber ihre Links und Besucher werden nicht mitgenommen.", (z) => { z.pos += 0.3; }]] },
      { id: "s4", titel: "Rechner oder Text?", frage: "Was zeigst du ganz oben auf der Seite?", lage: "Die ersten Treffer bei Google sind fast alle Rechner mit kurzer Erklärung.", o: [
        ["Kurze Antwort mit Formel und Beispielrechnung, darunter Details", 2, "Das trifft die Absicht: Menschen wollen sofort eine Größenordnung. Wichtig ist der Hinweis, dass es nur eine Faustformel ist.", (z) => { z.pos -= 1.4; z.ctr *= 1.5; }],
        ["Einen langen Einstieg, der die Rechtsgeschichte sauber herleitet", 0, "Fachlich schön, aber an der Suchabsicht vorbei. Viele springen zurück zur Ergebnisliste.", (z) => { z.pos += 0.4; z.ctr *= 0.9; }],
        ["Ein Verzeichnis aller Abschnitte, damit man schnell springen kann", 1, "Hilft beim Finden. Die Antwort selbst ist aber immer noch einen Klick entfernt.", (z) => { z.pos -= 0.5; z.ctr *= 1.15; }]] },
      { id: "s5", titel: "Dauerhaft sauber", frage: "Wie verhinderst du, dass das wieder entsteht?", lage: "Das Redaktionsteam plant zwei neue Artikel rund um Abfindung.", o: [
        ["Eine Keyword-Map führen: ein Hauptthema hat genau eine Seite", 2, "Vor jedem Artikel steht fest, welche Absicht er bedient und wohin er verlinkt. Die neuen Artikel stärken jetzt die Hauptseite.", (z) => { z.pos -= 0.6; z.ctr *= 1.15; }],
        ["Einmal im Jahr alle Artikel durchsehen und Doppelungen suchen", 1, "Findet Fehler, aber spät. Bis dahin kann sich wieder einiges ansammeln.", (z) => { z.ctr *= 1.04; }],
        ["Jeden Monat zwei neue Artikel planen, Menge schafft Vertrauen", 0, "Ohne Zuordnung entstehen die nächsten Doppelungen. Menge ist kein Plan.", (z) => { z.ctr *= 0.95; z.seiten += 1; }]] }],
    lehre: "Kannibalisierung heißt: gleiche Suchabsicht, mehrere Seiten. Prüfe sie je Suchanfrage, bündle das Beste auf einer Seite und leite den Rest mit 301 um.",
    rundum: ["seo", "content", "texten"], recht: true
  });

  /* ---------- 5 Newsletter ---------- */
  FAELLE.push({
    id: "newsletter", titel: "Der Newsletter verliert Klicks", branche: "Shop", icon: "report", color: "#be185d", haupt: 0,
    kurz: "Die Öffnungsrate sieht gut aus, die Klicks haben sich halbiert.",
    ausgang: "Ein Shop für Kaffee verschickt jede Woche einen Newsletter. Laut Tool öffnen 45 %. Verkauft wird darüber aber immer weniger.",
    tabelle: { titel: "Ausgaben im Vergleich", spalten: ["Kennzahl", "Vor 12 Monaten", "Jetzt"], zeilen: [
      ["Zugestellt", "9.800", "9.800"], ["Öffnungen", "3.920", "4.410"], ["Öffnungsrate", pz(3920, 9800), pz(4410, 9800)], ["Klicks", "490", "245"], ["Klickrate", pz(490, 9800), pz(245, 9800)], ["CTOR", pz(490, 3920), pz(245, 4410)], ["Abmeldungen", "20", "59"]] },
    balken: { titel: "Klicks je Ausgabe", werte: [["Vor 12 Monaten", 490], ["Vor 6 Monaten", 360], ["Jetzt", 245]] },
    z: { zu: 9800, kr: 245 / 9800, ab: 59 / 9800 },
    kpis: (z) => { const zu = R(z.zu), k = R(z.zu * z.kr), a = R(z.zu * z.ab); return [["Klicks je Ausgabe", k, "n", 1], ["Zugestellt", zu, "n", 0], ["Klickrate", teil(k, zu), "p", 1], ["Abmeldungen je Ausgabe", a, "n", -1], ["Abmelderate", teil(a, zu), "p", -1]]; },
    schritte: [
      { id: "s1", titel: "Zahlen deuten", frage: "Was sagen dir die Zahlen?", lage: "Viele Abonnenten nutzen eine Mail-App, die Bilder automatisch lädt und so Öffnungen meldet.", o: [
        ["Öffnungen sind ungenau, die sinkenden Klicks sind das echte Signal", 2, "Genau. Automatische Öffnungen heben die Öffnungsrate. Die CTOR fällt von 12,5 auf 5,6 %: Der Inhalt überzeugt nicht mehr.", () => {}, "s2"],
        ["Die Betreffzeilen sind stark, es liegt nur an der Uhrzeit im Versand", 0, "Du verschiebst den Versand auf abends. Die Klicks bleiben unten, weil der Inhalt gleich bleibt.", (z) => { z.kr *= 0.95; z.ab *= 1.1; }, "s1x"],
        ["Die Liste ist müde, deshalb ab sofort nur noch alle zwei Monate", 0, "Wer selten schreibt, wird vergessen. Die Abmeldungen je Ausgabe steigen, und Verkäufe fehlen.", (z) => { z.kr *= 0.9; z.ab *= 1.3; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Nichts bewegt sich", frage: "Wie findest du heraus, was wirklich los ist?", lage: "Du hast Klickdaten je Link und kannst Kunden fragen.", o: [
        ["Klicks je Link auswerten und zehn Abonnenten kurz befragen", 2, "Ergebnis: Es kommt seit Monaten nur noch „10 % auf alles“. Früher klickten die Leute auf Rezepte und Sortentipps.", () => {}, "s2"],
        ["Einen ganz neuen Look gestalten und alle Vorlagen austauschen", 0, "Hübscher, aber gleiche Inhalte. Am Design lag es nicht.", (z) => { z.kr *= 0.97; }, "s2"],
        ["Zwei Betreffzeilen testen und die mit mehr Öffnungen behalten", 1, "Testen ist gut, Öffnungen sind als Maßstab aber ungenau. Du lernst wenig über den Inhalt.", (z) => { z.kr *= 1.02; }, "s2"]] },
      { id: "s2", titel: "Inhalt", frage: "Was änderst du am Inhalt?", lage: "Jede Ausgabe besteht aus fünf Rabattblöcken und zwölf verschiedenen Links.", o: [
        ["Ein Thema mit Nutzen je Ausgabe und dazu einen klaren CTA", 2, "Ein Rezept, die passende Sorte, ein Knopf. Weniger Auswahl macht die Entscheidung leichter.", (z) => { z.kr *= 1.35; z.ab *= 0.8; }],
        ["Höhere Rabatte, damit sich das Öffnen wieder richtig lohnt", 0, "Kurz mehr Klicks, dann Gewöhnung. Die Marge sinkt, und ohne Rabatt kauft bald niemand mehr.", (z) => { z.kr *= 1.05; z.ab *= 1.15; }],
        ["Die fünf Blöcke behalten und je einen Tipp dazu schreiben", 1, "Etwas mehr Nutzen, aber die Ausgabe wird noch länger und die Auswahl bleibt groß.", (z) => { z.kr *= 1.12; z.ab *= 0.95; }]] },
      { id: "s3", titel: "Wer bekommt was?", frage: "Alle bekommen dieselbe Mail. Was änderst du?", lage: "Im Shop siehst du, wer Espresso, Filterkaffee oder Zubehör kauft.", o: [
        ["Nach Kaufinteresse drei Segmente bilden und Inhalte anpassen", 2, "Filtertrinker bekommen keine Espressotassen mehr. Relevanz hebt die Klicks und senkt Abmeldungen.", (z) => { z.kr *= 1.3; z.ab *= 0.8; }, "s4"],
        ["Nach Vorname, Alter und Wohnort zwanzig Segmente anlegen", 0, "Viel Arbeit, wenig Unterschied: Der Wohnort sagt nichts über Kaffeevorlieben. Auch Datensparsamkeit spricht dagegen.", (z) => { z.kr *= 1.02; z.ab *= 1.05; }, "s4"],
        ["Bei einer Mail für alle bleiben, aber den Vornamen einsetzen", 1, "Nett, aber kein neuer Grund zu klicken. Persönlich wird eine Mail durch den Inhalt.", (z) => { z.kr *= 1.05; }, "s4"]] },
      { id: "s4", titel: "Inaktive", frage: "3.000 Adressen haben seit einem Jahr nicht geklickt. Was tun?", lage: "Viele Postfächer stufen Mails schlechter ein, wenn Empfänger nie reagieren.", o: [
        ["Winback-Mail schicken und danach Inaktive sauber austragen", 2, "Etwa 300 melden sich zurück, 2.700 fallen weg. Die Liste ist kleiner, aber die Zustellung und die Klickrate steigen.", (z) => { const k = z.zu * z.kr; z.zu -= 2700; z.kr = (k * 1.08) / z.zu; z.ab *= 0.7; }, "s5"],
        ["Inaktive Adressen sofort löschen, ohne noch einmal zu fragen", 1, "Die Liste ist sauber. Die rund 300, die du mit einer Mail zurückgeholt hättest, sind aber weg.", (z) => { const k = z.zu * z.kr; z.zu -= 3000; z.kr = (k * 1.03) / z.zu; z.ab *= 0.75; }, "s5"],
        ["Adressen zukaufen, damit die Liste insgesamt wieder wächst", 0, "Ohne nachweisbare Einwilligung ist das rechtlich riskant, und Spam-Beschwerden schaden der Zustellung an alle.", (z) => { const k = z.zu * z.kr; z.zu += 2000; z.kr = (k * 0.85) / z.zu; z.ab *= 1.8; }, "s4x"]] },
      { id: "s4x", x: 1, titel: "Im Spam gelandet", frage: "Die Zustellung bricht ein. Was machst du zuerst?", lage: "Mehrere Postfachanbieter sortieren dich als Spam ein. Zwei Empfänger beschweren sich.", o: [
        ["Zugekaufte Adressen entfernen und Versand klein neu aufbauen", 2, "Richtig: Ursache weg, dann Vertrauen mit aktiven Empfängern aufbauen. Den Vorgang rechtlich prüfen lassen.", (z) => { z.zu = 7100; z.kr = z.kr * 1.45; z.ab *= 0.5; }, "s5"],
        ["Absendername wechseln und wie gewohnt an alle weiter senden", 0, "Die Filter erkennen das Muster schnell wieder. Das Vertrauen sinkt weiter.", (z) => { z.zu *= 0.85; z.kr *= 0.8; z.ab *= 1.2; }, "s5"],
        ["Zwei Wochen Pause einlegen und danach normal weitermachen", 1, "Beruhigt kurz. Solange die zugekauften Adressen bleiben, kehrt das Problem zurück.", (z) => { z.zu *= 0.95; }, "s5"]] },
      { id: "s5", titel: "Automatisieren", frage: "Wo steckt jetzt der nächste Hebel?", lage: "Neue Abonnenten bekommen nur die nächste Wochenmail. Eine Begrüßung gibt es nicht.", o: [
        ["Eine Welcome-Strecke mit Geschmackstest und passender Sorte", 2, "Neue Leute sind am aufmerksamsten. Der Test liefert zugleich freiwillige Angaben für die Segmente.", (z) => { z.kr *= 1.2; z.ab *= 0.9; }],
        ["Einen zweiten Newsletter pro Woche für alle Abonnenten senden", 0, "Mehr Versand ohne mehr Nutzen. Klicks je Ausgabe sinken, Abmeldungen steigen.", (z) => { z.kr *= 0.8; z.ab *= 1.5; }],
        ["Eine kurze Begrüßungsmail mit Gutschein und Link zum Shop", 1, "Ein guter Anfang. Du nutzt die Neugier aber nur einmal.", (z) => { z.kr *= 1.07; }]] }],
    lehre: "Öffnungen sind ungenau, Klicks zeigen Interesse. Relevanz und eine saubere Liste schlagen Rabatt und Menge.",
    rundum: ["crm", "recht", "texten"], recht: true
  });

  /* ---------- 6 Social ---------- */
  FAELLE.push({
    id: "likes", titel: "Viele Likes, keine Wirkung", branche: "Dienstleister", icon: "sparkle", color: "#c026d3", haupt: 0,
    kurz: "Der Account wächst, Termine kommen keine.",
    ausgang: "Eine Physiopraxis postet täglich lustige Reels. Die Likes steigen, aber neue Selbstzahler-Termine kommen fast nie über Instagram.",
    tabelle: { titel: "Instagram, letzter Monat nach Format", spalten: ["Format", "Reichweite", "Likes", "Gespeichert", "Profilaufrufe", "Anfragen"], zeilen: [
      ["Witz-Reels (20)", "20.000", "1.700", "20", "40", "0"], ["Übungs-Karussell (3)", "3.000", "150", "120", "60", "1"], ["Praxis-Einblick (2)", "1.000", "50", "10", "20", "1"], ["Summe", "24.000", "1.900", "150", "120", "2"]] },
    balken: { titel: "Profilaufrufe je 1.000 erreichte Konten", werte: [["Witz-Reels", 2], ["Übungs-Karussell", 20], ["Praxis-Einblick", 20]] },
    z: { re: 24000, lk: 1900, pr: 0.005, kl: 0.15, an: 2 / 18 },
    kpis: (z) => { const re = R(z.re), p = R(z.re * z.pr), k = R(p * z.kl), a = R(k * z.an); return [["Anfragen im Monat", a, "n", 1], ["Reichweite", re, "n", 0], ["Likes", R(z.lk), "n", 0], ["Profilaufrufe", p, "n", 1], ["Klicks zur Website", k, "n", 1], ["Klick zu Anfrage", teil(a, k), "p", 1]]; },
    schritte: [
      { id: "s1", titel: "Ziel", frage: "Woran misst du ab jetzt den Erfolg?", lage: "Die Praxis hat freie Termine für Rückenkurse und Selbstzahler aus der Stadt.", o: [
        ["An Terminanfragen, davor an Profilaufrufen und Website-Klicks", 2, "Das Ziel steht am Ende, die Zwischenschritte zeigen, wo es hakt. Likes bleiben ein Nebensignal.", (z) => { z.pr *= 1.05; }, "s2"],
        ["An Likes und Kommentaren, denn sie belohnt der Algorithmus", 0, "Du produzierst noch mehr Witze. Die Likes steigen, die Menschen kommen aus ganz Deutschland, Termine bleiben aus.", (z) => { z.re *= 1.4; z.lk *= 1.6; z.pr *= 0.6; }, "s1x"],
        ["An Followern aus der Region, denn nur die können Kunden werden", 1, "Der Ortsbezug stimmt. Follower sind aber noch keine Termine, dir fehlt der Weg dazwischen.", (z) => { z.pr *= 1.02; }, "s2"]] },
      { id: "s1x", x: 1, titel: "Mehr davon?", frage: "Rekordmonat bei Likes, weiter kaum Anfragen. Was jetzt?", lage: "Nur 6 % der erreichten Menschen kommen aus dem Umkreis der Praxis.", o: [
        ["Das Ziel neu festlegen und Formate an Anfragen messen", 2, "Jetzt siehst du, dass 20 Reels fast nichts zum Ziel beitragen. Ein Monat ist allerdings verloren.", (z) => { z.re /= 1.4; z.lk /= 1.6; z.pr = 0.005; }, "s2"],
        ["Unter die Witz-Reels jeweils einen Link zur Praxis setzen", 1, "Ein kleiner Schritt zum Ziel. Wer für einen Witz kam, sucht aber keinen Termin.", (z) => { z.pr *= 1.15; }, "s2"],
        ["Reichweite bewerben lassen, irgendwann bleibt jemand hängen", 0, "Bezahlte Reichweite für Inhalte ohne Bezug zum Angebot verpufft.", (z) => { z.re *= 1.3; z.pr *= 0.8; }, "s2"]] },
      { id: "s2", titel: "Formate", frage: "Wie veränderst du den Themenplan?", lage: "Karussells mit Übungen werden oft gespeichert, kosten aber mehr Zeit als Witz-Reels.", o: [
        ["Weniger posten: Übungen, Einblicke und ab und zu ein Witz", 2, "Die Reichweite sinkt, die Profilaufrufe steigen. Menschen mit Rückenschmerzen erkennen sich wieder.", (z) => { z.re *= 0.65; z.lk *= 0.4; z.pr *= 3.2; }],
        ["Täglich Übungen posten und alle anderen Formate streichen", 1, "Inhaltlich richtig, aber einseitig und kaum durchzuhalten. Nähe und Persönlichkeit fehlen.", (z) => { z.re *= 0.6; z.lk *= 0.35; z.pr *= 2.6; }],
        ["Täglich Trends mitmachen und dabei das Praxislogo zeigen", 0, "Ein Logo macht aus einem Trend noch keinen Grund für einen Termin.", (z) => { z.re *= 1.1; z.pr *= 0.9; }]] },
      { id: "s3", titel: "Profil", frage: "Viele sehen das Profil, wenige klicken. Was änderst du?", lage: "In der Bio steht „Bewegung ist Leben“, der Link führt auf die Startseite.", o: [
        ["Ort, Angebot und Kurstermin in die Bio, Link direkt zum Kurs", 2, "In drei Sekunden ist klar: für wen, wo, was als Nächstes. Der Link führt ohne Umweg dorthin.", (z) => { z.kl *= 1.8; z.an *= 1.2; }],
        ["Eine Linkliste mit allen zwölf Seiten der Praxis hinterlegen", 1, "Besser als die Startseite, aber zwölf Ziele sind zu viel Auswahl.", (z) => { z.kl *= 1.3; }],
        ["Ein neues Profilbild und einheitliche Cover für alle Reels", 0, "Sieht ordentlich aus. Was man hier bekommt und wie man bucht, bleibt unklar.", (z) => { z.kl *= 1.05; }]] },
      { id: "s4", titel: "Nach dem Klick", frage: "Die Leute sind auf der Website. Was hilft ihnen?", lage: "Termine gibt es nur per Telefon, werktags von 8 bis 12 Uhr.", o: [
        ["Online-Terminanfrage und Kosten für Selbstzahler zeigen", 2, "Instagram wird abends genutzt, das Telefon ist dann zu. Eine Anfrage in drei Feldern schließt die Lücke.", (z) => { z.an *= 2; }],
        ["Auf die Nachrichtenfunktion bei Instagram verweisen", 1, "Niedrige Hürde. Gesundheitsangaben gehören aber nicht in einen Messenger, und es kostet viel Zeit.", (z) => { z.an *= 1.3; }],
        ["Die Praxisphilosophie ausführlicher auf der Seite erklären", 0, "Niemand bucht wegen eines längeren Leitbilds. Der Engpass ist der Weg zum Termin.", (z) => { z.an *= 0.95; }]] },
      { id: "s5", titel: "Verstärken", frage: "Es gibt 150 € Budget im Monat. Wofür?", lage: "Ein Karussell „5 Übungen für den Bürorücken“ wurde besonders oft gespeichert.", o: [
        ["Das Karussell im Umkreis von 15 km mit Kurs-Link bewerben", 2, "Bewährter Inhalt, passende Menschen, klarer nächster Schritt.", (z) => { z.re *= 1.5; }],
        ["Ein Gewinnspiel mit Massagepistole für neue Follower starten", 0, "Viele neue Follower, die nur gewinnen wollen. Die Profilaufrufe passen danach schlechter zum Angebot.", (z) => { z.re *= 1.6; z.lk *= 1.5; z.kl *= 0.6; }],
        ["Das Budget sparen und lieber häufiger in Storys verlinken", 1, "Kostet nichts und erreicht die, die dich schon kennen. Neue Menschen aus der Stadt kommen so kaum dazu.", (z) => { z.kl *= 1.1; }]] }],
    lehre: "Likes sind ein Nebensignal. Plane vom Ziel rückwärts: Anfrage, Klick, Profilaufruf, und wähle Formate, die diesen Weg füllen.",
    rundum: ["social", "socialads", "website"]
  });

  /* ---------- 7 Shop / Break-even-ROAS ---------- */
  FAELLE.push({
    id: "warenkorb", titel: "Umsatz da, Gewinn weg", branche: "Shop", icon: "table", color: "#b45309", haupt: 0,
    kurz: "Ein ROAS von 2,0 klingt gut. Warum bleibt kein Geld übrig?",
    ausgang: "Ein Shop für Wandergepäck gibt 4.000 € im Monat für Anzeigen aus und macht damit 8.000 € Nettoumsatz. Von jedem Euro Umsatz bleiben nach Ware, Versand und Zahlungsgebühren 40 Cent (Deckungsbeitrag vor Werbung). Alle Beträge ohne Mehrwertsteuer.",
    tabelle: { titel: "Shop-Funnel im letzten Monat", spalten: ["Stufe", "Anzahl", "Übergang"], zeilen: [
      ["Produktseiten-Besuche", "8.000", "–"], ["Warenkorb", "400", pz(400, 8000)], ["Kasse begonnen", "220", pz(220, 400)], ["Bestellung", "100", pz(100, 220)], ["Ø Bestellwert", "80 €", "–"]] },
    balken: { titel: "Vom Warenkorb zur Bestellung", werte: [["Warenkorb", 400], ["Kasse begonnen", 220], ["Bestellung", 100]] },
    z: { wk: 400, co: 220 / 400, ka: 100 / 220, aov: 80, db: 0.4, ads: 4000 },
    kpis: (z) => { const wk = R(z.wk), co = R(z.wk * z.co), be = R(co * z.ka), u = be * z.aov; return [["Gewinn nach Werbung", u * z.db - z.ads, "e", 1], ["Nettoumsatz", u, "e", 0], ["Werbekosten", z.ads, "e", 0], ["ROAS", teil(u, z.ads), "x", 1], ["Break-even-ROAS", 1 / z.db, "x", -1], ["Bestellungen", be, "n", 1], ["Warenkorbabbruch", 1 - teil(be, wk), "p", -1]]; },
    schritte: [
      { id: "s1", titel: "Rechnen", frage: "Wie bewertest du den ROAS von 2,0?", lage: "Die Formel für den Break-even-ROAS lautet: 1 geteilt durch die Deckungsbeitragsquote.", o: [
        ["Zu niedrig: Bei 40 % Deckungsbeitrag braucht es mindestens 2,5", 2, "1 ÷ 0,40 = 2,5. Bei 8.000 € Umsatz bleiben 3.200 €, die Werbung kostet 4.000 €. Also 800 € Verlust. Bevor du skalierst, dichtest du den Shop ab.", () => {}, "s2"],
        ["Gut genug: Jeder Euro bringt zwei zurück, also mehr ausgeben", 0, "Umsatz ist nicht Gewinn. Mit mehr Budget wächst vor allem der Verlust, und die neuen Klicks sind schwächer.", (z) => { z.ads = 6000; z.wk = 540; }, "s1x"],
        ["Zu riskant: Die Werbung komplett stoppen und später neu planen", 1, "Der Verlust endet sofort, die Verkäufe fast auch. Nur wenige Kunden kommen von allein. Du lernst nichts über den Shop.", (z) => { z.ads = 0; z.wk = 60; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Zurück an die Zahlen", frage: "Das löst das Problem nicht. Wie geht es weiter?", lage: "Du rechnest zum ersten Mal den Deckungsbeitrag je Bestellung aus: 80 € × 40 % = 32 €.", o: [
        ["Mit dem alten Budget weiter und zuerst die Kasse verbessern", 2, "Mit 4.000 € und 32 € je Bestellung brauchst du 125 Bestellungen für die Null. Es sind 100. Der Hebel liegt in der Kasse.", (z) => { z.ads = 4000; z.wk = 390; }, "s2"],
        ["Mit 3.000 € weiter und das Gebot auf einen Ziel-ROAS stellen", 1, "Vorsichtig und vertretbar. Mit weniger Daten und Besuchen dauert das Lernen aber länger.", (z) => { z.ads = 3000; z.wk = 310; }, "s2"],
        ["Mit 5.000 € weiter und auf den Mengeneffekt der Werbung hoffen", 0, "Ohne bessere Kasse verlierst du an jeder zusätzlichen Bestellung.", (z) => { z.ads = 5000; z.wk = 435; }, "s2"]] },
      { id: "s2", titel: "Warum brechen sie ab?", frage: "Beim Schritt zur Kasse gehen die meisten verloren. Was änderst du?", lage: "Umfrage unter Abbrechern: „Versandkosten erst am Ende gesehen“ steht mit Abstand oben.", o: [
        ["Versandkosten schon auf der Produktseite und im Korb zeigen", 2, "Keine Überraschung mehr. Die Menschen, die jetzt zur Kasse gehen, wollen wirklich kaufen.", (z) => { z.co *= 1.15; z.ka *= 1.2; }],
        ["Versand für alle kostenlos machen und die Kosten selbst tragen", 1, "Mehr Bestellungen, aber die Deckungsbeitragsquote fällt von 40 auf 34 %. Der Break-even-ROAS steigt auf 2,94.", (z) => { z.co *= 1.25; z.ka *= 1.25; z.db -= 0.06; }],
        ["Versand weiter am Ende zeigen und einen Countdown einblenden", 0, "Künstlicher Druck löst die Überraschung nicht. Falsche Verknappung kann zudem irreführend sein.", (z) => { z.ka *= 0.95; }]] },
      { id: "s3", titel: "Die Kasse", frage: "Was verbesserst du an der Kasse?", lage: "Man muss ein Konto anlegen. Es gibt Vorkasse und Kreditkarte, sechs Seiten bis zum Kauf.", o: [
        ["Gastbestellung anbieten und gängige Zahlungsarten ergänzen", 2, "Die zwei größten Hürden fallen weg. Das Konto kannst du nach dem Kauf anbieten.", (z) => { z.ka *= 1.25; }],
        ["Kontopflicht behalten, aber 5 € Gutschein dafür versprechen", 0, "Die Hürde bleibt, und du zahlst auch noch dafür. Der Deckungsbeitrag sinkt.", (z) => { z.ka *= 1.03; z.db -= 0.04; }],
        ["Kasse auf drei Seiten kürzen und den Fortschritt anzeigen", 1, "Hilft spürbar. Wer kein Konto will, bricht aber weiterhin ab.", (z) => { z.ka *= 1.12; }]] },
      { id: "s4", titel: "Abbrecher", frage: "Wie gehst du mit Abbrechern um?", lage: "Von manchen kennst du die Mailadresse, mit gültiger Einwilligung für Werbung.", o: [
        ["Erinnerung nach einigen Stunden mit Hilfe bei offenen Fragen", 2, "Größe, Rückgabe, Lieferzeit: Antworten holen Käufe zurück, ohne die Marge anzutasten.", (z) => { z.ka *= 1.12; }],
        ["Sofort 20 % Rabatt an alle, die etwas im Korb liegen lassen", 0, "Kunden lernen schnell, absichtlich abzubrechen. Wer sonst 80 € zahlt, zahlt nur noch 64 €, bei gleichen Kosten.", (z) => { z.ka *= 1.15; const k = z.aov * (1 - z.db); z.aov = R(z.aov * 0.9); z.db = 1 - k / z.aov; }],
        ["Keine Erinnerung, die Leute kommen schon von allein zurück", 1, "Nicht falsch, aber ein günstiger Hebel bleibt ungenutzt.", () => {}]] },
      { id: "s5", titel: "Bestellwert und Budget", frage: "Womit machst du den Gewinn stabil?", lage: "Viele Rucksack-Käufer bestellen Wochen später noch eine Regenhülle nach.", o: [
        ["Passende Sets anbieten und freien Versand ab 90 € einführen", 2, "Der Bestellwert steigt um 15 %. Ein kleiner Teil geht für Versand drauf, die Deckungsbeitragsquote sinkt nur um einen Punkt.", (z) => { z.aov = R(z.aov * 1.15); z.db -= 0.01; }],
        ["Alle Preise um ein Zehntel senken, um mehr zu verkaufen", 0, "Die Kosten je Stück bleiben gleich, also trifft der Nachlass voll den Deckungsbeitrag. So viel mehr Bestellungen kommen nicht.", (z) => { const k = z.aov * (1 - z.db); z.aov = R(z.aov * 0.9); z.db = 1 - k / z.aov; z.ka *= 1.1; }],
        ["Nur die Kampagnen weiterführen, die über Break-even liegen", 1, "Kaufmännisch sauber: weniger Verlustbringer. Gemessen wird aber nur der Anzeigen-ROAS, Bestellwert und Wachstum bleiben liegen.", (z) => { z.ads *= 0.85; z.wk *= 0.92; }]] }],
    lehre: "Der Break-even-ROAS ist 1 ÷ Deckungsbeitragsquote. Erst wenn der ROAS darüber liegt, macht mehr Budget mehr Gewinn.",
    rundum: ["shop", "analyse", "crm"], recht: true
  });

  /* ---------- 8 Amazon ---------- */
  FAELLE.push({
    id: "amazon", titel: "ACoS oder TACoS?", branche: "Marktplatz", icon: "grid", color: "#c2410c", haupt: 0,
    kurz: "Der ACoS ist zu hoch, sagt der Chef. Er will die Werbung halbieren.",
    ausgang: "Ein Hersteller von Trinkflaschen verkauft auf Amazon. Nach Ware, Gebühren und Versand bleiben 25 % vom Umsatz (Marge vor Werbung). Der ACoS liegt mit 30 % darüber. Ist die Werbung also ein Verlustgeschäft?",
    tabelle: { titel: "Letzter Monat", spalten: ["Kennzahl", "Rechnung", "Wert"], zeilen: [
      ["Werbekosten", "–", "1.800 €"], ["Umsatz über Werbung", "–", "6.000 €"], ["Gesamtumsatz", "–", "20.000 €"], ["ACoS", "1.800 ÷ 6.000", pz(1800, 6000)], ["TACoS", "1.800 ÷ 20.000", pz(1800, 20000)], ["Gewinn nach Werbung", "20.000 × 25 % − 1.800", "3.200 €"]] },
    balken: { titel: "Werbekosten nach Kampagne (Umsatz dahinter: 3.600 €, 1.800 €, 600 €)", werte: [["Produktbegriffe", 720], ["Marke", 180], ["Automatisch", 900]], einheit: " €" },
    z: { org: 14000, wu: 6000, wk: 1800, m: 0.25 },
    kpis: (z) => { const o = R(z.org), w = R(z.wu), k = R(z.wk), g = o + w; return [["Gewinn nach Werbung", g * z.m - k, "e", 1], ["Gesamtumsatz", g, "e", 1], ["Umsatz über Werbung", w, "e", 0], ["Werbekosten", k, "e", 0], ["ACoS", teil(k, w), "p", -1], ["TACoS", teil(k, g), "p", -1]]; },
    schritte: [
      { id: "s1", titel: "Was bedeutet der ACoS?", frage: "Wie reagierst du auf „Werbung halbieren“?", lage: "Seit die Werbung läuft, sind die organischen Verkäufe von 9.000 € auf 14.000 € gestiegen. Das ist ein Zusammenhang, noch kein Beweis.", o: [
        ["Kampagnen einzeln ansehen, dabei ACoS und TACoS vergleichen", 2, "Automatisch liegt bei 150 % ACoS (900 ÷ 600), Produktbegriffe bei 20 %. Nicht die Werbung ist das Problem, sondern ein Teil davon.", () => {}, "s2"],
        ["Alle Budgets pauschal halbieren, bis der ACoS unter 25 % liegt", 0, "Du triffst auch die rentablen Produktbegriffe. Mit den Verkäufen sinken die organischen Positionen, der Gesamtgewinn fällt.", (z) => { z.wk = 900; z.wu = 3300; z.org = 12200; }, "s1x"],
        ["Nur auf den TACoS achten, 9 % sind ja völlig unauffällig", 1, "Der TACoS zeigt, dass es insgesamt passt. Er versteckt aber, dass 900 € fast wirkungslos verbrennen.", (z) => { z.wk = 1900; z.wu = 6100; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Einen Monat später", frage: "Das Ergebnis überzeugt nicht. Was machst du?", lage: "Im Suchbegriffsbericht stehen viele Begriffe mit Klicks, aber ohne Verkauf.", o: [
        ["Budgets je Kampagne neu verteilen, statt alle gleich zu behandeln", 2, "Produktbegriffe bekommen ihr Budget zurück. Die verlorenen Positionen brauchen etwas Zeit.", (z) => { z.wk = 1800; z.wu = 5900; z.org = Math.max(z.org, 13300); }, "s2"],
        ["Nur Marke und Automatik behalten, weil sie kaum Arbeit machen", 0, "Wer deine Marke sucht, hätte oft ohnehin gekauft. Und die Automatik ist gerade der Geldfresser. Die guten Produktbegriffe fehlen.", (z) => { z.wk = 1080; z.wu = 2400; z.org = 11500; }, "s2"],
        ["Noch einen Monat warten, damit die Zahlen belastbarer werden", 1, "Mehr Daten schaden nicht. Die klar erkennbaren Geldfresser laufen aber weiter.", () => {}, "s2"]] },
      { id: "s2", titel: "Geldfresser", frage: "Was machst du mit der automatischen Kampagne?", lage: "Sie findet neue Begriffe, gibt aber auch für „thermosflasche kinder“ Geld aus. Das Produkt führst du nicht.", o: [
        ["Gute Begriffe in manuelle Kampagne heben, schlechte ausschließen", 2, "Die Automatik sucht weiter, aber mit kleinem Budget. Was sich bewährt, steuerst du selbst.", (z) => { z.wk = Math.max(180, z.wk - 550); z.wu += 100; }],
        ["Die automatische Kampagne sofort und endgültig abschalten", 1, "Spart Geld, aber du findest keine neuen Begriffe mehr.", (z) => { z.wk = Math.max(180, z.wk - 800); z.wu -= 550; z.org -= 350; }],
        ["Die automatische Kampagne stärken, damit sie mehr Daten sammelt", 0, "Mehr Budget für schlechte Begriffe bringt mehr schlechte Daten.", (z) => { z.wk += 500; z.wu += 250; }]] },
      { id: "s3", titel: "Das Listing", frage: "Viele klicken, wenige kaufen. Wo setzt du an?", lage: "Die Conversion Rate liegt bei 6 %, die Kategorie bei 11 %. Fragen der Kunden drehen sich um Maße und Spülmaschine.", o: [
        ["Bilder mit Maßen und Antworten auf die häufigen Fragen ergänzen", 2, "Mehr Käufe aus denselben Klicks. Das hilft Werbung und organischem Rang zugleich.", (z) => { z.wu *= 1.25; z.org *= 1.12; }],
        ["Den Titel mit möglichst vielen Suchbegriffen vollständig füllen", 0, "Schwer lesbar und keine Antwort auf die offenen Fragen. Die Conversion Rate sinkt eher.", (z) => { z.wu *= 0.97; z.org *= 0.97; }],
        ["Den Preis dauerhaft senken, damit sich mehr Leute entscheiden", 1, "Etwas mehr Verkäufe, aber die Marge sinkt auf 21 %. Die Unsicherheit der Kunden bleibt.", (z) => { z.wu *= 1.15; z.org *= 1.08; z.m -= 0.04; }]] },
      { id: "s4", titel: "Gebote", frage: "Wie steuerst du die Gebote für die Produktbegriffe?", lage: "Break-even-ACoS ist hier die Marge vor Werbung, also 25 %, solange du den Preis nicht geändert hast.", o: [
        ["Begriffe unter Break-even stärken, darüber das Gebot senken", 2, "Du verschiebst Geld dorthin, wo jeder Verkauf noch Gewinn bringt.", (z) => { z.wk *= 1.1; z.wu *= 1.3; z.org *= 1.05; }],
        ["Alle Gebote auf den Wert setzen, den Amazon als Spanne vorschlägt", 1, "Bequem und nicht abwegig. Der Vorschlag kennt aber deine Marge nicht.", (z) => { z.wk *= 1.25; z.wu *= 1.2; z.org *= 1.02; }],
        ["Überall auf Platz eins bieten, weil dort die meisten kaufen", 0, "Platz eins kostet oft mehr, als die Marge hergibt. Der Umsatz steigt, der Gewinn sinkt.", (z) => { z.wk *= 2; z.wu *= 1.35; z.org *= 1.03; }]] },
      { id: "s5", titel: "Dem Chef erklären", frage: "Welche Zahl zeigst du künftig im Bericht?", lage: "Der Chef will genau wissen, ob sich Werbung lohnt.", o: [
        ["Gewinn nach Werbung, dazu TACoS und ACoS je Kampagne im Verlauf", 2, "Der Gewinn zeigt das Ziel, TACoS die Gesamtlage, ACoS die Stellschraube. So gibt der Chef rentables Budget frei.", (z) => { z.wk *= 1.1; z.wu *= 1.12; z.org *= 1.03; }],
        ["Nur den ACoS über alle Kampagnen, denn eine Zahl ist einfacher", 0, "Im nächsten schwachen Monat heißt es wieder „halbieren“. Die Zahl zeigt die organische Wirkung nicht.", (z) => { z.wk *= 0.8; z.wu *= 0.8; z.org *= 0.95; }],
        ["Nur den TACoS über alle Produkte, denn er zeigt das große Ganze", 1, "Besser für die Gesamtlage. Einzelne Geldfresser fallen darin nicht auf.", (z) => { z.wk *= 1.05; z.wu *= 1.03; }]] }],
    lehre: "ACoS = Werbekosten ÷ Werbeumsatz, TACoS = Werbekosten ÷ Gesamtumsatz. Entscheide je Kampagne mit dem Break-even, nicht pauschal mit einer Zahl.",
    rundum: ["marktplatz", "shop", "analyse"]
  });

  /* ---------- 9 GA4 ---------- */
  FAELLE.push({
    id: "ga4", titel: "GA4 meldet einen Absturz", branche: "Kanzlei", icon: "chart", color: "#c2410c", haupt: 0,
    kurz: "Die Conversions halbieren sich über Nacht. Läuft es wirklich schlechter?",
    ausgang: "In GA4 fallen die Anfragen der Kanzlei von 42 auf 18 im Monat. Die Partnerin will die Kampagnen stoppen. Vor drei Wochen gab es ein neues Cookie-Banner und ein neues Formular.",
    tabelle: { titel: "Vorher und nachher", spalten: ["Quelle", "Vormonat", "Dieser Monat"], zeilen: [
      ["GA4: Anfragen", "42", "18"], ["Postfach: echte Anfragen", "60", "58"], ["Abdeckung GA4", pz(42, 60), pz(18, 58)], ["Zustimmung im Banner", "72 %", "62 %"], ["Klicks aus Google Ads", "500", "505"]] },
    balken: { titel: "Anfragen dieses Monats", werte: [["GA4", 18], ["Postfach", 58]] },
    z: { echt: 58, ein: 0.62, tag: 0.5, std: 0 },
    kpis: (z) => { const e = R(z.echt), g = R(e * z.ein * z.tag); return [["Echte Anfragen", e, "n", 1], ["In GA4 gemessen", g, "n", 0], ["Abdeckung durch GA4", teil(g, e), "p", 0], ["Zustimmung im Banner", z.ein, "p0", 0], ["Auslösungen je Anfrage (mit Zustimmung)", z.tag, "p0", 0]]; },
    schritte: [
      { id: "s1", titel: "Stimmt die Zahl?", frage: "Die Partnerin ruft an. Was tust du zuerst?", lage: "GA4 sieht nur, was es messen darf und was technisch ankommt.", o: [
        ["GA4 mit dem Postfach vergleichen, dann erst entscheiden", 2, "58 statt 60 echte Anfragen: Das Geschäft ist stabil, die Messung ist kaputt. Damit ist die Kampagne vorerst gerettet.", () => {}, "s2"],
        ["Die Kampagnen pausieren, um kein Geld mehr zu verlieren", 0, "Die Kampagnen liefen gut. Jetzt fehlen echte Anfragen, und der Messfehler besteht weiter.", (z) => { z.echt = 36; }, "s1x"],
        ["Den Rückgang als saisonal melden und noch etwas beobachten", 0, "Ohne Vergleich mit einer zweiten Quelle ist das geraten. Die Partnerin kürzt vorsichtshalber das Budget.", (z) => { z.echt = 50; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Das Telefon wird stiller", frage: "Jetzt fehlen wirklich Anfragen. Was machst du?", lage: "Das Sekretariat führt eine Liste aller Anfragen mit Datum.", o: [
        ["Liste mit GA4 abgleichen und Kampagnen wieder normal laufen lassen", 2, "Der Abgleich zeigt den Messfehler. Die Anfragen erholen sich, ganz aufgeholt ist der Rückstand noch nicht.", (z) => { z.echt = 55; }, "s2"],
        ["Kampagnen mit halbem Budget fortsetzen, bis GA4 wieder steigt", 1, "Ein Kompromiss, aber du wartest auf eine Zahl, die sich ohne Reparatur nicht erholt.", (z) => { z.echt = Math.max(z.echt, 47); }, "s2"],
        ["Kampagnentexte austauschen, weil die alten verbraucht wirken", 0, "Du änderst etwas Funktionierendes, ohne die Ursache zu kennen.", (z) => { z.echt -= 2; }, "s2"]] },
      { id: "s2", titel: "Ursache eingrenzen", frage: "Zwei Dinge wurden geändert. Wie findest du die Ursache?", lage: "Seit dem neuen Formular gibt es nach dem Absenden keine Danke-Seite mehr.", o: [
        ["Testanfrage senden und im Vorschaumodus des GTM zusehen", 2, "Klarer Befund: Der Tag wartet auf die alte Danke-Seite. Manche Absender erreichen sie noch über eine alte Seite, die anderen nicht.", () => {}, "s3"],
        ["Das Cookie-Banner verdächtigen und den Anbieter wechseln", 0, "Das Banner erklärt nur einen kleinen Teil (72 auf 62 %). Der Wechsel kostet Zeit und Zustimmung.", (z) => { z.ein = 0.55; }, "s3"],
        ["Den ganzen Container aus der Sicherung von früher einspielen", 1, "Einen Versuch wert, aber das neue Formular bleibt. Der alte Auslöser passt weiterhin nicht.", (z) => { z.tag = 0.55; }, "s3"]] },
      { id: "s3", titel: "Reparieren", frage: "Wie misst du das neue Formular richtig?", lage: "Das Formular zeigt nach dem Absenden nur eine kurze Meldung, die Adresse ändert sich nicht.", o: [
        ["Auslöser an die Erfolgsmeldung des Formulars koppeln und testen", 2, "Das Ereignis zählt jetzt genau die erfolgreichen Anfragen. Als Schlüsselereignis markiert, taucht es in den Berichten auf.", (z) => { z.tag = 0.97; }, "s4"],
        ["Auslöser auf jeden Klick auf den Knopf „Absenden“ stellen", 1, "Schnell gebaut. Es zählen aber auch Versuche mit Pflichtfeld-Fehlern. Für den Moment brauchbar, nicht genau.", (z) => { z.tag = 1.25; }, "s3x"],
        ["Auslöser auf jeden Aufruf der Kontaktseite stellen, zur Sicherheit", 0, "Ein Besuch ist keine Anfrage. Die Zahl schießt hoch und ist wertlos, auch für die Gebote in Google Ads.", (z) => { z.tag = 4; }, "s3x"]] },
      { id: "s3x", x: 1, titel: "Zu schön, um wahr zu sein", frage: "Das Ereignis löst häufiger aus, als es Anfragen gibt. Was jetzt?", lage: "Google Ads optimiert bereits auf dieses Ereignis.", o: [
        ["Auslöser auf die echte Erfolgsmeldung ändern und neu testen", 2, "Jetzt stimmt Ursache und Wirkung. Notiere das Datum, damit niemand die Tage vergleicht.", (z) => { z.tag = 0.96; }, "s4"],
        ["Die Zahl mit einem festen Faktor im Bericht herunterrechnen", 0, "Ein Schätzfaktor verdeckt den Fehler nur. Google Ads lernt weiter mit falschen Signalen.", (z) => { z.echt -= 4; }, "s4"],
        ["Jede Sitzung höchstens einmal zählen und es so weiterlaufen lassen", 1, "Doppelte Klicks verschwinden, fehlgeschlagene Versuche zählen aber weiter mit.", (z) => { z.tag = Math.max(1.1, z.tag * 0.6); }, "s4"]] },
      { id: "s4", titel: "Zustimmung", frage: "Nur ein Teil stimmt dem Tracking zu. Was ist vertretbar?", lage: "Im neuen Banner ist „Ablehnen“ auf der ersten Ebene, so wie es sein soll. Der Text ist aber schwer verständlich.", o: [
        ["Text klarer schreiben und beide Knöpfe gleichwertig belassen", 2, "Verständlich erklären ist erlaubt und wirkt. Die Zustimmung bleibt freiwillig.", (z) => { z.ein = Math.min(0.7, z.ein + 0.06); }],
        ["„Ablehnen“ kleiner, grauer und erst auf zweiter Ebene zeigen", 0, "Mehr Zustimmung auf dem Papier, aber möglicherweise nicht wirksam. Gerade für eine Kanzlei ein unnötiges Risiko.", (z) => { z.ein = 0.8; z.echt -= 3; }],
        ["Banner lassen und die Messlücke im Bericht offen angeben", 1, "Ehrlich und sauber. Ein verständlicherer Text wäre trotzdem ein leichter Gewinn.", () => {}]] },
      { id: "s5", titel: "Berichten", frage: "Wie berichtest du künftig an die Partnerin?", lage: "GA4 wird wegen der Zustimmung nie alle Anfragen sehen.", o: [
        ["Echte Anfragen als Hauptzahl, GA4 für Kanäle und Trends", 2, "Das Postfach sagt wie viele, GA4 sagt woher. Das Budget wird mit Vertrauen freigegeben.", (z) => { z.echt += 5; }],
        ["GA4 als einzige Zahl, damit es keine zwei Wahrheiten gibt", 0, "Beim nächsten technischen Fehler steht die Kampagne wieder auf der Kippe.", (z) => { z.echt -= 3; }],
        ["Beide Zahlen nebeneinander zeigen, ohne weitere Erklärung", 1, "Transparent. Ohne Erklärung entsteht aber jedes Mal dieselbe Diskussion.", (z) => { z.echt += 1; }]] }],
    lehre: "Fällt eine Zahl plötzlich, prüfe zuerst die Messung: zweite Quelle, Datum der Änderung, Testanfrage. Erst dann über Kampagnen entscheiden.",
    rundum: ["analyse", "recht", "sea"], recht: true
  });

  /* ---------- 10 A/B-Test ---------- */
  FAELLE.push({
    id: "abtest", titel: "Der Test hat schon gewonnen?", branche: "Shop", icon: "shuffle", color: "#4f46e5", haupt: 0,
    kurz: "Nach drei Tagen liegt Variante B vorn. Darf man jetzt aufhören?",
    ausgang: "Ein Modeshop testet einen neuen Kaufknopf. Nach drei Tagen zeigt das Tool „95 % sicher, B gewinnt“. Der Chef will sofort umstellen. Du kennst die Zahlen und hast keinen Testplan gefunden.",
    tabelle: { titel: "Zwischenstand nach 3 Tagen", spalten: ["Variante", "Besucher", "Käufe", "Conversion Rate"], zeilen: [
      ["A (alt)", "3.600", "90", pz(90, 3600)], ["B (neu)", "3.600", "119", pz(119, 3600)]] },
    balken: { titel: "Käufe nach 3 Tagen", werte: [["A", 90], ["B", 119]] },
    z: { tage: 3, nA: 3600, kA: 90, nB: 3600, kB: 119, cr: 0.025, bes: 72000 },
    kpis: (z) => { const a = teil(z.kA, z.nA), b = teil(z.kB, z.nB); const q = teil(z.kA + z.kB, z.nA + z.nB), se = Math.sqrt(q * (1 - q) * (1 / z.nA + 1 / z.nB)); const zw = Math.abs(b - a) / se;
      return [["Käufe im Monat", R(z.bes * z.cr), "n", 1], ["Testtage", z.tage, "n", 0], ["Rate A", a, "x2", 0], ["Rate B", b, "x2", 0], ["Vorsprung B (relativ)", b / a - 1, "p", 0], ["p-Wert (zweiseitig)", pWert(zw), "p3", 0]]; },
    schritte: [
      { id: "s1", titel: "Stoppen?", frage: "Der Chef will B sofort ausrollen. Was sagst du?", lage: "Wer täglich nachsieht und beim ersten „signifikant“ stoppt, findet viel öfter Zufallssieger als die versprochenen 5 %.", o: [
        ["Weiterlaufen lassen und jetzt die nötige Stichprobe ausrechnen", 2, "Für 2,5 % Ausgangswert und 20 % relative Verbesserung (Power 80 %, Niveau 5 %) braucht es rund 16.800 Besucher je Variante, also 14 Tage.", () => {}, "s2"],
        ["Sofort ausrollen, denn das Tool zeigt ja 95 Prozent Sicherheit", 0, "B ist nun für alle aktiv, ein Vergleich fehlt. Nach zwei Wochen ist der Vorsprung in den Monatszahlen nicht zu sehen.", (z) => { z.cr = 0.0249; }, "s1x"],
        ["Noch bis Sonntag laufen lassen und dann endgültig entscheiden", 1, "Eine volle Woche ist besser als drei Tage, aber immer noch kein Plan. Der Vorsprung schmilzt bereits.", (z) => { z.tage = 7; z.nA = 8400; z.kA = 210; z.nB = 8400; z.kB = 237; }, "s2"]] },
      { id: "s1x", x: 1, titel: "Wo ist das Plus geblieben?", frage: "Der Chef fragt, wo der Zuwachs bleibt. Was tust du?", lage: "Ohne Kontrollgruppe lassen sich Saison, Werbung und Knopf nicht trennen.", o: [
        ["Den Test sauber neu aufsetzen, mit fester Dauer und Stichprobe", 2, "Zwei Wochen Verlust, aber jetzt bekommst du eine belastbare Antwort.", (z) => { z.tage = 3; }, "s2"],
        ["Mit dem Vormonat vergleichen und den Unterschied ausrechnen", 1, "Besser als Gefühl. Im Vormonat lief aber ein Schlussverkauf, der Vergleich hinkt.", () => {}, "s2"],
        ["Gleich noch Farbe und Überschrift ändern, um nachzuhelfen", 0, "Drei Änderungen auf einmal, keine Kontrollgruppe. Einen Grund für Veränderungen findest du so nicht. Die neue Überschrift schadet sogar.", (z) => { z.cr *= 0.98; }, "s2"]] },
      { id: "s2", titel: "Testplan", frage: "Wie legst du den Test fest?", lage: "Mittwochs kaufen andere Menschen als samstags. Im Schnitt kommen 1.200 Besucher je Variante und Tag.", o: [
        ["14 volle Tage, eine Hauptkennzahl, kein Stopp bei Zwischenwerten", 2, "Nach 14 Tagen: A 420 von 16.800, B 445 von 16.800. Der Vorsprung schrumpft von 32,2 (Tag 3) auf 6,0 % und ist nicht signifikant. B war ein früher Zufallssieger.", (z) => { z.tage = 14; z.nA = 16800; z.kA = 420; z.nB = 16800; z.kB = 445; }, "s3"],
        ["So lange testen, bis B einmal mit 95 Prozent Sicherheit vorne liegt", 0, "Das ist Testen bis zum Wunschergebnis. Irgendwann liegt B zufällig vorn, hier nach zehn Tagen.", (z) => { z.tage = 10; z.nA = 12000; z.kA = 296; z.nB = 12000; z.kB = 346; }, "s2x"],
        ["Sieben volle Tage testen und danach mit den Zahlen entscheiden", 1, "Ein ganzer Wochenzyklus ist gut. Für einen so kleinen Effekt reichen 8.400 Besucher je Variante nicht. Immerhin: keine Signifikanz behauptet.", (z) => { z.tage = 7; z.nA = 8400; z.kA = 210; z.nB = 8400; z.kB = 237; }, "s3"]] },
      { id: "s2x", x: 1, titel: "Signifikant, aber wie?", frage: "Das Tool zeigt B als Sieger. Glaubst du der Zahl?", lage: "Du hast zehnmal nachgesehen und beim ersten Treffer gestoppt.", o: [
        ["Nein, die Stichprobe voll machen und erst am Ende auswerten", 2, "Nach 14 Tagen ist der Vorsprung wieder klein und nicht signifikant.", (z) => { z.tage = 14; z.nA = 16800; z.kA = 420; z.nB = 16800; z.kB = 445; }, "s3"],
        ["Ja, 95 Prozent sind 95 Prozent, also B als Sieger festhalten", 0, "Der p-Wert gilt nur bei vorher festgelegter Auswertung. Mehrfaches Nachsehen entwertet ihn. B verankert sich als „bewiesen“.", (z) => { z.cr *= 0.995; }, "s3"],
        ["Vielleicht, B nur der Hälfte zeigen und noch eine Woche messen", 1, "Vernünftiger als ausrollen, weil A als Vergleich bleibt. Der Plan fehlt aber immer noch.", (z) => { z.tage = 17; z.nA = 20400; z.kA = 510; z.nB = 20400; z.kB = 543; }, "s3"]] },
      { id: "s3", titel: "Ergebnis deuten", frage: "Kein klarer Unterschied. Was machst du daraus?", lage: "Beim Knopf ging es nur um Farbe und Rundung. In Sitzungsaufzeichnungen suchen viele die Größentabelle.", o: [
        ["Als „nicht nachweisbar“ festhalten und eine größere Idee testen", 2, "Ein Ergebnis ohne Sieger ist trotzdem ein Ergebnis. Kleine Änderungen brauchen riesige Stichproben, große Ideen weniger.", (z) => { z.cr *= 1.01; }],
        ["Nach Untergruppen suchen, bis irgendwo ein Sieger auftaucht", 0, "Bei 20 Gruppen ist im Schnitt eine „signifikant“, auch wenn gar nichts dran ist. B läuft jetzt für iPad-Nutzer, ohne Nutzen.", (z) => { z.cr *= 0.995; }],
        ["B übernehmen, weil es schöner ist und zumindest nicht schadet", 1, "Als Designentscheidung vertretbar, solange niemand einen Umsatzgewinn behauptet.", (z) => { z.cr *= 1.002; }]] },
      { id: "s4", titel: "Nächste Hypothese", frage: "Was testest du als Nächstes?", lage: "Jede dritte Rücksendung nennt „passt nicht“. Die Größentabelle ist zwei Klicks entfernt.", o: [
        ["„Größenhilfe am Produkt senkt Unsicherheit, Käufe steigen“", 2, "Eine Hypothese mit Grund, Änderung und Kennzahl. Der Test zeigt nach 14 Tagen 420 gegen 504 Käufe bei je 16.800 Besuchern: plus 20 %, klar signifikant.", (z) => { z.cr *= 1.2; z.tage = 14; z.nA = 16800; z.kA = 420; z.nB = 16800; z.kB = 504; }, "s5"],
        ["„Ein grüner statt blauer Knopf wirkt frischer, Käufe steigen“", 0, "Wieder ein Detail ohne Bezug zu einem echten Problem. Kein Unterschied messbar.", (z) => { z.tage = 14; z.nA = 16800; z.kA = 420; z.nB = 16800; z.kB = 418; }, "s5"],
        ["„Mehr Kundenfotos machen die Mode nahbarer, Käufe steigen“", 1, "Plausibel, aber weniger nah am beobachteten Problem. Plus 8 %, nicht sicher nachweisbar.", (z) => { z.cr *= 1.06; z.tage = 14; z.nA = 16800; z.kA = 420; z.nB = 16800; z.kB = 454; }, "s5"]] },
      { id: "s5", titel: "Dem Chef antworten", frage: "Der Chef will künftig schneller entscheiden. Was schlägst du vor?", lage: "Es gibt Ideen für zwölf Tests, aber Besucher nur für etwa zwei im Monat.", o: [
        ["Vorlage mit Hypothese, Kennzahl, Dauer und Regel zum Stopp", 2, "Vor dem Start ist klar, wann entschieden wird. Die zwölf Ideen werden nach Wirkung und Aufwand sortiert.", (z) => { z.cr *= 1.03; }],
        ["Alle zwölf Tests gleichzeitig auf denselben Seiten starten", 0, "Die Tests beeinflussen sich gegenseitig, jede Gruppe wird winzig. Am Ende weißt du nichts.", (z) => { z.cr *= 0.97; }],
        ["Wenige Tests machen und Offensichtliches direkt umsetzen", 1, "Vernünftig bei wenig Verkehr. Klare Fehler muss man nicht testen. Eine Vorlage fehlt aber noch.", (z) => { z.cr *= 1.015; }]] }],
    lehre: "Stichprobe, Dauer und Hauptkennzahl stehen vor dem Start fest. Wer beim ersten „signifikant“ stoppt, sammelt Zufallssieger.",
    rundum: ["analyse", "shop", "website"]
  });

  /* ---------- 11 KI-Urteil ---------- */
  FAELLE.push({
    id: "ki-urteil", titel: "Das Urteil, das es nicht gibt", branche: "Kanzlei", icon: "bulb", color: "#9333ea", haupt: 0,
    kurz: "Der KI-Text klingt perfekt. Eine Quelle ist frei erfunden.",
    ausgang: "Für den Blog der Kanzlei hat ein KI-Tool einen Artikel zur Kündigung in der Probezeit geschrieben. Er soll morgen online gehen. Er nennt acht Fundstellen, auch ein Gerichtsurteil mit Aktenzeichen. Was du noch nicht weißt: Drei Angaben sind falsch oder veraltet.",
    tabelle: { titel: "Fundstellen im Entwurf", spalten: ["Art", "Anzahl", "Geprüft"], zeilen: [["Gerichtsurteile", "3", "0"], ["Paragrafen", "4", "0"], ["Statistik", "1", "0"], ["Summe", "8", "0"]] },
    balken: { titel: "Fundstellen nach Art", werte: [["Gerichtsurteile", 3], ["Paragrafen", 4], ["Statistik", 1]] },
    z: { gep: 0, feh: 3, std: 2, vert: 50 },
    kpis: (z) => [["Vertrauen der Kanzlei (0 bis 100)", Math.max(0, Math.min(100, z.vert)), "n", 1], ["Falsche Angaben im Text", z.feh, "n", -1], ["Geprüfte Fundstellen", z.gep, "n", 1], ["Anteil geprüft", z.gep / 8, "p0", 1], ["Arbeitszeit", z.std, "h", 0]],
    schritte: [
      { id: "s1", titel: "Vor der Veröffentlichung", frage: "Wie prüfst du den Entwurf?", lage: "Ein Aktenzeichen kommt dir ungewöhnlich vor. Das Sekretariat drängt.", o: [
        ["Jede Fundstelle in Primärquellen öffnen, beginnend mit Urteilen", 2, "Ein Urteil ist in keiner amtlichen Datenbank zu finden. Die KI hat Gericht, Datum und Aktenzeichen plausibel erfunden.", (z) => { z.gep = 8; z.feh = 0; z.std += 2; z.vert += 8; }, "s2"],
        ["Die KI fragen, ob wirklich alle Quellen stimmen und echt sind", 0, "Sie antwortet: „Ja, alle Quellen sind geprüft.“ Das ist erzeugter Text, keine Prüfung. Der Artikel geht mit drei Fehlern online.", (z) => { z.vert -= 15; z.std += 1; }, "s1x"],
        ["Stichprobe: Zwei Fundstellen öffnen und den Rest übernehmen", 1, "Eine veraltete Angabe findest du. Das erfundene Urteil war nicht in der Stichprobe und bleibt stehen.", (z) => { z.gep = 2; z.feh = 2; z.std += 1; }, "s1y"]] },
      { id: "s1x", x: 1, titel: "Eine Leserin schreibt", frage: "Eine Kollegin findet das Urteil nicht und fragt nach. Was jetzt?", lage: "Der Artikel ist seit zwei Tagen online und wurde im Newsletter verlinkt.", o: [
        ["Artikel sofort offline nehmen und die Anwältin informieren", 2, "Schnell und offen. Fachleute entscheiden über die Korrektur. Das begrenzt den Schaden.", (z) => { z.vert += 12; z.feh = 0; z.gep = 8; z.std += 4; }, "s2"],
        ["Nur den Satz mit dem Urteil still aus dem Artikel löschen", 1, "Der schlimmste Fehler ist weg. Zwei weitere bleiben, und das stille Löschen wirkt unehrlich.", (z) => { z.vert -= 2; z.feh = 2; z.std += 1; }, "s2"],
        ["Antworten, dass das Urteil nicht öffentlich verfügbar sei", 0, "Damit wird aus einem Fehler eine unwahre Behauptung. Das schadet der Kanzlei mehr als das Urteil selbst.", (z) => { z.vert -= 20; z.std += 1; }, "s2"]] },
      { id: "s1y", x: 1, titel: "Ein Zweifel bleibt", frage: "Die Suche nach dem Aktenzeichen bringt nichts. Was tust du?", lage: "Der Artikel ist noch nicht veröffentlicht. Morgen früh ist der Termin.", o: [
        ["Termin verschieben und alle acht Fundstellen nacheinander prüfen", 2, "Ein Tag später, dafür sauber. Das Urteil existiert nicht, eine weitere Angabe war veraltet.", (z) => { z.gep = 8; z.feh = 0; z.std += 2; z.vert += 5; }, "s2"],
        ["Das Urteil streichen, den Rest des Artikels pünktlich bringen", 1, "Das Schlimmste ist verhindert. Eine falsche Angabe steckt aber noch in einem ungeprüften Absatz.", (z) => { z.gep = 3; z.feh = 1; z.std += 1; }, "s2"],
        ["„Nach ständiger Rechtsprechung“ schreiben und Zeichen weglassen", 0, "Ohne Beleg ist das noch schlechter prüfbar. Die Aussage bleibt möglicherweise falsch.", (z) => { z.feh = 2; z.vert -= 8; }, "s2"]] },
      { id: "s2", titel: "Wer gibt frei?", frage: "Wie geht es mit der fachlichen Prüfung weiter?", lage: "Du bist im Marketing. Rechtliche Aussagen kannst du nicht abschließend beurteilen.", o: [
        ["Anwältin bekommt den Text mit Quellenliste und offenen Fragen", 2, "Sie findet in kurzer Zeit die heiklen Stellen, weil du gut vorbereitet hast.", (z) => { z.feh = Math.max(0, z.feh - 2); z.vert += 12; z.std += 1; }],
        ["Anwältin bekommt nur den fertigen Text mit Bitte um Freigabe", 1, "Sie liest quer und gibt frei. Ohne Quellenliste ist eine gründliche Prüfung schwer.", (z) => { z.feh = Math.max(0, z.feh - 1); z.vert += 3; z.std += 1; }],
        ["Ein zweites KI-Tool soll den Text prüfen und dann freigeben", 0, "Das kann Hinweise geben, aber keine Fachprüfung ersetzen. Auch das zweite Tool kann Dinge erfinden.", (z) => { z.vert -= 8; z.std += 1; }]] },
      { id: "s3", titel: "Arbeitsweise", frage: "Wie nutzt ihr KI künftig für Fachartikel?", lage: "Ganz ohne KI wäre die Redaktion zu langsam, sagt der Chef.", o: [
        ["Quellen selbst sammeln und KI nur mit diesem Material schreiben", 2, "Das senkt das Risiko deutlich, weil der Text an geprüften Quellen hängt. Geprüft wird am Ende trotzdem.", (z) => { z.vert += 12; z.std += 1; }],
        ["KI alles schreiben lassen, aber Quellenangaben streng verlangen", 0, "Genau so ist das erfundene Urteil entstanden. Wer Quellen verlangt, bekommt welche, auch erfundene.", (z) => { z.vert -= 6; }],
        ["KI nur noch für Gliederung, Überschriften und Kürzungen nutzen", 1, "Sehr sicher, aber ihr verschenkt Zeit beim Entwurf aus geprüftem Material.", (z) => { z.vert += 8; z.std += 2; }]] },
      { id: "s4", titel: "Vertraulichkeit", frage: "Eine Kollegin will ein echtes Kündigungsschreiben ins Tool laden. Und?", lage: "Es enthält Namen und Gehalt einer Mandantin. Das Tool ist ein kostenloses Konto.", o: [
        ["Nicht hochladen, einen erfundenen Beispielfall formulieren lassen", 2, "Mandatsdaten gehören nicht in ein freies Tool. Für den Artikel reicht ein ausgedachter Fall völlig.", (z) => { z.vert += 10; }],
        ["Erst den Namen schwärzen und das Schreiben danach hochladen", 1, "Besser als roh. Gehalt, Firma und Datum können die Person aber erkennbar machen. Vorher mit der Kanzlei klären.", (z) => { z.vert -= 2; }],
        ["Hochladen, aber den Chatverlauf direkt danach wieder löschen", 0, "Die Übertragung ist passiert, das Löschen macht sie nicht ungeschehen. Für Berufsgeheimnisse besonders heikel.", (z) => { z.vert -= 15; }]] },
      { id: "s5", titel: "Regeln", frage: "Was schreibst du in die Redaktionsregeln?", lage: "Nächsten Monat kommen zwei neue Leute ins Team.", o: [
        ["Prüfliste: Primärquelle öffnen, Datum notieren, Fachfreigabe", 2, "Kurz, prüfbar, für alle gleich. So hängt die Qualität nicht an einzelnen Personen.", (z) => { z.vert += 8; z.feh = Math.max(0, z.feh - 1); }],
        ["Hinweis: KI-Texte bitte immer noch einmal aufmerksam lesen", 1, "Gut gemeint. Ein erfundenes Urteil erkennt man durch Lesen aber nicht.", (z) => { z.vert += 2; }],
        ["Verbot: Im ganzen Team darf niemand mehr KI-Tools benutzen", 0, "Verbote führen oft zu heimlicher Nutzung mit privaten Konten. Damit wird es unsicherer.", (z) => { z.vert -= 4; z.std += 2; }]] }],
    lehre: "KI erzeugt plausible Sätze, keine geprüften Tatsachen. Jede Fundstelle in der Primärquelle öffnen, Fachfreigabe einholen, keine Mandatsdaten eingeben.",
    rundum: ["ki", "recht", "content"], recht: true
  });

  /* ---------- 12 Scope Creep ---------- */
  FAELLE.push({
    id: "scope", titel: "Nur noch eine Kleinigkeit", branche: "Dienstleister", icon: "table", color: "#15803d", haupt: 0,
    kurz: "Festpreis vereinbart, der Kunde wünscht immer mehr.",
    ausgang: "Du baust als Freelancer eine Website zum Festpreis von 4.800 €. Geplant waren 60 Stunden. 40 sind schon weg, und die Seite ist erst zur Hälfte fertig. Drei Extrawünsche hast du nebenbei erledigt.",
    tabelle: { titel: "Projektstand", spalten: ["Posten", "Geplant", "Bisher"], zeilen: [["Konzept und Design", "20 Std.", "20 Std."], ["Umsetzung", "30 Std.", "10 Std."], ["Test und Übergabe", "10 Std.", "0 Std."], ["Extrawünsche", "0 Std.", "10 Std."], ["Summe", "60 Std.", "40 Std."]] },
    balken: { titel: "Stunden bisher", werte: [["Konzept und Design", 20], ["Umsetzung", 10], ["Extrawünsche", 10]] },
    z: { geld: 4800, std: 40, rest: 30, zuf: 70, reich: 0 },
    kpis: (z) => { const h = R(z.std + z.rest); return [["Erlös je Stunde", z.geld / h, "e2", 1], ["Honorar", z.geld, "e", 1], ["Stunden am Ende (Prognose)", h, "n", -1], ["Davon noch offen", R(z.rest), "n", -1], ["Zufriedenheit Kunde (0 bis 100)", Math.max(0, Math.min(100, R(z.zuf))), "n", 1]]; },
    schritte: [
      { id: "s1", titel: "Der nächste Wunsch", frage: "Der Kunde mailt: „Könnten Sie noch schnell einen Mitgliederbereich einbauen?“", lage: "Aufwand etwa 20 Stunden. Im Angebot steht davon nichts. Geplanter Satz: 4.800 € ÷ 60 Std. = 80 €.", o: [
        ["Freundlich einordnen und ein Zusatzangebot über 1.600 € schicken", 2, "20 Stunden × 80 € = 1.600 €. Der Kunde sieht, was der Wunsch kostet, und entscheidet selbst. Er nimmt an.", (z) => { z.geld += 1600; z.rest += 20; z.zuf += 3; }, "s2"],
        ["Zusagen und kostenlos einbauen, damit die Stimmung gut bleibt", 0, "20 Stunden ohne Honorar. Der Kunde freut sich und lernt: Fragen kostet nichts. Zwei weitere Wünsche folgen.", (z) => { z.rest += 24; z.zuf += 5; }, "s1x"],
        ["Absagen und auf den Vertrag verweisen, ohne weitere Erklärung", 1, "Deine Zeit ist geschützt. Der Ton kostet Vertrauen und dir entgeht ein bezahlter Auftrag.", (z) => { z.zuf -= 15; }, "s2"]] },
      { id: "s1x", x: 1, titel: "Es werden mehr", frage: "Nun kommen „ein Logo“ und „ein paar Texte“ dazu. Was machst du?", lage: "Du arbeitest schon abends. Der Fertigstellungstermin wackelt.", o: [
        ["Gespräch suchen: Stand zeigen und ab jetzt alles einzeln anbieten", 2, "Unangenehm, aber fair. Die Texte bestellt der Kunde für 400 € (5 Std.), das Logo lässt er weg.", (z) => { z.geld += 400; z.rest += 5; z.zuf -= 3; }, "s2"],
        ["Das Logo absagen, die Texte aber noch einmal nebenbei machen", 1, "Eine halbe Grenze. Fünf weitere Stunden gehen auf dich.", (z) => { z.rest += 5; }, "s2"],
        ["Alles annehmen und die Stunden später irgendwie wieder einsparen", 0, "Eingespart wird beim Testen. Das rächt sich bei der Übergabe.", (z) => { z.rest += 14; z.zuf -= 2; }, "s2"]] },
      { id: "s2", titel: "Klarheit schaffen", frage: "Wie verhinderst du weitere Missverständnisse?", lage: "Im Angebot steht nur „moderne Website mit allen nötigen Funktionen“.", o: [
        ["Umfang schriftlich nachreichen und Punkt für Punkt bestätigen lassen", 2, "Seitenliste, Funktionen, zwei Korrekturrunden, was nicht dazugehört. Ab jetzt gibt es einen gemeinsamen Maßstab.", (z) => { z.zuf += 4; z.reich = 1; }],
        ["Umfang am Telefon besprechen und darauf vertrauen, dass es passt", 1, "Das klärt manches. Ohne Protokoll erinnert sich jeder anders.", (z) => { z.rest += 3; z.zuf += 2; }],
        ["Umfang nicht ansprechen, um die Beziehung nicht zu belasten", 0, "Die Unklarheit wächst weiter und wird am Ende teurer.", (z) => { z.rest += 8; z.zuf -= 2; }]] },
      { id: "s3", titel: "Korrekturschleifen", frage: "Der Kunde schickt die vierte Änderung am Design. Was tust du?", lage: "Jede Runde kostet etwa vier Stunden, weil die Wünsche einzeln per Chat kommen.", o: [
        ["Rückmeldungen sammeln lassen, eine Person entscheidet, zwei Runden", 2, "Gebündelt wird aus vielen kleinen Änderungen eine klare Liste. Die vierte Runde bietest du für 240 € an (3 Std.).", (z) => { z.rest += 3; z.geld += 240; z.zuf += 2; }],
        ["Änderungen direkt umsetzen, jeweils gleich nach jeder Nachricht", 0, "Du wirst ständig unterbrochen, und Änderungen heben sich gegenseitig auf.", (z) => { z.rest += 12; z.zuf -= 3; }],
        ["Änderungen noch dieses eine Mal machen und danach abrechnen", 1, "Ein Entgegenkommen mit Ansage. Das ist vertretbar, kostet aber vier Stunden.", (z) => { z.rest += 4; z.zuf += 4; }]] },
      { id: "s4", titel: "Der Termin", frage: "Der Start in zwei Wochen ist nicht mehr zu schaffen. Was schlägst du vor?", lage: "Magisches Dreieck: Zeit, Kosten und Umfang hängen zusammen.", o: [
        ["Kernseiten pünktlich starten, der Rest folgt zwei Wochen später", 2, "Der Umfang wird geteilt, Termin und Qualität bleiben. Der Kunde hat früh etwas in der Hand.", (z) => { z.zuf += 8; z.rest -= 2; }],
        ["Den ganzen Termin um drei Wochen verschieben und früh Bescheid geben", 1, "Ehrlich und planbar. Für den Kunden ist es trotzdem eine Enttäuschung.", (z) => { z.zuf -= 5; }],
        ["Termin halten und beim Testen sparen, das merkt erstmal niemand", 0, "Fehler nach dem Start kosten mehr Zeit als das Testen und treffen die Besucher.", (z) => { z.rest += 10; z.zuf -= 12; }]] },
      { id: "s5", titel: "Abschluss", frage: "Die Website steht. Wie beendest du das Projekt?", lage: "Nach dem letzten Projekt kamen noch monatelang kleine Fragen.", o: [
        ["Abnahme, kurze Schulung und ein Wartungspaket für 480 € anbieten", 2, "Klares Ende und ein neuer Anfang: Das Paket umfasst fünf Stunden im ersten Vierteljahr für 480 €.", (z) => { z.rest += 5; z.geld += 480; z.zuf += 6; }],
        ["Zugangsdaten schicken und für Fragen einfach erreichbar bleiben", 0, "Ohne Abnahme gibt es kein Ende. Es folgen acht Stunden kleiner Hilfen ohne Honorar.", (z) => { z.rest += 8; z.zuf += 2; }],
        ["Schriftliche Abnahme einholen und danach nach Aufwand abrechnen", 1, "Sauber beendet. Ein Paket wäre für beide Seiten planbarer gewesen.", (z) => { z.rest += 1; z.zuf -= 1; }]] }],
    lehre: "Extrawünsche sind normal. Entscheidend ist, dass Umfang und Korrekturrunden schriftlich feststehen und jede Änderung einen Preis oder einen Tausch bekommt.",
    rundum: ["projekt", "strategie", "website"], recht: true
  });

  /* ---------- 13 KI-Suche ---------- */
  FAELLE.push({
    id: "ki-suche", titel: "Die KI antwortet, niemand klickt", branche: "Kanzlei", icon: "sparkle", color: "#0e7490", haupt: 0,
    kurz: "Mehr Impressionen, 40 % weniger Klicks. Was ist jetzt sinnvoll?",
    ausgang: "Die Ratgeber der Kanzlei werden bei Google öfter gezeigt als früher, aber seltener angeklickt. Über vielen Ergebnissen steht eine KI-Antwort. Die Leistungsseiten verlieren deutlich weniger.",
    tabelle: { titel: "Search Console im Vergleich", spalten: ["Bereich", "Impressionen vorher", "jetzt", "Klicks vorher", "jetzt", "CTR jetzt"], zeilen: [
      ["Ratgeber", "80.000", "92.000", "2.400", "1.380", pz(1380, 92000)], ["Leistungen", "10.000", "10.000", "300", "240", pz(240, 10000)], ["Summe", "90.000", "102.000", "2.700", "1.620", pz(1620, 102000)]] },
    balken: { titel: "Klicks vorher und jetzt", werte: [["Ratgeber vorher", 2400], ["Ratgeber jetzt", 1380], ["Leistungen vorher", 300], ["Leistungen jetzt", 240]] },
    z: { rk: 1380, lk: 240, ra: 0.004, la: 0.08, nen: 3 },
    kpis: (z) => { const r = R(z.rk), l = R(z.lk), a = R(r * z.ra), b = R(l * z.la); return [["Anfragen im Monat", a + b, "n", 1], ["Klicks Ratgeber", r, "n", 0], ["Klicks Leistungen", l, "n", 1], ["Anfragen über Ratgeber", a, "n", 1], ["Anfragen über Leistungen", b, "n", 1], ["Nennungen in 20 KI-Testfragen", z.nen, "n", 1]]; },
    schritte: [
      { id: "s1", titel: "Lage einschätzen", frage: "Der Chef ruft „SEO ist tot“. Wie gehst du vor?", lage: "Anfragen kamen vorher 34 im Monat, jetzt sind es 25: 6 über Ratgeber, 19 über Leistungen.", o: [
        ["Nach Absicht trennen: Welche Suchen verlieren, welche bringen Anfragen?", 2, "Einfache Wissensfragen verlieren stark, Suchen mit Beratungsabsicht weniger. Rund drei Viertel der Anfragen kommen über Leistungen.", () => {}, "s2"],
        ["Das Blog einstellen und das gesamte Budget zu Anzeigen verschieben", 0, "Damit fehlen Vertrauen und Verlinkung für die Leistungsseiten. Auch in KI-Antworten taucht die Kanzlei kaum noch auf.", (z) => { z.rk *= 0.6; z.lk *= 0.92; z.nen = 1; }, "s1x"],
        ["Dreimal so viele Ratgeber veröffentlichen, um Klicks aufzuholen", 0, "Mehr Antworten auf Fragen, die die KI schon beantwortet. Die Klicks steigen kaum, die Pflege der guten Seiten bleibt liegen.", (z) => { z.rk *= 1.05; z.lk *= 0.94; z.la *= 0.97; }, "s1x"]] },
      { id: "s1x", x: 1, titel: "Nach drei Monaten", frage: "Die Anfragen sinken. Wie steuerst du um?", lage: "In der Search Console lassen sich Suchanfragen nach Seiten und Absicht sortieren.", o: [
        ["Suchen nach Absicht ordnen und die wertvollen zuerst pflegen", 2, "Der Überblick fehlte. Jetzt geht die Arbeit dorthin, wo Anfragen entstehen.", (z) => { z.lk = Math.max(z.lk, 234); }, "s2"],
        ["Sichtbarkeit bei jeder Suchanfrage messen und das Mittel melden", 1, "Immerhin ein Überblick. Der Mittelwert mischt aber wertvolle und wertlose Suchen.", () => {}, "s2"],
        ["KI-Systeme per robots.txt vollständig von der Website sperren", 0, "Das kann man bewusst entscheiden. Wer genannt werden will, schneidet sich damit ab. Auf die Google-Suche hat es keinen positiven Effekt.", (z) => { z.nen = 0; z.rk *= 0.97; }, "s2"]] },
      { id: "s2", titel: "Leistungsseiten", frage: "Was machst du mit den Seiten, die Anfragen bringen?", lage: "Wer „Aufhebungsvertrag prüfen lassen“ sucht, will jemanden beauftragen. Das kann eine KI-Antwort nicht ersetzen.", o: [
        ["Ablauf, Kostenrahmen, Ansprechperson und Bewertungen ergänzen", 2, "Das beantwortet die Fragen vor der Entscheidung. Conversion Rate und Klicks steigen.", (z) => { z.la *= 1.25; z.lk *= 1.15; }],
        ["Überschriften mit mehr Orten und Keywords vollständig ausstatten", 0, "Kaum lesbar, kein neuer Nutzen. Massenhafte Ortsseiten können sogar als Doorway Pages gelten.", (z) => { z.la *= 0.96; }],
        ["Ein Kontaktformular in jeden Absatz der Leistungsseiten setzen", 1, "Kürzere Wege helfen ein wenig, zu viele Formulare stören. Offene Fragen bleiben.", (z) => { z.la *= 1.08; }]] },
      { id: "s3", titel: "Ratgeber", frage: "Wie entwickelst du die Ratgeber weiter?", lage: "„Wie lang ist die Kündigungsfrist?“ beantwortet die KI komplett. „Was tun bei Aufhebungsvertrag unter Druck?“ nicht.", o: [
        ["Klare Antwort vorn, dann eigene Fälle, Muster und Entscheidungshilfe", 2, "Der kurze Block ist zitierfähig, das Eigene gibt einen Grund zum Klicken. Wer klickt, ist näher an der Anfrage.", (z) => { z.rk *= 1.1; z.ra *= 1.8; z.nen += 4; }],
        ["Antworten verstecken, damit man für die Lösung klicken muss", 0, "Schlecht für Menschen, und zitiert wird dann eine andere Quelle.", (z) => { z.rk *= 0.85; z.nen = Math.max(0, z.nen - 2); }],
        ["Alle Ratgeber mit aktuellem Datum und neuem Einstieg versehen", 1, "Frische hilft nur, wenn sich inhaltlich etwas ändert. Etwas Pflege ist besser als keine.", (z) => { z.rk *= 1.03; z.ra *= 1.1; z.nen += 1; }]] },
      { id: "s4", titel: "In KI-Antworten genannt werden", frage: "Wie stärkst du die Chance, als Quelle genannt zu werden?", lage: "Du testest jeden Monat dieselben 20 Fragen in mehreren KI-Systemen. Antworten schwanken, nimm sie als Trend.", o: [
        ["Autorenprofile, Primärquellen und Erwähnungen auf Fachseiten", 2, "Vertrauen und Bekanntheit außerhalb der eigenen Seite. Keine Garantie, aber es hilft auch menschlichen Lesern.", (z) => { z.nen += 4; z.la *= 1.08; z.lk *= 1.08; }],
        ["Eine llms.txt anlegen und sich voll auf ihre Wirkung verlassen", 1, "Schadet nicht und ist schnell gemacht. Eine Wirkung ist bisher nicht belegt, als einzige Maßnahme zu wenig.", () => {}],
        ["Viele Texte per KI erzeugen, damit man überall als Quelle vorkommt", 0, "Austauschbare Texte geben keinen Grund, zitiert zu werden. Massentexte können gegen Spam-Richtlinien verstoßen.", (z) => { z.nen = Math.max(0, z.nen - 1); z.rk *= 0.93; z.lk *= 0.96; }]] },
      { id: "s5", titel: "Messen", frage: "Welche Zahlen zeigst du dem Chef künftig?", lage: "Klicks allein zeigen nicht mehr, ob Sichtbarkeit wirkt.", o: [
        ["Anfragen, Markensuchen und Nennungen, dazu Klicks nach Absicht", 2, "Auch wer in einer KI-Antwort von euch liest und später den Namen sucht, wird sichtbar. Das Budget fließt zu den Leistungen.", (z) => { z.lk *= 1.12; }],
        ["Nur Klicks und Impressionen, damit die Reihe vergleichbar bleibt", 0, "Die Reihe zeigt weiter bergab, obwohl die Anfragen stabil sein können. Gekürzt wird an der falschen Stelle.", (z) => { z.rk *= 0.95; z.lk *= 0.95; }],
        ["Nur die Anfragen, denn am Ende zählt allein das Ergebnis", 1, "Das Ziel stimmt. Ohne Zwischenwerte weißt du aber nicht, wo du nachbessern musst.", (z) => { z.lk *= 1.03; }]] }],
    lehre: "Nicht jeder verlorene Klick war wertvoll. Trenne nach Absicht, stärke Seiten mit Anfragen und biete etwas, das eine KI-Antwort nicht ersetzt.",
    rundum: ["geo", "seo", "content"]
  });

  /* ---------- Ablauf ---------- */

  const fallVon = (id) => FAELLE.find((f) => f.id === id);
  const schrittVon = (f, id) => f.schritte.find((s) => s.id === id);

  /* Nächster Schritt: ausdrücklich genannt oder der folgende ohne x. null = Ende. */
  function naechster(f, s, opt) {
    if (opt[4]) return opt[4];
    const rest = f.schritte.slice(f.schritte.indexOf(s) + 1).find((n) => !n.x);
    return rest ? rest.id : null;
  }

  /* Höchstens sechs Entscheidungen: Wer zwei Umwege braucht, hat für den letzten Schritt keine Zeit mehr. */
  const MAX = 6;

  /* Spielt einen Weg ab. Ungültige Einträge (z. B. nach einem Update) schneiden ihn ab. */
  function spiele(f, weg) {
    let z = { ...f.z };
    let id = f.schritte[0].id;
    const stationen = [];
    for (const w of weg) {
      const s = id && schrittVon(f, id);
      const opt = s && w && w.s === id ? s.o[w.o] : null;
      if (!opt) break;
      const vorher = f.kpis(z);
      z = { ...z };
      opt[3](z);
      stationen.push({ s, o: w.o, opt, grund: String(w.g || ""), vorher, nachher: f.kpis(z), z });
      id = naechster(f, s, opt);
      if (stationen.length >= MAX) break;
    }
    return { z, stationen, offen: stationen.length >= MAX ? null : id, knapp: Boolean(id && stationen.length >= MAX) };
  }

  const alleCache = {};
  function alleWege(f) {
    if (alleCache[f.id]) return alleCache[f.id];
    const fertig = [];
    const lauf = (id, z, weg) => {
      if (!id || weg.length >= MAX) {
        fertig.push({ weg, wert: f.kpis(z)[f.haupt][1], guete: guete(f, weg) });
        return;
      }
      const s = schrittVon(f, id);
      s.o.forEach((opt, o) => {
        const neu = { ...z };
        opt[3](neu);
        lauf(naechster(f, s, opt), neu, [...weg, { s: id, o }]);
      });
    };
    lauf(f.schritte[0].id, f.z, []);
    const besser = f.kpis(f.z)[f.haupt][3] < 0 ? -1 : 1;
    fertig.sort((a, b) => b.guete - a.guete || (b.wert - a.wert) * besser);
    const werte = fertig.map((w) => w.wert * besser);
    return (alleCache[f.id] = { best: fertig[0], max: Math.max(...werte), min: Math.min(...werte), besser, anzahl: fertig.length, fertig });
  }

  const guete = (f, weg) => weg.reduce((sum, w) => sum + schrittVon(f, w.s).o[w.o][1], 0) / (2 * weg.length);

  /* Halb Ergebnis, halb Güte der Entscheidungen: sonst gälten lauter vertretbare Wege als schwach. */
  function stufe(f, wert, weg) {
    const a = alleWege(f);
    const anteil = a.max === a.min ? 1 : (wert * a.besser - a.min) / (a.max - a.min);
    const mix = (anteil + guete(f, weg)) / 2;
    return mix >= 0.7 ? 2 : mix >= 0.3 ? 1 : 0;
  }

  /* ---------- Speicher ---------- */

  const KEY = "lernapp-faelle";
  function speicher() {
    const s = loadJSON(KEY, {});
    return s && typeof s === "object" && !Array.isArray(s) && s.faelle && typeof s.faelle === "object" ? s : { faelle: {} };
  }
  function standVon(id) {
    const f = speicher().faelle[id];
    const st = f && typeof f === "object" ? f : {};
    const weg = (w) => (Array.isArray(w) ? w : []);
    const saat = Number.isFinite(st.saat) ? st.saat : Math.floor(Math.random() * 1e9);
    return { ...st, weg: weg(st.weg), vergleich: weg(st.vergleich), saat, entwurf: st.entwurf && typeof st.entwurf === "object" ? st.entwurf : {} };
  }
  function speichern(id, stand) {
    const s = speicher();
    s.faelle[id] = stand;
    saveJSON(KEY, s);
  }

  /* Reihenfolge der Antworten: je Durchgang anders, innerhalb eines Durchgangs fest. */
  function reihenfolge(saat, s) {
    let h = saat >>> 0;
    for (const c of s.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    const r = () => {
      h = (h + 0x6d2b79f5) >>> 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const idx = s.o.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i -= 1) {
      const j = Math.floor(r() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  }

  /* ---------- Bausteine ---------- */

  const URTEIL = [["Keine gute Wahl", "schwach"], ["Vertretbar", "mittel"], ["Gute Wahl", "gut"]];
  const ERGEBNIS = [["Da geht noch viel", "schwach"], ["Ordentlich gelöst", "mittel"], ["Stark gelöst", "gut"]];
  const wert = (k) => FMT[k[2]](k[1]);
  const marke = ([text, cls]) => `<span class="fa-marke is-${cls}">${text}</span>`;

  /* Verglichen wird, was man sieht: gleich gerundete Werte gelten als unverändert. */
  function richtung(neu, alt) {
    if (wert(neu) === wert(alt)) return "gleich";
    if (!neu[3] || wert(neu) === "–" || wert(alt) === "–") return "neutral";
    return (neu[1] - alt[1]) * neu[3] > 0 ? "gut" : "schwach";
  }

  function kpiHtml(kpis, alt) {
    return `<dl class="fa-kpis">${kpis
      .map((k, i) => {
        const r = alt ? richtung(k, alt[i]) : "gleich";
        const pfeil = r === "gleich" ? "" : k[1] > alt[i][1] ? "▲" : "▼";
        const sinn = r === "gut" ? "besser" : r === "schwach" ? "schlechter" : "";
        return `<div class="fa-kpi is-${r}"><dt>${esc(k[0])}</dt><dd>${wert(k)}</dd>${
          alt ? `<small>${r === "gleich" ? "unverändert" : `${pfeil} vorher ${wert(alt[i])}${sinn ? `<span class="fa-sinn">${sinn}</span>` : ""}`}</small>` : ""
        }</div>`;
      })
      .join("")}</dl>`;
  }

  function tabelleHtml(t) {
    return `<figure class="fa-figur"><figcaption>${esc(t.titel)}</figcaption><div class="fa-scroll" tabindex="0"><table class="fa-tabelle">
      <thead><tr>${t.spalten.map((s) => `<th scope="col">${esc(s)}</th>`).join("")}</tr></thead>
      <tbody>${t.zeilen
        .map((r) => `<tr${r[0] === "Summe" ? ' class="is-summe"' : ""}>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`)
        .join("")}</tbody></table></div></figure>`;
  }

  /* Balken: [Name, Zahl, Anzeigetext?, Klasse?]. Negative Werte wachsen von der Nulllinie nach links. */
  function balkenHtml(b) {
    const max = Math.max(0, ...b.werte.map((w) => w[1]));
    const min = Math.min(0, ...b.werte.map((w) => w[1]));
    const breite = max - min || 1;
    const p = (v) => Math.round((v / breite) * 1000) / 10;
    return `<figure class="fa-figur"><figcaption>${esc(b.titel)}</figcaption><ul class="fa-balken">${b.werte
      .map(([n, v, text, cls]) => `<li><span class="fa-balken-name">${esc(n)}</span><span class="fa-balken-wert">${esc(text || num(v) + (b.einheit || ""))}</span>
        <span class="fa-balken-spur" aria-hidden="true"><i class="${cls ? `is-${cls}` : ""}${v < 0 ? " is-minus" : ""}" style="margin-left:${p(v < 0 ? v - min : -min)}%;width:${p(Math.abs(v))}%"></i></span></li>`)
      .join("")}</ul></figure>`;
  }

  const ausgangHtml = (f) => `<p class="fa-text">${esc(f.ausgang)}</p>${tabelleHtml(f.tabelle)}${balkenHtml(f.balken)}`;

  function hinweisHtml(f) {
    return `<p class="fa-hinweis">Firma, Personen und Zahlen sind ausgedacht. Die Folgen sind ein vereinfachtes Modell, echte Ergebnisse weichen ab.${
      f.recht ? " Rechtliche Hinweise dienen nur der Orientierung und sind keine Rechtsberatung." : ""}</p>`;
  }

  function fortschrittHtml(n, gesamt) {
    return `<div class="fa-fortschritt" role="img" aria-label="Entscheidung ${n} von etwa ${gesamt}">${Array.from({ length: gesamt }, (_, i) => `<i class="${i < n - 1 ? "is-voll" : i === n - 1 ? "is-jetzt" : ""}"></i>`).join("")}</div>`;
  }

  /* Wie viele Entscheidungen es mit dem kürzesten Rest noch werden. */
  function restSchritte(f, id) {
    let n = 0;
    while (id) {
      const s = schrittVon(f, id);
      n += 1;
      id = naechster(f, s, s.o.find((o) => o[1] === 2));
    }
    return n;
  }

  /* ---------- Ansichten ---------- */

  const FARBE = "#4f46e5";

  function status(f) {
    const st = speicher().faelle[f.id];
    const p = spiele(f, st && Array.isArray(st.weg) ? st.weg : []);
    const laeuft = p.stationen.length > 0 && (p.offen || (st && st.zeigt));
    return { geloest: Boolean(st && st.mal), laeuft, n: p.stationen.length, best: st && st.best };
  }

  function uebersicht() {
    const status1 = FAELLE.map((f) => [f, status(f)]);
    const fertig = status1.filter(([, s]) => s.geloest).length;
    return {
      title: "Fallstudien", back: "#/", crumbs: [{ label: "Fallstudien" }],
      html: `${pageHead({ eyebrow: "Anwenden", title: "Fallstudien", color: FARBE, text: `${FAELLE.length} Fälle aus Kanzlei, Shop und Dienstleistung. Du entscheidest, die Zahlen reagieren. Jeder Fall dauert etwa 5 bis 10 Minuten.` })}
        <p class="fa-zaehler">${fertig} von ${FAELLE.length} Fällen durchgespielt</p>
        <div class="tile-grid">${status1
          .map(([f, s]) => tile({ href: `#/faelle/${f.id}`, title: f.titel, text: f.kurz, iconName: f.icon, color: f.color,
            meta: `${f.branche} · ${s.laeuft ? `läuft, ${plural(s.n, "Entscheidung", "Entscheidungen")} getroffen` : s.geloest ? `durchgespielt: ${ERGEBNIS[s.best || 0][0]}` : "neu"}` }))
          .join("")}</div>
        <p class="fa-hinweis">Alle Firmen und Zahlen sind ausgedacht. Rechtliche Hinweise sind keine Rechtsberatung.</p>`
    };
  }

  function fallAnsicht(f) {
    return {
      title: f.titel, back: "#/faelle", crumbs: [{ label: "Fallstudien", href: "#/faelle" }, { label: f.titel }],
      html: `<div class="fa" style="--c:${f.color}"></div>`,
      mount(root) {
        const el = root.querySelector(".fa");
        let st = standVon(f.id);
        let p = spiele(f, st.weg);
        st.weg = st.weg.slice(0, p.stationen.length);
        let seite = st.seite === "spiel" || st.weg.length ? "spiel" : "start";
        let wahl = null;

        const sichern = () => speichern(f.id, st);
        const zeichnen = (fokus) => {
          p = spiele(f, st.weg);
          el.innerHTML = seite === "start" ? startHtml() : st.zeigt && p.stationen.length ? folgeHtml() : p.offen ? frageHtml() : endeHtml();
          if (!fokus) return;
          window.scrollTo(0, 0);
          const h = el.querySelector("h1, h2");
          if (h) {
            h.tabIndex = -1;
            h.focus({ preventScroll: true });
          }
        };

        const startHtml = () => `
          ${pageHead({ eyebrow: `Fallstudie · ${f.branche}`, title: esc(f.titel), text: esc(f.kurz), color: f.color })}
          <section class="card fa-karte"><h2>Ausgangslage</h2>${ausgangHtml(f)}</section>
          ${hinweisHtml(f)}
          <div class="fa-knoepfe"><button class="btn btn-primary" type="button" data-fa="los">Fall starten ${icon("arrowRight")}</button>
          ${st.ende ? `<button class="btn btn-soft" type="button" data-fa="letztes">Letzte Auswertung</button>` : ""}</div>`;

        const kopf = (n, gesamt, titel) => `<header class="fa-kopf"><p class="eyebrow">${esc(f.titel)} · Entscheidung ${n}</p><h1>${esc(titel)}</h1>${fortschrittHtml(n, gesamt)}</header>`;
        const lageKarte = () => `<details class="card fa-falte"><summary>Ausgangslage noch einmal ansehen</summary>${ausgangHtml(f)}</details>`;

        const frageHtml = () => {
          const s = schrittVon(f, p.offen);
          const n = p.stationen.length;
          const e = st.entwurf.s === s.id ? st.entwurf : {};
          wahl = Number.isInteger(e.o) && s.o[e.o] ? e.o : null;
          return `${kopf(n + 1, Math.min(MAX, n + restSchritte(f, s.id)), s.titel)}
            <section class="card fa-karte"><h2 class="fa-klein">Stand jetzt</h2>${kpiHtml(f.kpis(p.z))}<p class="fa-text">${esc(s.lage)}</p></section>
            ${n ? lageKarte() : ""}
            <section class="card fa-karte">
              <fieldset class="fa-wahl"><legend>${esc(s.frage)}</legend>
              ${reihenfolge(st.saat, s).map((i) => `<label class="fa-option${wahl === i ? " is-an" : ""}"><input type="radio" name="faWahl" value="${i}"${wahl === i ? " checked" : ""}><span>${esc(s.o[i][0])}</span></label>`).join("")}</fieldset>
              <label class="fa-grund"><span>Warum? <small>freiwillig</small></span><textarea rows="2" maxlength="600" placeholder="Auf welche Zahl oder Beobachtung stützt du dich?">${esc(e.g || "")}</textarea></label>
              <div class="fa-knoepfe"><button class="btn btn-primary" type="button" data-fa="pruefen"${wahl === null ? " disabled" : ""}>Entscheiden</button>
              <button class="btn btn-ghost" type="button" data-fa="zurueck">${icon("arrowLeft")} ${n ? "Letzte Entscheidung" : "Ausgangslage"}</button></div>
            </section>${hinweisHtml(f)}`;
        };

        const folgeHtml = () => {
          const n = p.stationen.length;
          const x = p.stationen[n - 1];
          const vorZ = n > 1 ? p.stationen[n - 2].z : f.z;
          const andere = reihenfolge(st.saat, x.s).filter((i) => i !== x.o);
          return `${kopf(n, Math.min(MAX, n + restSchritte(f, p.offen)), "Die Folge")}
            <section class="card fa-karte fa-folge is-${URTEIL[x.opt[1]][1]}">
              ${marke(URTEIL[x.opt[1]])}
              <p class="fa-deine"><small>Deine Entscheidung</small>${esc(x.opt[0])}</p>
              ${x.grund ? `<p class="fa-deine"><small>Deine Begründung</small>${esc(x.grund)}</p>` : ""}
              <p class="fa-text">${esc(x.opt[2])}</p>
              <h2 class="fa-klein">So ändern sich die Zahlen</h2>${kpiHtml(x.nachher, x.vorher)}
            </section>
            <div class="fa-knoepfe"><button class="btn btn-primary" type="button" data-fa="weiter">${p.offen ? "Weiter" : "Zur Auswertung"} ${icon("arrowRight")}</button>
            <button class="btn btn-soft" type="button" data-fa="nochmal">Anders entscheiden</button></div>
            <h2 class="fa-klein fa-abstand">Was wäre, wenn …</h2>
            ${andere.map((i) => {
              const o = x.s.o[i];
              const z = { ...vorZ };
              o[3](z);
              return `<details class="card fa-falte"><summary>${esc(o[0])}</summary>${marke(URTEIL[o[1]])}<p class="fa-text">${esc(o[2])}</p>${kpiHtml(f.kpis(z), x.vorher)}</details>`;
            }).join("")}`;
        };

        const endeHtml = () => {
          const start = f.kpis(f.z);
          const ende = f.kpis(p.z);
          const h = ende[f.haupt];
          const s = stufe(f, h[1], st.weg);
          const best = spiele(f, alleWege(f).best.weg);
          const bestKpis = f.kpis(best.z);
          const gut = p.stationen.filter((x) => x.opt[1] === 2).length;
          const v = st.vergleich.length ? spiele(f, st.vergleich) : null;
          const zeigV = v && !v.offen && JSON.stringify(v.stationen.map((x) => [x.s.id, x.o])) !== JSON.stringify(p.stationen.map((x) => [x.s.id, x.o]));
          const vKpis = zeigV ? f.kpis(v.z) : null;
          const gleich = JSON.stringify(best.stationen.map((x) => [x.s.id, x.o])) === JSON.stringify(p.stationen.map((x) => [x.s.id, x.o]));
          return `${pageHead({ eyebrow: `Auswertung · ${f.branche}`, title: esc(f.titel), color: f.color })}
            <section class="card fa-karte fa-folge is-${ERGEBNIS[s][1]}">${marke(ERGEBNIS[s])}
              <p class="fa-text">${gut} von ${plural(p.stationen.length, "Entscheidung war", "Entscheidungen waren")} die beste Wahl. ${esc(h[0])}: vorher ${wert(start[f.haupt])}, jetzt ${wert(h)}.${p.knapp ? " Durch die Umwege blieb keine Zeit mehr für den letzten Schritt." : ""}</p>
              <p class="fa-lehre"><small>Wichtigste Lehre</small>${esc(f.lehre)}</p>
            </section>
            <section class="card fa-karte"><h2>Verlauf</h2>
              ${balkenHtml({ titel: `${h[0]} nach jeder Entscheidung`, werte: [["Start", start[f.haupt][1], wert(start[f.haupt]), "start"], ...p.stationen.map((x, i) => [`${i + 1}. ${x.s.titel}`, x.nachher[f.haupt][1], wert(x.nachher[f.haupt]), URTEIL[x.opt[1]][1]])] })}
              <ol class="fa-verlauf">${p.stationen.map((x, i) => `<li><div>${marke(URTEIL[x.opt[1]])}<strong>${esc(x.s.titel)}</strong></div><p>${esc(x.opt[0])}</p>${x.grund ? `<p class="fa-zitat">Deine Begründung: ${esc(x.grund)}</p>` : ""}
                <details><summary>Folge lesen</summary><p>${esc(x.opt[2])}</p></details>
                <button class="btn btn-ghost fa-ab" type="button" data-fa="ab" data-nr="${i}">Was wäre, wenn? Ab hier neu</button></li>`).join("")}</ol></section>
            <section class="card fa-karte"><h2>Zahlen im Vergleich</h2>
              ${tabelleHtml({ titel: zeigV ? "Dieser, voriger und bester Weg" : "Dein Weg und der beste Weg", spalten: ["Kennzahl", "Start", zeigV ? "Dieser" : "Deiner", ...(zeigV ? ["Voriger"] : []), "Bester"],
                zeilen: ende.map((k, i) => [k[0], wert(start[i]), wert(k), ...(zeigV ? [wert(vKpis[i])] : []), wert(bestKpis[i])]) })}</section>
            <section class="card fa-karte"><h2>Bester Weg</h2>${gleich ? `<p class="fa-text">Das ist genau dein Weg.</p>` : ""}
              <details class="fa-best"${gleich ? "" : " open"}><summary>Alle Schritte</summary><ol>${best.stationen.map((x) => `<li><strong>${esc(x.s.titel)}:</strong> ${esc(x.opt[0])}</li>`).join("")}</ol></details></section>
            <section class="card fa-karte"><h2>Hier weiterlesen</h2><div class="chips fa-links">${f.rundum.map((id) => {
              const b = (window.LERN_RUNDUM || []).find((r) => r.id === id);
              return b ? `<a class="chip" href="#/rundum/${id}">${esc(b.titel)}</a>` : "";
            }).join("")}</div></section>
            <div class="fa-knoepfe">${wegKnopf()}<button class="btn ${wegModul() ? "btn-soft" : "btn-primary"}" type="button" data-fa="neu">${icon("shuffle")} Noch einmal spielen</button><a class="btn btn-soft" href="#/faelle">Andere Fälle</a></div>${hinweisHtml(f)}`;
        };

        const abschliessen = () => {
          const s = stufe(f, f.kpis(p.z)[f.haupt][1], st.weg);
          st.mal = (Number(st.mal) || 0) + 1;
          if (st.erst === undefined) st.erst = s;
          st.best = Math.max(Number(st.best) || 0, s);
          st.ende = st.weg.slice();
          st.zuletzt = todayStr();
        };

        const merken = () => {
          if (!p.offen && st.weg.length) st.vergleich = st.weg.slice();
        };

        el.addEventListener("input", (event) => {
          if (event.target.matches("input[name=faWahl]")) {
            wahl = Number(event.target.value);
            el.querySelectorAll(".fa-option").forEach((l) => l.classList.toggle("is-an", l.contains(event.target)));
            el.querySelector("[data-fa=pruefen]").disabled = false;
          }
          if (!p.offen) return;
          const text = el.querySelector(".fa-grund textarea");
          st.entwurf = { s: p.offen, o: wahl, g: text ? text.value : "" };
          sichern();
        });

        el.addEventListener("click", (event) => {
          const b = event.target.closest("[data-fa]");
          if (!b) return;
          const a = b.dataset.fa;
          if (a === "los") {
            seite = st.seite = "spiel";
          } else if (a === "letztes") {
            st.weg = st.ende.slice();
            st.zeigt = false;
            seite = st.seite = "spiel";
          } else if (a === "pruefen") {
            if (wahl === null) return;
            st.weg = [...st.weg, { s: p.offen, o: wahl, g: el.querySelector(".fa-grund textarea").value.trim().slice(0, 600) }];
            st.zeigt = true;
            st.entwurf = {};
          } else if (a === "weiter") {
            st.zeigt = false;
            if (!p.offen) abschliessen();
          } else if (a === "nochmal" || (a === "zurueck" && st.weg.length)) {
            const w = st.weg[st.weg.length - 1];
            if (a === "nochmal") {
              st.weg = st.weg.slice(0, -1);
              st.entwurf = { s: w.s, o: w.o, g: w.g || "" };
              st.zeigt = false;
            } else st.zeigt = true;
          } else if (a === "zurueck") {
            seite = st.seite = "start";
          } else if (a === "ab") {
            merken();
            const w = st.weg[Number(b.dataset.nr)];
            st.weg = st.weg.slice(0, Number(b.dataset.nr));
            st.entwurf = { s: w.s, o: w.o, g: w.g || "" };
          } else if (a === "neu") {
            merken();
            st.weg = [];
            st.entwurf = {};
            st.zeigt = false;
            st.saat = Math.floor(Math.random() * 1e9);
            seite = st.seite = "start";
          }
          sichern();
          zeichnen(true);
        });

        zeichnen(false);
      }
    };
  }

  window.LERN_PLUGINS.push({
    id: "faelle",
    route: "faelle",
    uebung: (id) => {
      const f = fallVon(id);
      const s = f && status(f);
      return f ? { titel: f.titel, href: `#/faelle/${f.id}`, fertig: s.geloest, begonnen: s.geloest || s.laeuft } : null;
    },
    view: (teile) => {
      if (!teile[0]) return uebersicht();
      const f = fallVon(teile[0]);
      return f ? fallAnsicht(f) : null;
    },
    home: () => {
      const liste = FAELLE.map((f) => [f, status(f)]);
      const offen = liste.find(([, s]) => s.laeuft);
      const fertig = liste.filter(([, s]) => s.geloest).length;
      return { href: offen ? `#/faelle/${offen[0].id}` : "#/faelle", title: "Fallstudien", iconName: "target", color: FARBE,
        text: offen ? `Weiter bei: ${offen[0].titel}` : "Zahlen lesen, entscheiden, Folgen sehen.", meta: `${fertig} von ${FAELLE.length} durchgespielt` };
    },
    rundum: (b) => {
      const passend = FAELLE.filter((f) => f.rundum.includes(b.id));
      return passend.length ? `<section class="fa-rundum"><h2 class="section-title">Fallstudien dazu</h2><div class="tile-grid">${passend
        .map((f) => tile({ href: `#/faelle/${f.id}`, title: f.titel, text: f.kurz, meta: f.branche, iconName: f.icon, color: f.color })).join("")}</div></section>` : "";
    },
    suche: (matches) => FAELLE.filter((f) => matches(`Fallstudie ${f.titel} ${f.kurz} ${f.ausgang} ${f.lehre} ${f.branche} ${f.schritte.map((s) => `${s.titel} ${s.frage}`).join(" ")}`))
      .map((f) => ({ titel: f.titel, text: f.kurz, href: `#/faelle/${f.id}`, quelle: `Fallstudie · ${f.branche}`, color: f.color }))
  });
})();
