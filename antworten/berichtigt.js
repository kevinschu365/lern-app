"use strict";
/* Berichtigte Inhalte der Module. Die Originaldateien bleiben unverändert, die Speicher-IDs auch (antworten/anwenden.js).
   karten: { modul, vorn, anfang (Anfang der alten Rückseite), hinten, vornNeu? }
   fragen: { modul, frage, frageNeu?, erklaerung?, antworten? { alt: neu } }, alt = Text nach antworten/mN.js
   Quellen, geöffnet am 02.12.2026: gesetze-im-internet.de (DDG §§ 5, 6; TDDDG § 25; UWG §§ 5a, 7; VSBG § 36; BGB §§ 312d, 312j, 356a),
   VO (EU) 2024/3228, MStV §§ 18, 22, BGH I ZR 164/09, web.dev (CLS, LCP, INP), Google Search Central (Snippet, Title, Ranking-Systeme),
   Google Analytics-Hilfe (Datenschutz EU, Nutzer-Lifetime). Lernhilfe, keine Rechtsberatung. */
window.LERN_BERICHTIGT = {
  karten: [
    {
      modul: 13,
      vorn: "Ladezeit-Faustregel",
      anfang: "Max. 3 Sekunden.",
      hinten: "Max. 3 Sekunden. Laut Google (2016, mobile Websites) werden 53 % der Besuche wahrscheinlich abgebrochen, wenn eine Seite länger lädt. Besonders kritisch auf Mobile und E-Commerce-Seiten."
    },
    {
      modul: 3,
      vorn: "TTDSG (Telemediengesetz-Umsetzung)",
      anfang: "Deutsches Gesetz",
      vornNeu: "TDDDG (bis Mai 2024: TTDSG)",
      hinten: "Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz. § 25: Wer Informationen auf dem Endgerät speichert oder ausliest (z. B. Cookies), braucht eine Einwilligung. Ausnahme: Es ist unbedingt erforderlich für einen Dienst, den der Nutzer ausdrücklich wünscht, oder dient allein der Übertragung einer Nachricht."
    },
    {
      modul: 3,
      vorn: "Schrems II",
      anfang: "Europäischer Gerichtsurteil",
      hinten: "Urteil des Europäischen Gerichtshofs von 2020 zur Übermittlung personenbezogener Daten in die USA. Folge: Für Drittländer braucht es eine gültige Grundlage, und das Schutzniveau muss stimmen, notfalls mit zusätzlichen Schutzmaßnahmen."
    },
    {
      modul: 3,
      vorn: "Impressum",
      anfang: "Anbietererkennung",
      hinten: "Anbieterkennzeichnung nach § 5 DDG (seit 14.05.2024, vorher § 5 TMG). Dazu gehören Name, Anschrift, E-Mail und, falls vorhanden, Register, USt-IdNr. und Kammer. Leicht erkennbar, unmittelbar erreichbar, ständig verfügbar. Journalistisch-redaktionelle Angebote nennen zusätzlich einen Verantwortlichen (§ 18 Abs. 2 MStV). Auch auf geschäftlichen Social-Media-Profilen nötig."
    },
    {
      modul: 3,
      vorn: "Schleichwerbung",
      anfang: "Nicht deutlich gekennzeichnete",
      hinten: "Nicht erkennbar gemachte Werbung, z. B. ein bezahlter Influencer-Post ohne „Werbung“ oder „Anzeige“. Verstößt gegen § 5a Abs. 4 UWG, § 6 DDG und § 22 MStV und kann abgemahnt werden."
    },
    {
      modul: 3,
      vorn: "Double-Opt-In",
      anfang: "Verfahren für E-Mail-Marketing",
      hinten: "Verfahren für die Newsletter-Anmeldung: 1. Formular ausfüllen, 2. Bestätigungsmail erhalten, 3. Link darin anklicken. Erst dann werden E-Mails versendet. Vorgeschrieben ist die Einwilligung (§ 7 UWG), Double-Opt-in ist der übliche Weg, sie nachzuweisen."
    },
    {
      modul: 3,
      vorn: "Abmeldelink (Unsubscribe)",
      anfang: "Pflicht-Link",
      hinten: "Link in jeder Marketing-E-Mail, mit dem man sich einfach abmeldet. § 7 Abs. 2 UWG verlangt eine gültige Adresse für die Abmeldung, und der Widerruf muss so einfach sein wie die Einwilligung (Art. 7 Abs. 3 DSGVO)."
    },
    {
      modul: 3,
      vorn: "Transparenz-Kennzeichnung",
      anfang: "Klare Angabe",
      hinten: "Klare Angabe bei Werbung, Partnerschaften und Affiliate-Links, damit niemand getäuscht wird (§ 5a Abs. 4 UWG, § 6 DDG, § 22 MStV). Für bestimmte KI-Inhalte gibt es eigene Regeln in Art. 50 der KI-Verordnung."
    },
    {
      modul: 3,
      vorn: "Streitbeilegung (Online-Shops)",
      anfang: "E-Commerce-Websites müssen",
      hinten: "Die EU-Plattform zur Online-Streitbeilegung ist seit 20.07.2025 eingestellt, Links darauf gehören entfernt. Es bleibt § 36 VSBG: Unternehmen informieren, ob sie an einer Verbraucherschlichtung teilnehmen. Für Betriebe mit höchstens zehn Beschäftigten gibt es eine Ausnahme."
    },
    {
      modul: 3,
      vorn: "Tracking / Web-Analytics",
      anfang: "Erfassung von Nutzer-Verhalten",
      hinten: "Erfassung von Nutzer-Verhalten auf Websites (Seitenaufrufe, Verweilzeit, Klicks) mit Tools wie Google Analytics. Braucht in aller Regel eine Einwilligung (§ 25 TDDDG, DSGVO)."
    },
    {
      modul: 3,
      vorn: "Google Analytics DSGVO-Konformität",
      anfang: "Nach Schrems II",
      hinten: "Nötig sind vor allem: Einwilligung vor dem Start, Vertrag zur Auftragsverarbeitung, Transparenz in der Datenschutzerklärung und eine gültige Grundlage für Übermittlungen in Drittländer. IP-Adressen von Nutzern aus der EU speichert GA4 laut Google nicht, das ersetzt die Einwilligung aber nicht."
    },
    {
      modul: 16,
      vorn: "DSGVO & IP-Anonymisierung",
      anfang: "DSGVO verbietet",
      hinten: "Personenbezogene Daten dürfen nur mit Rechtsgrundlage verarbeitet werden, Tracking braucht meist eine Einwilligung. Die IP-Anonymisierung musste man in Universal Analytics einschalten. In GA4 entfällt das: IP-Adressen von Nutzern aus EU, Schweiz und UK werden laut Google weder protokolliert noch gespeichert. Die Einwilligung bleibt trotzdem nötig."
    },
    {
      modul: 6,
      vorn: "Core Web Vitals",
      anfang: "Drei von Google definierte",
      hinten: "Drei von Google definierte Nutzererlebnis-Metriken: LCP (Ladezeit, gut bis 2,5 Sekunden), INP (Reaktionszeit, gut bis 200 Millisekunden, ersetzt seit 2024 FID) und CLS (visuelle Stabilität, gut bis 0,1). Sie sind Ranking-Faktoren."
    },
    {
      modul: 6,
      vorn: "CLS (Cumulative Layout Shift)",
      anfang: "Die Summe aller",
      hinten: "Maß für unerwartete Layoutverschiebungen, also für visuelle Stabilität. Gut: bis 0,1. Schlecht: über 0,25."
    },
    {
      modul: 6,
      vorn: "CTR (Click-Through Rate)",
      anfang: "Der Prozentsatz der Impressionen",
      hinten: "Der Prozentsatz der Impressionen, der zu Klicks führt (Klicks / Impressionen × 100). Wird von Title und Description beeinflusst. Als Ranking-Faktor nennt Google die CTR in seiner Dokumentation nicht, ob sie wirkt, ist umstritten."
    },
    {
      modul: 6,
      vorn: "Meta Description",
      anfang: "Ein kurzer Beschreibungstext",
      hinten: "Ein kurzer Beschreibungstext, der in den Suchergebnissen unter dem Titel stehen kann. Richtwert: etwa 155 Zeichen. Ein festes Limit gibt es laut Google nicht, gekürzt wird nach Breite. Sollte Nutzen zeigen und zum Klick verleiten."
    },
    {
      modul: 10,
      vorn: "Meta-Beschreibung",
      anfang: "HTML-Attribut",
      hinten: "Beschreibungstext im HTML, der in den Google-Suchergebnissen erscheinen kann. Richtwert: etwa 155 Zeichen. Wichtig für die Klickrate (CTR). Sollte USP oder CTA enthalten."
    },
    {
      modul: 12,
      vorn: "Meta-Description",
      anfang: "Eine 160-Zeichen",
      hinten: "Kurze Zusammenfassung einer Seite, Richtwert etwa 155 Zeichen. Kann in den Google-Suchergebnissen erscheinen und beeinflusst die Click-Through-Rate (CTR)."
    },
    {
      modul: 13,
      vorn: "Meta-Description",
      anfang: "Max. 155 Zeichen",
      hinten: "Richtwert etwa 155 Zeichen. Beschreibt den Seiteninhalt in wenigen Worten, mit Hauptkeyword und am besten einer CTA am Ende. Google kürzt nach Breite und wählt manchmal einen eigenen Text."
    },
    {
      modul: 7,
      vorn: "Customer Lifetime Value (CLV / CLTV)",
      anfang: "Der Gesamtgewinn",
      hinten: "Der Wert, den ein Kunde über die gesamte Beziehung bringt. Einfach gerechnet als Umsatz, genauer als Gewinn oder Deckungsbeitrag. Zentral für CRM: Er zeigt, wie viel sich für Gewinnung und Bindung lohnt."
    },
    {
      modul: 10,
      vorn: "CLV (Customer Lifetime Value)",
      anfang: "Der Gesamtgewinn",
      hinten: "Der Wert, den ein Kunde über die komplette Kundenbeziehung bringt. Einfach gerechnet als Umsatz, genauer als Gewinn. Je höher der CLV, desto mehr darf die Gewinnung eines Kunden (CAC) kosten."
    },
    {
      modul: 16,
      vorn: "CLV (Customer Lifetime Value)",
      anfang: "Der Gesamtumsatz",
      hinten: "Der Wert, den ein Kunde über seine gesamte Beziehung zum Unternehmen bringt. Einfach gerechnet als Umsatz (so auch in GA4), genauer als Gewinn. Für nachhaltiges Wachstum muss der CLV über dem CAC liegen."
    }
  ],
  fragen: [
    {
      modul: 3,
      frage: "Welches Gesetz regelt den Schutz personenbezogener Daten in Deutschland und der EU?",
      erklaerung: "Die DSGVO gilt seit dem 25.05.2018. Das Telemediengesetz (TMG) ist seit dem 14.05.2024 außer Kraft und durch das Digitale-Dienste-Gesetz (DDG) ersetzt. UrhG und UWG regeln andere Bereiche."
    },
    {
      modul: 3,
      frage: "Welche Angaben sind laut §5 TMG (jetzt §18 MStV) im Impressum verpflichtend?",
      frageNeu: "Welche Angaben sind laut § 5 DDG (früher § 5 TMG) im Impressum verpflichtend?",
      erklaerung: "Pflicht sind unter anderem Name, Anschrift und Angaben für schnellen Kontakt einschließlich E-Mail. Je nach Fall kommen Register, USt-IdNr., Aufsichtsbehörde oder Kammer dazu. Eine Bankverbindung ist nicht nötig. § 18 Abs. 2 MStV gilt zusätzlich für journalistisch-redaktionelle Angebote."
    },
    {
      modul: 3,
      frage: "Wer darf Cookies auf einer Website setzen?",
      erklaerung: "§ 25 TDDDG (bis Mai 2024: TTDSG) verlangt für nicht unbedingt erforderliche Cookies eine Einwilligung nach den Regeln der DSGVO. Unbedingt erforderliche Cookies sind ausgenommen."
    },
    {
      modul: 3,
      frage: "Was ist Schleichwerbung?",
      erklaerung: "Schleichwerbung ist Werbung, die nicht als solche erkennbar ist, z. B. ein bezahlter Influencer-Post ohne „Werbung“ oder „Anzeige“. Das verstößt gegen § 5a Abs. 4 UWG, § 6 DDG und § 22 MStV."
    },
    {
      modul: 3,
      frage: "Darf man Influencer-Posts ohne \"Werbung\"-Kennzeichnung veröffentlichen?",
      erklaerung: "Kommerzielle Posts müssen als Werbung klar erkennbar sein (§ 5a Abs. 4 UWG, § 6 DDG, § 22 MStV). Auch ein geschenktes Produkt kann eine Gegenleistung sein."
    },
    {
      modul: 3,
      frage: "Welche Informationen muss eine Datenschutzerklärung enthalten?",
      erklaerung: "Art. 13 und 14 DSGVO legen fest, worüber informiert werden muss, zum Beispiel über Zwecke, Rechtsgrundlagen, Speicherdauer und Betroffenenrechte."
    },
    {
      modul: 3,
      frage: "Welche neuen Anforderungen gibt es für Google Analytics nach DSGVO/Schrems II?",
      antworten: { "IP-Anonymisierung, Einwilligung, Transparenz und ggf. Standardvertragsklauseln": "Einwilligung, Auftragsverarbeitung, Transparenz und Grundlage für Drittländer" },
      erklaerung: "Nötig sind Einwilligung, ein Vertrag zur Auftragsverarbeitung, eine transparente Datenschutzerklärung und eine gültige Grundlage für Übermittlungen in Drittländer. Eine IP-Anonymisierung muss man in GA4 nicht einschalten: IP-Adressen von Nutzern aus der EU speichert GA4 laut Google nicht."
    },
    {
      modul: 3,
      frage: "Darf ein Unternehmen E-Mails für direktmarketing ohne vorherige Einwilligung versenden?",
      antworten: { "Nein, bei Privatpersonen ist eine Einwilligung per Double-Opt-In erforderlich": "Nein, in der Regel ist vorher eine ausdrückliche Einwilligung erforderlich" },
      erklaerung: "§ 7 UWG verlangt für Werbe-E-Mails eine vorherige ausdrückliche Einwilligung, bei Privatpersonen und bei Unternehmen. Double-Opt-in ist nicht vorgeschrieben, aber der übliche Nachweis. Ausnahme für Bestandskunden nur unter allen Bedingungen von § 7 Abs. 3 UWG."
    },
    {
      modul: 3,
      frage: "Darf man Besucheranalytics (Tracking) ohne Einwilligung nutzen?",
      erklaerung: "Für Tracking wie Google Analytics oder Pixel braucht es in aller Regel eine Einwilligung (§ 25 TDDDG, DSGVO). Ausgenommen ist, was für den gewünschten Dienst unbedingt erforderlich ist. Reine Server-Logs greifen nicht auf das Endgerät zu, brauchen aber eine Rechtsgrundlage nach der DSGVO."
    },
    {
      modul: 3,
      frage: "Welche Informationen müssen bei E-Commerce-Websites zusätzlich zum Impressum vorhanden sein?",
      erklaerung: "Shops informieren unter anderem über Preise, Versand, Kontakt und Widerruf (§ 312d BGB, Art. 246a EGBGB) und über die Teilnahme an der Verbraucherschlichtung (§ 36 VSBG). Seit 19.06.2026 gehört bei Verträgen mit Widerrufsrecht eine Widerrufsfunktion dazu (§ 356a BGB). Der Link zur EU-Streitbeilegungsplattform entfällt, sie ist seit Juli 2025 eingestellt."
    },
    {
      modul: 6,
      frage: "Welche Länge sollte ein Meta Title maximal haben, um nicht abgeschnitten zu werden?",
      erklaerung: "Etwa 60 Zeichen sind ein guter Richtwert. Ein festes Limit gibt es laut Google nicht, gekürzt wird nach der Breite des Geräts."
    },
    {
      modul: 6,
      frage: "Welche maximale Länge wird für Meta Descriptions empfohlen?",
      antworten: { "150 Zeichen": "155 Zeichen" },
      erklaerung: "Etwa 155 Zeichen sind ein guter Richtwert. Ein festes Limit gibt es laut Google nicht, gekürzt wird nach der Breite des Geräts. Die Description sollte Nutzen zeigen und zum Klick verleiten."
    },
    {
      modul: 6,
      frage: "Was ist Core Web Vitals?",
      erklaerung: "Core Web Vitals sind Nutzererlebnis-Metriken: LCP (Ladezeit, gut bis 2,5 Sekunden), INP (Reaktionszeit, gut bis 200 Millisekunden, ersetzt seit 2024 FID) und CLS (visuelle Stabilität, gut bis 0,1). Sie sind Ranking-Faktoren."
    },
    {
      modul: 6,
      frage: "Was ist die Click-Through Rate (CTR) in SEO-Kontexten?",
      erklaerung: "CTR = Klicks / Impressionen × 100. Sie wird von Titel und Description beeinflusst. Als Ranking-Faktor nennt Google die CTR in seiner Dokumentation nicht, ob sie wirkt, ist umstritten."
    },
    {
      modul: 13,
      frage: "Was ist die maximale Zeichenzahl für eine Meta-Description?",
      frageNeu: "Welcher Richtwert gilt für die Länge einer Meta-Description?",
      erklaerung: "Üblich sind etwa 155 Zeichen, beim Title-Tag 55 bis 60. Feste Limits gibt es laut Google nicht, gekürzt wird nach Breite. Manchmal zeigt Google einen eigenen Text."
    },
    {
      modul: 1,
      frage: "Was ist der Customer Lifetime Value (CLV)?",
      erklaerung: "Der CLV beziffert, was ein Kunde über die gesamte Beziehung wert ist. Einfach gerechnet als Umsatz, genauer als Gewinn. Er hilft zu entscheiden, wie viel Gewinnung und Bindung kosten dürfen."
    },
    {
      modul: 7,
      frage: "Was ist die \"Customer Lifetime Value\" (CLV oder CLTV)?",
      antworten: { "Der Gewinn, den ein Kunde über die gesamte Beziehung bringt": "Der Wert, den ein Kunde über die gesamte Beziehung bringt" },
      erklaerung: "Der CLV misst den langfristigen Wert eines Kunden, einfach als Umsatz, genauer als Gewinn. Er zeigt, wie viel sich für Gewinnung und Bindung lohnt."
    },
    {
      modul: 16,
      frage: "Welche Datenschutz-Aspekte sind bei der Konfiguration von GA4 wichtig?",
      antworten: { "IP-Anonymisierung aktivieren": "Aufbewahrungsdauer der Daten festlegen" },
      erklaerung: "Wichtig sind Aufbewahrungsdauer, Google Signals und ein bewusster Umgang mit der User-ID. Eine IP-Anonymisierung muss man in GA4 nicht einschalten: IP-Adressen von Nutzern aus der EU speichert GA4 laut Google nicht. Eine Zustimmung darf nie erzwungen werden, und Klarnamen gehören nicht in die User-ID."
    },
    {
      modul: 16,
      frage: "Welche Best Practices gehören zu einem rechtskonformen Cookie-Banner?",
      erklaerung: "Richtig sind ein einfacher Hinweis bei nur nötigen Cookies, eine getrennte Auswahl und keine Tags vor der Zustimmung. Vorausgewählte Häkchen sind keine wirksame Einwilligung (EuGH C-673/17). Ablehnen soll ohne Mehraufwand möglich sein."
    }
  ]
};

