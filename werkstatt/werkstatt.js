/* Praxis-Werkstatt: Muster ansehen, Lücken füllen, allein machen.
   Teil 1 = Aufgaben (reiner Text, kein HTML), Teil 2 = Darstellung.

   Aufgabe: id, titel, icon, gruppe, bereiche (Rundum-IDs), min, kurz, muster/neu (Fälle), teile, check, achte, pruefe?
   Fall: { art, titel, text, fakten? }
   Teil: { id, t, h?, spalten?, zeilen, m, w, n, l }
     ohne spalten: zeilen = [[Label, Hilfe, Optionen]], m/n = [Text], l = [Zeile]
     mit spalten:  zeilen = [Label], spalten = [[Label, Hilfe, Optionen]], m/n = [[Text]], l = ["Zeile.Spalte"]
     min = Pflichtzeilen (Standard: alle). w = Warum je Zeile.
   Optionen: max (Zeichen), typ "zahl" | "wahl" | "datum", o (Auswahl), frei (kein Pflichtfeld), kurz (einzeilig) */
"use strict";
(() => {
const KURZ = { kurz: true };
const ZAHL = { typ: "zahl", kurz: true };
const AUFGABEN = [
/* ------------------------------------------------------------------ */
{
  id: "smart-ziel", titel: "SMART-Ziel formulieren", icon: "target", gruppe: "strategie", bereiche: ["strategie", "projekt", "analyse"], min: 15,
  kurz: "Aus „mehr Anmeldungen“ wird ein Ziel, das man prüfen kann.",
  muster: { art: "Shop", titel: "Kaffeerösterei mit Online-Shop", text: "Die Chefin sagt: „Wir brauchen mehr Newsletter-Anmeldungen.“ Heute ist der 1. März 2027.", fakten: ["Aktuell 80 bestätigte Anmeldungen pro Monat", "Abonnenten bestellen häufiger als andere Kunden", "Budget: 6 Stunden pro Woche, kein Werbegeld"] },
  neu: { art: "Kanzlei", titel: "Kanzlei für Arbeitsrecht", text: "Der Inhaber sagt: „Über die Website sollen mehr Anfragen kommen.“ Heute ist der 1. September 2027.", fakten: ["Aktuell 20 Anfragen pro Monat über das Kontaktformular", "Davon passen 12 zum Fachgebiet", "Die Kanzlei schafft höchstens 30 Anfragen pro Monat", "Zeit: ein Arbeitstag pro Woche"] },
  teile: [
    { id: "b", t: "Die fünf Bausteine", zeilen: [
      ["S: Was genau soll sich ändern?", "Eine Kennzahl, ein Ort, eine Zielgruppe"], ["M: Ausgangswert", "Nur die Zahl", ZAHL], ["M: Zielwert", "Nur die Zahl", ZAHL], ["M: Veränderung in Prozent", "(Ziel − Ausgang) ÷ Ausgang × 100", ZAHL],
      ["A: Warum ist das erreichbar?", "Welche Hebel und wie viel Zeit gibt es?"], ["R: Wofür lohnt es sich?", "Verbindung zum Geschäftsziel"], ["T: Bis wann?", "", { typ: "datum" }]],
      m: ["Bestätigte Newsletter-Anmeldungen (Double-Opt-in) pro Monat über den Online-Shop", "80", "120", "50", "Anmeldefeld bisher nur im Fußbereich. Neu: Feld auf Produktseiten und nach dem Kauf, dazu ein Brühguide als Lead Magnet. Machbar mit 6 Stunden pro Woche.", "Abonnenten bestellen häufiger. Mehr Abonnenten sollen den Wiederkauf stärken.", "2027-08-31"],
      w: ["„Bestätigt“ ist wichtig: Wer den Link in der Mail nicht klickt, ist kein Abonnent. So zählen alle dasselbe.", "Ohne Ausgangswert weiß am Ende niemand, ob sich etwas bewegt hat.", "Eine Zahl statt „mehr“. Das Ziel gilt pro Monat, genau wie der Ausgangswert.", "(120 − 80) ÷ 80 × 100 = 50 %. Die Prozentzahl hilft beim Einschätzen: ehrgeizig oder unrealistisch?", "„Erreichbar“ heißt begründet, nicht geraten. Hier stehen konkrete Hebel und die verfügbare Zeit.", "Viele Anmeldungen allein sind kein Erfolg. Der Bezug zum Wiederkauf zeigt, warum das Ziel wichtig ist.", "Ein Datum statt „bald“. Sechs Monate reichen zum Umsetzen und Nachmessen."],
      n: ["Passende Anfragen zum Arbeitsrecht pro Monat über das Kontaktformular der Website", "12", "18", "50", "Es gibt noch Kapazität. Hebel: eigene Leistungsseiten für Kündigung und Aufhebungsvertrag, kürzeres Formular. Dafür ist ein Arbeitstag pro Woche da.", "Passende Anfragen können zu Mandaten werden. Unpassende kosten nur Zeit.", "2028-02-29"], l: [1, 3, 4] },
    { id: "s", t: "Alles zusammen", zeilen: [["Das Ziel in einem Satz", "Wer es liest, braucht keine Rückfrage"], ["So wird gemessen", "Werkzeug und Rhythmus"], ["Gegenkennzahl", "Was darf dabei nicht schlechter werden?"]],
      m: ["Bis zum 31. August 2027 steigern wir die bestätigten Newsletter-Anmeldungen über den Online-Shop von 80 auf 120 pro Monat.", "Zahl der bestätigten Anmeldungen im Newsletter-Tool, am ersten Werktag jedes Monats", "Abmelderate pro Versand bleibt auf dem bisherigen Stand"],
      w: ["Reihenfolge: Frist, Kennzahl, Ort, von, auf, Zeitraum. Alles Nötige steht in einem Satz.", "Werkzeug und Termin stehen fest. So vergleicht man jeden Monat gleich.", "Schützt vor Scheinerfolgen: Mit einem Gewinnspiel ließen sich viele Adressen sammeln, die sich sofort wieder abmelden."],
      n: ["Bis zum 29. Februar 2028 steigern wir die passenden Anfragen zum Arbeitsrecht über das Kontaktformular von 12 auf 18 pro Monat.", "Formularanfragen zählen und im Sekretariat als passend oder unpassend markieren, Auswertung am ersten Werktag des Monats", "Gesamtzahl bleibt unter 30 pro Monat und die Antwortzeit wird nicht länger"], l: [0, 2] }],
  check: ["Es gibt genau eine Hauptkennzahl.", "Ausgangs- und Zielwert meinen denselben Zeitraum (zum Beispiel pro Monat).", "Es steht ein konkretes Datum da.", "Ich habe begründet, warum das Ziel erreichbar ist.", "Der Zielwert passt zur Kapazität.", "Eine fremde Person könnte am Ende Ja oder Nein sagen.", "Die Gegenkennzahl verhindert einen Scheinerfolg."],
  achte: ["Die Musterlösung nimmt passende Anfragen statt aller Anfragen. Beides ist möglich, aber die Wahl sollte begründet sein.", "Die Grenze von 30 Anfragen aus dem Fall taucht als Gegenkennzahl wieder auf.", "Andere Zielwerte sind genauso richtig, wenn sie begründet sind."],
  pruefe: (w, zahl, nah) => {
    const a = zahl(w("b", 1)), z = zahl(w("b", 2)), p = zahl(w("b", 3));
    if (a === null || z === null || p === null || !a) return [];
    const soll = (z - a) / a * 100;
    return [[nah(soll, p), `Veränderung: (${fmt(z)} − ${fmt(a)}) ÷ ${fmt(a)} × 100 = ${fmt(soll)} %`]];
  }
},
{
  id: "persona", titel: "Persona entwickeln", icon: "target", gruppe: "strategie", bereiche: ["strategie", "content", "funnel"], min: 20,
  kurz: "Eine Beispielperson, die bei echten Entscheidungen hilft.",
  muster: { art: "Dienstleister", titel: "Mobile Fahrradwerkstatt", text: "Die Werkstatt repariert Räder vor Ort beim Kunden. Aus 14 Gesprächen und 60 Anfragen (ausgedachtes Beispiel) ist ein Muster erkennbar.", fakten: ["Viele Anfragen abends zwischen 20 und 22 Uhr", "Häufige Frage: „Was kostet das ungefähr?“", "Oft Familien mit Lastenrad, das schwer zu transportieren ist", "Absagen meist wegen langer Wartezeit"] },
  neu: { art: "Kanzlei", titel: "Kanzlei für Mietrecht", text: "Die Kanzlei vertritt vor allem private Vermieter mit ein oder zwei Wohnungen. Das Sekretariat hat Notizen gesammelt (ausgedacht).", fakten: ["Viele vermieten zum ersten Mal und nutzen Vorlagen aus dem Internet", "Häufige Sätze: „Ich will keinen Streit“ und „Was darf ich überhaupt?“", "Kontakt meist erst, wenn der Mieter nicht zahlt", "Angst vor unklaren Kosten"] },
  teile: [
    { id: "p", t: "Die Person", zeilen: [["Name, Alter, Situation", "Nur was für die Entscheidung wichtig ist"], ["Ziel", "Was will sie erreichen?"], ["Problem", "Was hindert sie?"], ["Auslöser", "In welchem Moment beginnt die Suche?"], ["Typischer Satz", "Möglichst ein echter O-Ton, anonym"], ["Einwände", "Was lässt sie zögern?"], ["Wo informiert sie sich?", "Kanäle, Geräte, Uhrzeiten"], ["Entscheidungskriterien", "Woran macht sie die Wahl fest?"]],
      m: ["Jana, 38, zwei Kinder, fährt täglich mit dem Lastenrad zu Kita und Arbeit", "Das Rad soll am nächsten Morgen sicher fahren", "Das Lastenrad passt nicht ins Auto, in der Werkstatt dauert es zwei Wochen", "Die Bremse schleift am Abend, morgen früh müssen die Kinder zur Kita", "„Ich kann das Rad nicht zwei Wochen abgeben.“", "Wird es vor Ort teurer? Kennen die sich mit meinem Modell aus?", "Abends am Handy: Google-Suche, Bewertungen, Elterngruppe im Messenger", "Schneller Termin, ungefährer Preis vorab, Erfahrung mit Lastenrädern"],
      w: ["Lastenrad und Kita erklären das Verhalten. Lieblingsfarbe oder Hobby würden nichts verändern.", "Das Ziel ist ihr Ziel, nicht unseres. „Reparatur kaufen“ wäre die Sicht der Firma.", "Das Problem stammt aus den Absagen: lange Wartezeit und schwieriger Transport.", "Der Auslöser verrät Zeitpunkt, Gerät und Stimmung. Daraus folgt: kurze Seite, am Handy lesbar, Termin sofort sichtbar.", "O-Töne liefern Wörter für Headlines. Deshalb sammeln, nicht erfinden.", "Einwände werden später zu FAQ und Textbausteinen.", "Daraus folgen die Kanäle: lokale Suche und Bewertungen vor Instagram.", "Die Kriterien bestimmen, was auf der Seite oben steht."],
      n: ["Herr und Frau B., um die 50, vermieten zum ersten Mal eine geerbte Wohnung", "Verlässliche Mieteinnahmen und ein ruhiges Verhältnis zum Mieter", "Sie kennen ihre Rechte und Pflichten nicht und haben eine Vertragsvorlage aus dem Internet benutzt", "Der Mieter zahlt den zweiten Monat nicht", "„Wir wollen keinen Streit, aber was dürfen wir überhaupt?“", "Was kostet das? Wird es dadurch erst recht eskalieren?", "Google am Sonntagabend, Bekannte, Eigentümerverein, Bewertungen von Kanzleien", "Verständliche Sprache, klare Auskunft zu Kosten und Ablauf, Erfahrung mit Mietrecht"], l: [2, 3, 5] },
    { id: "f", t: "Was daraus folgt", zeilen: [["Drei Folgen für das Marketing", "Nur Dinge, die wir wegen der Persona anders machen"], ["Woher wissen wir das?", "Quellen nennen, Annahmen kennzeichnen"], ["Das prüfen wir noch", "Offene Annahme und wie wir sie prüfen"]],
      m: ["1. Preisbeispiele auf die Startseite. 2. Termin online buchbar, auch abends. 3. Eigene Seite „Lastenrad-Reparatur“.", "14 Gespräche, 60 Anfragen. Annahme: Die Elterngruppe ist wichtig.", "Bei jeder Buchung fragen: „Wie haben Sie uns gefunden?“"],
      w: ["Der wichtigste Teil. Eine Persona ohne Folgen ist nur ein Steckbrief.", "Trennt Wissen von Vermutung. Das macht die Persona glaubwürdig.", "Personas altern. Eine kleine Frage im Formular hält sie aktuell."],
      n: ["1. Ratgeber „Mieter zahlt nicht: erste Schritte“. 2. Seite zu Ablauf und Kosten. 3. Ruhiger Ton statt Kampfsprache.", "Notizen aus dem Sekretariat. Annahme: Sie suchen am Wochenende.", "In Search Console und Formularzeiten nachsehen, fünf kurze Gespräche führen"], l: [0] }],
  check: ["Jede Angabe hilft bei einer Entscheidung.", "Es ist eine Person, nicht „alle von 18 bis 65“.", "Der Auslöser ist ein konkreter Moment.", "Es gibt echte Einwände.", "Wissen und Annahmen sind getrennt.", "Es stehen drei konkrete Folgen da.", "Es sind keine echten Kunden- oder Mandantendaten enthalten."],
  achte: ["„Kampfsprache vermeiden“ folgt direkt aus dem Satz „Ich will keinen Streit“.", "Der O-Ton stammt aus den Notizen im Fall.", "Andere Namen und Altersangaben sind egal. Entscheidend sind Auslöser, Einwände und Folgen."]
},
{
  id: "positionierung", titel: "Positionierungssatz", icon: "target", gruppe: "strategie", bereiche: ["strategie", "website", "texten"], min: 15,
  kurz: "In einem Satz sagen, für wen man da ist und warum gerade wir.",
  muster: { art: "Shop", titel: "Online-Shop für Pausenbrot-Dosen", text: "Ein kleiner Shop verkauft Edelstahldosen für Schulkinder. Große Händler sind billiger.", fakten: ["Alle Ersatzteile (Dichtung, Verschluss) einzeln lieferbar", "Gravur mit Namen im eigenen Haus", "Eltern ärgern sich über undichte und verlorene Dosen"] },
  neu: { art: "Dienstleister", titel: "IT-Service für Arztpraxen", text: "Ein Team aus vier Leuten betreut Praxen im Umkreis von 40 Kilometern. Große Systemhäuser sind bekannter.", fakten: ["Feste Ansprechperson je Praxis", "Termine außerhalb der Sprechzeiten möglich", "Praxen fürchten Stillstand während der Sprechstunde", "Betreut aktuell 23 Praxen (ausgedacht)"] },
  teile: [
    { id: "b", t: "Die Bausteine", zeilen: [["Für wen?", "Enge, erkennbare Gruppe"], ["Welches Problem?", "In den Worten der Zielgruppe"], ["Was nutzen sie sonst?", "Die echte Alternative, auch „nichts tun“"], ["Was bieten wir?", "Kategorie, sofort verständlich"], ["Welcher Nutzen?", "Was wird für die Person besser?"], ["Was machen wir anders?", "Ein Unterschied, den andere nicht leicht behaupten"], ["Beweis", "Fakt, den man nachprüfen kann"]],
      m: ["Eltern von Grundschulkindern", "Die Dose läuft aus oder geht verloren, also kauft man ständig neu", "Günstige Plastikdosen vom großen Händler", "Edelstahldosen für die Schule", "Eine Dose, die lange hält und wieder nach Hause findet", "Jedes Teil ist einzeln nachbestellbar, der Name ist eingraviert", "Alle Dichtungen und Verschlüsse stehen einzeln im Shop"],
      w: ["„Eltern“ wäre zu breit. Grundschulkinder verlieren Dosen, Teenager brauchen etwas anderes.", "Formuliert, was im Alltag nervt, nicht was dem Produkt fehlt.", "Der Wettbewerb ist die billige Dose. Deshalb muss der Satz erklären, warum mehr Geld sinnvoll ist.", "Die Kategorie muss jeder sofort verstehen. Fantasiebegriffe kosten Aufmerksamkeit.", "Nutzen statt Merkmal: „Edelstahl“ ist ein Merkmal, „hält lange und kommt zurück“ der Nutzen.", "„Gute Qualität“ sagt jeder. Ersatzteile und Gravur sind konkret.", "Der Beweis ist im Shop sichtbar, niemand muss es glauben."],
      n: ["Arztpraxen im Umkreis von 40 Kilometern", "Wenn die Technik ausfällt, steht die Sprechstunde still", "Großes Systemhaus mit wechselnder Hotline oder der Bekannte, der sich auskennt", "IT-Betreuung für Praxen", "Wartung ohne Störung der Sprechstunde und jemand, der die Praxis kennt", "Feste Ansprechperson und Wartung außerhalb der Sprechzeiten", "Betreut derzeit 23 Praxen in der Region (ausgedachte Zahl)"], l: [2, 5] },
    { id: "s", t: "Der Satz", zeilen: [["Positionierungssatz", "Für … mit … sind wir …, das … Anders als … bieten wir …"], ["Kurzfassung für die Website", "Wie man es beim Vorlesen sagen würde", { max: 80 }], ["Gegenprobe", "Könnte ein Wettbewerber denselben Satz schreiben? Was schließt ihn aus?"]],
      m: ["Für Eltern von Grundschulkindern, die ständig Brotdosen nachkaufen, sind wir der Shop für Edelstahldosen, die lange halten und wieder nach Hause finden. Anders als bei günstigen Plastikdosen ist jedes Teil einzeln nachbestellbar und der Name eingraviert.", "Die Brotdose, die lange hält und wieder nach Hause findet.", "Ein großer Händler könnte „lange haltbar“ sagen, aber nicht „jedes Teil einzeln und mit Gravur aus dem eigenen Haus“."],
      w: ["Die Formel ist ein internes Werkzeug. Der Satz darf lang sein, er steht so nicht auf der Website.", "Für außen: kurz, ohne „wir“, mit Nutzen. Höchstens 80 Zeichen, damit es am Handy in zwei Zeilen passt.", "Der Austausch-Test: Passt der Satz auch zum Wettbewerber, ist er noch zu allgemein."],
      n: ["Für Arztpraxen im Umkreis von 40 Kilometern, die keinen Stillstand in der Sprechstunde riskieren wollen, sind wir die IT-Betreuung mit fester Ansprechperson. Anders als große Systemhäuser warten wir außerhalb der Sprechzeiten und kennen jede Praxis persönlich.", "Praxis-IT aus der Region: gewartet, wenn keine Sprechstunde ist.", "Ein großes Systemhaus kann schwer „immer dieselbe Person“ und „außerhalb der Sprechzeiten“ zusagen."], l: [1] }],
  check: ["Die Zielgruppe ist eng genug, um sie zu erkennen.", "Das Problem steht in der Sprache der Zielgruppe.", "Die Alternative ist realistisch.", "Es geht um Nutzen, nicht nur um Merkmale.", "Der Unterschied ist konkret (kein „Qualität“, „Service“, „kompetent“).", "Der Beweis ist nachprüfbar.", "Der Austausch-Test ist bestanden.", "Es gibt keine Allein- oder Spitzenstellung ohne Beleg („die Nr. 1“)."],
  achte: ["Die Musterlösung verspricht keine Ausfallsicherheit. Niemand kann garantieren, dass Technik nie ausfällt.", "Feste Ansprechperson und Termine stammen aus den Fakten, nichts ist dazuerfunden."]
},
{
  id: "journey-map", titel: "Customer-Journey-Map", icon: "journey", gruppe: "strategie", bereiche: ["funnel", "strategie"], min: 30,
  kurz: "Den Weg einer Person aufzeichnen und die größte Lücke finden.",
  muster: { art: "Shop", titel: "Online-Shop für Wanderschuhe", text: "Tom, 45, will im Herbst zum ersten Mal in die Berge. Er hat breite Füße und schon einmal Schuhe zurückgeschickt.", fakten: ["Viele Retouren wegen falscher Größe", "Kundendienst bekommt oft die Frage „Welche Größe?“", "Nach dem Kauf kommt nur die Rechnung"] },
  neu: { art: "Kanzlei", titel: "Kanzlei für Mietrecht", text: "Miriam, 33, Mieterin, bekommt eine Nebenkostenabrechnung mit 900 Euro Nachzahlung. Sie versteht die Posten nicht.", fakten: ["Sie sucht abends am Handy", "Sie hat Angst, dass ein Anwalt mehr kostet als die Nachzahlung", "Die Website der Kanzlei hat eine Leistungsseite, aber nichts zu Kosten oder Ablauf", "Nach dem Mandat meldet sich die Kanzlei nicht mehr"] },
  teile: [
    { id: "r", t: "Rahmen", zeilen: [["Person und Anliegen", "Eine Person, ein Anliegen"], ["Ziel der Person", "Nicht das Ziel der Firma"], ["Woher stammt das Wissen?", "Daten, Gespräche, Annahmen"]],
      m: ["Tom, 45, sucht Wanderschuhe für breite Füße", "Ohne Blasen wandern und nicht wieder zurückschicken", "Retourengründe und Fragen an den Kundendienst. Annahme: Er sieht YouTube-Videos."],
      w: ["Eine Map gilt immer für eine Person mit einem Anliegen. Zwei Personen brauchen zwei Maps.", "Tom will nicht „Schuhe kaufen“, sondern ohne Blasen wandern. Daraus entstehen bessere Inhalte.", "Annahmen müssen als solche erkennbar sein, sonst werden sie zur Wahrheit."],
      n: ["Miriam, 33, Mieterin mit unverständlicher Nebenkostenabrechnung", "Wissen, ob die Nachzahlung stimmt und ob sich Hilfe lohnt", "Angaben aus dem Fall. Annahme: Sie fragt auch Freunde."], l: [1] },
    { id: "j", t: "Die fünf Phasen", spalten: [["Das denkt die Person", "Möglichst wörtlich"], ["Touchpoint", "Wo ist der Kontakt?"], ["Passender Inhalt", "Was hilft genau jetzt?"], ["Hürde", "Wo stockt es?"], ["Messgröße", "Woran sehen wir Fortschritt?"]],
      zeilen: ["Awareness (Bewusstsein)", "Consideration (Abwägung)", "Decision (Entscheidung)", "Retention (Bindung)", "Advocacy (Empfehlung)"],
      m: [["„Welche Schuhe brauche ich für die Berge?“", "Google, YouTube, Freunde", "Ratgeber „Wanderschuhe für Einsteiger“", "Viele Fachbegriffe", "Besucher aus der Suche"],
        ["„Welche passen bei breiten Füßen?“", "Vergleichsseite, Bewertungen, Newsletter", "Größenberater mit Messanleitung", "Angst, wieder falsch zu bestellen", "Nutzung des Größenberaters"],
        ["„Kann ich sie einfach zurückgeben?“", "Produktseite, Warenkorb", "Passform-Hinweis, Retoureninfo, echte Bewertungen", "Unklare Rückgabekosten", "Conversion Rate, Retourenquote"],
        ["„Wie laufe ich sie richtig ein?“", "Mail nach dem Kauf", "Anleitung zum Einlaufen und Pflegen", "Bisher kommt nur die Rechnung", "Öffnungen, Klicks, Wiederkauf"],
        ["„Die passen mir wirklich.“", "Bewertungsmail, Wandergruppe", "Bitte um ehrliche Bewertung mit Frage zur Passform", "Niemand fragt nach", "Zahl der Bewertungen"]],
      w: ["Tom kennt noch kein Produkt. Hier hilft Erklären, ein Rabattcode wäre zu früh.", "Die wichtigste Sorge (Passform) bekommt einen eigenen Inhalt. Er entsteht direkt aus den Fragen an den Kundendienst.", "Kurz vor dem Kauf zählt Sicherheit. Deshalb stehen Retouren und Passform auf der Produktseite, nicht im Kleingedruckten.", "Hier ist die Lücke: Der Kunde wartet und hört nichts. Eine Mail kostet wenig und kann Fehlkäufe und Ärger verringern.", "Um Bewertungen darf man alle bitten, nicht nur Zufriedene. Nie kaufen oder erfinden."],
      n: [["„Stimmt die Abrechnung überhaupt?“", "Google am Handy, KI-Antwort, Freunde", "Ratgeber „Nebenkostenabrechnung verstehen“", "Behördensprache, viele Posten", "Besucher aus der Suche"],
        ["„Lohnt sich ein Anwalt bei 900 Euro?“", "Ratgeber, Website, Bewertungen", "Checkliste zur Abrechnung, Seite zu Kosten und Ablauf", "Angst vor höheren Kosten als der Nachzahlung", "Downloads, Klicks zur Kostenseite"],
        ["„Verstehen die mein Problem?“", "Leistungsseite, Profil, Telefon", "Ablauf in drei Schritten, benötigte Unterlagen, Kontakt", "Keine Angaben zu Kosten und Ablauf", "Anfragen, Abbrüche im Formular"],
        ["„Wie geht es weiter?“", "Mail, Telefon", "Kurze Nachricht zum Stand und zu den nächsten Schritten", "Unklar, wer sich wann meldet", "Rückfragen, Zufriedenheit"],
        ["„Das war verständlich.“", "Abschlussschreiben, Google-Profil", "Bitte um ehrliche Bewertung, freiwillig und ohne Gegenleistung", "Kontakt endet nach dem Mandat", "Neue Bewertungen, Empfehlungen"]],
      l: ["0.2", "1.3", "2.2", "3.0", "4.4"] },
    { id: "e", t: "Entscheidung", zeilen: [["Größte Lücke", "Wo verlieren wir die Person?"], ["Nächste Maßnahme", "Eine Sache, die diese Woche starten kann"]],
      m: ["Consideration: Es fehlt Hilfe bei der Größe. Das verursacht auch die Retouren.", "Messanleitung mit Foto erstellen und auf jeder Schuhseite über der Größenauswahl verlinken"],
      w: ["Eine Map ohne Entscheidung ist Dekoration. Die Lücke wird mit einem Grund aus den Daten belegt.", "Klein, konkret, mit Ort. Alles andere kommt danach."],
      n: ["Consideration: Niemand beantwortet die Kostenfrage. Dort bricht Miriam ab.", "Seite „Ablauf und Kosten im Mietrecht“ anlegen und vom Ratgeber und der Leistungsseite aus verlinken"], l: [0] }],
  check: ["Die Map gilt für eine Person und ein Anliegen.", "Gedanken klingen nach der Person, nicht nach Marketing.", "Auch Touchpoints außerhalb der eigenen Website sind dabei.", "Jede Phase hat einen passenden Inhalt.", "Jede Phase hat eine Messgröße.", "Die Hürden sind konkret.", "Nach dem Kauf geht es weiter.", "Am Ende steht genau eine nächste Maßnahme."],
  achte: ["Ein anderer Schwerpunkt ist möglich, wenn die Begründung aus dem Fall stammt.", "Die Musterlösung verspricht nicht, dass die Nachzahlung wegfällt. Sie erklärt nur Weg und Kosten.", "Auch Freunde und KI-Antworten sind Touchpoints."]
},
{
  id: "funnel", titel: "Funnel mit Inhalten und CTAs", icon: "chart", gruppe: "strategie", bereiche: ["funnel", "content", "analyse"], min: 25,
  kurz: "TOFU, MOFU und BOFU füllen, verbinden und durchrechnen.",
  muster: { art: "Kanzlei", titel: "Kanzlei für Arbeitsrecht", text: "Angebot: Prüfung von Aufhebungsverträgen. Die Zahlen sind ausgedacht.", fakten: ["5.000 Besucher auf den Ratgebern pro Quartal", "200 laden die Checkliste herunter (Leads)", "20 davon fragen einen Termin an"] },
  neu: { art: "Dienstleister", titel: "Malerbetrieb", text: "Angebot: Fassade streichen. Privatkunden im Umkreis von 30 Kilometern. Die Zahlen sind ausgedacht.", fakten: ["8.000 Besucher pro Jahr auf den Ratgebern", "240 laden den Planungsbogen herunter (Leads)", "36 davon beauftragen den Betrieb"] },
  teile: [
    { id: "f", t: "Die Stufen", spalten: [["Suchanfrage oder Frage", "Was sucht die Person?"], ["Inhalt und Format", "Ein konkreter Titel"], ["CTA", "Der nächste kleine Schritt"], ["Kennzahl", "Eine pro Stufe"]], zeilen: ["TOFU: Problem verstehen", "MOFU: Lösung vergleichen", "BOFU: Anbieter wählen", "Danach: Bindung"],
      m: [["was ist ein aufhebungsvertrag", "Ratgeber „Aufhebungsvertrag: Was bedeutet das?“", "Checkliste laden", "Besucher aus der Suche"],
        ["aufhebungsvertrag worauf achten", "Checkliste „10 Punkte vor der Unterschrift“ (PDF)", "Ablauf und Kosten ansehen", "Downloads (Leads)"],
        ["anwalt aufhebungsvertrag prüfen", "Leistungsseite mit Ablauf, Kosten, Kontakt", "Termin anfragen", "Terminanfragen"],
        ["„Und jetzt?“", "Mail mit nächsten Schritten, Newsletter zum Arbeitsrecht", "Newsletter abonnieren", "Anmeldungen, Bewertungen"]],
      w: ["Die Person will verstehen. „Jetzt Anwalt beauftragen“ käme zu früh. Der CTA führt nur eine Stufe weiter.", "Hier wird abgewogen. Die Checkliste hilft wirklich weiter, auch ohne Auftrag.", "Jetzt zählt der Anbieter: Ablauf, Kosten, Ansprechperson. Ein CTA, keine Ablenkung.", "Der Funnel endet nicht beim Auftrag. Für den Newsletter braucht es eine eigene Einwilligung."],
      n: [["wann muss man die fassade streichen", "Ratgeber „Fassade streichen: 7 Anzeichen, dass es Zeit wird“", "Planungsbogen laden", "Besucher aus der Suche"],
        ["fassade streichen kosten qm", "Planungsbogen mit Kostenfaktoren und Farbvergleich (PDF)", "Beispiele und Ablauf ansehen", "Downloads (Leads)"],
        ["malerbetrieb fassade in der nähe", "Leistungsseite mit Fotos eigener Projekte, Ablauf, Kontakt", "Vor-Ort-Termin anfragen", "Anfragen und Aufträge"],
        ["„Wie pflege ich die neue Fassade?“", "Pflegeanleitung nach der Abnahme, Bitte um ehrliche Bewertung", "Bewertung schreiben", "Bewertungen, Empfehlungen"]], l: ["0.2", "1.1", "2.2", "2.3"] },
    { id: "z", t: "Durchrechnen", zeilen: [["Besucher", "Zahl aus dem Fall", ZAHL], ["Leads", "Zahl aus dem Fall", ZAHL], ["Anfragen oder Aufträge", "Zahl aus dem Fall", ZAHL], ["Besucher zu Leads in %", "Leads ÷ Besucher × 100", ZAHL], ["Leads zu Anfragen/Aufträgen in %", "Anfragen ÷ Leads × 100", ZAHL], ["Gesamtquote in %", "Anfragen ÷ Besucher × 100", ZAHL]],
      m: ["5000", "200", "20", "4", "10", "0,4"], w: ["Alle Zahlen müssen denselben Zeitraum haben, hier ein Quartal.", "Lead heißt: Die Person hat Kontaktdaten hinterlassen.", "Hier eine Terminanfrage. Ein Auftrag wäre noch eine Stufe weiter, deshalb klar benennen.", "200 ÷ 5.000 × 100 = 4 %", "20 ÷ 200 × 100 = 10 %", "20 ÷ 5.000 × 100 = 0,4 %. Probe: 4 % von 10 % sind ebenfalls 0,4 %."],
      n: ["8000", "240", "36", "3", "15", "0,45"], l: [3, 4, 5] },
    { id: "e", t: "Folgerung", zeilen: [["Wo zuerst verbessern und warum?", "Vergleichswert nennen, nicht nur die kleinste Zahl"], ["So verbinden wir die Stufen", "Welcher Link, welche Mail führt weiter?"]],
      m: ["Das ist ohne Vergleichswert offen. Wir vergleichen mit dem Vorquartal: Liegt die Downloadquote darunter, zuerst die Checkliste im Ratgeber sichtbarer machen.", "Im Ratgeber nach dem zweiten Absatz ein Kasten zur Checkliste. Auf der letzten Seite der Checkliste der Link zu Ablauf und Kosten."],
      w: ["Ein Download ist leichter als eine Anfrage, deshalb sagen 4 % und 10 % allein wenig. Erst der Vergleich mit eigenen früheren Werten zeigt die undichte Stelle.", "Stufen ohne Verbindung sind nur einzelne Inhalte."],
      n: ["Zuerst mit den Vorjahreswerten vergleichen. Ist die Downloadquote gesunken, den Planungsbogen im Ratgeber früher anbieten.", "Kasten im Ratgeber, im Planungsbogen ein Link zu Projektfotos und zur Anfrage"], l: [1] }],
  check: ["Jeder Inhalt gehört zu genau einer Stufe.", "Jeder CTA ist nur einen Schritt größer als der vorige.", "TOFU verkauft noch nicht.", "BOFU beantwortet Ablauf, Kosten und Vertrauen.", "Jede Stufe hat eine Kennzahl.", "Die Stufen sind miteinander verbunden.", "Die Quoten sind richtig gerechnet und gehören zum selben Zeitraum.", "Nach dem Kauf geht es weiter."],
  achte: ["3 % und 15 % darf man nicht direkt vergleichen. Entscheidend ist der Vergleich mit eigenen früheren Werten.", "Für einen Newsletter nach dem Download braucht es eine eigene, klare Einwilligung.", "Projektfotos nur mit Zustimmung der Eigentümer zeigen."],
  pruefe: (w, zahl, nah) => {
    const [b, l, k, q1, q2, q3] = [0, 1, 2, 3, 4, 5].map((i) => zahl(w("z", i)));
    const r = [];
    if (b && l !== null && q1 !== null) r.push([nah(l / b * 100, q1), `${fmt(l)} ÷ ${fmt(b)} × 100 = ${fmt(l / b * 100)} %`]);
    if (l && k !== null && q2 !== null) r.push([nah(k / l * 100, q2), `${fmt(k)} ÷ ${fmt(l)} × 100 = ${fmt(k / l * 100)} %`]);
    if (b && k !== null && q3 !== null) r.push([nah(k / b * 100, q3), `${fmt(k)} ÷ ${fmt(b)} × 100 = ${fmt(k / b * 100)} %`]);
    return r;
  }
},
/* ------------------------------------------------------------------ */
{
  id: "seo-keywords", titel: "Keyword-Recherche SEO", icon: "search", gruppe: "seo", bereiche: ["seo", "content", "geo"], min: 35,
  kurz: "Vom Seed-Keyword über die Bewertung bis zur Keyword-Map.",
  muster: { art: "Kanzlei", titel: "Kanzlei: Thema Aufhebungsvertrag", text: "Die Kanzlei will zum Aufhebungsvertrag gefunden werden. Die Suchvolumen sind ausgedacht und zeigen nur das Prinzip.", fakten: ["aufhebungsvertrag: 22.000, Konkurrenz hoch", "was ist ein aufhebungsvertrag: 1.600, mittel", "aufhebungsvertrag sperrzeit: 2.900, mittel", "aufhebungsvertrag prüfen lassen: 320, niedrig", "anwalt aufhebungsvertrag: 590, mittel", "aufhebungsvertrag muster kostenlos: 3.600, mittel"] },
  neu: { art: "Shop", titel: "Kaffeerösterei: Thema Espressobohnen", text: "Der Shop verkauft vier Espressosorten, eine davon entkoffeiniert, und will neue Seiten planen. Die Suchvolumen sind ausgedacht.", fakten: ["kaffee: 90.000, hoch", "espressobohnen kaufen: 4.400, hoch", "espressobohnen online bestellen: 480, mittel", "espresso schmeckt sauer: 1.000, niedrig", "espressobohnen entkoffeiniert: 1.300, mittel", "espressomaschine reparieren: 1.900, mittel"] },
  teile: [
    { id: "s", t: "Seed-Keywords", h: "Grundbegriffe in der Sprache der Kunden", min: 4, zeilen: [["Seed 1", "", KURZ], ["Seed 2", "", KURZ], ["Seed 3", "", KURZ], ["Seed 4", "", KURZ], ["Seed 5", "", KURZ]],
      m: ["aufhebungsvertrag", "auflösungsvertrag", "aufhebungsvertrag abfindung", "arbeitsvertrag beenden", "aufhebungsvertrag sperrzeit"],
      w: ["Der Hauptbegriff, so wie ihn die meisten kennen.", "Ein Synonym. Manche kennen nur dieses Wort.", "Das Thema, das viele am meisten interessiert.", "Umschreibung für Menschen, die den Fachbegriff nicht kennen.", "Eine typische Sorge, oft der eigentliche Suchanlass."],
      n: ["espressobohnen", "espresso bohnen", "espresso entkoffeiniert", "espresso zubereiten", "kaffeebohnen für siebträger"], l: [1, 3] },
    { id: "q", t: "Erweitern", zeilen: [["Welche Quellen nutzt du?", "Mindestens drei"], ["Drei gefundene Fragen", "Aus „Weitere Fragen“ oder vom Kundendienst"]],
      m: ["Autocomplete, „Weitere Fragen“, Search Console, Keyword Planner, Fragen aus dem Sekretariat", "Muss ich einen Aufhebungsvertrag sofort unterschreiben? Bekomme ich danach Arbeitslosengeld? Kann ich ihn widerrufen?"],
      w: ["Verschiedene Quellen finden verschiedene Wörter. Die Search Console zeigt, wofür man schon erscheint.", "Fragen werden später zu H2-Überschriften oder eigenen Seiten."],
      n: ["Autocomplete, „Weitere Fragen“, interne Suche im Shop, Search Console, Mails an den Kundendienst", "Warum schmeckt mein Espresso sauer? Welche Bohnen für Siebträger? Wie lange sind Bohnen haltbar?"], l: [0] },
    { id: "b", t: "Bewerten", h: "Wert: 0 = kein Bezug zum Angebot, 3 = passt direkt", spalten: [["Keyword", "", KURZ], ["Suchvolumen", "", ZAHL], ["Intention", "", { typ: "wahl", o: ["Informational", "Commercial", "Transaktional", "Lokal", "Navigational", "Gemischt"] }], ["Wert", "", { typ: "wahl", o: ["0", "1", "2", "3"] }], ["Entscheidung", "", { typ: "wahl", o: ["Zuerst", "Danach", "Später", "Streichen"] }]], zeilen: ["Keyword 1", "Keyword 2", "Keyword 3", "Keyword 4", "Keyword 5", "Keyword 6"],
      m: [["aufhebungsvertrag", "22000", "Gemischt", "2", "Später"], ["was ist ein aufhebungsvertrag", "1600", "Informational", "1", "Danach"], ["aufhebungsvertrag sperrzeit", "2900", "Informational", "2", "Danach"], ["aufhebungsvertrag prüfen lassen", "320", "Transaktional", "3", "Zuerst"], ["anwalt aufhebungsvertrag", "590", "Transaktional", "3", "Zuerst"], ["aufhebungsvertrag muster kostenlos", "3600", "Informational", "0", "Streichen"]],
      w: ["Viel Volumen, aber viele Absichten und starke Konkurrenz. Als Übersichtsseite später sinnvoll.", "Gut für den Ratgeber, führt aber selten direkt zur Anfrage.", "Konkretes Problem mit Bezug zum Angebot. Guter Ratgeber mit Weg zur Leistungsseite.", "Wenig Volumen, klare Absicht, direkter Bezug. 320 passende Suchen sind mehr wert als 22.000 gemischte.", "Sucht schon einen Anbieter. Gleiche Absicht wie „prüfen lassen“, also vermutlich dieselbe Seite.", "Sucht eine Vorlage, kein Mandat. Hohes Volumen ist kein Grund, es zu behalten."],
      n: [["kaffee", "90000", "Gemischt", "1", "Später"], ["espressobohnen kaufen", "4400", "Transaktional", "3", "Zuerst"], ["espressobohnen online bestellen", "480", "Transaktional", "3", "Zuerst"], ["espresso schmeckt sauer", "1000", "Informational", "2", "Danach"], ["espressobohnen entkoffeiniert", "1300", "Transaktional", "3", "Zuerst"], ["espressomaschine reparieren", "1900", "Informational", "0", "Streichen"]], l: ["1.2", "3.3", "3.4", "5.4"] },
    { id: "k", t: "Keyword-Map", h: "Gleiche Absicht gehört auf eine Seite. Jede URL hat ein eigenes Hauptkeyword.", spalten: [["URL", "", KURZ], ["Hauptkeyword", "", KURZ], ["Nebenkeywords", ""], ["Seitentyp", "", { typ: "wahl", o: ["Ratgeber", "Leistungsseite", "Kategorieseite", "Produktseite", "Übersichtsseite"] }]], zeilen: ["Seite 1", "Seite 2", "Seite 3"],
      m: [["/aufhebungsvertrag-pruefen", "aufhebungsvertrag prüfen lassen", "anwalt aufhebungsvertrag", "Leistungsseite"], ["/ratgeber/aufhebungsvertrag-sperrzeit", "aufhebungsvertrag sperrzeit", "aufhebungsvertrag arbeitslosengeld", "Ratgeber"], ["/ratgeber/aufhebungsvertrag", "was ist ein aufhebungsvertrag", "auflösungsvertrag, aufhebungsvertrag widerrufen", "Ratgeber"]],
      w: ["Zwei Keywords, eine Absicht, eine Seite. Zwei fast gleiche Seiten würden sich gegenseitig Konkurrenz machen.", "Eine eigene Frage mit eigener Absicht bekommt eine eigene Seite.", "Antwortet breit und verlinkt auf die beiden anderen. Sprechende URL ohne Umlaute."],
      n: [["/espressobohnen", "espressobohnen kaufen", "espressobohnen online bestellen, espresso bohnen", "Kategorieseite"], ["/espressobohnen/entkoffeiniert", "espressobohnen entkoffeiniert", "espresso ohne koffein", "Produktseite"], ["/ratgeber/espresso-schmeckt-sauer", "espresso schmeckt sauer", "espresso zu sauer was tun, mahlgrad espresso", "Ratgeber"]], l: ["0.2", "1.3", "2.1"] },
    { id: "g", t: "Gegenprobe", zeilen: [["So prüfst du die Intention", "Was schaust du in den Suchergebnissen an?"], ["So misst du den Erfolg", "Werkzeug und Zeitraum"]],
      m: ["Jedes Hauptkeyword googeln: Stehen auf Seite 1 Ratgeber, Leistungsseiten oder Tools? Passt unser Seitentyp dazu?", "Search Console nach 8 bis 12 Wochen: Impressionen, Klicks, Position je Seite. Dazu Anfragen über die Leistungsseite."],
      w: ["Die Ergebnisseite zeigt, welche Absicht Google erkennt. Passt der Seitentyp nicht, hilft auch ein guter Text wenig.", "SEO braucht Zeit. Wer nach einer Woche misst, sieht nur Zufall."],
      n: ["Hauptkeywords googeln und Seitentypen notieren: Kategorien, einzelne Produkte oder Artikel? Auch Shopping-Anzeigen beachten.", "Search Console nach 8 bis 12 Wochen, dazu Umsatz je Einstiegsseite"], l: [0] }],
  check: ["Seeds sind in der Sprache der Kunden.", "Ich habe Volumen nicht über Intention gestellt.", "Unpassendes ist gestrichen, auch mit hohem Volumen.", "Keywords mit gleicher Absicht liegen auf einer Seite.", "Jede URL hat genau ein eigenes Hauptkeyword.", "Der Seitentyp passt zur Intention.", "URLs sind kurz und sprechend.", "Ich würde die Intention in den echten Suchergebnissen prüfen."],
  achte: ["„kaufen“ und „online bestellen“ haben dieselbe Absicht und gehören auf eine Kategorieseite.", "Da es nur eine entkoffeinierte Sorte gibt, reicht eine Produktseite. Bei mehreren Sorten wäre es eine Unterkategorie.", "„espressomaschine reparieren“ hat viel Volumen, aber der Shop bietet keine Reparatur."],
  pruefe: (w) => {
    const h = [0, 1, 2].map((i) => w("k", i, 1).trim().toLowerCase()).filter(Boolean);
    if (h.length < 2) return [];
    const ok = new Set(h).size === h.length;
    return [[ok, ok ? "Jede URL hat ein anderes Hauptkeyword" : "Ein Hauptkeyword kommt doppelt vor (Kannibalisierung)"]];
  }
},
{
  id: "title-meta", titel: "Title und Meta Description", icon: "search", gruppe: "seo", bereiche: ["seo", "texten", "website"], min: 15,
  kurz: "Das Suchergebnis so schreiben, dass die richtige Person klickt.",
  muster: { art: "Shop", titel: "Produktseite für einen Kinderrucksack", text: "Hauptkeyword: „kinderrucksack wasserdicht“. Der Rucksack ist wasserdicht, wiegt 320 Gramm und hat einen Brustgurt.", fakten: ["Zielgruppe: Eltern von Kindergartenkindern", "Versand in 2 Werktagen", "Markenname: Waldling (ausgedacht)"] },
  neu: { art: "Kanzlei", titel: "Ratgeber einer Kanzlei", text: "Hauptkeyword: „kündigung in der probezeit“. Der Artikel erklärt Fristen, Gründe und nächste Schritte für Arbeitnehmer.", fakten: ["Kanzleiname: Kanzlei Beispiel", "Artikel enthält eine Schritt-Liste", "Leser wollen schnell eine verständliche Antwort"] },
  teile: [
    { id: "v", t: "Vorbereitung", zeilen: [["Hauptkeyword", "", KURZ], ["Intention", "", { typ: "wahl", o: ["Informational", "Commercial", "Transaktional", "Lokal"] }], ["Was erwartet die Person?", "Welche Antwort oder welches Angebot?"]],
      m: ["kinderrucksack wasserdicht", "Transaktional", "Einen Rucksack sehen, der wirklich wasserdicht, leicht und für kleine Kinder passend ist"],
      w: ["Ein Hauptkeyword pro Seite. Es steht in der Schreibweise, in der gesucht wird.", "Wer Produkt und Eigenschaft nennt, will meist kaufen oder kurz vergleichen.", "Diese Erwartung bestimmt, welche Fakten in den Title dürfen."],
      n: ["kündigung in der probezeit", "Informational", "Schnell wissen, welche Frist gilt und was jetzt zu tun ist"], l: [1] },
    { id: "t", t: "Das Suchergebnis", h: "Google kürzt nach Breite, nicht nach Zeichen. Etwa 60 und 155 Zeichen sind gute Richtwerte.", zeilen: [["Title, Variante A", "Keyword möglichst weit vorn", { max: 60 }], ["Title, Variante B", "Anderer Blickwinkel", { max: 60 }], ["Meta Description", "Nutzen, Beleg, Handlung", { max: 155 }], ["H1 der Seite", "Darf vom Title abweichen"], ["URL-Ende", "Kurz, klein, ohne Umlaute", KURZ]],
      m: ["Kinderrucksack wasserdicht: nur 320 g, Brustgurt | Waldling", "Kinderrucksack wasserdicht, leicht, für die Kita | Waldling", "Wasserdichter Kinderrucksack für die Kita: 320 g leicht, mit Brustgurt und viel Platz für die Brotdose. Versand in 2 Werktagen. Jetzt ansehen.", "Wasserdichter Kinderrucksack für Kindergartenkinder", "/kinderrucksack-wasserdicht"],
      w: ["Keyword vorn, dann zwei prüfbare Fakten, Marke hinten. Keine leeren Wörter wie „toll“.", "Variante B testet einen anderen Nutzen: den Einsatzort statt des Gewichts.", "Sie ist kein direkter Rankingfaktor, kann aber den Klick beeinflussen. Google zeigt manchmal trotzdem einen anderen Text.", "Die H1 darf natürlicher klingen. Sie bestätigt: Hier bin ich richtig.", "Sprechend und stabil. Ohne Datum, damit die Seite aktuell bleiben kann."],
      n: ["Kündigung in der Probezeit: Frist und nächste Schritte", "Kündigung in der Probezeit: Was Sie jetzt wissen sollten", "Welche Frist gilt bei einer Kündigung in der Probezeit? Kanzlei Beispiel erklärt Regeln, Ausnahmen und die nächsten Schritte. Jetzt lesen.", "Kündigung in der Probezeit: Fristen, Gründe und was jetzt zu tun ist", "/kuendigung-probezeit"], l: [0, 2] }],
  check: ["Das Hauptkeyword steht vorn im Title.", "Der Title verspricht nur, was die Seite hält.", "Variante B hat einen wirklich anderen Blickwinkel.", "Die Description nennt einen Nutzen und einen Grund zum Klicken.", "Der Text klingt natürlich, kein Keyword ist gestapelt.", "Bei Rechtsthemen: kein Erfolgsversprechen, keine Angstmache.", "Title und Description sind auf der Website einmalig."],
  achte: ["Die Description beginnt mit der Frage, die Suchende im Kopf haben.", "„Was Sie jetzt wissen sollten“ bleibt sachlich. „So holen Sie Ihre Abfindung“ wäre ein unpassendes Versprechen."],
  pruefe: (w) => {
    const k = klein(w("v", 0)).trim();
    if (!k) return [];
    const rest = (t) => k.split(/\s+/).every((x) => klein(t).includes(x));
    return [0, 1].filter((i) => w("t", i).trim()).map((i) => [rest(w("t", i)), `Title ${i ? "B" : "A"} enthält alle Wörter des Hauptkeywords`])
      .concat(w("t", 4).trim() ? [[/^\/?[a-z0-9/-]+$/.test(w("t", 4).trim()), "URL-Ende: nur Kleinbuchstaben, Ziffern, Bindestriche, Schrägstriche"]] : []);
  }
},
{
  id: "content-briefing", titel: "Content-Briefing", icon: "report", gruppe: "seo", bereiche: ["content", "seo", "texten", "geo"], min: 25,
  kurz: "Ein Auftrag, mit dem jemand anderes ohne Rückfragen schreiben kann.",
  muster: { art: "Kanzlei", titel: "Ratgeber „Arbeitszeugnis verstehen“", text: "Eine freie Autorin soll den Artikel schreiben. Geprüft wird er fachlich von einer Anwältin der Kanzlei.", fakten: ["Leser haben gerade ein Zeugnis bekommen und sind unsicher", "Es gibt eine Leistungsseite „Arbeitszeugnis prüfen“", "Der Artikel soll verständlich sein, keine Rechtsberatung im Einzelfall"] },
  neu: { art: "Dienstleister", titel: "Ratgeber eines Energieberaters", text: "Thema: „Wärmepumpe im Altbau: Passt das zu meinem Haus?“ Ein Werkstudent schreibt, der Energieberater prüft.", fakten: ["Leser haben ein Haus aus den 1970ern und sind skeptisch", "Angebot: Beratung vor Ort", "Förderbedingungen ändern sich oft"] },
  teile: [
    { id: "a", t: "Auftrag", zeilen: [["Arbeitstitel", "", KURZ], ["Ziel des Artikels", "Was soll danach passieren?"], ["Leser und Situation", "Wer, wann, mit welcher Sorge?"], ["Hauptfrage", "Eine Frage, die der Artikel beantwortet"], ["Funnel-Stufe", "", { typ: "wahl", o: ["TOFU", "MOFU", "BOFU"] }], ["Haupt- und Nebenkeywords", ""]],
      m: ["Arbeitszeugnis verstehen: Was die Formulierungen bedeuten", "Leser können ihr Zeugnis grob einordnen und kennen den Weg zur Prüfung.", "Angestellte, frisch aus dem Job, Zeugnis liegt vor ihnen, unsicher wegen einzelner Sätze", "Ist mein Zeugnis gut oder schlecht?", "TOFU", "arbeitszeugnis formulierungen, arbeitszeugnis verstehen, zeugnissprache noten"],
      w: ["Nur ein Arbeitstitel. Die endgültige Headline entsteht nach dem Schreiben.", "Ein Ziel für den Leser und eines für die Kanzlei, beides in einem Satz.", "Die Situation bestimmt Ton und Einstieg: jemand ist verunsichert, also ruhig und klar.", "Eine Hauptfrage verhindert, dass der Artikel zerfasert.", "Die Person will verstehen, noch niemanden beauftragen.", "Ein Hauptkeyword, wenige Varianten. Keine Keyworddichte vorgeben."],
      n: ["Wärmepumpe im Altbau: Passt das zu meinem Haus?", "Leser können ihr Haus grob einschätzen und kennen den Weg zur Beratung.", "Eigentümer eines Hauses aus den 1970ern, Heizung alt, skeptisch durch widersprüchliche Berichte", "Kann eine Wärmepumpe mein Haus sinnvoll heizen?", "TOFU", "wärmepumpe altbau, wärmepumpe ohne fußbodenheizung, vorlauftemperatur altbau"], l: [1, 3] },
    { id: "g", t: "Gliederung", h: "H2 als Fragen oder klare Aussagen", spalten: [["H2", "Überschrift"], ["Muss rein", "Wichtigste Aussage oder Beispiel"]], zeilen: ["Abschnitt 1", "Abschnitt 2", "Abschnitt 3", "Abschnitt 4"],
      m: [["Kurz erklärt: Woran erkennt man die Note?", "Antwort in drei Sätzen, dann Tabelle mit typischen Formulierungen"], ["Was muss in ein qualifiziertes Zeugnis?", "Bestandteile als Liste: Tätigkeit, Leistung, Verhalten, Schluss"], ["Welche Formulierungen sind auffällig?", "Drei Beispiele, erklärt ohne Panikmache"], ["Was kann man tun, wenn etwas nicht stimmt?", "Gespräch suchen, Änderung schriftlich erbitten, Frist im Vertrag prüfen, Hinweis auf Beratung"]],
      w: ["Antwort zuerst. Auch Suchmaschinen und KI-Antworten können einen klaren Block gut aufgreifen.", "Liste statt Fließtext, weil man sie mit dem eigenen Zeugnis abgleicht.", "Beispiele machen abstrakte Regeln greifbar. Der Ton bleibt sachlich.", "Der Schluss führt zur Handlung. Er bleibt allgemein, weil jeder Fall anders ist."],
      n: [["Kurz erklärt: Worauf kommt es im Altbau an?", "Antwort in drei Sätzen: Wärmebedarf, Vorlauftemperatur, Heizflächen"], ["Geht es auch ohne Fußbodenheizung?", "Größere Heizkörper und niedrige Vorlauftemperatur, Beispiel als Beispiel kennzeichnen"], ["Wie prüfe ich mein Haus selbst?", "Checkliste: Verbrauch, Dämmung, Vorlauftemperatur an kalten Tagen beobachten"], ["Was kostet es und gibt es Förderung?", "Faktoren statt fester Preise, Link zur amtlichen Seite mit Stand-Datum"]], l: ["0.1", "2.0", "3.1"] },
    { id: "r", t: "Regeln", zeilen: [["Quellen und Beispiele", "Was muss belegt sein?"], ["Interne Links und CTA", "Wohin soll es weitergehen?"], ["Ton und Sprache", "Anrede, Länge, Wörter"], ["Das soll nicht rein", "Grenzen des Artikels"], ["Prüfung und Termin", "Wer prüft was bis wann?"]],
      m: ["Gesetze und Urteile nur aus amtlichen Quellen, mit Link. Beispielsätze selbst formulieren.", "Link zur Leistungsseite „Arbeitszeugnis prüfen“, am Ende ein CTA: Ablauf ansehen", "Sie-Form, kurze Sätze, Fachwörter erklären, etwa 1.200 Wörter als Richtwert", "Keine Erfolgsversprechen, keine Beurteilung einzelner Fälle, keine Mandatsgeschichten", "Rohfassung in 7 Tagen, fachliche Prüfung durch die Anwältin, dann Veröffentlichung mit Stand-Datum"],
      w: ["Bei Rechtsthemen ist Vertrauen entscheidend. Quellen machen die Prüfung schnell.", "Ein passender nächster Schritt. Mehrere CTAs würden ablenken.", "Die Länge ist nur ein Richtwert. Entscheidend ist, dass die Frage beantwortet ist.", "Grenzen sparen Korrekturschleifen. Verschwiegenheit gilt auch bei anonym wirkenden Geschichten.", "Ohne Termin und Prüfperson bleibt ein Text liegen."],
      n: ["Technische Aussagen mit Quelle, Förderung nur von der amtlichen Seite mit Datum", "Link zur Seite „Beratung vor Ort“, am Ende ein CTA: Termin anfragen", "Sie-Form, sachlich, Begriffe wie Vorlauftemperatur erklären", "Keine pauschalen Sparversprechen, keine Herstellerwerbung, keine festen Förderbeträge ohne Stand", "Rohfassung in 10 Tagen, Prüfung durch den Energieberater, Wiedervorlage alle 6 Monate"], l: [1, 3] }],
  check: ["Jemand Fremdes könnte ohne Rückfrage schreiben.", "Es gibt eine Hauptfrage und ein Ziel.", "Die Antwort kommt im ersten Abschnitt.", "Die Gliederung folgt den Fragen der Leser.", "Quellen und Grenzen sind genannt.", "Es gibt genau einen Haupt-CTA.", "Prüfperson und Termin stehen fest.", "Veränderliche Angaben bekommen ein Stand-Datum."],
  achte: ["Weil sich Förderung ändert, nennt die Musterlösung Faktoren und eine Wiedervorlage statt fester Beträge.", "Die Checkliste zum Selbstprüfen ist der nützlichste Teil und damit auch gut teilbar."]
},
{
  id: "redaktionsplan", titel: "Redaktionsplan für vier Wochen", icon: "table", gruppe: "seo", bereiche: ["content", "social", "projekt"], min: 20,
  kurz: "Vier Termine, alle Funnel-Stufen, klare Zuständigkeit.",
  muster: { art: "Shop", titel: "Kaffeerösterei vor Weihnachten", text: "Eine Person macht das Marketing mit sechs Stunden pro Woche. Veröffentlicht wird donnerstags, Start am 4. November 2027.", fakten: ["Kanäle: Blog, Instagram, Newsletter", "Ziel: Geschenksets verkaufen", "Pillars: Zubereitung, Herkunft, Geschenke"] },
  neu: { art: "Kanzlei", titel: "Kanzlei für Arbeitsrecht", text: "Veröffentlicht wird donnerstags, Start am 2. September 2027. Anwälte prüfen jeden Text und brauchen dafür drei Werktage.", fakten: ["Kanäle: Blog, LinkedIn, Newsletter", "Ziel: Leistungsseite „Aufhebungsvertrag prüfen“ bekannter machen", "Pillars: Kündigung, Verträge, Zeugnis"] },
  teile: [
    { id: "z", t: "Rahmen", zeilen: [["Ziel des Monats", "Eines"], ["Pillar des Monats", "", KURZ], ["Aufwand pro Woche", "Passt das zur verfügbaren Zeit?"]],
      m: ["Geschenksets im Shop bekannt machen und verkaufen", "Geschenke", "6 Stunden: 3 Blog, 2 Social, 1 Newsletter"],
      w: ["Ein Ziel hält alle vier Inhalte zusammen.", "Ein Schwerpunkt im Monat ist leichter zu planen als vier lose Themen.", "Ein Plan, der nicht in die Zeit passt, scheitert in Woche zwei."],
      n: ["Leistungsseite „Aufhebungsvertrag prüfen“ bekannter machen", "Verträge", "Ein Artikel pro Woche, daraus ein LinkedIn-Post. Prüfung drei Werktage vorher einplanen."], l: [2] },
    { id: "p", t: "Der Plan", spalten: [["Datum", "", { typ: "datum" }], ["Thema", "Konkreter Titel"], ["Stufe", "", { typ: "wahl", o: ["TOFU", "MOFU", "BOFU", "Bindung"] }], ["Keyword", "", KURZ], ["Format und Kanal", ""], ["CTA", "", KURZ], ["Wer, bis wann, Status", ""]], zeilen: ["Woche 1", "Woche 2", "Woche 3", "Woche 4"],
      m: [["2027-11-04", "Kaffee verschenken: 5 Ideen für Anfänger und Kenner", "TOFU", "kaffee geschenkideen", "Blog, daraus Karussell", "Welcher Kaffeetyp? Test machen", "Lea, Text bis Di., Entwurf"],
        ["2027-11-11", "Welches Set passt zu wem? Drei Sets im Vergleich", "MOFU", "kaffee geschenkset vergleich", "Blog und Newsletter", "Sets vergleichen", "Lea, Fotos bis Mo., geplant"],
        ["2027-11-18", "Geschenkset Espresso: Inhalt, Preis, Liefertermin", "BOFU", "espresso geschenkset", "Produktseite und Reel", "Set ansehen", "Lea, Lieferdaten mit Lager klären"],
        ["2027-11-25", "So bleibt der geschenkte Kaffee frisch", "Bindung", "kaffee aufbewahren", "Mail an Käufer, Story", "Tipp speichern", "Lea, Text bis Di., geplant"]],
      w: ["Einstieg mit einer Idee, die viele suchen. Ein Inhalt, zwei Formate: spart Zeit.", "Vergleich hilft beim Abwägen und verlinkt auf die Sets.", "Erst jetzt das Angebot. Liefertermin vor Weihnachten ist die wichtigste Frage.", "Auch nach dem Kauf nützlich sein. Das stärkt die Bindung."],
      n: [["2027-09-02", "Aufhebungsvertrag: Was bedeutet das?", "TOFU", "was ist ein aufhebungsvertrag", "Blog, daraus LinkedIn-Karussell", "Checkliste laden", "Kim, zur Prüfung bis Fr. 27.8."],
        ["2027-09-09", "10 Punkte vor der Unterschrift", "MOFU", "aufhebungsvertrag worauf achten", "Checkliste (PDF) und Newsletter", "Ablauf und Kosten ansehen", "Kim, zur Prüfung bis Fr. 3.9."],
        ["2027-09-16", "So läuft die Prüfung eines Aufhebungsvertrags ab", "BOFU", "aufhebungsvertrag prüfen lassen", "Leistungsseite aktualisieren, LinkedIn-Post", "Termin anfragen", "Kim, zur Prüfung bis Fr. 10.9."],
        ["2027-09-23", "Nach der Unterschrift: Diese Unterlagen aufheben", "Bindung", "aufhebungsvertrag unterlagen", "Newsletter", "Artikel speichern", "Kim, zur Prüfung bis Fr. 17.9."]], l: ["0.2", "1.1", "2.5", "3.2"] },
    { id: "w", t: "Wiederverwerten und messen", zeilen: [["Aus einem Inhalt mach mehr", "Ein Beispiel mit Formaten"], ["Puffer", "Was, wenn etwas ausfällt?"], ["Messgröße", "Eine, passend zum Ziel"]],
      m: ["Blog Woche 1 wird zu: Karussell, Story-Umfrage, Absatz im Newsletter", "Ein zeitloser Artikel „Mahlgrad einstellen“ liegt fertig bereit", "Bestellungen der Geschenksets über Blog und Newsletter"],
      w: ["Ein guter Inhalt in mehreren Formaten schlägt vier halbe Inhalte.", "Krankheit und spontane Themen kommen immer. Ein fertiger Ersatz hält den Rhythmus.", "Likes wären leichter zu messen, passen aber nicht zum Ziel."],
      n: ["Checkliste wird zu: LinkedIn-Karussell, kurzem Video, Absatz im Newsletter", "Ein geprüfter, zeitloser Artikel zum Arbeitszeugnis liegt bereit", "Besuche der Leistungsseite, die aus den neuen Inhalten kommen"], l: [1] }],
  check: ["Alle vier Inhalte zahlen auf ein Ziel ein.", "TOFU, MOFU und BOFU kommen vor.", "Jeder Inhalt hat genau einen CTA.", "Die Zeit für Prüfung und Freigabe ist eingeplant.", "Jede Zeile hat eine zuständige Person.", "Mindestens ein Inhalt wird wiederverwertet.", "Es gibt einen Puffer.", "Der Plan passt zur verfügbaren Zeit."],
  achte: ["Die Prüftermine liegen jeweils vor dem Donnerstag. So bleiben die drei vollen Werktage Montag bis Mittwoch für die Anwälte.", "Die Themen bauen aufeinander auf: verstehen, prüfen, beauftragen, danach."],
  pruefe: (w) => {
    const d = [0, 1, 2, 3].map((i) => w("p", i, 0)).filter(Boolean);
    const s = [0, 1, 2, 3].map((i) => w("p", i, 2));
    const r = [];
    if (d.length > 1) r.push([d.every((x, i) => !i || x > d[i - 1]), "Die Termine sind aufsteigend und verschieden"]);
    if (s.some(Boolean)) r.push([["TOFU", "MOFU", "BOFU"].every((x) => s.includes(x)), "TOFU, MOFU und BOFU sind vertreten"]);
    return r;
  }
},
/* ------------------------------------------------------------------ */
{
  id: "social-keywords", titel: "Social-Keyword-Recherche", icon: "search", gruppe: "social", bereiche: ["social", "video"], min: 25,
  kurz: "Herausfinden, wonach Menschen in Social-Apps suchen, und die Wörter richtig platzieren.",
  muster: { art: "Shop", titel: "Shop für Zimmerpflanzen", text: "Thema der Woche: Gießen. Plattformen: Instagram und TikTok. Die Fundstücke sind ausgedacht.", fakten: ["Suchleiste: „pflanzen richtig gießen“, „monstera gelbe blätter“, „pflanzen urlaub gießen“", "Kommentar: „Woran merke ich, dass ich zu viel gieße?“", "Produkt: Gießanzeiger"] },
  neu: { art: "Kanzlei", titel: "Kanzlei für Arbeitsrecht", text: "Thema der Woche: Krank im Job. Plattformen: Instagram und LinkedIn. Die Fundstücke sind ausgedacht.", fakten: ["Suchleiste: „krankmeldung arbeitgeber“, „krank im urlaub“, „kündigung wegen krankheit“", "Kommentar: „Muss ich sagen, was ich habe?“", "Angebot: Ratgeber auf der Website, keine Beratung per Kommentar"] },
  teile: [
    { id: "q", t: "Vorgehen", zeilen: [["Seed-Begriffe", "Drei Wörter, mit denen du startest"], ["Quellen", "Wo schaust du nach?"], ["Was unterscheidet Social von Google?", "In einem Satz für dieses Thema"]],
      m: ["gießen, zimmerpflanzen, gelbe blätter", "Suchleiste beider Apps (A bis Z), Top-Beiträge, Kommentare, eigene Insights", "Auf Social suchen Menschen eher nach einer schnellen, gezeigten Lösung als nach einem langen Artikel."],
      w: ["Alltagswörter statt „Substratfeuchte“.", "Jede App hat eigene Vorschläge. Was in TikTok vorne liegt, muss auf Instagram nicht vorkommen.", "Daraus folgt das Format: zeigen statt erklären."],
      n: ["krankmeldung, krank im urlaub, kündigung krankheit", "Suchleiste beider Apps, Top-Beiträge, Kommentare, Fragen aus dem Sekretariat", "Auf Social suchen Menschen nach einer kurzen, verständlichen Antwort, die sie speichern oder weiterleiten können."], l: [1] },
    { id: "k", t: "Keyword-Liste", spalten: [["Suchbegriff", "", KURZ], ["Frage dahinter", "Was will die Person wissen?"], ["Format", ""], ["Priorität", "", { typ: "wahl", o: ["Hoch", "Mittel", "Niedrig"] }]], zeilen: ["Begriff 1", "Begriff 2", "Begriff 3", "Begriff 4"],
      m: [["pflanzen richtig gießen", "Wie oft und wie viel?", "Reel: Fingertest zeigen", "Hoch"], ["monstera gelbe blätter", "Was mache ich falsch?", "Karussell: drei Ursachen", "Hoch"], ["pflanzen urlaub gießen", "Wer gießt, wenn ich weg bin?", "Reel vor den Ferien", "Mittel"], ["zu viel gegossen", "Woran erkenne ich das?", "Antwort-Video auf den Kommentar", "Mittel"]],
      w: ["Passt genau zum Produkt und lässt sich gut zeigen.", "Ein konkretes Problem mit Bild. Karussells werden gern gespeichert.", "Saisonal: erst vor den Ferien wirklich stark, deshalb mittel.", "Echte Kundensprache aus dem Kommentar. Gut als Antwort-Video."],
      n: [["krankmeldung arbeitgeber", "Wann und wie muss ich mich melden?", "Karussell: Schritte zum Speichern", "Hoch"], ["krank im urlaub", "Verliere ich meine Urlaubstage?", "Reel mit kurzer Antwort, Quelle im Text", "Hoch"], ["kündigung wegen krankheit", "Kann man mir deshalb kündigen?", "LinkedIn-Post, Link zum Ratgeber", "Mittel"], ["muss ich sagen was ich habe", "Was muss der Arbeitgeber wissen?", "Antwort-Video, allgemein gehalten", "Hoch"]], l: ["0.1", "1.2", "2.3"] },
    { id: "p", t: "Platzieren (für den wichtigsten Begriff)", zeilen: [["Hook im Bild", "Höchstens 40 Zeichen, sonst liest man es nicht", { max: 40 }], ["Erster gesprochener Satz", "Begriff aussprechen"], ["Erste Zeile der Caption", "Vor „mehr“ sichtbar", { max: 125 }], ["Alt-Text", "Das Bild beschreiben"], ["Hashtags", "Wenige und passend"], ["Profilname oder Bio", "Hauptthema erkennbar"], ["CTA", "Nur einer", KURZ]],
      m: ["Pflanzen richtig gießen: Fingertest", "So kannst du deine Pflanzen richtig gießen, ohne zu raten.", "Pflanzen richtig gießen: Steck den Finger zwei Zentimeter in die Erde. Trocken? Dann gießen.", "Finger steckt zwei Zentimeter tief in der Erde einer Monstera", "#zimmerpflanzen #pflanzenpflege #gießen", "Zimmerpflanzen einfach erklärt", "Speichern fürs nächste Gießen"],
      w: ["Der Suchbegriff ist sichtbar und der Nutzen klar.", "Gesprochenes wird als Untertitel erkannt und kann gefunden werden.", "Die Antwort steht sofort da. Der Begriff klingt natürlich, nicht gestapelt.", "Alt-Text ist zuerst für Menschen da, die das Bild nicht sehen. Er beschreibt, er wirbt nicht.", "Wenige genaue Hashtags. Riesige wie #love bringen keine passenden Leute.", "Wer das Profil findet, muss in zwei Sekunden wissen, worum es geht.", "Ein CTA. „Speichern“ passt, weil man den Tipp wieder braucht."],
      n: ["Krank? So meldest du dich richtig", "Krankmeldung beim Arbeitgeber: Das solltest du am ersten Tag wissen.", "Krankmeldung beim Arbeitgeber: Wann, wie und bei wem? Die wichtigsten Schritte in Kürze.", "Grafik mit vier Schritten zur Krankmeldung: melden, Dauer nennen, zum Arzt, Vertrag prüfen", "#arbeitsrecht #krankmeldung #arbeitnehmer", "Arbeitsrecht einfach erklärt", "Für den Ernstfall speichern"], l: [0, 2, 3] }],
  check: ["Die Begriffe stammen aus den Apps, nicht nur aus Google.", "Hinter jedem Begriff steht eine Frage.", "Das Format passt zur Frage.", "Der Hook ist kurz und verständlich.", "Der Begriff kommt in Bild, Ton und Caption vor, ohne gestapelt zu wirken.", "Der Alt-Text beschreibt das Bild.", "Bei Rechtsthemen: allgemein erklären, keinen Einzelfall im Kommentar beraten.", "Es gibt genau einen CTA."],
  achte: ["Die Musterlösung erklärt allgemein und verweist für Einzelheiten auf den Ratgeber.", "In Kommentaren keine Einzelfälle besprechen: Dort lesen alle mit.", "Vor der Veröffentlichung prüft eine Anwältin oder ein Anwalt die Aussagen."]
},
{
  id: "reel-skript", titel: "Reel-Skript mit Hook", icon: "film", gruppe: "social", bereiche: ["video", "social", "texten"], min: 25,
  kurz: "30 Sekunden planen: Bild, Ton, Text und ein CTA.",
  muster: { art: "Kanzlei", titel: "Kanzlei: Frist nach der Kündigung", text: "Reel für Arbeitnehmer. Es soll eine wichtige Frist verständlich erklären und auf den Ratgeber verweisen.", fakten: ["Kernaussage: Wer sich gegen eine schriftliche Kündigung wehren will, hat für die Klage in der Regel drei Wochen ab Zugang (§ 4 KSchG)", "Allgemeine Information, keine Beratung im Einzelfall", "Ton: ruhig, ohne Angst"] },
  neu: { art: "Dienstleister", titel: "Fahrradwerkstatt: Kette prüfen", text: "Reel für Alltagsradler vor dem Frühling. Es soll zeigen, woran man eine verschlissene Kette erkennt.", fakten: ["Kernaussage: Eine Kettenlehre kostet wenig und zeigt Verschleiß in Sekunden", "Eine alte Kette kann auch Kassette und Kettenblatt abnutzen", "Angebot: kurzer Check in der Werkstatt"] },
  teile: [
    { id: "h", t: "Hook", zeilen: [["Für wen und welcher Nutzen?", "Ein Satz"], ["Hook A: Frage", "", { max: 60 }], ["Hook B: Fehler", "", { max: 60 }], ["Hook C: Zahl oder Ergebnis", "", { max: 60 }], ["Gewählter Hook und warum", ""]],
      m: ["Arbeitnehmer mit frischer Kündigung erfahren, welche Frist wichtig ist.", "Kündigung bekommen? Kennst du diese Frist?", "Diesen Brief solltest du nicht liegen lassen", "3 Wochen: diese Frist zählt nach der Kündigung", "Hook C, weil er die Antwort sofort gibt und trotzdem neugierig macht."],
      w: ["Ohne klares Wer und Wozu wird der Hook beliebig.", "Fragen holen Betroffene ab. Schwäche: Wer nicht betroffen ist, wischt weiter. Das ist hier in Ordnung.", "Fehler-Hooks wirken stark. Bei Rechtsthemen darf der Ton aber nicht drohen.", "Konkrete Zahl, sofort verständlich, auch ohne Ton.", "Drei Varianten schreiben und begründet wählen. Der erste Einfall ist selten der beste."],
      n: ["Alltagsradler erkennen in 30 Sekunden, ob die Kette verschlissen ist.", "Wann hast du deine Kette zuletzt geprüft?", "Dieser Fehler kann dich eine neue Kassette kosten", "10 Sekunden: So prüfst du deine Fahrradkette", "Hook C, weil der Nutzen klar ist und sich direkt zeigen lässt."], l: [2, 4] },
    { id: "s", t: "Das Skript", spalten: [["Bild", "Was sieht man?"], ["Gesprochen", "Kurze Sätze"], ["Text im Bild", "", { max: 50 }]], zeilen: ["0–3 s Hook", "3–8 s Problem", "8–23 s Mehrwert", "23–27 s Fazit", "27–30 s CTA"],
      m: [["Person hält Brief in die Kamera", "Drei Wochen. Diese Frist zählt nach einer Kündigung.", "Kündigung? 3 Wochen!"], ["Brief liegt auf einem Stapel Post", "Viele legen den Brief erst mal weg. Dabei läuft die Zeit schon.", "Die Zeit läuft ab Zugang"], ["Kalender, dann Finger auf Datum, dann Laptop", "Wer sich wehren will, muss in der Regel innerhalb von drei Wochen nach Zugang der schriftlichen Kündigung Klage beim Arbeitsgericht erheben. Also: Zugangsdatum notieren, Unterlagen sammeln, früh Rat holen.", "1 Datum notieren 2 Unterlagen 3 Rat holen"], ["Person spricht in die Kamera", "Merke: Erst das Datum notieren, dann in Ruhe handeln.", "Erst Datum, dann handeln"], ["Titel des Ratgebers im Bild", "Speicher dir das. Mehr im Ratgeber.", "Speichern"]],
      w: ["Bild und Text sagen dasselbe. Das funktioniert auch ohne Ton.", "Das Problem ist eine Alltagssituation, keine Drohung.", "Drei Punkte, drei Bilder. „In der Regel“ ist wichtig, weil es Ausnahmen gibt.", "Ein Satz zum Mitnehmen, der beruhigt.", "Ein CTA. „Jetzt beauftragen“ wäre für ein Aufklärungsvideo zu viel."],
      n: [["Nahaufnahme Kette, Hand mit Kettenlehre", "Zehn Sekunden. So prüfst du deine Fahrradkette.", "Kette prüfen in 10 Sekunden"], ["Abgenutzte Zähne der Kassette", "Ist die Kette verschlissen, kann sie auch die Kassette abnutzen. Das wird teurer.", "Alte Kette = mehr Verschleiß"], ["Lehre einhängen, ablesen, Vergleich alt und neu", "Kettenlehre einhängen. Fällt sie ganz in die Kette, ist es Zeit für eine neue. Liegt sie oben auf, ist noch alles gut. Am besten alle paar Monate wiederholen.", "1 Einhängen 2 Ablesen 3 Entscheiden"], ["Werkstatt, Daumen hoch", "Merke: Kleine Lehre, großer Spareffekt.", "Früh prüfen lohnt sich"], ["Werkstattschild", "Speicher dir das für den Frühling. Keine Lehre? Wir prüfen für dich.", "Speichern"]], l: ["0.0", "1.1", "2.2", "4.1"] },
    { id: "d", t: "Drumherum", zeilen: [["Erste Caption-Zeile", "Mit Suchbegriff", { max: 125 }], ["Barrierefreiheit", "Untertitel, Kontrast, Alt-Text"], ["Messgröße", "Passend zum Ziel"]],
      m: ["Kündigung erhalten: Warum das Zugangsdatum so wichtig ist.", "Untertitel prüfen, Text groß und mit Kontrast, nichts Wichtiges nur im Ton", "Wiedergabe bis zum Ende und Speicherungen"],
      w: ["Suchbegriff vorn und sachlich.", "Viele schauen ohne Ton. Automatische Untertitel enthalten oft Fehler bei Fachwörtern.", "Passt zum Ziel „verstehen und behalten“. Likes wären hier weniger aussagekräftig."],
      n: ["Fahrradkette prüfen: So erkennst du Verschleiß in zehn Sekunden.", "Untertitel, große Schrift, Nahaufnahme ruhig halten", "Speicherungen und Anfragen zum Check"], l: [2] }],
  check: ["Man versteht die ersten drei Sekunden auch ohne Ton.", "Es gibt genau eine Kernaussage.", "Jeder Satz lässt sich in einem Atemzug sprechen.", "Es gibt alle paar Sekunden ein neues Bild.", "Der Text im Bild ist kurz.", "Der Hook verspricht nur, was das Video hält.", "Es gibt genau einen CTA.", "Laut vorgelesen passt es in 30 Sekunden (mit Stoppuhr geprüft)."],
  achte: ["„Großer Spareffekt“ nennt keinen Betrag, weil er vom Rad abhängt.", "Das Skript zeigt jeden Schritt, statt ihn nur zu beschreiben.", "„Keine Lehre? Wir prüfen für dich“ ist ein sanftes Angebot nach dem Mehrwert."],
  pruefe: (w) => {
    const n = [0, 1, 2, 3, 4].map((i) => w("s", i, 1)).join(" ").split(/\s+/).filter(Boolean).length;
    return n ? [[n <= 85, `${n} gesprochene Wörter, bei etwa 2,5 Wörtern pro Sekunde rund ${Math.round(n / 2.5)} Sekunden (Richtwert: bis 85 Wörter)`]] : [];
  }
},
/* ------------------------------------------------------------------ */
{
  id: "suchanzeige", titel: "Google-Suchanzeige (RSA)", icon: "cursor", gruppe: "anzeigen", bereiche: ["sea", "texten"], min: 30,
  kurz: "Titel mit 30 und Beschreibungen mit 90 Zeichen, die in jeder Mischung funktionieren.",
  muster: { art: "Kanzlei", titel: "Kanzlei: Aufhebungsvertrag prüfen", text: "Eine Anzeigengruppe für Menschen, die ihren Aufhebungsvertrag prüfen lassen wollen. Ort: Musterstadt. Werbung muss sachlich bleiben.", fakten: ["Termine vor Ort und per Video", "Antwort auf Anfragen am nächsten Werktag", "Landingpage /aufhebungsvertrag-pruefen"] },
  neu: { art: "Dienstleister", titel: "Umzugsfirma in Musterstadt", text: "Eine Anzeigengruppe für Privatumzüge innerhalb der Stadt.", fakten: ["Festpreis nach Besichtigung (auch per Video)", "Halteverbot wird auf Wunsch beantragt", "Landingpage /privatumzug", "12 Jahre am Ort (ausgedacht)"] },
  teile: [
    { id: "k", t: "Vorbereitung", zeilen: [["Keywords der Anzeigengruppe", "Wenige, eng verwandt"], ["Negative Keywords", "Wer soll die Anzeige nicht sehen?"], ["Finale URL", "Nicht pauschal die Startseite", KURZ], ["Pfad 1", "", { max: 15, kurz: true }], ["Pfad 2", "", { max: 15, kurz: true }]],
      m: ["\"aufhebungsvertrag prüfen\", [anwalt aufhebungsvertrag], \"aufhebungsvertrag anwalt\"", "muster, vorlage, kostenlos, ausbildung, jobs", "/aufhebungsvertrag-pruefen", "Arbeitsrecht", "Aufhebung"],
      w: ["Ein Thema pro Anzeigengruppe. So kann der Text genau dazu passen. Anführungszeichen = Wortgruppe, Klammern = genau.", "Spart Klicks von Menschen, die nur eine Vorlage oder einen Job suchen.", "Die Anzeige verspricht eine Prüfung, also landet man auf der Prüfungsseite.", "Pfade sind nur Anzeige, keine echten Ordner. Sie zeigen vorab, was kommt.", "Zusammen ergibt sich ein Weg, der das Thema bestätigt."],
      n: ["\"umzugsfirma musterstadt\", \"privatumzug musterstadt\", [umzugsunternehmen musterstadt]", "jobs, ausbildung, transporter mieten, kartons, firmenumzug", "/privatumzug", "Privatumzug", "Musterstadt"], l: [1, 2] },
    { id: "t", t: "Titel (je höchstens 30 Zeichen)", h: "Mindestens 3, hier üben wir 8. Google mischt sie, deshalb muss jeder allein funktionieren.", min: 8, zeilen: [["Titel 1", "Keyword", { max: 30 }], ["Titel 2", "Keyword mit Ort", { max: 30 }], ["Titel 3", "Nutzen", { max: 30 }], ["Titel 4", "Nutzen", { max: 30 }], ["Titel 5", "Beweis oder Fakt", { max: 30 }], ["Titel 6", "Ablauf", { max: 30 }], ["Titel 7", "Einwand auffangen", { max: 30 }], ["Titel 8", "CTA", { max: 30 }]],
      m: ["Aufhebungsvertrag prüfen", "Arbeitsrecht in Musterstadt", "Vor der Unterschrift prüfen", "Klauseln verständlich erklärt", "Antwort am nächsten Werktag", "Termin vor Ort oder per Video", "Kosten vorab besprechen", "Jetzt Termin anfragen"],
      w: ["Die Suchanfrage steht wörtlich im Titel. Das zeigt sofort: Hier bin ich richtig.", "Ort und Fachgebiet ohne Titel wie „Fachanwalt“. Den darf man nur nennen, wenn er verliehen ist.", "Trifft den richtigen Moment: Danach ist es meist schwieriger.", "Nutzen statt Selbstlob. „Beste Kanzlei“ wäre unsachlich und nicht belegbar.", "Konkrete Zusage, die man auch einhalten muss.", "Nimmt eine praktische Hürde.", "Kosten sind eine der größten Sorgen. „Kostenlos“ nur schreiben, wenn es stimmt.", "Ein klarer nächster Schritt, ohne Druck."],
      n: ["Umzugsfirma in Musterstadt", "Privatumzug in Musterstadt", "Umzug zum Festpreis", "Besichtigung auch per Video", "Seit 12 Jahren am Ort", "Besichtigen, planen, umziehen", "Halteverbot auf Wunsch", "Jetzt Angebot anfordern"], l: [2, 4, 6] },
    { id: "d", t: "Beschreibungen (je höchstens 90 Zeichen)", h: "Mindestens 2, möglich sind 4", min: 2, zeilen: [["Beschreibung 1", "", { max: 90 }], ["Beschreibung 2", "", { max: 90 }], ["Beschreibung 3", "", { max: 90, frei: true }], ["Beschreibung 4", "", { max: 90, frei: true }]],
      m: ["Wir prüfen Ihren Aufhebungsvertrag und erklären Ihnen die Folgen. Jetzt Termin anfragen.", "Termin in Musterstadt oder per Video. Rückmeldung am nächsten Werktag.", "Welche Klauseln sind wichtig? Wir besprechen Ihren Vertrag Punkt für Punkt.", "So läuft es ab: Anfrage senden, Unterlagen schicken, Ergebnis besprechen."],
      w: ["Leistung, Nutzen, CTA. Keine Zusage zum Ergebnis, denn das hängt vom Einzelfall ab.", "Beantwortet Wo und Wie schnell.", "Greift die Frage im Kopf auf, ohne Angst zu machen.", "Erklärt den Ablauf in drei Schritten und senkt die Hemmschwelle."],
      n: ["Privatumzug in Musterstadt: Wir besichtigen, nennen den Festpreis und packen mit an.", "Besichtigung vor Ort oder per Video. Danach wissen Sie, was Ihr Umzug kostet.", "Auf Wunsch beantragen wir das Halteverbot. Jetzt Angebot anfordern.", "Ein Team, ein Termin, ein Preis. So bleibt Ihr Umzugstag planbar."], l: [0, 3] },
    { id: "a", t: "Assets", zeilen: [["Sitelinks", "Vier Unterseiten"], ["Zusatzinfos", "Kurze Fakten"], ["Passt die Landingpage?", "Message Match: was muss dort oben stehen?"]],
      m: ["Ablauf, Kosten, Team, Kontakt", "Vor Ort und per Video, Antwort am nächsten Werktag", "Headline „Aufhebungsvertrag prüfen lassen“, Ablauf in drei Schritten, Formular ohne Scrollen erreichbar"],
      w: ["Jeder Link führt auf eine eigene, passende Seite.", "Fakten, die nicht schon im Titel stehen müssen.", "Die Seite muss halten, was die Anzeige verspricht. Sonst bezahlt man Klicks ohne Anfragen."],
      n: ["Ablauf, Preise und Leistungen, Bewertungen, Kontakt", "Festpreis nach Besichtigung, Halteverbot auf Wunsch", "Headline „Privatumzug in Musterstadt zum Festpreis“, Hinweis auf Videobesichtigung, Angebotsformular"], l: [2] }],
  check: ["Jeder Titel ist allein verständlich.", "Die Titel wiederholen sich nicht.", "Keyword, Nutzen, Beweis, Ablauf und CTA kommen vor.", "Alle Zusagen stimmen wirklich.", "Negative Keywords sind überlegt.", "Die URL führt zur passenden Seite.", "Keine Superlative ohne Beleg.", "Bei Kanzleien: sachlich, kein Erfolgsversprechen, keine Angstmache."],
  achte: ["„Festpreis nach Besichtigung“ ist genauer als „günstig“.", "Google kann Titel und Beschreibungen beliebig mischen. Lies drei zufällige Titel hintereinander: Klingt es noch richtig?"],
  pruefe: (w) => {
    const t = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => w("t", i).trim().toLowerCase()).filter(Boolean);
    const r = [];
    if (t.length > 1) r.push([new Set(t).size === t.length, "Kein Titel kommt doppelt vor"]);
    const ruf = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => w("t", i).includes("!")).length;
    if (ruf) r.push([false, "Ausrufezeichen im Titel: bei Google Ads nicht erlaubt"]);
    return r;
  }
},
{
  id: "landingpage", titel: "Landingpage-Gliederung", icon: "grid", gruppe: "anzeigen", bereiche: ["website", "texten", "sea", "wordpress"], min: 30,
  kurz: "Eine Seite, ein Ziel: von der Headline bis zum Formular.",
  muster: { art: "Dienstleister", titel: "Fotografin für Bewerbungsfotos", text: "Besucher kommen aus einer Anzeige zu „bewerbungsfotos musterstadt“. Ziel: Termin buchen.", fakten: ["Termin dauert 30 Minuten, Bilder am nächsten Werktag", "Paketpreis 89 Euro (ausgedacht), inklusive drei bearbeiteter Bilder", "Sorge der Kunden: „Ich bin nicht fotogen“"] },
  neu: { art: "Kanzlei", titel: "Kanzlei: Nebenkostenabrechnung prüfen", text: "Besucher kommen aus einer Anzeige zu „nebenkostenabrechnung prüfen lassen“. Ziel: Anfrage über das Formular.", fakten: ["Ablauf: Unterlagen schicken, Prüfung, Besprechung", "Kosten werden vor Beginn besprochen", "Sorge: „Lohnt sich das für mich?“", "Keine Erfolgsversprechen"] },
  teile: [
    { id: "o", t: "Oberer Bereich (ohne Scrollen)", zeilen: [["Ziel der Seite", "Eine Conversion", KURZ], ["Headline", "Nutzen und Anzeige passen zusammen", { max: 70 }], ["Subline", "Für wen, was, wie schnell?", { max: 140 }], ["CTA-Button", "Was passiert beim Klick?", { max: 30 }], ["Vertrauen in einer Zeile", "Fakt, der sofort beruhigt"]],
      m: ["Termin buchen", "Bewerbungsfotos in Musterstadt, auf denen Sie echt wirken", "30 Minuten im Studio, drei bearbeitete Bilder am nächsten Werktag. Auch für alle, die Kameras nicht mögen.", "Freien Termin wählen", "89 Euro inklusive drei bearbeiteter Bilder"],
      w: ["Alles auf der Seite wird an diesem Ziel gemessen.", "Das Suchwort steht drin (Message Match) und dazu der Nutzen „echt wirken“.", "Dauer, Ergebnis, Lieferzeit. Der letzte Satz nimmt die größte Sorge sofort auf.", "Beschreibt den nächsten Schritt. „Absenden“ wäre leer.", "Preisfrage sofort beantwortet. Ein Gesamtpreis ohne Überraschung."],
      n: ["Anfrage über das Formular", "Nebenkostenabrechnung prüfen lassen und Posten verstehen", "Wir sehen uns Ihre Abrechnung an und erklären verständlich, was auffällt und welche Schritte möglich sind.", "Anfrage senden", "Über die Kosten sprechen wir, bevor es losgeht."], l: [1, 3] },
    { id: "m", t: "Mittelteil", zeilen: [["Problem", "In den Worten der Person"], ["Lösung und Nutzen", "Drei Punkte"], ["Ablauf", "Drei Schritte"], ["Beweise", "Nur echte"], ["Preis oder Kosten", "So klar wie möglich"], ["FAQ 1", "Wichtigster Einwand mit Antwort"], ["FAQ 2", "Zweiter Einwand mit Antwort"]],
      m: ["„Auf Fotos sehe ich immer verkrampft aus.“", "Anleitung zu Haltung und Blick. Auswahl direkt am Bildschirm. Bilder passend für Lebenslauf und Profil.", "1. Termin wählen. 2. 30 Minuten im Studio. 3. Bilder am nächsten Werktag per Download.", "Echte Beispielbilder mit schriftlicher Einwilligung, aktuelle Bewertungen mit Link zur Quelle", "89 Euro inklusive drei bearbeiteter Bilder, weitere Bilder 15 Euro (ausgedacht)", "„Ich bin nicht fotogen.“ Wir nehmen uns Zeit und zeigen Ihnen jedes Bild. Sie wählen aus.", "„Was ziehe ich an?“ Kurze Tipps kommen mit der Terminbestätigung."],
      w: ["Ein O-Ton. Wer das liest, fühlt sich verstanden.", "Nutzen statt Ausrüstung. Welche Kamera benutzt wird, ist den meisten egal.", "Drei Schritte machen die Buchung überschaubar.", "Erfundene oder gekaufte Bewertungen sind verboten. Bei Personenfotos braucht es die Einwilligung.", "Preisangaben für Verbraucher sind Gesamtpreise.", "Der größte Einwand kommt zuerst und bekommt eine echte Antwort.", "Kleine Unsicherheiten halten auch vom Buchen ab."],
      n: ["„900 Euro Nachzahlung, und ich verstehe die Posten nicht.“", "Verständliche Erklärung der Posten. Hinweise auf Auffälligkeiten. Überblick über mögliche Schritte und Fristen.", "1. Anfrage senden. 2. Abrechnung und Mietvertrag schicken. 3. Ergebnis besprechen.", "Team mit Foto und Tätigkeitsbereich, Link zu echten Bewertungen", "Wie sich die Kosten zusammensetzen, erklären wir vor Beginn. Link zur Kostenseite.", "„Lohnt sich das für mich?“ Das hängt vom Einzelfall ab. Vor Beginn sprechen wir über Kosten und Möglichkeiten.", "„Welche Unterlagen brauche ich?“ Abrechnung, Mietvertrag und die Abrechnung des Vorjahres, falls vorhanden."], l: [2, 3, 5] },
    { id: "u", t: "Formular und Schluss", zeilen: [["Formularfelder", "So wenige wie möglich"], ["Hinweis am Formular", "Datenschutz und was danach passiert"], ["Schluss-CTA", "Derselbe wie oben", KURZ], ["Das lassen wir weg", "Ablenkung streichen"], ["So messen wir", "Conversion und Zusatzwert"]],
      m: ["Name, E-Mail, Termin. Telefon freiwillig.", "Link zur Datenschutzerklärung. „Sie erhalten sofort eine Bestätigung.“", "Freien Termin wählen", "Hochzeitsfotos, Blog, Social-Icons im oberen Bereich", "Buchungen ÷ Besucher × 100, dazu Abbrüche im Formular"],
      w: ["Jedes Feld kostet Anfragen. Datensparsamkeit ist außerdem ein Grundsatz des Datenschutzes.", "Sagt, was nach dem Klick passiert. Newsletter nur mit eigener, freiwilliger Einwilligung.", "Derselbe CTA, damit die Entscheidung einfach bleibt.", "Weglassen gehört zur Gliederung. Alles, was nicht zum Ziel führt, fliegt raus.", "Eine Hauptkennzahl und ein Hinweis, wo es hakt. Tracking nur mit der nötigen Einwilligung."],
      n: ["Name, E-Mail, kurze Beschreibung. Upload freiwillig, nur verschlüsselt.", "Link zur Datenschutzerklärung. „Wir melden uns am nächsten Werktag. Durch die Anfrage entsteht noch kein Mandat.“", "Anfrage senden", "Andere Rechtsgebiete, News, Bildkarussell", "Anfragen ÷ Besucher × 100, dazu Anteil passender Anfragen"], l: [0, 3] }],
  check: ["Die Seite hat genau ein Ziel.", "Headline und Anzeige passen zusammen.", "Oben ist ohne Scrollen klar: für wen, was, nächster Schritt.", "Der größte Einwand ist beantwortet.", "Beweise sind echt und belegbar.", "Das Formular fragt nur Nötiges ab.", "Der CTA ist überall derselbe.", "Impressum und Datenschutz sind erreichbar.", "Kein Erfolgsversprechen, kein künstlicher Zeitdruck."],
  achte: ["Auf „Lohnt sich das?“ antwortet die Musterlösung ehrlich, statt ein Ergebnis zu versprechen.", "Rechtliche Hinweise im Formular lässt man fachlich prüfen. Diese Übung ersetzt keine Beratung."]
},
{
  id: "ab-test", titel: "A/B-Test mit Hypothese", icon: "shuffle", gruppe: "anzeigen", bereiche: ["analyse", "website", "shop", "socialads"], min: 25,
  kurz: "Sauber testen und vorher ausrechnen, ob es sich lohnt.",
  muster: { art: "Shop", titel: "Kaffeerösterei: Produktseite", text: "Viele Besucher sehen die Versandkosten erst im Warenkorb und brechen dort ab. Zahlen ausgedacht.", fakten: ["12.000 Besucher der Produktseiten pro Monat", "480 legen etwas in den Warenkorb und kaufen", "Gewünscht: Verbesserung von 4 auf 5 %"] },
  neu: { art: "Kanzlei", titel: "Kanzlei: Kontaktformular", text: "Das Formular hat neun Felder. Die Vermutung: zu viele. Zahlen ausgedacht.", fakten: ["1.200 Besucher der Kontaktseite pro Monat", "36 senden eine Anfrage", "Gewünscht: Verbesserung von 3 auf 3,6 %"] },
  teile: [
    { id: "h", t: "Hypothese", zeilen: [["Beobachtung", "Was zeigen die Daten?"], ["Vermutete Ursache", "Warum ist das so?"], ["Eine Änderung", "Nur eine Sache"], ["Hypothese", "Weil … glauben wir, dass … zu … führt. Wir messen …"], ["Hauptkennzahl", "Genau eine", KURZ], ["Schutzkennzahl", "Was darf nicht schlechter werden?"]],
      m: ["Viele Besucher brechen im Warenkorb ab. In Mails fragen Kunden nach Versandkosten.", "Die Versandkosten überraschen erst spät.", "Versandkosten direkt unter dem Preis auf der Produktseite zeigen", "Weil die Versandkosten erst spät sichtbar sind, glauben wir, dass ein Hinweis direkt am Preis zu mehr Käufen führt. Wir messen den Anteil der Besucher, die kaufen.", "Kaufrate (Käufe ÷ Besucher)", "Durchschnittlicher Bestellwert"],
      w: ["Beginnt mit Daten, nicht mit einer Meinung.", "Eine Ursache, die man prüfen kann. „Design ist alt“ wäre zu ungenau.", "Nur eine Änderung. Sonst weiß man danach nicht, was gewirkt hat.", "Beobachtung, Änderung, Wirkung, Messung in einem Satz. Das schützt vor Schönreden.", "Vorher festlegen. Wer hinterher eine Kennzahl sucht, findet immer eine, die steigt.", "Mehr Käufe bei sinkendem Bestellwert wären kein echter Gewinn."],
      n: ["Nur 3 % der Besucher senden das Formular ab, es hat neun Felder.", "Zu viele Felder schrecken ab, besonders am Handy.", "Formular auf vier Felder kürzen: Name, E-Mail, Thema, Nachricht", "Weil das Formular neun Felder hat, glauben wir, dass vier Felder zu mehr Anfragen führen. Wir messen den Anteil der Besucher, die absenden.", "Absenderate (Anfragen ÷ Besucher)", "Anteil passender Anfragen"], l: [2, 3] },
    { id: "r", t: "Rechnen", h: "Faustregel je Variante: 16 × p × (1 − p) ÷ d². p = aktuelle Rate, d = gewünschter Unterschied, beides als Dezimalzahl. Gilt grob für 80 % Teststärke und 5 % Signifikanz.", zeilen: [["Besucher pro Monat", "", ZAHL], ["Conversions pro Monat", "", ZAHL], ["Aktuelle Rate in %", "Conversions ÷ Besucher × 100", ZAHL], ["Zielrate in %", "", ZAHL], ["Relative Verbesserung in %", "(Ziel − aktuell) ÷ aktuell × 100", ZAHL], ["Nötige Besucher je Variante", "Auf ganze Zahl runden", ZAHL], ["Testdauer in Monaten", "2 × Besucher je Variante ÷ Besucher pro Monat", ZAHL]],
      m: ["12000", "480", "4", "5", "25", "6144", "1,02"],
      w: ["Nur Besucher zählen, die die Änderung sehen können.", "Derselbe Zeitraum wie bei den Besuchern.", "480 ÷ 12.000 × 100 = 4 %", "Der kleinste Unterschied, der sich für uns lohnt.", "(5 − 4) ÷ 4 × 100 = 25 %. Vorsicht: Das ist 1 Prozentpunkt, aber 25 Prozent.", "16 × 0,04 × 0,96 ÷ 0,01² = 6.144", "2 × 6.144 ÷ 12.000 ≈ 1,02. Der Test braucht also gut einen Monat."],
      n: ["1200", "36", "3", "3,6", "20", "12933", "21,6"], l: [2, 4, 5, 6] },
    { id: "e", t: "Entscheidung", zeilen: [["Lohnt sich der Test?", "", { typ: "wahl", o: ["Ja, so testen", "Nein, anders lernen"] }], ["Begründung", "Dauer, Risiko, Nutzen"], ["Regel zum Beenden", "Vorher festlegen"], ["Das tun wir stattdessen oder zusätzlich", ""]],
      m: ["Ja, so testen", "Gut ein Monat ist machbar, das Risiko ist klein und die Änderung schnell gebaut.", "Nach Erreichen von 6.144 Besuchern je Variante und vollen Wochen (hier fünf Wochen). Nicht vorher abbrechen, auch wenn es gut aussieht.", "Während des Tests keine Rabattaktion starten"],
      w: ["Die Rechnung entscheidet mit, nicht das Bauchgefühl.", "Dauer, Risiko und Aufwand zusammen.", "Wer täglich schaut und bei „sieht gut aus“ stoppt, findet zu oft Scheingewinner. Volle Wochen gleichen Wochentage aus.", "Andere Aktionen verfälschen das Ergebnis, vor allem wenn sie nicht beide Varianten gleich treffen."],
      n: ["Nein, anders lernen", "Der Test würde fast 22 Monate dauern. Bis dahin ändert sich zu viel.", "Kein A/B-Test. Nach der Änderung acht Wochen beobachten und die Zahlen nur als Hinweis werten.", "Formular sofort kürzen (Datensparsamkeit ist ohnehin gut), fünf Personen beim Ausfüllen beobachten, Abbruchfelder ansehen"], l: [0, 2] }],
  check: ["Die Hypothese beginnt mit einer Beobachtung.", "Es wird nur eine Sache geändert.", "Es gibt eine Hauptkennzahl und eine Schutzkennzahl.", "Prozent und Prozentpunkte sind nicht verwechselt.", "Die nötige Besucherzahl ist berechnet.", "Die Regel zum Beenden steht vorher fest.", "Ich habe ehrlich geprüft, ob sich der Test lohnt.", "Wenn nicht: Es gibt einen anderen Weg zu lernen."],
  achte: ["Bei kleinen Besucherzahlen ist „nicht testen“ oft die bessere Antwort.", "Die Formel ist eine Faustregel. Für echte Tests nimmt man einen Stichprobenrechner.", "Vorher-nachher-Vergleiche sind schwächer als ein A/B-Test, weil sich gleichzeitig anderes ändert."],
  pruefe: (w, zahl, nah) => {
    const [b, c, p, z, rel, n, m] = [0, 1, 2, 3, 4, 5, 6].map((i) => zahl(w("r", i)));
    const r = [];
    if (b && c !== null && p !== null) r.push([nah(c / b * 100, p), `Aktuelle Rate: ${fmt(c)} ÷ ${fmt(b)} × 100 = ${fmt(c / b * 100)} %`]);
    if (p && z !== null && rel !== null) r.push([nah((z - p) / p * 100, rel), `Relative Verbesserung: ${fmt((z - p) / p * 100)} %`]);
    if (p && z !== null && z !== p && n !== null) { const s = 16 * p / 100 * (1 - p / 100) / Math.pow((z - p) / 100, 2); r.push([nah(s, n), `Besucher je Variante: rund ${fmt(Math.round(s))}`]); }
    if (b && n !== null && m !== null) r.push([nah(2 * n / b, m, 0.05), `Testdauer: 2 × ${fmt(n)} ÷ ${fmt(b)} = ${fmt(2 * n / b)} Monate`]);
    return r;
  }
},
/* ------------------------------------------------------------------ */
{
  id: "welcome-strecke", titel: "Welcome-Mail-Strecke", icon: "mail", gruppe: "texte", bereiche: ["crm", "texten", "shop"], min: 30,
  kurz: "Fünf Mails vom ersten Hallo bis zum ersten Angebot.",
  muster: { art: "Shop", titel: "Kaffeerösterei", text: "Neue Abonnenten haben sich für den Brühguide angemeldet und per Double-Opt-in bestätigt.", fakten: ["Versprochen: Brühguide als PDF und ein Newsletter alle zwei Wochen", "Ziel: erste Bestellung", "Ton: freundlich, Du-Form"] },
  neu: { art: "Kanzlei", titel: "Kanzlei für Arbeitsrecht", text: "Neue Abonnenten haben sich für die Checkliste „10 Punkte vor der Unterschrift“ und den Newsletter angemeldet und bestätigt.", fakten: ["Versprochen: Checkliste und monatlicher Newsletter", "Ziel: Vertrauen, später eine Anfrage", "Ton: sachlich, Sie-Form, keine Erfolgsversprechen"] },
  teile: [
    { id: "r", t: "Rahmen", zeilen: [["Trigger", "Wann startet die Strecke?"], ["Ziel", "Eine Handlung"], ["Ausstieg", "Wann bekommt jemand keine Mails dieser Strecke mehr?"], ["In jeder Mail", "Pflichtangaben und Technik"]],
      m: ["Klick auf den Bestätigungslink (Double-Opt-in)", "Erste Bestellung im Shop", "Nach einer Bestellung oder Abmeldung", "Impressum, Abmeldelink, erkennbarer Absender, Alt-Texte"],
      w: ["Erst nach der Bestätigung. Vorher darf nur die Bestätigungsmail ohne Werbung kommen.", "Ein Ziel, damit jede Mail weiß, wohin sie führt.", "Wer gekauft hat, soll nicht weiter zum ersten Kauf eingeladen werden.", "Wird einmal in der Vorlage angelegt und gilt dann für alle Mails."],
      n: ["Klick auf den Bestätigungslink (Double-Opt-in)", "Seite „Ablauf und Kosten“ ansehen, später Anfrage", "Nach einer Anfrage oder Abmeldung", "Impressum, Abmeldelink, erkennbarer Absender, Hinweis: allgemeine Information, keine Beratung"], l: [0, 2] },
    { id: "m", t: "Die fünf Mails", spalten: [["Tag", "0 = sofort", ZAHL], ["Betreff", "Richtwert: bis 50 Zeichen", { max: 50 }], ["Preheader", "Ergänzt den Betreff", { max: 90 }], ["Inhalt in Stichworten", ""], ["CTA", "Nur einer", KURZ]], zeilen: ["Mail 1: Willkommen", "Mail 2: Vorstellen", "Mail 3: Mehrwert", "Mail 4: Beweis", "Mail 5: Angebot"],
      m: [["0", "Dein Brühguide ist da", "Plus: was dich in den nächsten Tagen erwartet", "Guide liefern, kurz sagen, wie oft wir schreiben", "Guide öffnen"],
        ["2", "Wer röstet hier eigentlich?", "Ein kurzer Blick in unsere Rösterei", "Team und Rösten in drei Bildern, ein Satz zur Haltung", "Rösterei kennenlernen"],
        ["5", "Espresso zu sauer? Das hilft", "Drei Handgriffe, die du sofort testen kannst", "Mahlgrad, Menge, Zeit. Tipp aus dem Kundendienst", "Anleitung lesen"],
        ["9", "Das fragen uns Kunden am häufigsten", "Frische, Mahlgrad, Lieferung", "Drei echte Fragen mit Antwort, Link zu Bewertungen", "Antworten lesen"],
        ["14", "Finde deinen Kaffee", "Vier Sorten, drei Fragen, eine Empfehlung", "Kurzer Sortentest, Preise mit Grundpreis, Versandkosten klar nennen", "Sorte finden"]],
      w: ["Sofort liefern, was versprochen wurde. Wer wartet, verliert Vertrauen. Erwartungen setzen verringert Abmeldungen.", "Menschen zeigen, aber kurz. Es geht immer noch um die Leser.", "Nützlich ohne Verkauf. Das ist der Grund, die nächste Mail zu öffnen.", "Einwände beantworten. Nur echte Fragen und Bewertungen.", "Erst jetzt das Angebot, und zwar als Hilfe bei der Auswahl."],
      n: [["0", "Ihre Checkliste: 10 Punkte", "Und wie es mit dem Newsletter weitergeht", "Checkliste liefern, Rhythmus nennen, Hinweis: ersetzt keine Beratung", "Checkliste öffnen"],
        ["2", "Wer Ihnen hier schreibt", "Unser Team und unsere Themen", "Team mit Tätigkeitsbereichen, worum es im Newsletter geht", "Team kennenlernen"],
        ["5", "Aufhebungsvertrag: drei häufige Fragen", "Kurz und verständlich beantwortet", "Drei allgemeine Antworten mit Quelle, Link zum Ratgeber", "Ratgeber lesen"],
        ["9", "So läuft eine Prüfung ab", "Schritte, Unterlagen, Dauer", "Ablauf in drei Schritten, benötigte Unterlagen, keine Fälle von Mandanten", "Ablauf ansehen"],
        ["14", "Was kostet eine anwaltliche Prüfung?", "Wovon die Kosten abhängen", "Kostenfaktoren erklären, Kontaktweg ohne Druck", "Ablauf und Kosten ansehen"]], l: ["0.4", "1.1", "2.3", "4.1"] },
    { id: "k", t: "Messen", zeilen: [["Hauptkennzahl", "Passend zum Ziel", KURZ], ["Versandt", "Beispiel: 500", ZAHL], ["Klicks", "Beispiel: 40 Personen", ZAHL], ["Klickrate in %", "Klicks ÷ Versandt × 100", ZAHL], ["Warum nicht nur die Öffnungsrate?", ""]],
      m: ["Bestellungen aus der Strecke", "500", "40", "8", "Öffnungen werden durch Datenschutzfunktionen mancher Mailprogramme verfälscht. Klicks und Bestellungen sind verlässlicher."],
      w: ["Die Kennzahl folgt dem Ziel.", "Ausgedachte Beispielzahl. Genau genommen rechnet man mit zugestellten Mails.", "Personen, die geklickt haben, nicht die Summe aller Klicks.", "40 ÷ 500 × 100 = 8 %", "Manche Programme laden Bilder automatisch, dann zählt die Mail als geöffnet."],
      n: ["Klicks auf „Ablauf und Kosten“", "500", "40", "8", "Öffnungen sind ungenau, weil manche Programme Bilder automatisch laden. Klicks zeigen echtes Interesse."], l: [3] }],
  check: ["Die Strecke startet erst nach bestätigtem Double-Opt-in.", "Mail 1 liefert sofort, was versprochen wurde.", "Jede Mail hat ein Thema und einen CTA.", "Es kommt Nutzen vor dem Angebot.", "Betreff und Preheader ergänzen sich.", "Wer das Ziel erreicht hat, verlässt die Strecke.", "Impressum und Abmeldelink sind in jeder Mail.", "Bei Kanzleien: keine Mandatsgeschichten, keine Erfolgsversprechen."],
  achte: ["In der Musterlösung gibt es keinen „Beweis“ durch Fälle. Der Ablauf schafft Vertrauen, ohne die Verschwiegenheit zu berühren.", "Andere Abstände sind in Ordnung. Wichtig ist, dass sie angekündigt und nicht zu dicht sind."],
  pruefe: (w, zahl, nah) => {
    const d = [0, 1, 2, 3, 4].map((i) => zahl(w("m", i, 0))).filter((x) => x !== null);
    const r = [];
    if (d.length > 1) r.push([d.every((x, i) => !i || x > d[i - 1]), "Die Tage sind aufsteigend"]);
    const [v, k, q] = [1, 2, 3].map((i) => zahl(w("k", i)));
    if (v && k !== null && q !== null) r.push([nah(k / v * 100, q), `Klickrate: ${fmt(k)} ÷ ${fmt(v)} × 100 = ${fmt(k / v * 100)} %`]);
    return r;
  }
},
{
  id: "prompt", titel: "Prompt schreiben", icon: "sparkle", gruppe: "texte", bereiche: ["ki", "content", "texten"], min: 20,
  kurz: "Einen Auftrag an die KI bauen, der brauchbare Ergebnisse liefert.",
  muster: { art: "Kanzlei", titel: "Social-Post aus einem Ratgeber", text: "Aus einem veröffentlichten Ratgeber der Kanzlei zum Arbeitszeugnis soll ein LinkedIn-Post entstehen.", fakten: ["Der Ratgeber ist öffentlich und fachlich geprüft", "Leser: Personalverantwortliche und Angestellte", "Keine Mandantendaten in die KI"] },
  neu: { art: "Shop", titel: "Produkttext für einen Online-Shop", text: "Ein Shop für Zimmerpflanzen braucht einen Text für den Gießanzeiger. Er soll Anfängern helfen und keine erfundenen Eigenschaften enthalten.", fakten: ["Material: Ton und Holz, 20 cm hoch", "Zeigt an, ob die Erde trocken ist", "Braucht keine Batterie", "Preis 12,90 Euro (ausgedacht)"] },
  teile: [
    { id: "b", t: "Bausteine", zeilen: [["Rolle", "Aus welcher Sicht soll geschrieben werden?"], ["Aufgabe", "Ein Verb, ein Ergebnis"], ["Kontext", "Was muss die KI wissen?"], ["Zielgruppe", "Wer liest, in welcher Lage?"], ["Format", "Länge, Aufbau, Ausgabeform"], ["Regeln", "Was soll sie nicht tun?"], ["Material oder Beispiel", "Quelle, Stilbeispiel"], ["Bei Unklarheit", "Was soll sie tun, wenn etwas fehlt?"]],
      m: ["Du bist Social-Media-Redakteurin einer Kanzlei für Arbeitsrecht.", "Schreibe einen LinkedIn-Post, der den Ratgeber zum Arbeitszeugnis zusammenfasst.", "Der Ratgeber ist fachlich geprüft. Der Post soll zum Lesen des ganzen Artikels einladen.", "Angestellte, die gerade ein Zeugnis bekommen haben, und Personalverantwortliche. Keine juristischen Vorkenntnisse.", "Höchstens 900 Zeichen. Erste Zeile als Frage, dann drei kurze Punkte, zum Schluss ein CTA zum Artikel. Keine Emojis.", "Nutze nur Aussagen aus dem Text. Keine Erfolgsversprechen, keine Beratung im Einzelfall, keine erfundenen Urteile oder Zahlen.", "Artikeltext zwischen <text> und </text>.", "Wenn eine Angabe fehlt, schreibe [FEHLT: …] statt zu raten."],
      w: ["Die Rolle gibt Ton und Blickwinkel vor. Allein reicht sie nicht, deshalb folgen die anderen Bausteine.", "Ein klares Verb und ein Ergebnis. „Mach was zu Zeugnissen“ wäre offen für alles.", "Die KI kennt weder Anlass noch Ziel. Beides muss dastehen.", "Vorkenntnisse und Lage steuern die Wortwahl.", "Prüfbar formuliert: Länge, Aufbau, Anzahl. „Kurz und knackig“ versteht jeder anders.", "Begrenzt Erfindungen und hält die Werbung sachlich. Prüfen muss ein Mensch trotzdem.", "Klare Trennzeichen zeigen, was Auftrag und was Material ist.", "Erlaubt der KI, eine Lücke zu melden. Das verringert Raten."],
      n: ["Du bist Produkttexterin in einem Shop für Zimmerpflanzen.", "Schreibe eine Produktbeschreibung für einen Gießanzeiger.", "Viele Anfänger gießen zu viel. Der Text soll erklären, wie der Anzeiger dabei hilft, und zur Entscheidung führen.", "Pflanzen-Anfänger, die unsicher sind, wann sie gießen sollen. Lesen am Handy.", "Headline bis 60 Zeichen, zwei Sätze Einstieg, drei Stichpunkte mit Nutzen, eine FAQ. Insgesamt höchstens 120 Wörter, Du-Form.", "Nur die genannten Fakten verwenden. Keine Garantien, keine erfundenen Maße, Siegel oder Bewertungen.", "Fakten zwischen <fakten> und </fakten>: Ton und Holz, 20 cm, zeigt trockene Erde an, keine Batterie, 12,90 Euro.", "Fehlt eine Angabe, schreibe [FEHLT: …]."], l: [1, 4, 5, 7] },
    { id: "p", t: "Der fertige Prompt", zeilen: [["Prompt", "So, dass du ihn direkt kopieren kannst"], ["Zweiter Schritt", "Wie lässt du nachbessern?"], ["Deine Prüfung danach", "Was kontrollierst du selbst?"], ["Das gebe ich nicht ein", "Daten, die nicht in die KI gehören"]],
      m: ["Du bist Social-Media-Redakteurin einer Kanzlei für Arbeitsrecht. Schreibe einen LinkedIn-Post, der den folgenden, fachlich geprüften Ratgeber zusammenfasst und zum Lesen einlädt. Zielgruppe: Angestellte mit neuem Zeugnis und Personalverantwortliche ohne juristische Vorkenntnisse. Format: höchstens 900 Zeichen, erste Zeile als Frage, drei kurze Punkte, ein CTA zum Artikel, keine Emojis. Regeln: nur Aussagen aus dem Text, keine Erfolgsversprechen, keine Einzelfallberatung, keine erfundenen Urteile oder Zahlen. Fehlt etwas, schreibe [FEHLT: …]. <text> … </text>", "„Nenne drei andere erste Zeilen: eine mit Zahl, eine mit Fehler, eine mit Alltagsszene.“", "Jede Aussage mit dem Artikel vergleichen, Zeichen zählen, Ton prüfen, fachliche Freigabe einholen", "Namen, Aktenzeichen, Mails von Mandanten, interne Zahlen"],
      w: ["Alle Bausteine in einer logischen Reihenfolge. Material kommt zuletzt.", "Gezielt nachbessern statt „mach es besser“. Varianten sind oft hilfreicher als eine Korrektur.", "Die KI kann überzeugend falsch liegen. Die Verantwortung bleibt beim Menschen.", "Verschwiegenheit und Datenschutz. Auch scheinbar anonyme Fälle können erkennbar sein."],
      n: ["Du bist Produkttexterin in einem Shop für Zimmerpflanzen. Schreibe eine Produktbeschreibung für einen Gießanzeiger. Kontext: Viele Anfänger gießen zu viel, der Text soll erklären, wie der Anzeiger hilft. Zielgruppe: unsichere Anfänger am Handy. Format: Headline bis 60 Zeichen, zwei Sätze Einstieg, drei Stichpunkte mit Nutzen, eine FAQ, höchstens 120 Wörter, Du-Form. Regeln: nur die genannten Fakten, keine Garantien, keine erfundenen Maße, Siegel oder Bewertungen. Fehlt etwas, schreibe [FEHLT: …]. <fakten> Ton und Holz, 20 cm, zeigt trockene Erde an, keine Batterie, 12,90 Euro </fakten>", "„Kürze den Einstieg auf einen Satz und beginne mit dem Problem der Anfänger.“", "Fakten abgleichen, Wörter zählen, laut lesen, Preisangaben und Versandkosten im Shop prüfen", "Kundendaten, Einkaufspreise, Zugangsdaten"], l: [1, 2] }],
  check: ["Es gibt eine klare Aufgabe mit einem Ergebnis.", "Zielgruppe und Ziel stehen im Prompt.", "Das Format ist messbar (Länge, Anzahl, Aufbau).", "Die Regeln verhindern erfundene Angaben.", "Material ist vom Auftrag getrennt.", "Die KI darf sagen, dass etwas fehlt.", "Ich habe festgelegt, was ich selbst prüfe.", "Es sind keine vertraulichen oder persönlichen Daten enthalten."],
  achte: ["Das Muster ist ein möglicher Aufbau. Die Reihenfolge darf anders sein, wenn alles verständlich bleibt.", "Probiere deinen Prompt aus und notiere, was im Ergebnis gestört hat. Das ist die beste Rückmeldung."]
}
];

