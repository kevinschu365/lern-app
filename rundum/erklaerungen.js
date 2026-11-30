/* Erklärtexte zu Grafiken und Tabellen, Schlüssel = "bereich|Titel des Blocks".
   Wird nach den Daten geladen und ergänzt dort das Feld text. */
(() => {
  const T = {
    "strategie|SMART-Ziele: vorher und nachher": "Ein Ziel hilft nur, wenn du später eindeutig sagen kannst, ob es erreicht ist. Lies die Tabelle Zeile für Zeile: Links steht der Prüfpunkt, rechts, wie aus einem Wunsch ein Ziel wird.",
    "strategie|4P und das ecomex 6P-Modell": "Die 4P prüfen, ob das Angebot stimmt: Was verkaufe ich, zu welchem Preis, wo und wie mache ich es bekannt? Das 6P-Modell ergänzt, was online dazukommt, zum Beispiel Plattform und laufende Prüfung.",
    "funnel|Was passt in welche Stufe?": "So liest du die Tabelle: Such dir eine Spalte aus und geh von oben nach unten. Dann hast du für diese Stufe alles zusammen, von der Suchanfrage bis zur Kennzahl. Faustregel: Je weiter unten, desto konkreter wird die Frage und desto direkter darf dein Angebot sein.",
    "funnel|Andere Modelle, gleiche Idee": "Alle Modelle beschreiben denselben Weg mit anderen Schwerpunkten. Du brauchst nur eines davon. Wichtig ist, dass alle im Team dasselbe meinen.",
    "website|Homepage oder Landingpage?": "Die Homepage ist wie ein Empfang, der alle weiterleitet. Die Landingpage ist wie ein Beratungsgespräch zu genau einem Thema. Wer auf eine Anzeige klickt, hat schon ein konkretes Anliegen und gehört deshalb auf die Landingpage.",
    "website|Von der Idee zur Website": "Design kommt bewusst spät. Ein Fehler in der Struktur kostet im Wireframe fünf Minuten, in der fertigen Website schnell einen ganzen Tag.",
    "website|Eine URL lesen": "Eine URL besteht aus festen Bausteinen. Eine sprechende URL verrät Menschen und Suchmaschinen schon vor dem Klick, worum es geht.",
    "recht|Welches Gesetz regelt was?": "Oft gelten mehrere Gesetze gleichzeitig. Ein Newsletter-Formular berührt zum Beispiel DSGVO, TDDDG und UWG. Such über die rechte Spalte deinen Fall und lies dann links nach.",
    "recht|Rechtsgrundlagen nach Art. 6 DSGVO": "Daten zu verarbeiten ist grundsätzlich verboten, außer es gibt eine Erlaubnis. Diese Erlaubnis heißt Rechtsgrundlage, und du legst sie fest, bevor du Daten erhebst. Die Tabelle zeigt die vier, die im Marketing am häufigsten vorkommen.",
    "recht|Double-Opt-in beim Newsletter": "Ohne Bestätigung könnte jeder eine fremde Adresse eintragen. Der zweite Schritt beweist, dass die Person Zugriff auf das Postfach hat und den Newsletter wirklich will.",
    "content|Der Content-Kreislauf": "Content endet nicht mit dem Veröffentlichen. Was du beim Messen lernst, wird zur Recherche für den nächsten Beitrag. Deshalb ist es ein Kreis und keine Liste.",
    "content|PESO: vier Wege der Verbreitung": "Owned gehört dir, ist aber langsam. Paid ist schnell, endet aber mit dem Budget. Shared und Earned sind glaubwürdig, aber kaum steuerbar. Gute Kampagnen kombinieren sie: Inhalt auf der eigenen Seite, Verstärkung über die anderen drei.",
    "content|Redaktionsplan: diese Spalten reichen": "Jede Spalte beantwortet eine Frage, die sonst liegen bleibt: Wann, worüber, für wen, in welcher Funnel-Stufe, wonach gesucht, in welcher Form, mit welchem nächsten Schritt, durch wen und wie weit?",
    "social|Welche Plattform wofür?": "Wähle nicht nach Größe, sondern danach, wo deine Zielgruppe ist und welches Format du dauerhaft liefern kannst. Eine gut gepflegte Plattform bringt mehr als vier halb leere.",
    "social|Wohin gehören die Keywords?": "Plattformen verstehen Text, Ton und Bild. Kommt derselbe Begriff an mehreren Stellen natürlich vor, kann die Suche den Beitrag leichter einordnen. Natürlich heißt: so, wie du es auch sagen würdest.",
    "social|Aufbau eines Posts": "Jeder Teil hat eine Aufgabe: Der Hook stoppt das Scrollen, das Problem schafft Interesse, der Mehrwert belohnt, der Beweis überzeugt und der CTA macht daraus eine Handlung. Fehlt ein Teil, bricht die Kette.",
    "social|Die wichtigsten Rechnungen": "Absolute Zahlen kann man schlecht vergleichen. Erst im Verhältnis zur Reichweite siehst du, ob ein Beitrag wirklich gut war. Nutze immer dieselbe Formel, denn die Engagement Rate wird mal auf Reichweite, mal auf Follower bezogen.",
    "seo|So arbeitet Google": "Jeder Schritt setzt den vorherigen voraus. Wenn eine Seite nicht erscheint, prüfst du deshalb von links nach rechts: Gefunden? Darstellbar? Im Index? Und erst dann: gut genug?",
    "seo|Die drei Säulen": "Technik sorgt dafür, dass du teilnehmen darfst. Onpage zeigt, dass du die beste Antwort hast. Offpage zeigt, dass andere dir vertrauen. Eine starke Säule gleicht eine fehlende nur begrenzt aus.",
    "seo|Werkzeuge für die Recherche": "Für den Anfang reichen die kostenlosen Werkzeuge. Die Google-Suche zeigt die Absicht, die Search Console deine Chancen und der Keyword Planner die Größenordnung. Bezahlte Tools sparen Zeit und zeigen den Wettbewerb.",
    "seo|Onpage: diese Stellen prüfst du": "Geh die Seite von oben nach unten durch. Title und Description entscheiden über den Klick, H1 und Einleitung über das Bleiben, der Rest über Vertrauen und Verständnis.",
    "geo|SEO und GEO im Vergleich": "Bei SEO konkurrierst du um einen Platz in der Liste, bei GEO um einen Satz in der Antwort. Die Grundlagen sind gleich, aber bei GEO muss jeder Absatz auch allein verständlich sein.",
    "geo|Wie eine KI-Antwort entsteht (vereinfacht)": "Die KI sucht selten nur nach der gestellten Frage. Sie zerlegt sie in Teilfragen und holt zu jeder passende Textstellen. Deckst du mehrere Teilfragen gut ab, steigt deine Chance, als Quelle zu dienen.",
    "geo|Ein zitierfähiger Abschnitt": "Stell dir vor, jemand schneidet nur diesen Abschnitt aus. Er sollte ohne den Rest der Seite verständlich und richtig sein. Genau so verarbeiten KI-Systeme Texte.",
    "geo|Was hilft, was ist unsicher?": "GEO ist jung und vieles ist nicht bewiesen. Investiere zuerst in Maßnahmen, die auch Menschen und der klassischen Suche helfen. Dann ist der Aufwand in keinem Fall umsonst.",
    "sea|Qualitätsfaktor: drei Bestandteile": "Google verdient langfristig nur, wenn Anzeigen nützlich sind. Deshalb belohnt es passende Anzeigen mit besseren Plätzen oder niedrigeren Klickpreisen. Der Faktor ist eine Diagnose: Er zeigt dir, welcher der drei Teile schwach ist.",
    "sea|Responsive Suchanzeige (RSA)": "Du lieferst Bausteine, Google kombiniert sie passend zur Suche. Jede Headline muss deshalb allein und in jeder Reihenfolge funktionieren. Schreibe verschiedene Argumente statt fünfmal dasselbe.",
    "sea|Kampagnentypen": "Die Suche holt vorhandene Nachfrage ab und ist meist der beste Start. Display, Demand Gen und Video wecken Nachfrage. Performance Max verteilt automatisch und braucht dafür verlässliche Conversion-Daten.",
    "socialads|Aufbau im Meta Ads Manager": "Oben entscheidest du, was du erreichen willst, in der Mitte, wen und wo, unten, was die Person sieht. Läuft etwas schlecht, suchst du zuerst auf der passenden Ebene, statt alles zu ändern.",
    "socialads|Zielgruppen im Funnel": "Kalt, warm und heiß beschreiben, wie gut dich jemand kennt. Einer kalten Person ein Angebot zu zeigen, ist wie ein Heiratsantrag beim ersten Treffen. Erst Interesse wecken, dann Vertrauen, dann das Angebot.",
    "socialads|Search und Social im Vergleich": "Bei Search weißt du, was jemand gerade will. Bei Social weißt du eher, wer jemand ist und wofür sich die Person interessiert. Darum muss eine Social-Anzeige das Problem erst bewusst machen.",
    "socialads|Aufbau eines Anzeigen-Creatives": "Die Plattform sucht anhand der Reaktionen, wem sie die Anzeige weiter zeigt. Das Creative übernimmt damit einen Teil der Zielgruppenauswahl. Der Hook entscheidet, wer überhaupt hinschaut.",
    "socialads|Der Testkreislauf": "Keine Anzeige läuft ewig gut. Du testest laufend neue Ideen, baust Gewinner aus und ersetzt sie, bevor sie ermüden. Die Hypothese sorgt dafür, dass du auch aus Verlierern lernst.",
    "partner|Die drei Wege im Vergleich": "Alle drei leihen sich Vertrauen von anderen. Der Unterschied liegt im Risiko: Beim Affiliate zahlst du bei Erfolg, beim Influencer meist vorab, bei PR investierst du Arbeit ohne Garantie.",
    "partner|So funktioniert Affiliate": "Der Link enthält eine Kennung des Partners. Kauft jemand danach innerhalb der vereinbarten Laufzeit, wird der Verkauf zugeordnet. Die Provision fließt erst, wenn keine Rückgabe erfolgt ist.",
    "partner|Abrechnungsmodelle": "Je weiter unten im Funnel bezahlt wird, desto geringer ist dein Risiko und desto höher meist der Preis pro Einheit. Bei CPM trägst du das Risiko, bei CPO der Partner.",
    "crm|Vom Kontakt zum Stammkunden": "Nicht jeder Lead ist kaufbereit. Die Stufen helfen, Interessenten nicht zu früh an den Vertrieb zu geben. Marketing und Vertrieb legen gemeinsam fest, ab wann ein Lead MQL oder SQL ist.",
    "crm|Wichtige Automationen": "Eine Automation besteht aus Auslöser, Bedingung und Aktion: Wenn das passiert, und das zutrifft, dann sende diese Mail. Beginne mit der Welcome-Strecke, weil neue Kontakte am aufmerksamsten sind.",
    "crm|Aufbau eines guten Newsletters": "Absender, Betreff und Preheader entscheiden über das Öffnen, der Einstieg über das Lesen, der CTA über den Klick. Wenn die Klicks fehlen, liegt es meist am Inhalt und nicht am Betreff.",
    "crm|Vier Arten der Segmentierung": "Segmentieren heißt: weniger Menschen, aber passender ansprechen. Verhalten und Bedarf sagen meist mehr über die nächste Handlung als Alter oder Wohnort.",
    "shop|Produktseite, die verkauft": "Online kann niemand anfassen oder nachfragen. Die Produktseite ersetzt deshalb das Verkaufsgespräch: Bilder ersetzen das Anfassen, Bewertungen die Empfehlung, FAQ die Rückfrage.",
    "shop|Checkout ohne Hürden": "Wer hier ist, will kaufen. Jede Überraschung, vor allem späte Kosten oder ein Pflichtkonto, führt zum Abbruch. Der Button-Text am Ende ist gesetzlich vorgegeben.",
    "shop|Geschäfts- und Vertriebsmodelle": "Die Modelle unterscheiden sich vor allem darin, wer Lager, Kundendaten und Risiko hat. Mehr Kontrolle bedeutet fast immer mehr Aufwand.",
    "shop|Shopsysteme": "Es gibt kein bestes System. Frag zuerst: Wer pflegt es, wie viele Produkte, welche Schnittstellen und wie viel Anpassung brauchen wir?",
    "shop|Shop-Kennzahlen": "Die Formeln hängen zusammen: Besucher, Conversion Rate und Warenkorbwert ergeben den Umsatz. Der Break-even-ROAS sagt dir, ab wann Werbung sich überhaupt lohnt. Alles darunter kostet dich Geld.",
    "marktplatz|Seller oder Vendor?": "Der Kern: Wem verkaufst du? Als Seller bist du Händler auf dem Marktplatz, als Vendor bist du Lieferant von Amazon. Daraus folgt, wer Preis, Lager und Kundenservice bestimmt.",
    "marktplatz|Eigener Shop oder Marktplatz?": "Auf dem Marktplatz mietest du Reichweite, im eigenen Shop baust du sie auf. Viele Marken nutzen beides: Marktplatz für neue Kunden, Shop für Marke und Wiederkauf.",
    "marktplatz|Wie ein Produkt gefunden wird": "Amazon zeigt, was sich wahrscheinlich verkauft. Das Keyword bringt dich in die Auswahl, Bild und Preis bringen den Klick, die Seite den Kauf. Gute Verkäufe verbessern wiederum das Ranking.",
    "marktplatz|Amazon-Listing": "Viele entscheiden nach Hauptbild, Titel, Preis und Sternen. Bullet Points lesen nur noch die ernsthaft Interessierten. Optimiere deshalb von oben nach unten.",
    "marktplatz|Keyword-Recherche für Amazon": "Auf Amazon ist fast jede Suche kaufnah. Deshalb zählen weniger Fragen und mehr Produkteigenschaften wie Material, Größe, Anlass. Werbedaten zeigen dir, welche Begriffe wirklich verkaufen.",
    "texten|Textformeln: wann welche?": "Formeln sind Gerüste gegen das leere Blatt. Such zuerst das Ziel aus: Willst du eine Handlung, nimm AIDA. Willst du ein Problem spürbar machen, PAS. Willst du ein Produkt erklären, FAB.",
    "texten|Hamburger Verständlichkeitsmodell": "Vier Merkmale machen Texte verständlich. Einfachheit und Gliederung sollten immer hoch sein. Bei Kürze und Anregung zählt die Mitte: zu knapp ist unverständlich, zu viel Beispiel lenkt ab.",
    "texten|Vorher und nachher": "Achte auf das Muster: Starke Sätze nennen eine konkrete Handlung, sprechen die Person an und kommen ohne Floskeln aus. Teste jeden Satz mit der Frage, ob ihn auch jeder Konkurrent schreiben könnte.",
    "visuals|CRAP-Prinzip": "Vier Regeln, mit denen fast jedes Layout besser wird. Wirkt etwas unruhig, prüfe zuerst Ausrichtung und Nähe. Wirkt es langweilig, fehlt meist Kontrast.",
    "visuals|Welches Dateiformat?": "Die Grundfrage lautet: Foto oder Grafik? Fotos bestehen aus vielen Farbverläufen und vertragen verlustbehaftete Kompression. Logos und Icons brauchen scharfe Kanten, am besten als Vektor.",
    "visuals|Social-Formate im Überblick": "Je höher das Format, desto mehr Bildschirm füllst du am Handy. Lege das Format vor dem Gestalten fest und halte bei 9:16 oben und unten Platz für die Bedienelemente frei.",
    "visuals|RGB oder CMYK?": "Ein Bildschirm mischt Licht, ein Drucker mischt Farbe. Manche leuchtenden Bildschirmfarben lassen sich nicht drucken. Deshalb vor dem Druck umwandeln und einen Probedruck ansehen.",
    "video|Die drei Phasen": "Je besser die Vorbereitung, desto kürzer Dreh und Schnitt. Was im Skript unklar ist, lässt sich später kaum retten.",
    "video|Bauplan für ein 30-Sekunden-Reel": "Die Zeiten sind Richtwerte. Wichtig ist das Verhältnis: ein kurzer, starker Einstieg, der größte Teil für den Nutzen und ein kurzer Schluss mit genau einer Aufforderung.",
    "video|Hook-Vorlagen": "Ein Hook öffnet eine Lücke: Die Person will wissen, wie es weitergeht. Das Video muss diese Lücke aber auch schließen, sonst kostet der Hook Vertrauen.",
    "video|Einstellungsgrößen": "Je näher die Kamera, desto stärker das Gefühl. Wechsle die Größen beim Schneiden deutlich, sonst wirkt ein Schnitt wie ein Versehen.",
    "video|Technik-Werte": "Du musst die Technik nicht auswendig können. Merke dir: 25 Bilder pro Sekunde, Verschluss 1/50, MP4 mit H.264 und vor allem guter Ton.",
    "video|Video-Kennzahlen": "Lies sie nacheinander: Die Hook Rate bewertet den Einstieg, die Wiedergabedauer den Mittelteil, die Completion Rate das ganze Video. So weißt du, welchen Teil du verbessern musst.",
    "wordpress|Woraus eine WordPress-Seite besteht": "Jede Ebene baut auf der vorherigen auf. Bei einem Fehler grenzt du von oben ein: Liegt es am Inhalt, an einem Plugin, am Theme oder am Server?",
    "wordpress|Seite oder Beitrag?": "Frag dich: Gehört der Inhalt dauerhaft in die Struktur der Website? Dann Seite. Ist er Teil einer wachsenden Sammlung mit Datum und Thema? Dann Beitrag.",
    "wordpress|Benutzerrollen": "Gib jeder Person nur die Rechte, die sie braucht. Wird ein Konto gehackt, ist der Schaden damit begrenzt. Administrator sollten nur wenige sein.",
    "wordpress|Elementor-Struktur": "Templates gelten für viele Seiten, Widgets nur für eine Stelle. Farben und Schriften legst du global fest, dann reicht später eine Änderung für die ganze Website.",
    "wordpress|CSS-Einheiten": "Feste Einheiten bleiben immer gleich, relative passen sich an. Mit rem für Schriften respektierst du, wenn jemand im Browser eine größere Schrift eingestellt hat.",
    "analyse|So fließen die Daten": "Fehlen Zahlen, geh die Kette entlang: Wurde zugestimmt? Steht die Info im Data Layer? Hat der Trigger ausgelöst? Kam das Event in GA4 an? Die Zustimmung kommt vor allem anderen.",
    "analyse|Welches Werkzeug für welche Frage?": "Beginne immer mit der Frage, nicht mit dem Werkzeug. Die Search Console endet beim Klick, Analytics beginnt danach. Deshalb weichen ihre Zahlen voneinander ab.",
    "analyse|KPIs nach Funnel-Stufe": "Miss jede Stufe an ihrer Aufgabe. Ein TOFU-Artikel ist nicht schlecht, weil er keine Anfragen bringt. Seine Aufgabe ist, gefunden zu werden und in die nächste Stufe zu führen.",
    "analyse|UTM-Link lesen": "Die Zusätze hinter dem Fragezeichen ändern nichts an der Seite, sie beschriften nur die Herkunft. Schreib alles klein und immer gleich, sonst zählt Analytics „Newsletter“ und „newsletter“ getrennt.",
    "analyse|Formeln, die du auswendig kennen solltest": "Die meisten Formeln folgen einem Muster: Teil durch Ganzes mal 100. Frag dich bei jeder Kennzahl, was das Ganze ist, dann kannst du sie dir herleiten.",
    "analyse|CRO-Kreislauf": "Zahlen zeigen, wo Menschen abspringen, aber nicht warum. Das Warum erfährst du über Heatmaps, Umfragen und Nutzertests. Erst aus beidem entsteht eine gute Hypothese.",
    "projekt|Klassisch oder agil?": "Entscheidend ist, wie klar das Ergebnis am Anfang ist. Ein Messestand mit festem Termin passt zum Wasserfall, eine Website, die mit Nutzerfeedback wächst, zu Scrum. Mischformen sind üblich.",
    "projekt|Scrum-Ablauf": "Ein Sprint ist ein kleines Projekt mit eigenem Ziel. Das Review prüft das Ergebnis, die Retrospektive die Zusammenarbeit. Beides fließt in den nächsten Sprint ein.",
    "projekt|Eisenhower-Matrix": "Dringend heißt: Es hat einen nahen Termin. Wichtig heißt: Es bringt dich deinem Ziel näher. Das meiste Potenzial liegt bei wichtig, aber nicht dringend, weil es leicht liegen bleibt.",
    "ki|Wie die Begriffe zusammenhängen": "Die Kreise liegen ineinander: Künstliche Intelligenz ist der Oberbegriff. Machine Learning ist ein Teil davon, Deep Learning ein Teil von Machine Learning. Heutige generative KI und Sprachmodelle bauen auf Deep Learning auf.",
    "ki|Bausteine eines guten Prompts": "Ein Prompt ist ein Briefing. Je mehr die KI raten muss, desto allgemeiner wird das Ergebnis. Nicht immer brauchst du alle sieben Teile, aber Aufgabe, Kontext und Format fast immer.",
    "ki|Prompt-Frameworks": "Frameworks sind Merkhilfen, damit du nichts vergisst. Fang mit RTF an und wechsle zu RISEN oder RODES, wenn die Aufgabe mehrstufig ist oder das Ergebnis genau passen muss.",
    "ki|KI entlang des Funnels": "Die Tabelle trennt zwei Rollen: Links hilft die KI mit Menge und Tempo, rechts bleibt die Verantwortung bei dir. Überspring die rechte Spalte nie, wenn etwas veröffentlicht wird.",
    "ki|Darf ich das in ein KI-Tool eingeben?": "Geh die Punkte der Reihe nach durch und stopp beim ersten Problem. Einmal eingegebene Daten lassen sich oft nicht zurückholen.",
    "ki|KI oder selbst?": "Zwei Fragen entscheiden: Wie gleichförmig ist die Aufgabe, und was passiert, wenn das Ergebnis falsch ist? Je höher das Risiko, desto mehr Mensch."
  };

  const bereiche = window.LERN_RUNDUM || [];
  bereiche.forEach((b) =>
    b.bloecke.forEach((x) => {
      const t = T[`${b.id}|${x.titel}`];
      if (t) x.text = t;
    })
  );

  /* ---------- Ausführliche Erklärung von TOFU, MOFU und BOFU ---------- */
  const funnel = bereiche.find((b) => b.id === "funnel");
  if (!funnel) return;

  const journey = funnel.bloecke.find((x) => x.art === "kurve");
  if (journey) journey.text = "Die Customer Journey ist der Weg, den ein Mensch vom ersten Kontakt bis zur Empfehlung geht. Awareness: Ein Problem wird bewusst. Consideration: Lösungen werden verglichen. Decision: Ein Anbieter wird ausgewählt. Retention: Die Zusammenarbeit läuft und soll überzeugen. Advocacy: Die Person empfiehlt weiter. Die Kurve zeigt beispielhaft die Stimmung. Vor der Entscheidung sinkt sie oft, weil Zweifel und Angst vor einer falschen Wahl aufkommen. Genau dort helfen Vertrauen und klare Informationen.";

  const pos = funnel.bloecke.findIndex((x) => x.art === "funnel");
  funnel.bloecke.splice(
    pos + 1,
    0,
    {
      art: "erklaerung",
      titel: "TOFU, MOFU und BOFU einfach erklärt",
      text: "FU steht für Funnel, der Buchstabe davor für die Stelle im Trichter: Top ist oben, Middle die Mitte, Bottom unten. Stell dir ein Geschäft vor: Bei TOFU bleibt jemand am Schaufenster stehen, bei MOFU lässt sich die Person beraten, bei BOFU steht sie an der Kasse. Als Beispiel begleiten wir Sabine, die eine Kündigung bekommen hat.",
      teile: [
        ["TOFU: oben, Aufmerksamkeit", [
          ["Situation", "Sabine merkt, dass sie ein Problem hat. Anbieter kennt sie keine und will auch noch keinen."],
          ["Deine Aufgabe", "Ihr helfen, das Problem zu verstehen. Nicht verkaufen."],
          ["Passender Inhalt", "Ratgeber „Kündigung erhalten: die ersten Schritte“, dazu ein kurzes Reel."],
          ["Suchanfrage", "„Kündigung bekommen, was tun?“"],
          ["CTA", "Kleiner Schritt: „Checkliste ansehen“ oder „Mehr zur Frist lesen“."],
          ["Daran misst du Erfolg", "Reichweite, Impressionen, neue Besucher, Lesetiefe. Anfragen sind hier noch nicht das Ziel."],
          ["Typischer Fehler", "Sofort „Jetzt Anwalt beauftragen“. Das ist zu früh und wirkt aufdringlich."],
          ["Brücke nach unten", "Ein Lead Magnet, zum Beispiel die Checkliste per E-Mail. So wird aus einer anonymen Besucherin ein Lead."]]],
        ["MOFU: Mitte, Abwägung", [
          ["Situation", "Sabine versteht ihr Problem und vergleicht Wege: selbst verhandeln, abwarten oder sich beraten lassen?"],
          ["Deine Aufgabe", "Orientierung geben, Einwände klären, Vertrauen aufbauen."],
          ["Passender Inhalt", "Vergleich der Möglichkeiten, Kostenübersicht, Webinar, Mail-Reihe."],
          ["Suchanfrage", "„Abfindung Kündigung Höhe“ oder „Anwalt Arbeitsrecht Kosten“"],
          ["CTA", "Mittlerer Schritt: „Kosten ansehen“, „Zum Webinar anmelden“."],
          ["Daran misst du Erfolg", "Downloads, Anmeldungen, Klicks im Newsletter, Kosten pro Lead."],
          ["Typischer Fehler", "Diese Stufe ganz auslassen. Viele haben Ratgeber und eine Kontaktseite, aber nichts dazwischen."],
          ["Brücke nach unten", "Konkreter nächster Schritt mit wenig Risiko, etwa ein Ersttermin mit klar genannten Kosten."]]],
        ["BOFU: unten, Entscheidung", [
          ["Situation", "Sabine will sich helfen lassen und entscheidet zwischen zwei oder drei Kanzleien."],
          ["Deine Aufgabe", "Letzte Zweifel nehmen und den Kontakt leicht machen."],
          ["Passender Inhalt", "Leistungsseite, Team, Ablauf, Kosten, Bewertungen, FAQ."],
          ["Suchanfrage", "„Anwalt Arbeitsrecht Heilbronn“"],
          ["CTA", "Direkter Schritt: „Ersttermin anfragen“ oder „Jetzt anrufen“."],
          ["Daran misst du Erfolg", "Anfragen, Conversion Rate, Kosten pro Anfrage, neue Mandate."],
          ["Typischer Fehler", "Langes Formular, kein Preis, keine Information, was nach dem Absenden passiert."],
          ["Brücke danach", "Schnelle Antwort, klare Begleitung und später die Bitte um eine ehrliche Bewertung."]]]
      ]
    },
    {
      art: "erklaerung",
      titel: "Wie du den Trichter praktisch benutzt",
      text: "Der Funnel ist ein Planungs- und ein Diagnosewerkzeug. Vier Fragen reichen für den Alltag.",
      teile: [
        ["1. In welcher Stufe bin ich?", [["So gehst du vor", "Frag bei jedem Inhalt: Sucht die Person eine Erklärung (TOFU), einen Vergleich (MOFU) oder einen Anbieter (BOFU)?"]]],
        ["2. Wo fehlt etwas?", [["So gehst du vor", "Schreib alle vorhandenen Inhalte in drei Spalten. Die leere Spalte ist dein nächstes Thema. Meistens ist es MOFU."]]],
        ["3. Ist der Weg nach unten verbunden?", [["So gehst du vor", "Jeder Inhalt verlinkt zum nächsten Schritt. Vom Ratgeber zur Checkliste, von der Checkliste zur Kostenübersicht, von dort zum Termin."]]],
        ["4. Wo ist das Leck?", [["So gehst du vor", "Viel Besuch, kaum Leads: MOFU oder CTA prüfen. Viele Leads, kaum Anfragen: Vertrauen und Angebot prüfen. Wenig Besuch insgesamt: TOFU ausbauen."], ["Wichtig", "Menschen springen. Manche steigen direkt bei BOFU ein, andere gehen zurück. Der Trichter ist ein Modell und keine feste Straße."]]]
      ]
    }
  );
})();