/* Version 3.4 (02.12.2026). Quellen, geöffnet am 02.12.2026: Google-Ads-Hilfe (eCPC 2390590, responsive Suchanzeigen 6167122),
   Google-Analytics-Hilfe (Optimize-Ende 12979939), Privacy Sandbox (Update zu den Plänen), EU-Kommission (WEEE, Richtlinie 2012/19/EU),
   otto.market (Checkliste), about.instagram.com (Reels), Google Search Central (Leitfaden KI-Funktionen, llms.txt),
   Google Cloud Blog (Looker Studio heißt wieder Data Studio), Google-Ads-Hilfe (ROI 1722066). */
window.LERN_BERICHTIGT.karten.push(
  {
    modul: 8,
    vorn: "Enhanced CPC (eCPC)",
    anfang: "Automatische Gebotsstrategie",
    hinten: "Frühere Gebotsstrategie: Google erhöhte oder senkte manuelle Gebote je nach Conversion-Chance. Für Suchkampagnen gibt es eCPC seit März 2025 nicht mehr, betroffene Kampagnen laufen mit manuellem CPC weiter."
  },
  {
    modul: 11,
    vorn: "Otto",
    anfang: "Deutsches Versandhandel-Marketplace",
    hinten: "Deutscher Online-Marktplatz (OTTO Market). Aufnahme nur nach Bewerbung. Das Versandlager muss in Deutschland oder der EU liegen, der Firmensitz in Deutschland oder einem der zugelassenen EU-Länder."
  },
  {
    modul: 11,
    vorn: "WEEE (Waste Electrical and Electronic Equipment)",
    anfang: "EU-Verordnung",
    hinten: "EU-Richtlinie 2012/19/EU zur Entsorgung von Elektro- und Elektronik-Altgeräten, in Deutschland umgesetzt im ElektroG. Die Registrierung ist oft Voraussetzung, um Elektronik auf Marktplätzen zu verkaufen."
  },
  {
    modul: 5,
    vorn: "Reel",
    anfang: "Ein vertikales Video-Format",
    hinten: "Vertikales Videoformat auf Instagram und Facebook, ähnlich wie TikTok. Laut Instagram sind bis zu 20 Minuten möglich, Reels über 3 Minuten werden neuen Zuschauern aber nicht empfohlen. Der Algorithmus spielt Reels stark aus."
  },
  {
    modul: 6,
    vorn: "LLM.txt",
    anfang: "Eine Textdatei ähnlich robots.txt",
    hinten: "Gemeint ist meist llms.txt: eine freiwillige Textdatei, die KI-Diensten eine Übersicht über wichtige Inhalte gibt. Google nutzt sie laut eigener Anleitung weder für die Suche noch für deren KI-Funktionen. Ob andere KI-Dienste sie auswerten, ist nicht belegt."
  },
  {
    modul: 3,
    vorn: "Third-Party Cookies",
    anfang: "Cookies, die von Drittanbietern",
    hinten: "Cookies, die nicht die besuchte Website, sondern ein Drittanbieter setzt, z. B. ein Werbenetzwerk. Safari und Firefox blockieren sie weitgehend, Chrome lässt sie laut Google weiter zu. Für Werbe- und Analyse-Cookies braucht es eine Einwilligung."
  },
  {
    modul: 16,
    vorn: "Third-Party Cookie Deprecation",
    anfang: "Schrittweise Einstellung",
    hinten: "Gemeint war die geplante Abschaffung von Third-Party-Cookies in Chrome. Google hat sie aufgegeben: Chrome behält diese Cookies, Privacy-Sandbox-Techniken wie die Topics API sind eingestellt. Safari und Firefox blockieren sie weitgehend, First-Party-Daten bleiben deshalb wichtig."
  },
  {
    modul: 16,
    vorn: "Google Optimize (eingestellt)",
    anfang: "Früheres A/B-Testing Tool",
    hinten: "Früheres A/B-Testing-Werkzeug von Google. Optimize und die Bezahlversion Optimize 360 wurden am 30.09.2023 eingestellt. Ersatz sind andere Testing-Tools wie VWO, AB Tasty oder Convert."
  },
  {
    modul: 16,
    vorn: "AB Tasty",
    anfang: "European A/B-Testing",
    hinten: "Europäische Plattform für A/B-Tests und Personalisierung, auch mit Heatmaps. Oft genutzt als Ersatz für das 2023 eingestellte Google Optimize."
  },
  {
    modul: 16,
    vorn: "Looker Studio (ehemals Data Studio)",
    anfang: "Kostenlose Google-Visualisierungsplattform",
    vornNeu: "Data Studio (2022 bis April 2026: Looker Studio)",
    hinten: "Kostenlose Google-Plattform für Dashboards, seit April 2026 wieder Data Studio genannt (Bezahlversion: Data Studio Pro). Verbindet GA4, Google Ads, Google Sheets und weitere Quellen zu interaktiven Berichten."
  }
);
window.LERN_BERICHTIGT.fragen.push(
  {
    modul: 8,
    frage: "Welche Bidding-Strategien gehören zu den automatischen (Smart Bidding)?",
    antworten: { "eCPC, Ziel-CPA, Ziel-ROAS, Conversions oder Klicks maximieren": "Ziel-CPA, Ziel-ROAS, Conversions oder Conversion-Wert maximieren" },
    erklaerung: "Smart Bidding optimiert per maschinellem Lernen auf Conversions oder Conversion-Wert: Ziel-CPA, Ziel-ROAS, Conversions maximieren und Conversion-Wert maximieren. eCPC gibt es für Suchkampagnen seit März 2025 nicht mehr. „Klicks maximieren“ ist automatisch, aber kein Smart Bidding."
  },
  {
    modul: 8,
    frage: "Wie viele Anzeigen sollte man mindestens pro Anzeigengruppe haben?",
    frageNeu: "Wie viele responsive Suchanzeigen empfiehlt Google mindestens pro Anzeigengruppe?",
    antworten: {
      "1-2": "Genau eine, mehrere sind nicht erlaubt",
      "3-5": "Mindestens zwei mit guter Anzeigeneffektivität",
      "6-10": "Mindestens sechs, damit genug getestet wird",
      "11-15": "So viele wie möglich, je mehr, desto besser"
    },
    erklaerung: "Google empfiehlt mindestens zwei responsive Suchanzeigen pro Anzeigengruppe, jede mit guter oder sehr guter Anzeigeneffektivität. Weitere Anzeigen können helfen, nötig sind sie nicht."
  },
  {
    modul: 11,
    frage: "Welcher Marktplatz setzt zwingend voraus, dass das Lager in Deutschland sein muss?",
    frageNeu: "Welcher Marktplatz nimmt Händler nur nach Bewerbung auf und verlangt ein Versandlager in Deutschland oder der EU?",
    antworten: { Zalando: "Etsy" },
    erklaerung: "Otto nimmt Händler nur nach Bewerbung auf. Das Versandlager muss in Deutschland oder der EU liegen, der Firmensitz in Deutschland oder einem der zugelassenen EU-Länder (Stand Dezember 2026)."
  },
  {
    modul: 11,
    frage: "Wie wird man auf Otto Verkäufer?",
    antworten: { "Per Bewerbung, als etablierter Händler aus Deutschland": "Per Bewerbung, als Händler aus Deutschland oder der EU" },
    erklaerung: "Otto verlangt eine Bewerbung. Der Firmensitz muss in Deutschland oder einem der zugelassenen EU-Länder liegen, das Versandlager in Deutschland oder der EU."
  },
  {
    modul: 11,
    frage: "Was ist das WEEE-Programm?",
    erklaerung: "WEEE ist eine EU-Richtlinie (2012/19/EU) zur Entsorgung von Elektro- und Elektronik-Altgeräten, in Deutschland umgesetzt im ElektroG. Viele Marktplätze verlangen die passende Registrierung."
  },
  {
    modul: 6,
    frage: "Was sind \"LLM.txt\" und warum sind sie wichtig für GEO?, 1, 2",
    frageNeu: "Was ist llms.txt, und was sagt Google dazu?",
    antworten: {
      "Eine Textdatei, die KI-Modellen Hinweise zum Zitieren der Inhalte gibt": "Eine freiwillige Textdatei, die KI-Diensten wichtige Inhalte auflistet",
      "Ein Instrument der GEO, um Zitate in KI-Antworten zu steuern": "Für die Google-Suche und ihre KI-Funktionen laut Google nicht nötig"
    },
    erklaerung: "llms.txt ist ein freiwilliger Vorschlag: eine Textdatei mit einer Übersicht über wichtige Inhalte für KI-Dienste. Google nutzt sie laut eigener Anleitung für die Suche und deren KI-Funktionen nicht, sie hilft und schadet dort also nicht. Ob andere KI-Dienste sie auswerten, ist nicht belegt."
  },
  {
    modul: 16,
    frage: "Welche Datenquellen können in Looker Studio verbunden werden?",
    frageNeu: "Welche Datenquellen können in Data Studio (bis April 2026 Looker Studio) verbunden werden?",
    erklaerung: "Data Studio verbindet GA4, Google Ads, Google Sheets und weitere Google-Produkte sowie eigene Datenquellen. Social-Media-Konten brauchen einen Connector, Papierbelege erst eine digitale Erfassung."
  },
  {
    modul: 17,
    frage: "Welche der folgenden Aussagen zu Risiken sind richtig?",
    erklaerung: "Richtig: Bewertet wird nach Eintrittswahrscheinlichkeit mal Schadensausmaß, und Transferieren heißt, das Risiko an andere abzugeben (z. B. an eine Versicherung). Falsch: Risiken können auch Chancen sein, und Akzeptieren ist ebenfalls eine Strategie, man muss nicht alles vermeiden."
  },
  {
    modul: 17,
    frage: "Welche Aussagen zum V-Modell sind korrekt?",
    erklaerung: "Richtig: Das V-Modell erweitert den Wasserfall um Verifizierung und Validierung, die rechte Seite des V steht für die Tests. Falsch: Qualitätssicherung ist dort zentral, und das V-Modell ist klassisch, nicht agil."
  },
  {
    modul: 17,
    frage: "Welche der folgenden Aussagen zu Kanban sind korrekt?",
    erklaerung: "Richtig: WIP-Limits reduzieren Multitasking, und ein Board macht den Workflow sichtbar. Falsch: Kanban kennt keine festen Sprints, weder zwei Wochen noch einen Tag."
  },
  {
    modul: 17,
    frage: "Welche Aussagen zu Design Thinking sind richtig?",
    erklaerung: "Richtig: Design Thinking umfasst Empathie, Definition, Ideenfindung, Prototyping und Testing und wird oft in der Initialisierungsphase genutzt. Falsch: Getestet wird immer wieder, nicht erst am Ende, und das Problem konkretisiert die Definitions-Phase, nicht die Empathie-Phase."
  },
  {
    modul: 17,
    frage: "Welche Methoden und Tools sind im Projektmanagement relevant?",
    erklaerung: "Richtig: Scrum, Kanban und SAFe sind agile Frameworks, Jira, Asana und Trello sind Projekt-Tools. Falsch: Wasserfall und V-Modell sind klassische Methoden, und Gantt-Diagramme lassen sich auch in agilen Projekten nutzen."
  }
);
/* Themen und Begriffe: thema = Themen-ID. Fragen über den alten Fragetext, Karten über die alte Vorderseite,
   Begriffe über den Begriff. Die Speicher-IDs rechnen weiter mit dem alten Text (antworten/anwenden.js). */