const GRUPPEN = [
  { id: "strategie", titel: "Strategie & Journey", color: "#2563eb" },
  { id: "seo", titel: "SEO & Content", color: "#059669" },
  { id: "social", titel: "Social & Video", color: "#db2777" },
  { id: "anzeigen", titel: "Anzeigen & Website", color: "#d97706" },
  { id: "texte", titel: "E-Mail & KI", color: "#7c3aed" }
];

/* ==========================================================================
   Darstellung
   ========================================================================== */

const KEY = "lernapp-werkstatt";
const STUFEN = [
  ["Muster ansehen", "Fertige Lösung lesen und verstehen, warum jede Stelle so ist."],
  ["Lücken füllen", "Derselbe Fall, aber wichtige Stellen fehlen."],
  ["Allein machen", "Ein neuer Fall, ein leeres Blatt. Danach selbst bewerten und vergleichen."]
];

/* ---------- Kleine Helfer ---------- */

function klein(t) { return String(t || "").toLowerCase(); }
function fmt(n) { return Number(n).toLocaleString("de-DE", { maximumFractionDigits: 2 }); }
function zahl(text) {
  let t = String(text ?? "").replace(/[\s %€]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}
function nah(soll, ist, tol = 0.02) { return Math.abs(soll - ist) <= Math.max(0.006, Math.abs(soll) * tol); }
function laenge(t) { return [...String(t || "")].length; }
function tag(iso) {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || "");
  return m ? `${m[3]}.${m[2]}.${m[1]}` : "";
}
function zeige(wert, o) {
  const t = String(wert ?? "").trim();
  if (!t) return "";
  if (o.typ === "datum") return tag(t) || t;
  if (o.typ === "zahl") { const n = zahl(t); return n === null ? t : fmt(n); }
  return t;
}
const aufgabe = (id) => AUFGABEN.find((a) => a.id === id);
const gruppe = (a) => GRUPPEN.find((g) => g.id === a.gruppe);
const link = (a, ...rest) => `#/${["werkstatt", a.id, ...rest].join("/")}`;

