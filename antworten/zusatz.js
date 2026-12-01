"use strict";
/* Zusätzliche falsche Antworten für Mehrfach-Fragen (Format: FORMAT.md, Abschnitt „Zusatz“).
   Alle Mehrfach-Fragen haben damit mindestens zwei falsche Antworten. */
window.LERN_ZUSATZ = {
  m4: {
    "Welche Content-Formate gehören zu den möglichen Content-Arten? (Mehrfachantwort)": { falsch: ["Retargeting-Kampagne"] },
    "Welche KPIs sind typisch für Content Marketing Erfolg? (Mehrfachantwort)": { falsch: ["Anzahl der Freigabeschleifen"] },
    "Was umfasst die Content-Planung? (Mehrfachantwort)": { falsch: ["Gebotsstrategien für Suchanzeigen"] },
    "Warum ist Content Marketing langfristig kostengünstiger als reine Werbung? (Mehrfachantwort)": { falsch: ["Gute Inhalte entstehen ohne Zeit- und Personalaufwand"] }
  },
  m5: {
    "Welche Inhalte führen zu erfolgreichen Posts? (mehrere richtig)": { falsch: ["Derselbe Werbetext auf allen Kanälen"] },
    "Welche Ziele können im Social Media Marketing gemessen werden? (mehrere richtig)": { falsch: ["Persönliche Sympathie für die Marke"] },
    "Welche Plattformen werden als Media-Sharing-Plattformen klassifiziert? (mehrere richtig)": { falsch: ["LinkedIn und Xing (Business-Netzwerke)"] }
  },
  m9: {
    "Welche Abrechnungsmodelle für Social Media Ads sind korrekt? (Mehrfachantwort)": { falsch: ["ROAS (Return on Ad Spend)"] },
    "Welche Ad-Formate gehören zu LinkedIn Ads? (Mehrfachantwort)": { falsch: ["Shopping Ads"] },
    "Welche Standard-Events sollten auf einer E-Commerce-Website implementiert sein? (Mehrfachantwort)": {
      falsch: ["AddToComparison"],
      erklaerung: "Wichtige Events im Shop: ViewContent, AddToCart, InitiateCheckout, Purchase und Lead. Subscribe ist bei Meta zwar ein Standard-Event, aber für Abos gedacht. AddToComparison ist kein Standard-Event."
    },
    "Wann macht Remarketing Sinn? (Mehrfachantwort)": { falsch: ["Für Nutzer, die das einmalige Angebot schon gebucht haben"] },
    "Wie sollten UTM-Parameter gestaltet sein? (Mehrfachantwort)": { falsch: ["Je Teammitglied eigene Schreibweise"] },
    "Welche Landingpage-Elemente sind für Conversions wichtig? (Mehrfachantwort)": { falsch: ["Links zu vielen weiteren Angeboten"] }
  },
  m13: {
    "Welche Stilmittel für Headlines sind laut den Schulungsmaterialien RICHTIG?, 1, 2, 3": { falsch: ["Das Thema bewusst unklar lassen"] },
    "Welche Frage ist essentiell für gute Online-Shop-Texte?, 1, 2, 3": { falsch: ["Welches Shopsystem wird verwendet?"] },
    "Was sollte eine gute Produktbeschreibung ENTHALTEN?, 1, 2, 3": { falsch: ["Den unveränderten Text des Herstellers"] },
    "Welche Textstrukturen sind bewährte Copywriting-Modelle?, 1, 2, 3": {
      falsch: ["SWOT (Strengths, Weaknesses, Opportunities, Threats)"],
      erklaerung: "PAS, BAB und 4C sind bewährte Textmodelle. WDF ist eine Kennzahl aus der SEO-Textanalyse, SWOT ein Werkzeug der Strategie."
    },
    "Warum sind Alt-Texte für Bilder wichtig?, 1, 2, 3": { falsch: ["Für eine höhere Auflösung der Bilder"] },
    "Welche Elemente sollte eine starke Landingpage ENTHALTEN?, 1, 2, 3": { falsch: ["Mehrere gleich wichtige Hauptziele"] }
  },
  m15: {
    "Welche Videoformate werden nach Nutzung online angeschaut? (Mehrfachauswahl)": { falsch: ["Testbilder und Sendeschluss"] },
    "Welche Social-Media-Kanäle sind die wichtigsten für Videoverteilung? (Mehrfachauswahl)": { falsch: ["Xing"] },
    "Welche Hook-Typen sollten in den ersten 3 Sekunden eines Videos eingebaut werden? (Mehrfachauswahl)": { falsch: ["Abspann-Hook"] },
    "Welche gängigen Video-Codecs werden in DaVinci Deliver unterstützt? (Mehrfachauswahl)": {
      falsch: ["AAC"],
      erklaerung: "H.264, H.265 und ProRes sind gängige Video-Codecs. SRT ist ein Format für Untertitel, AAC ein Codec für Ton."
    },
    "Welche Musik-Lizenzquellen sind kostenlos? (Mehrfachauswahl)": { falsch: ["Artlist für alle Kanäle und Projekte"] },
    "Welche KPIs sind wichtig für Video-Marketing? (Mehrfachauswahl)": { falsch: ["Anzahl der Schnitte"] }
  },
  m16: {
    "Welche Aussagen zum Consent Manager sind KORREKT?": { falsch: ["Er berechnet die Conversion Rate der Kampagnen"] },
    "Welche Best Practices gehören zu einem rechtskonformen Cookie-Banner?": { falsch: ["Ablehnen nur per E-Mail an den Betreiber"] },
    "Welche Datenschutz-Aspekte sind bei der Konfiguration von GA4 wichtig?": { falsch: ["Klarnamen als User-ID übergeben"] },
    "Welche Elemente sind Teil eines Measurement Frameworks?": { falsch: ["Die Farben und Schriften der Marke"] },
    "Welche Datenquellen können in Looker Studio verbunden werden?": { falsch: ["Papierbelege aus dem Aktenordner"] },
    "Welche Aussagen zum Google Tag Manager (GTM) sind KORREKT?": {
      falsch: ["Er erstellt fertige Berichte über das Nutzerverhalten"],
      erklaerung: "GTM ist ein Container-System, mit dem Tags ohne Änderung am Website-Code eingesetzt werden. Der Container wird in Header (Script) und Body (Noscript) eingebunden. GTM unterstützt Events, Consent und Attribution. Er ersetzt Google Analytics nicht: Die Auswertung passiert in GA4."
    },
    "Welche Faktoren sollten bei der Planung eines A/B-Tests berücksichtigt werden?": {
      falsch: ["Ein Abbruch, sobald eine Variante vorn liegt"],
      erklaerung: "Für gute A/B-Tests sind nötig: genug Traffic, eine passende Dauer (mindestens ein Wochenzyklus) und eine klare Hypothese. Getestet wird nicht alles, sondern was Erfolg verspricht. Wer beim ersten Vorsprung abbricht, verwechselt leicht Zufall mit Wirkung."
    },
    "Welche Informationen sind in UTM-Parametern enthalten?": { falsch: ["utm_session (Sitzungsdauer)"] },
    "Welche sind Beispiele für Micro-Conversions?": { falsch: ["Unterschrift unter den Dienstleistungsvertrag"] }
  },
  m17: {
    "Welche Aktivitäten gehören zur Planungsphase eines Projekts?": { falsch: ["Lessons Learned im Abschlussbericht festhalten"] },
    "Welche Prozesse gehören zum Projektmanagement und sind kontinuierlich?": { falsch: ["Abnahme mit Übergabe an den Auftraggeber"] },
    "Welche Elemente gehören zur Scrum-Methode?": {
      falsch: ["Ein Netzplan mit festem Ablauf bis Projektende"],
      erklaerung: "Zu Scrum gehören zeitlich begrenzte Events und ein Product Owner, der das Backlog priorisiert. User Stories sind dort gebräuchlich. Der Scrum Master ist kein klassischer Projektleiter, und ein fester Netzplan gehört zur klassischen Planung."
    },
    "Welche Aussagen zu klassischen vs. agilen Methoden sind richtig?": {
      falsch: ["Agile Methoden kommen ohne jede Planung aus"],
      erklaerung: "Wasserfall ist sequenziell, agile Methoden erlauben Änderungen, Kanban und Scrum sind agil. Das V-Modell gehört zu den klassischen Methoden. Auch agil wird geplant, nur in kürzeren Abschnitten."
    },
    "Welche Komponenten sind essentiell für Kanban und agile Methoden?": {
      falsch: ["Möglichst viele Aufgaben gleichzeitig beginnen"],
      erklaerung: "Wichtig sind Visualisierung auf dem Board, WIP-Limits und kontinuierliche Verbesserung. Unveränderliche Anforderungen sind klassisch, und WIP-Limits begrenzen gerade, was gleichzeitig läuft."
    }
  },
  "t:analytics-kennzahlen": {
    "Wann gilt eine Sitzung in GA4 als „Sitzung mit Interaktion“? (Mehrere richtig)": { falsch: ["Sie enthält einen Klick auf einen beliebigen Link"] },
    "Welche UTM-Parameter verlangt GA4 bei jedem Kampagnenlink? (Mehrere richtig)": { falsch: ["utm_term"] },
    "Welche Fehler verfälschen GA4-Daten typischerweise? (Mehrere richtig)": { falsch: ["Eigene Berichte in der Bibliothek angelegt"] }
  },
  "t:marketing-trends-2026": {
    "Welche technischen Voraussetzungen verlangt Gmail von Massenversendern?": { falsch: ["Markenlogo im Postfach über BIMI"] },
    "Welche drei Messmethoden werden 2026 kombiniert empfohlen?": { falsch: ["Reine Follower-Zählung"] }
  },
  "t:prompt-werkstatt": {
    "Welche vier Bereiche nennt Googles Prompt-Leitfaden für Gemini in Workspace?": { falsch: ["Modellversion"] },
    "Was hilft gegen erfundene Fakten?": { falsch: ["Der KI sagen, dass jede Frage vollständig beantwortet werden muss"] },
    "Welche Elemente empfiehlt Google für Bild-Prompts in Gemini?": { falsch: ["Dateiname"] },
    "Was erwartet ein Prompt aus der Bibliothek von einer Recherche?": { falsch: ["Lücken mit naheliegenden Annahmen füllen, ohne sie zu kennzeichnen"] }
  },
  "t:recht-datenschutz-2026": {
    "Welche Angaben sollte ein Double-Opt-in-Protokoll enthalten? (mehrere richtig)": { falsch: ["Eine Kopie des Personalausweises"] },
    "Welche Zusatzangaben gehören bei einer Anwaltskanzlei ins Impressum? (mehrere richtig)": { falsch: ["Privatanschriften aller Angestellten"] },
    "Welche Merkmale gehören zu einem rechtssicheren Consent-Banner? (mehrere richtig)": { falsch: ["Weitersurfen gilt als Zustimmung"] },
    "Was musst du ändern? (Mehrere richtig)": { falsch: ["Die Kammerangaben erst auf Nachfrage per E-Mail mitteilen"] }
  },
  "t:seo-tutorial-2026": {
    "Welche der folgenden Aussagen beschreiben die Funktionsweise klassischer Suchmaschinen im Vergleich zu Large Language Models (LLMs) zutreffend? (Wählen Sie alle zutreffenden Antworten)": { falsch: ["Klassische Suchmaschinen formulieren jedes Suchergebnis neu, ohne dafür einen Index zu benötigen."] },
    "Welche Maßnahmen tragen dazu bei, die Qualitätsanforderungen von Googles E-E-A-T-Konzept (Experience, Expertise, Authoritativeness, Trustworthiness) zu erfüllen? (Wählen Sie alle zutreffenden Antworten)": { falsch: ["Erfundene Autorenprofile mit Fachtiteln, damit jeder Artikel von Experten zu stammen scheint."] },
    "Welche Rolle spielen Offpage-Maßnahmen und Backlinks bei der Optimierung für klassische Suchmaschinen und KI-Systeme? (Wählen Sie alle zutreffenden Antworten)": { falsch: ["Backlinks wirken nur, wenn der Linktext immer exakt dem wichtigsten Keyword entspricht."] }
  },
  "t:social-kurzvideo-2026": {
    "Welche Bestandteile sollte ein starker Hook idealerweise gleichzeitig haben? (Mehrere richtig)": { falsch: ["Animiertes Logo als längeres Intro"] },
    "Welche Reel-Ideen sind für eine Kanzlei gut geeignet? (Mehrere richtig)": { falsch: ["Abgefilmtes Impressum der Website"] }
  }
};