window.LERN_BERICHTIGT.themen = [
  {
    thema: "analytics-kennzahlen",
    frage: "Eine Seminar-Kampagne der Kanzlei kostet 2.000 € und bringt 5.000 € Gewinn. Wie hoch ist der ROI nach der Formel (Gewinn − Kosten) ÷ Kosten × 100?",
    frageNeu: "Eine Seminar-Kampagne der Kanzlei kostet 2.000 € und bringt 5.000 € Ertrag. Wie hoch ist der ROI nach der Formel (Ertrag − Kosten) ÷ Kosten × 100?",
    erklaerung: "ROI = (5.000 € − 2.000 €) ÷ 2.000 € × 100 = 3.000 ÷ 2.000 × 100 = 150 %. Der Gewinn beträgt 3.000 €."
  },
  {
    thema: "analytics-kennzahlen",
    vorne: "Was ist der Unterschied zwischen ROAS und ROI?",
    hinten: "ROAS setzt Umsatz ins Verhältnis zu Werbekosten. ROI = (Ertrag − Kosten) ÷ Kosten, also der Gewinn im Verhältnis zu allen Kosten. Er ist deshalb strenger."
  },
  {
    thema: "analytics-kennzahlen",
    begriff: "ROI (Return on Investment)",
    mehr: "Formel: ROI = (Ertrag − Kosten) ÷ Kosten × 100. Beispiel: (3.000 − 1.000) ÷ 1.000 = 200 %. Strenger als ROAS, weil er alle Kosten abzieht und damit den Gewinn betrachtet."
  }
];