/* Jede Zeile eines Teils in einheitlicher Form: Label und Zellen. */
function zeilen(t) {
  return t.zeilen.map((z, r) => {
    const label = Array.isArray(z) ? z[0] : z;
    const spalten = t.spalten || [z];
    return {
      r, label,
      zellen: spalten.map((s, c) => ({
        key: `${t.id}.${r}.${c}`, kurz: `${r}.${c}`, label: t.spalten ? s[0] : label, hilfe: s[1] || "", o: s[2] || {},
        m: t.spalten ? t.m[r][c] : t.m[r], n: t.spalten ? t.n[r][c] : t.n[r],
        luecke: t.l.includes(t.spalten ? `${r}.${c}` : r)
      })),
      warum: t.w[r]
    };
  });
}
const alleZellen = (a) => a.teile.flatMap((t) => zeilen(t).flatMap((z) => z.zellen));

/* ---------- Speicher ---------- */

function laden() {
  const s = loadJSON(KEY, null);
  return s && typeof s === "object" && s.a && typeof s.a === "object" ? s : { v: 1, a: {} };
}
function stand(id, s = laden()) {
  const e = s.a[id] || {};
  return { s1: e.s1 || "", l: { werte: {}, auf: {}, bew: {}, ...(e.l || {}) }, v: Array.isArray(e.v) ? e.v : [], nochmal: e.nochmal || "" };
}
/* Vor jedem Schreiben neu lesen, damit ein zweites Fenster nichts verliert. */
function aendern(id, fn) {
  const s = laden();
  const e = stand(id, s);
  fn(e);
  s.a[id] = e;
  return saveJSON(KEY, s);
}

let offen = null;
let timer = 0;
function sofortSpeichern() {
  clearTimeout(timer);
  const fn = offen;
  offen = null;
  if (fn) fn();
}
function spaeterSpeichern(fn) {
  offen = fn;
  clearTimeout(timer);
  timer = setTimeout(sofortSpeichern, 300);
}
window.addEventListener("pagehide", sofortSpeichern);
window.addEventListener("hashchange", sofortSpeichern);
document.addEventListener("visibilitychange", () => { if (document.hidden) sofortSpeichern(); });
window.addEventListener("resize", () => document.querySelectorAll(".ws textarea").forEach(wachsen));

function fertigeVersuche(e) { return e.v.filter((v) => v.ende); }
function stufenStand(a, e) {
  const n = alleZellen(a).filter((z) => z.luecke).length;
  const auf = alleZellen(a).filter((z) => z.luecke && e.l.auf[z.key]).length;
  const f = fertigeVersuche(e).length, o = e.v.length - f;
  return [
    { ok: !!e.s1, an: !!e.s1, text: e.s1 ? "Angesehen" : "Noch nicht angesehen" },
    { ok: !!e.l.fertig, an: auf > 0 || Object.values(e.l.werte).some(Boolean), text: e.l.fertig && auf < n ? `Schon geschafft, neue Runde: ${auf} von ${n}` : `${auf} von ${n} Lücken` },
    { ok: f > 0, an: e.v.length > 0, text: [f ? plural(f, "Versuch fertig", "Versuche fertig") : "", o ? plural(o, "Entwurf", "Entwürfe") : ""].filter(Boolean).join(", ") || "Noch kein Versuch" }
  ];
}
const faellig = (e) => !!e.nochmal && e.nochmal <= todayStr();
function naechste(a, e) {
  const st = stufenStand(a, e);
  const i = st.findIndex((x) => !x.ok);
  return i < 0 ? 3 : i + 1;
}
function icons() {
  const neu = {
    hammer: '<path d="m15 12-8.5 8.5a2.12 2.12 0 0 1-3-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/>',
    kopie: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    cursor: '<path d="m4 4 7 17 2.5-7.5L21 11z"/>',
    journey: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
    uhr: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    muell: '<path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>'
  };
  Object.keys(neu).forEach((k) => { if (!ICONS[k]) ICONS[k] = neu[k]; });
}
const farbe = (a) => `--ws:${gruppe(a).color}`;
const absatz = (t) => esc(t).replace(/\n/g, "<br />");

/* ---------- Bausteine ---------- */

function fallBox(f, titel) {
  return `<section class="card ws-fall"><p class="ws-kicker">${esc(titel)} · ${esc(f.art)} (ausgedacht)</p><h2>${esc(f.titel)}</h2><p>${esc(f.text)}</p>${f.fakten ? `<ul>${f.fakten.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>`;
}
function zaehler(z, wert) {
  if (!z.o.max) return "";
  const n = laenge(wert);
  return `<span class="ws-zahl${n > z.o.max ? " is-zuviel" : ""}" data-ws-zahl="${z.key}">${n} / ${z.o.max}${n > z.o.max ? " zu lang" : ""}</span>`;
}
function eingabe(z, wert, name) {
  const id = `ws-${z.key.replace(/\./g, "-")}`;
  const o = z.o;
  const hilfe = z.hilfe ? `<small id="${id}-h">${esc(z.hilfe)}</small>` : "";
  const attr = `id="${id}" data-ws-key="${z.key}"${name ? ` aria-label="${esc(name)}"` : ""}${z.hilfe ? ` aria-describedby="${id}-h"` : ""}`;
  let feld;
  if (o.typ === "wahl") feld = `<select ${attr}><option value="">Bitte wählen</option>${o.o.map((x) => `<option${x === wert ? " selected" : ""}>${esc(x)}</option>`).join("")}</select>`;
  else if (o.typ === "datum") feld = `<input type="date" ${attr} value="${esc(wert)}" />`;
  else if (o.typ === "zahl") feld = `<input type="text" inputmode="decimal" autocomplete="off" ${attr} value="${esc(wert)}" />`;
  else if (o.kurz) feld = `<input type="text" autocomplete="off" ${attr} value="${esc(wert)}" />`;
  else feld = `<textarea rows="${o.max && o.max <= 90 ? 1 : 2}" ${attr}>${esc(wert)}</textarea>`;
  return `<div class="ws-feld"><label for="${id}">${esc(z.label)}${o.frei ? " <i>(freiwillig)</i>" : ""}</label>${hilfe}${feld}${zaehler(z, wert)}</div>`;
}
/* Passende Arbeitshelfer je Aufgabe. */
const HELFER = {
  "suchanzeige": [["rsa", "Google-Anzeige: Zeichen und Vorschau"]],
  "title-meta": [["snippet", "Title & Meta Description: Länge und Vorschau"]],
  "funnel": [["funnel", "Funnel-Durchrechner"]],
  "ab-test": [["stichprobe", "Stichprobe berechnen"], ["check-abtest", "Checkliste A/B-Test"]],
  "welcome-strecke": [["betreff", "Betreff & Preheader"], ["utm", "UTM-Baukasten für die Links"]],
  "reel-skript": [["caption", "Social-Caption: Zeichen zählen"]],
  "landingpage": [["check-landingpage", "Checkliste Landingpage"]],
  "content-briefing": [["check-blog", "Checkliste Blogartikel"]]
};
const helferLinks = (a) => (HELFER[a.id] ? `<nav class="ws-links ws-helfer" aria-label="Passende Arbeitshelfer"><span>Im Arbeitshelfer:</span>${HELFER[a.id].map(([id, t]) => `<a href="#/helfer/${id}">${esc(t)}</a>`).join("")}</nav>` : "");
function teilKopf(t, i, n) {
  return `<header class="ws-teilkopf"><span>${i + 1}/${n}</span><h2>${esc(t.t)}</h2>${t.h ? `<p>${esc(t.h)}</p>` : ""}</header>`;
}
function stufenLeiste(a, aktiv) {
  const st = stufenStand(a, stand(a.id));
  return `<nav class="ws-stufen" aria-label="Stufen">${STUFEN.map((s, i) => `<a href="${link(a, i + 1)}" class="${i + 1 === aktiv ? "is-aktiv" : ""}${st[i].ok ? " is-ok" : ""}"${i + 1 === aktiv ? ' aria-current="step"' : ""}><b>${st[i].ok ? icon("check") : i + 1}</b><span>${s[0]}</span></a>`).join("")}</nav>`;
}
function rahmen(a, stufe, html) {
  return `<div class="ws" style="${farbe(a)}">${pageHead({ eyebrow: `Stufe ${stufe} · ${STUFEN[stufe - 1][0]}`, title: esc(a.titel), color: gruppe(a).color })}${stufenLeiste(a, stufe)}${html}</div>`;
}
function krumen(a, letzte) {
  const c = [{ label: "Start", href: "#/" }, { label: "Werkstatt", href: "#/werkstatt" }];
  if (a) c.push({ label: a.titel, href: link(a) });
  if (letzte) c.push({ label: letzte });
  return c;
}
async function kopieren(text) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; } catch (error) {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.appendChild(el);
    el.select();
    el.setSelectionRange(0, text.length);
    try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
    el.remove();
  }
  toast(ok ? "Kopiert" : "Kopieren nicht möglich", ok ? "check" : "x");
}
function alsText(a, werte, kopf) {
  const z = [a.titel, ...kopf, ""];
  a.teile.forEach((t) => {
    z.push(t.t.toUpperCase());
    zeilen(t).forEach((r) => {
      if (t.spalten) {
        z.push(`${r.label}`);
        r.zellen.forEach((c) => z.push(`  ${c.label}: ${zeige(werte[c.key], c.o) || "–"}`));
      } else z.push(`${r.label}: ${zeige(werte[r.zellen[0].key], r.zellen[0].o) || "–"}`);
    });
    z.push("");
  });
  return z.join("\n").trim();
}
function fallText(a, v) { return v.fall === "eigen" ? `Eigener Fall: ${v.fallText || "(nicht beschrieben)"}` : `Fall: ${a.neu.titel}. ${a.neu.text}`; }
const musterWerte = (a, feld) => Object.fromEntries(alleZellen(a).map((z) => [z.key, z[feld]]));
/* Felder wachsen mit dem Text mit. */
function wachsen(el) {
  if (el.tagName !== "TEXTAREA") return;
  el.style.height = "auto";
  el.style.height = `${el.scrollHeight + 2}px`;
}
function wachsenAlle(root) { root.querySelectorAll("textarea").forEach(wachsen); }
function zaehlen(root, el) {
  const z = [...root.querySelectorAll("[data-ws-zahl]")].find((x) => x.dataset.wsZahl === el.dataset.wsKey);
  if (!z) return;
  const max = Number(z.textContent.split("/")[1].replace(/\D/g, ""));
  const n = laenge(el.value);
  z.textContent = `${n} / ${max}${n > max ? " zu lang" : ""}`;
  z.classList.toggle("is-zuviel", n > max);
}
function zuHin(el) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 80;
  window.scrollTo({ top: Math.max(0, y) });
}

/* ---------- Übersicht ---------- */

function viewListe() {
  const s = laden();
  const alle = AUFGABEN.map((a) => [a, stand(a.id, s)]);
  const fertig = alle.filter(([, e]) => fertigeVersuche(e).length).length;
  const schritte = alle.reduce((n, [a, e]) => n + stufenStand(a, e).filter((x) => x.ok).length, 0);
  const dran = alle.filter(([, e]) => faellig(e));
  const entwuerfe = alle.filter(([, e]) => e.v.some((v) => !v.ende));
  const karte = ([a, e]) => {
    const st = stufenStand(a, e);
    return `<a class="card ws-karte" href="${link(a)}" style="${farbe(a)}"><span class="ws-icon">${icon(a.icon)}</span><span class="ws-ktext"><strong>${esc(a.titel)}</strong><span>${esc(a.kurz)}</span><small>${icon("uhr")} etwa ${a.min} Min. für Stufe 3${faellig(e) ? ' <b class="ws-dran">wieder dran</b>' : ""}</small></span><span class="ws-punkte" aria-label="${st.filter((x) => x.ok).length} von 3 Stufen">${st.map((x) => `<i class="${x.ok ? "is-ok" : x.an ? "is-an" : ""}"></i>`).join("")}</span></a>`;
  };
  const block = (titel, liste) => liste.length ? `<h2 class="section-title spaced">${titel}</h2><div class="ws-liste">${liste.map(karte).join("")}</div>` : "";
  return {
    title: "Praxis-Werkstatt", back: "#/", crumbs: [{ label: "Start", href: "#/" }, { label: "Werkstatt" }],
    html: `<div class="ws">${pageHead({ eyebrow: "Können statt nur wissen", title: "Praxis-Werkstatt", text: "Echte Arbeitsaufgaben in drei Stufen: Muster verstehen, Lücken füllen, allein machen.", color: "#d97706" })}
      <section class="card ws-stand"><div><strong>${fertig} von ${AUFGABEN.length}</strong> Aufgaben allein geschafft</div><div class="ws-balken" role="img" aria-label="${schritte} von ${AUFGABEN.length * 3} Stufen"><i style="width:${schritte / (AUFGABEN.length * 3) * 100}%"></i></div><small>${schritte} von ${AUFGABEN.length * 3} Stufen</small></section>
      ${block("Wieder dran", dran)}
      ${block("Offene Entwürfe", entwuerfe.filter((x) => !dran.includes(x)))}
      ${GRUPPEN.map((g) => block(esc(g.titel), alle.filter(([a]) => a.gruppe === g.id))).join("")}
      <p class="hint ws-hinweis">Firmen, Personen und Zahlen sind ausgedacht. Rechtliche Hinweise sind allgemein und ersetzen keine Beratung.</p></div>`
  };
}

function viewAufgabe(a) {
  const e = stand(a.id);
  const st = stufenStand(a, e);
  const n = naechste(a, e);
  const ber = (typeof RUNDUM !== "undefined" ? RUNDUM : []).filter((b) => a.bereiche.includes(b.id));
  const versuche = [...e.v].reverse();
  return {
    title: a.titel, back: "#/werkstatt", crumbs: krumen(null, a.titel),
    html: `<div class="ws" style="${farbe(a)}">${pageHead({ eyebrow: gruppe(a).titel, title: esc(a.titel), text: esc(a.kurz), color: gruppe(a).color })}
      ${e.nochmal ? `<p class="card ws-nochmal">${icon("uhr")}<span>${faellig(e) ? "Heute wieder dran: Versuch es noch einmal ohne Muster." : `Wiederholung geplant für den ${tag(e.nochmal)}.`}</span><button class="btn btn-ghost" data-ws="nochmal-weg" type="button">Entfernen</button></p>` : ""}
      <div class="stack ws-schritte">${STUFEN.map((s, i) => `<a class="card ws-schritt${i + 1 === n ? " is-naechste" : ""}${st[i].ok ? " is-ok" : ""}" href="${link(a, i + 1)}"><b>${st[i].ok ? icon("check") : i + 1}</b><span><strong>${s[0]}</strong><span>${s[1]}</span><small>${st[i].text}</small></span>${icon("arrowRight")}</a>`).join("")}</div>
      ${helferLinks(a)}
      <h2 class="section-title spaced">Worum es geht</h2><div class="ws-zwei">${fallBox(a.muster, "Muster")}${fallBox(a.neu, "Neuer Fall")}</div>
      ${versuche.length ? `<h2 class="section-title spaced">Deine Versuche</h2><div class="stack">${versuche.map((v) => `<a class="card ws-versuch" href="${link(a, 3, v.id)}"><span><strong>${v.fall === "eigen" ? esc((v.fallText || "Eigener Fall").slice(0, 60)) : esc(a.neu.titel)}</strong><small>${v.ende ? `Fertig am ${tag(v.ende)} · ${(v.check || []).length} von ${a.check.length} Punkten erfüllt` : `Entwurf vom ${tag(v.start)}`}</small></span>${icon("arrowRight")}</a>`).join("")}</div>` : ""}
      ${ber.length ? `<h2 class="section-title spaced">Nachlesen</h2><p class="ws-links">${ber.map((b) => `<a href="#/rundum/${b.id}">${esc(b.titel)}</a>`).join("")}</p>` : ""}
    </div>`,
    mount(root) {
      root.querySelector(".ws").addEventListener("click", (ev) => {
        if (!ev.target.closest('[data-ws="nochmal-weg"]')) return;
        aendern(a.id, (x) => { x.nochmal = ""; });
        root.querySelector(".ws-nochmal").remove();
      });
    }
  };
}

/* ---------- Stufe 1: Muster ---------- */

function viewMuster(a) {
  const n = a.teile.length;
  return {
    title: `${a.titel}: Muster`, back: link(a), crumbs: krumen(a, "Muster"),
    html: rahmen(a, 1, `${fallBox(a.muster, "Musterfall")}
      ${a.teile.map((t, i) => `<section class="ws-teil">${teilKopf(t, i, n)}${zeilen(t).map((z) => `<article class="card ws-zeile">${t.spalten ? `<h3>${esc(z.label)}</h3><dl>${z.zellen.map((c) => `<div><dt>${esc(c.label)}</dt><dd>${absatz(zeige(c.m, c.o))}${c.o.max ? ` <small>${laenge(c.m)} / ${c.o.max}</small>` : ""}</dd></div>`).join("")}</dl>` : `<h3>${esc(z.label)}</h3><p class="ws-wert">${absatz(zeige(z.zellen[0].m, z.zellen[0].o))}${z.zellen[0].o.max ? ` <small>${laenge(z.zellen[0].m)} / ${z.zellen[0].o.max} Zeichen</small>` : ""}</p>`}<p class="ws-warum"><b>Warum so?</b> ${esc(z.warum)}</p></article>`).join("")}</section>`).join("")}
      <div class="ws-leiste"><button class="btn btn-primary" type="button" data-ws="gesehen">Verstanden, weiter zu den Lücken</button><button class="btn btn-soft" type="button" data-ws="kopie">${icon("kopie")} Muster kopieren</button></div>`),
    mount(root) {
      root.querySelector(".ws").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-ws]");
        if (!b) return;
        if (b.dataset.ws === "gesehen") { aendern(a.id, (e) => { e.s1 = e.s1 || todayStr(); }); location.hash = link(a, 2); }
        if (b.dataset.ws === "kopie") kopieren(alsText(a, musterWerte(a, "m"), [`Musterfall: ${a.muster.titel}. ${a.muster.text}`, "(ausgedachtes Beispiel)"]));
      });
    }
  };
}

/* ---------- Stufe 2: Lücken ---------- */

function luecke(c, z, t, l) {
  const wert = l.werte[c.key] || "";
  const auf = !!l.auf[c.key];
  const name = `${t.t}, ${z.label}${t.spalten ? `, ${c.label}` : ""}`;
  if (!auf) return `<div class="ws-luecke" data-ws-gap="${c.key}">${eingabe(c, wert, name)}<button class="btn btn-soft" type="button" data-ws="auf" data-ws-k="${c.key}">${wert.trim() ? "Vergleichen" : "Auflösen"}</button></div>`;
  const hart = c.o.typ === "zahl" || c.o.typ === "wahl" || c.o.typ === "datum";
  const treffer = c.o.typ === "zahl" ? zahl(wert) !== null && nah(zahl(c.m), zahl(wert)) : wert === c.m;
  const bew = l.bew[c.key];
  return `<div class="ws-luecke is-auf" data-ws-gap="${c.key}" tabindex="-1"><h4>${esc(c.label)}</h4>
    <div class="ws-paar"><div><small>Deine Antwort</small><p>${absatz(zeige(wert, c.o)) || "<i>leer</i>"}</p>${c.o.max && wert ? `<small class="ws-zahl${laenge(wert) > c.o.max ? " is-zuviel" : ""}">${laenge(wert)} / ${c.o.max}</small>` : ""}</div><div class="is-muster"><small>Muster</small><p>${absatz(zeige(c.m, c.o))}</p></div></div>
    <p class="ws-warum"><b>Warum so?</b> ${esc(z.warum)}</p>
    ${hart ? `<p class="ws-urteil ${treffer ? "is-ok" : "is-nein"}">${icon(treffer ? "check" : "x")} ${treffer ? "Stimmt mit dem Muster überein" : c.o.typ === "zahl" ? "Weicht vom Muster ab, rechne noch einmal nach" : "Anders als im Muster. Überzeugt dich die Begründung?"}</p>`
      : `<div class="ws-selbst" role="group" aria-label="Selbst einschätzen"><button type="button" data-ws="bew" data-ws-k="${c.key}" data-ws-w="1" aria-pressed="${bew === 1}">Sinngemäß getroffen</button><button type="button" data-ws="bew" data-ws-k="${c.key}" data-ws-w="0" aria-pressed="${bew === 0}">Noch nicht</button></div>`}
    <button class="ws-mini" type="button" data-ws="zu" data-ws-k="${c.key}">Noch einmal bearbeiten</button></div>`;
}

function viewLuecken(a) {
  const start = stand(a.id);
  const alle = alleZellen(a).filter((c) => c.luecke);
  const ort = {};
  a.teile.forEach((t) => zeilen(t).forEach((z) => z.zellen.forEach((c) => { ort[c.key] = [c, z, t]; })));
  const fest = (c) => `<div class="ws-fest"><h4>${esc(c.label)}</h4><p>${absatz(zeige(c.m, c.o))}</p></div>`;
  const fuss = (l) => {
    const n = alle.filter((c) => l.auf[c.key]).length;
    return `<p class="ws-mitte">${n} von ${alle.length} Lücken verglichen</p><div class="ws-leiste">${n === alle.length ? `<a class="btn btn-primary" href="${link(a, 3)}">Weiter: allein machen</a>` : ""}<button class="btn btn-soft" type="button" data-ws="kopie">${icon("kopie")} Kopieren</button>${n ? `<button class="btn btn-ghost" type="button" data-ws="leeren">Alle Lücken neu üben</button>` : ""}</div>`;
  };
  return {
    title: `${a.titel}: Lücken`, back: link(a), crumbs: krumen(a, "Lücken"),
    html: rahmen(a, 2, `${fallBox(a.muster, "Musterfall")}<p class="hint">Fülle die Lücken aus, erst dann vergleichen. Viele Antworten sind richtig: Bei Texten schätzt du selbst ein, ob du den Kern getroffen hast.</p>
      ${a.teile.map((t, i) => `<section class="ws-teil">${teilKopf(t, i, a.teile.length)}${zeilen(t).map((z) => `<article class="card ws-zeile">${t.spalten ? `<h3>${esc(z.label)}</h3>` : ""}${z.zellen.map((c) => c.luecke ? luecke(c, z, t, start.l) : fest(c)).join("")}</article>`).join("")}</section>`).join("")}
      <p class="ws-status" data-ws-status aria-live="polite"></p><div data-ws-fuss>${fuss(start.l)}</div>`),
    mount(root) {
      const el = root.querySelector(".ws");
      const werte = { ...start.l.werte };
      const gap = (k) => [...el.querySelectorAll("[data-ws-gap]")].find((x) => x.dataset.wsGap === k);
      const speichern = () => {
        const ok = aendern(a.id, (e) => { e.l.werte = { ...werte }; });
        const s = el.querySelector("[data-ws-status]");
        if (s) s.textContent = ok ? "Entwurf gespeichert" : "Nicht gespeichert";
      };
      const neu = (k) => {
        const l = stand(a.id).l;
        gap(k).outerHTML = luecke(...ort[k], l);
        el.querySelector("[data-ws-fuss]").innerHTML = fuss(l);
        wachsenAlle(gap(k));
      };
      wachsenAlle(el);
      const tippen = (ev) => {
        const k = ev.target.dataset.wsKey;
        if (!k) return;
        werte[k] = ev.target.value;
        wachsen(ev.target);
        zaehlen(el, ev.target);
        gap(k).querySelector('[data-ws="auf"]').textContent = ev.target.value.trim() ? "Vergleichen" : "Auflösen";
        spaeterSpeichern(speichern);
      };
      el.addEventListener("input", tippen);
      el.addEventListener("change", tippen);
      el.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-ws]");
        if (!b) return;
        const k = b.dataset.wsK;
        sofortSpeichern();
        if (b.dataset.ws === "auf") {
          aendern(a.id, (e) => { e.l.auf[k] = 1; if (alle.every((c) => e.l.auf[c.key])) e.l.fertig = e.l.fertig || todayStr(); });
          neu(k);
          gap(k).focus({ preventScroll: true });
        } else if (b.dataset.ws === "zu") {
          aendern(a.id, (e) => { delete e.l.auf[k]; delete e.l.bew[k]; });
          neu(k);
          gap(k).querySelector("[data-ws-key]").focus();
        } else if (b.dataset.ws === "bew") {
          aendern(a.id, (e) => { e.l.bew[k] = Number(b.dataset.wsW); });
          b.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        } else if (b.dataset.ws === "leeren") {
          aendern(a.id, (e) => { e.l = { werte: {}, auf: {}, bew: {}, fertig: e.l.fertig || "" }; });
          Object.keys(werte).forEach((x) => delete werte[x]);
          alle.forEach((c) => neu(c.key));
          window.scrollTo(0, 0);
        } else if (b.dataset.ws === "kopie") {
          const w = musterWerte(a, "m");
          alle.forEach((c) => { w[c.key] = werte[c.key] || ""; });
          kopieren(alsText(a, w, [`Musterfall: ${a.muster.titel}`, "Lücken selbst gefüllt"]));
        }
      });
    }
  };
}

/* ---------- Stufe 3: allein ---------- */

function pruefung(a, werte) {
  const r = [];
  let soll = 0, ist = 0;
  a.teile.forEach((t) => {
    const voll = zeilen(t).map((z) => {
      const p = z.zellen.filter((c) => !c.o.frei);
      return [p.length, p.filter((c) => String(werte[c.key] || "").trim()).length];
    }).filter(([n]) => n);
    const gute = t.min ? [...voll].sort((x, y) => y[1] - x[1]).slice(0, t.min) : voll;
    gute.forEach(([n, i]) => { soll += n; ist += i; });
  });
  r.push([ist === soll, `${ist} von ${soll} Pflichtfeldern ausgefüllt`]);
  const mitMax = alleZellen(a).filter((c) => c.o.max && String(werte[c.key] || "").trim());
  const lang = mitMax.filter((c) => laenge(werte[c.key]) > c.o.max);
  if (mitMax.length) r.push([!lang.length, lang.length ? `Zu lang: ${lang.map((c) => `${c.label} (${laenge(werte[c.key])}/${c.o.max})`).join(", ")}` : "Alle Zeichengrenzen eingehalten"]);
  alleZellen(a).filter((c) => c.o.typ === "zahl" && String(werte[c.key] || "").trim() && zahl(werte[c.key]) === null).forEach((c) => r.push([false, `„${c.label}“: Bitte nur eine Zahl eintragen`]));
  if (a.pruefe) {
    try { r.push(...a.pruefe((t, z, c = 0) => String(werte[`${t}.${z}.${c}`] || ""), zahl, nah)); } catch (error) { console.error("werkstatt", a.id, error); }
  }
  return r;
}

function viewStart(a) {
  const e = stand(a.id);
  const entwurf = e.v.filter((v) => !v.ende);
  return {
    title: `${a.titel}: allein`, back: link(a), crumbs: krumen(a, "Allein"),
    html: rahmen(a, 3, `${fallBox(a.neu, "Neuer Fall")}
      ${entwurf.length ? `<p class="hint">Es gibt schon ${plural(entwurf.length, "Entwurf", "Entwürfe")}: ${entwurf.map((v) => `<a href="${link(a, 3, v.id)}">weiterschreiben (${tag(v.start)})</a>`).join(", ")}</p>` : ""}
      ${helferLinks(a)}<div class="ws-leiste"><button class="btn btn-primary" type="button" data-ws="start" data-ws-f="neu">Mit diesem Fall starten</button><button class="btn btn-soft" type="button" data-ws="start" data-ws-f="eigen">Eigenen Fall nehmen</button></div>
      <p class="hint">Ein eigener Fall eignet sich gut für echte Arbeit. Bitte keine Namen oder Daten von Mandanten und Kunden eintragen. Alles bleibt auf diesem Gerät und in deiner Sicherung.</p>`),
    mount(root) {
      root.querySelector(".ws").addEventListener("click", (ev) => {
        const b = ev.target.closest('[data-ws="start"]');
        if (!b) return;
        const id = Date.now().toString(36);
        if (aendern(a.id, (x) => { x.v.push({ id, fall: b.dataset.wsF, fallText: "", start: todayStr(), ende: "", phase: 1, werte: {}, check: [], notiz: "" }); })) location.replace(link(a, 3, id));
      });
    }
  };
}

function viewAllein(a, vid) {
  if (vid === "neu") return viewStart(a);
  const e0 = stand(a.id);
  const v0 = vid ? e0.v.find((v) => v.id === vid) : [...e0.v].reverse().find((v) => !v.ende);
  if (!v0) return viewStart(a);
  const v = { ...v0, werte: { ...v0.werte }, check: [...(v0.check || [])] };
  const pflicht = () => { const n = pruefung(a, v.werte)[0][1]; return n; };

  const formular = () => `
    ${a.teile.map((t, i) => `<section class="ws-teil">${teilKopf(t, i, a.teile.length)}${t.spalten
      ? zeilen(t).map((z) => `<article class="card ws-zeile"><h3>${esc(z.label)}</h3><div class="ws-zellen">${z.zellen.map((c) => eingabe(c, v.werte[c.key] || "", `${z.label}, ${c.label}`)).join("")}</div></article>`).join("")
      : `<div class="card ws-form">${zeilen(t).map((z) => eingabe(z.zellen[0], v.werte[z.zellen[0].key] || "", "")).join("")}</div>`}</section>`).join("")}
    <p class="ws-status" data-ws-status aria-live="polite">${pflicht()}</p>
    <div class="ws-leiste"><button class="btn btn-primary" type="button" data-ws="bewerten">Fertig, selbst bewerten</button><button class="btn btn-soft" type="button" data-ws="kopie">${icon("kopie")} Kopieren</button></div>`;

  const paare = (muster) => a.teile.map((t) => `<section class="ws-teil"><header class="ws-teilkopf"><h2>${esc(t.t)}</h2></header>${zeilen(t).map((z) => `<article class="card ws-zeile">${t.spalten ? `<h3>${esc(z.label)}</h3>` : ""}${z.zellen.map((c) => {
    const w = v.werte[c.key] || "";
    return `<div class="ws-vergleich"><h4>${esc(c.label)}</h4><div class="${muster ? "ws-paar" : ""}"><div>${muster ? "<small>Du</small>" : ""}<p>${absatz(zeige(w, c.o)) || "<i>leer</i>"}</p>${c.o.max && w ? `<small class="ws-zahl${laenge(w) > c.o.max ? " is-zuviel" : ""}">${laenge(w)} / ${c.o.max}</small>` : ""}</div>${muster ? `<div class="is-muster"><small>Musterlösung</small><p>${absatz(zeige(c.n, c.o))}</p></div>` : ""}</div></div>`;
  }).join("")}</article>`).join("")}</section>`).join("");

  const bewertung = () => `
    <section class="card ws-pruef"><h2>Automatisch geprüft</h2><p class="ws-klein">Nur was sich zählen oder rechnen lässt. Ob der Inhalt gut ist, beurteilst du.</p><ul>${pruefung(a, v.werte).map(([ok, t]) => `<li class="${ok ? "is-ok" : "is-nein"}">${icon(ok ? "check" : "x")}<span>${esc(t)}</span></li>`).join("")}</ul></section>
    <section class="card ws-check"><h2>Deine Checkliste</h2><p class="ws-klein">Hake nur ab, was du im Text zeigen könntest. <b data-ws-punkte>${v.check.length} von ${a.check.length}</b></p>${a.check.map((c, i) => `<label><input type="checkbox" data-ws-check="${i}"${v.check.includes(i) ? " checked" : ""}${v.ende ? " disabled" : ""} /><span>${esc(c)}</span></label>`).join("")}</section>
    ${v.phase >= 3 ? `<section class="card ws-achte"><h2>Darauf achtet die Musterlösung</h2>${v.fall === "eigen" ? `<p class="ws-klein">Sie gehört zum vorgegebenen Fall „${esc(a.neu.titel)}“. Vergleiche Aufbau und Genauigkeit, nicht den Inhalt.</p>` : ""}<ul>${a.achte.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
    ${v.phase < 3 ? `<div class="ws-leiste"><button class="btn btn-primary" type="button" data-ws="vergleich">Mit Musterlösung vergleichen</button><button class="btn btn-ghost" type="button" data-ws="zurueck">Noch verbessern</button></div>` : ""}
    ${v.phase >= 3 ? paare(true) : `<details class="card ws-mein"><summary>Meinen Text ansehen</summary>${paare(false)}</details>`}
    ${v.phase >= 3 ? `<section class="card ws-form"><div class="ws-feld"><label for="ws-notiz">Das mache ich beim nächsten Mal anders</label><textarea id="ws-notiz" rows="2" data-ws-notiz${v.ende ? " readonly" : ""}>${esc(v.notiz || "")}</textarea></div></section>
      <p class="ws-status" data-ws-status aria-live="polite">${v.ende ? `Abgeschlossen am ${tag(v.ende)}` : ""}</p>
      <div class="ws-leiste">${v.ende
        ? `${wegKnopf()}<button class="btn ${wegModul() ? "btn-soft" : "btn-primary"}" type="button" data-ws="nochmal">${icon("uhr")} In 2 Wochen nochmal</button><a class="btn btn-soft" href="${link(a, 3, "neu")}">Neuer Versuch</a>`
        : `<button class="btn btn-primary" type="button" data-ws="ende">Versuch abschließen</button>`}
        <button class="btn btn-soft" type="button" data-ws="kopie">${icon("kopie")} Kopieren</button><button class="btn btn-ghost" type="button" data-ws="kopie-muster">Musterlösung kopieren</button>
        <button class="btn btn-ghost" type="button" data-ws="zurueck">${v.ende ? "Wieder öffnen" : "Noch verbessern"}</button></div>` : ""}`;

  const inhalt = () => `
    ${v.fall === "eigen" ? `<section class="card ws-form"><div class="ws-feld"><label for="ws-fall">Dein eigener Fall</label><small>Branche, Angebot, Ziel, wichtige Fakten. Keine Namen oder Daten von Mandanten und Kunden.</small><textarea id="ws-fall" rows="3" data-ws-fall${v.ende ? " readonly" : ""}>${esc(v.fallText || "")}</textarea></div></section>` : fallBox(a.neu, "Neuer Fall")}
    ${helferLinks(a)}
    <p class="ws-phasen"><span class="${v.phase === 1 ? "is-an" : ""}">Schreiben</span><span class="${v.phase === 2 ? "is-an" : ""}">Bewerten</span><span class="${v.phase >= 3 ? "is-an" : ""}">Vergleichen</span></p>
    ${v.ende ? wegKnopf() : ""}
    <div data-ws-ziel>${v.phase === 1 ? formular() : bewertung()}</div>
    <p class="ws-mitte"><button class="ws-mini" type="button" data-ws="loeschen">Diesen Versuch löschen</button></p>`;

  return {
    title: `${a.titel}: allein`, back: link(a), crumbs: krumen(a, "Allein"),
    html: rahmen(a, 3, `<div data-ws-allein>${inhalt()}</div>`),
    mount(root) {
      const el = root.querySelector("[data-ws-allein]");
      const speichern = () => {
        let da = false;
        const ok = aendern(a.id, (e) => {
          const i = e.v.findIndex((x) => x.id === v.id);
          if (i >= 0) { e.v[i] = { ...v, werte: { ...v.werte }, check: [...v.check] }; da = true; }
        });
        const s = el.querySelector("[data-ws-status]");
        if (s) s.textContent = !da ? "Dieser Versuch wurde gelöscht" : ok ? `Gespeichert${v.phase === 1 ? `. ${pflicht()}` : ""}` : "Nicht gespeichert";
        return ok && da;
      };
      const zeichnen = () => {
        el.innerHTML = inhalt();
        wachsenAlle(el);
        zuHin(el.querySelector(".ws-phasen"));
      };
      wachsenAlle(el);
      const tippen = (ev) => {
        const t = ev.target;
        if (t.dataset.wsKey) { v.werte[t.dataset.wsKey] = t.value; zaehlen(el, t); }
        else if (t.dataset.wsNotiz !== undefined) v.notiz = t.value;
        else if (t.dataset.wsFall !== undefined) v.fallText = t.value;
        else if (t.dataset.wsCheck !== undefined) {
          const i = Number(t.dataset.wsCheck);
          v.check = v.check.filter((x) => x !== i).concat(t.checked ? [i] : []);
          el.querySelector("[data-ws-punkte]").textContent = `${v.check.length} von ${a.check.length}`;
        } else return;
        wachsen(t);
        spaeterSpeichern(speichern);
      };
      el.addEventListener("input", tippen);
      el.addEventListener("change", tippen);
      el.addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-ws]");
        if (!b) return;
        const was = b.dataset.ws;
        sofortSpeichern();
        if (was === "bewerten") { v.phase = 2; speichern(); zeichnen(); }
        else if (was === "vergleich") { v.phase = 3; speichern(); zeichnen(); }
        else if (was === "zurueck") { v.phase = 1; v.ende = ""; speichern(); zeichnen(); }
        else if (was === "ende") {
          v.ende = todayStr();
          if (speichern()) {
            aendern(a.id, (e) => { if (faellig(e)) e.nochmal = ""; });
            zeichnen();
            toast("Versuch abgeschlossen");
          } else v.ende = "";
        } else if (was === "nochmal") {
          const d = addDays(14);
          if (aendern(a.id, (e) => { e.nochmal = d; })) { b.disabled = true; b.textContent = `Geplant für ${tag(d)}`; toast(`Wieder dran am ${tag(d)}`); }
        } else if (was === "kopie") {
          kopieren(alsText(a, v.werte, [fallText(a, v)]) + (v.notiz ? `\n\nNächstes Mal anders: ${v.notiz}` : ""));
        } else if (was === "kopie-muster") kopieren(alsText(a, musterWerte(a, "n"), [`Musterlösung zum Fall: ${a.neu.titel}`, "(ausgedachtes Beispiel)"]));
        else if (was === "loeschen") {
          if (!b.dataset.wsSicher) { b.dataset.wsSicher = "1"; b.textContent = "Wirklich löschen? Noch einmal tippen"; b.classList.add("is-nein"); return; }
          aendern(a.id, (e) => { e.v = e.v.filter((x) => x.id !== v.id); });
          toast("Versuch gelöscht");
          location.replace(link(a));
        }
      });
    }
  };
}

/* ---------- Anschlüsse ---------- */

(window.LERN_PLUGINS = window.LERN_PLUGINS || []).push({
  id: "werkstatt",
  route: "werkstatt",
  uebung(id) {
    const a = aufgabe(id);
    if (!a) return null;
    const e = stand(id);
    return { titel: a.titel, href: link(a), fertig: fertigeVersuche(e).length > 0, begonnen: !!e.s1 || e.v.length > 0 || Object.keys(e.l.werte).length > 0 };
  },
  view(teile) {
    sofortSpeichern();
    icons();
    if (!teile.length) return viewListe();
    const a = aufgabe(teile[0]);
    if (!a) return null;
    if (teile[1] === undefined) return viewAufgabe(a);
    if (teile[1] === "1") return viewMuster(a);
    if (teile[1] === "2") return viewLuecken(a);
    if (teile[1] === "3") return viewAllein(a, teile[2]);
    return null;
  },
  home() {
    icons();
    const s = laden();
    const alle = AUFGABEN.map((a) => stand(a.id, s));
    const fertig = alle.filter((e) => fertigeVersuche(e).length).length;
    const dran = alle.filter(faellig).length;
    const entw = alle.reduce((n, e) => n + e.v.filter((v) => !v.ende).length, 0);
    return {
      href: "#/werkstatt", title: "Praxis-Werkstatt", text: "Journey-Map, Keywords, Anzeige, Prompt: erst Muster, dann Lücken, dann allein.",
      meta: [`${fertig} von ${AUFGABEN.length} geschafft`, dran ? `${dran} wieder dran` : "", entw ? plural(entw, "Entwurf", "Entwürfe") : ""].filter(Boolean).join(" · "),
      iconName: "hammer", color: "#d97706"
    };
  },
  rundum(b) {
    const passend = AUFGABEN.filter((a) => a.bereiche.includes(b.id));
    if (!passend.length) return "";
    icons();
    const s = laden();
    return `<section class="ws ws-rundum"><h2 class="section-title">${icon("hammer")} In der Werkstatt üben</h2><div class="ws-liste">${passend.map((a) => {
      const st = stufenStand(a, stand(a.id, s));
      return `<a class="card ws-karte" href="${link(a)}" style="${farbe(a)}"><span class="ws-icon">${icon(a.icon)}</span><span class="ws-ktext"><strong>${esc(a.titel)}</strong><span>${esc(a.kurz)}</span></span><span class="ws-punkte" aria-label="${st.filter((x) => x.ok).length} von 3 Stufen">${st.map((x) => `<i class="${x.ok ? "is-ok" : x.an ? "is-an" : ""}"></i>`).join("")}</span></a>`;
    }).join("")}</div></section>`;
  },
  /* Werte der Musterlösung aus Stufe 1, für den Knopf „Muster einsetzen“ im Arbeitshelfer. */
  muster(id) { const a = aufgabe(id); return a ? musterWerte(a, "m") : null; },
  suche(matches) {
    return AUFGABEN.filter((a) => matches(`Werkstatt Übung Aufgabe ${a.titel} ${a.kurz} ${a.muster.titel} ${a.neu.titel} ${a.teile.map((t) => `${t.t} ${t.zeilen.map((z) => Array.isArray(z) ? z[0] : z).join(" ")}`).join(" ")}`))
      .map((a) => ({ titel: a.titel, text: a.kurz, href: link(a), quelle: "Praxis-Werkstatt", color: gruppe(a).color }));
  }
});

/* Nur für Prüfskripte außerhalb des Browsers. */
if (typeof module !== "undefined" && module.exports) module.exports = { AUFGABEN, GRUPPEN, zahl, nah, zeilen, alleZellen, pruefung };
})();
