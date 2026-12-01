/* ==========================================================================
   Verknüpftes Wissen
     #/verknuepfung/<begriff>        ein Begriff mit Grafiken, Karten, Fragen, Nachbarn
                                     (die Liste dazu ist #/begriffe in main.js)
     #/verknuepfung/<begriff>/ueben  die Fragen zu diesem Begriff
     #/verknuepfung/fehler/<bereich> offene Fehler eines Fachgebiets üben
   Dazu: Grafik zur Frage im Quiz (quizFeedback) und „Hier hängst du noch“ (rundum).
   Als Quelle dienen Fragetext und Erklärung, nie die Antworttexte aus antworten/.
   ========================================================================== */
"use strict";
(() => {
  const FARBE = "#0f766e";

  /* ---------- Kuratierte Zuordnung: Grafik (bereich|Titelanfang) → Muster im Fragetext ----------
     Geprüft wird gegen „gefalteten“ Text: klein, ae/oe/ue/ss, alles außer a–z, 0–9, % und + ist ein Leerzeichen.
     nur: gilt nur für Fragen aus diesem Gebiet. nicht: Gegenmuster. minus: Abzug, dann eher zweite Grafik. */
  const K = [
    ["strategie|Vom Ziel zur Maßnahme", / (was versteht man unter einer marketingstrategie|kern einer erfolgreichen marketingstrategie|unternehmensziele und marketingstrategie|was ist positionierung|womit beginnt eine gute marketing strategie) /],
    ["strategie|SWOT-Analyse", / (swot|analyse instrumente) /],
    ["strategie|SMART-Ziele", / smart /, { nicht: / smart (bidding|sending) / }],
    ["strategie|Golden Circle", / golden circle /],
    ["strategie|4P und das", / (4p|6p) /, { nicht: / (distributionsstrukturen|positionierung) / }],

    ["funnel|Die Customer Journey", / (customer journey|awareness phase|consideration phase|purchase phase|after sale phase|loyalty phase) /, { nicht: / (mapping|see think|lang|performance marketing) | meta | kampagnenziele / }],
    ["funnel|Journey-Map", / (customer journey mapping|touchpoints?) /, { nicht: / gleichgewichtet / }],
    ["funnel|Der Funnel: TOFU", / (tofu|mofu|bofu|inbound marketing) | hauptphasen des funnels | drei hauptstrategien | welche stufe ist das /],
    ["funnel|TOFU, MOFU und BOFU einfach", / (tofu|mofu|bofu) | welche stufe ist das | hauptphasen des funnels /, { minus: 1 }],
    ["funnel|Andere Modelle", / (aida|see think do care|aarrr) /, { nicht: / formel / }],

    ["website|Aufbau einer guten Landingpage", / (landing ?page|landingpage elemente|message match|above the fold|below the fold|vertrauenselemente|social proof) /, { nicht: / (newsletters?|testimonial|qualitaetsfaktor) / }],
    ["website|Homepage oder Landingpage", / (landing ?page|startseite) /, { nicht: / (message match|elementen?|newsletters?|widget|konversion|mega|shop) /, minus: 1 }],
    ["website|Core Web Vitals", / (core web vitals?|lcp|cls|inp|ladezeit|website performance) /],
    ["website|Von der Idee zur Website", / (wireframes?|mockup|prototyp|sitemap und navigationskonzept|sitemap bei website planung|zieldefinition einer website|information architecture|strukturiert man eine website) /],
    ["website|Eine URL lesen", / (teilen besteht eine url|subdomains?|guten domain|absolute vs relative url) /],

    ["recht|Darf das Cookie", / (cookies?|consent banner|consent manager|consent management|tracking pixel oder externe scripts|besucheranalytics|google fonts|endgeraet) /, { nicht: / (drittanbieter cookies?|affiliate|serverseitig\w*|digital omnibus|consent mode) / }],
    ["recht|Welches Gesetz", / (welches gesetz|welches recht|impressumspflicht|impressum|uwg|ttdsg|tdddg|pflicht dem gesetz|schuetzt marken|rechtsbereiche) /, { nicht: / (brao|empco|ki verordnung|e mail werbung|bewertungen|kundenbewertungen|fachbegriffe|reel|e commerce) / }],
    ["recht|Rechtsgrundlagen nach Art. 6", / (rechtsgrundlagen?|berechtigtes interesse|art 6 dsgvo|einwilligung nach dsgvo gueltig) /],
    ["recht|Double-Opt-in", / (double opt in|doi|newsletter versand an interessenten|visitenkarten|e mails fuer direktmarketing|e mail marketing nach dsgvo|haekchen bei ja ich moechte auch den newsletter) /],

    ["content|Der Content-Kreislauf", / (content planung|recyceln|recyclen|content recycling|content audit|content wheel|redaktorielle betrieb) /],
    ["content|Hero, Hub, Hygiene", / (hero hub|hygiene content|hygiene) /],
    ["content|PESO", / (peso|owned media|earned media|paid media|shared media|welche medienart) /],
    ["content|Aus einem Artikel", / (recyceln|recyclen|recycling|content recycling) /],
    ["content|Redaktionsplan", / redaktionsplans? /],
    ["content|Faustregel für den Themenmix", / 80 20 /, { nicht: / pareto / }],

    ["social|Welche Plattform wofür", / (beziehungsnetzwerke|media sharing plattformen|kanalauswahl|relevanz von social networks|welche plattform ist (am besten|spezialisiert|primaer)|tiktok phaenomen|plattform ihrer besonderheit) /],
    ["social|So entscheidet ein Algorithmus", / (algorithmus|algorithmen|newsfeed|instagram ranking|verteilt eine plattform) /],
    ["social|Keyword-Recherche für Social", / (suchbegriffe fuer instagram|keywords? (auf|fuer) (instagram|tiktok|social)) /],
    ["social|Wohin gehören die Keywords", / keywords? in (instagram|tiktok|social)\w* /],
    ["social|Aufbau eines Posts", / (kiss prinzip|erfolgreichen posts|call to action cta) /, { nur: 1 }],
    ["social|Die wichtigsten Rechnungen", / (engagement raten?|reichweite und impressionen|frequenz|impressionen bei) /, { nicht: / (hoechste engagement|email|e mail|ga4) / }],

    ["seo|So arbeitet Google", / (crawling|crawl budget|crawlen|ein index|indexierung|indexieren|mobile first indexing|prozess einer suchmaschine|information retrieval|robots txt|xml sitemap|funktionsweise klassischer suchmaschinen) /, { nicht: / (web crawler von openai|flesch|llms?) / }],
    ["seo|Die drei Säulen", / (drei saeulen|definition beschreibt seo|seo suchmaschinenoptimierung|seo in wordpress|technischen faktoren|offpage|off page|backlinks|link building|dofollow) /],
    ["seo|Suchintention", / (search intents?|such intents|user intent|suchintention|transaktionsgetriebene|keyword arten) /],
    ["seo|Keyword-Recherche auf einen Blick", / (keyword recherche|prompt recherche) /, { nicht: / (amazon|instagram|einzigen prompt) / }],
    ["seo|Beispiel: So sieht deine Keyword-Liste", / (short tail|long tail|keyword arten|keyword recherche) /, { minus: 1 }],
    ["seo|Werkzeuge für die Recherche", / (google search console gsc|sichtbarkeitsindex|monitoring tools) /],
    ["seo|Pillar und Cluster", / (pillar page|content pillar|topical authority|themen cluster|topic clusters|keyword kannibalisierung|dieselbe absicht und fast gleiche) /],
    ["seo|Onpage: diese Stellen", / (meta titles?|title tags?|meta descriptions?|h1|h tag|header tags|hauptkeyword|interne links|metadaten und ueberschriften|seo snippets) /, { nicht: / (200 bestehende|prompt|utm) / }],

    ["geo|SEO und GEO im Vergleich", / (geo steht fuer|geo inhalte|bedeutet geo|geo ai search|klassische suche oder ki suche|suchmaschinen im vergleich zu large) /],
    ["geo|Wie eine KI-Antwort entsteht", / (rag|query fan out|fan out|zero click suche) /],
    ["geo|Ein zitierfähiger Abschnitt", / (zitierfaehig\w*|featured snippets?|content chunks|massnahmen erhoehen die chance|geo inhalte) /],
    ["geo|Was hilft, was ist unsicher", / (llm txt|llms txt|ki systeme sollte man|massnahmen erhoehen die chance|leitfaden zur optimierung fuer generative|spezielles ki markup|dass chatgpt co|dass chatgpt & co) /],

    ["sea|Aufbau eines Kontos", / (google ads konto|pro anzeigengruppe|keywords in einer kampagne|struktur hat ein google ads) /],
    ["sea|Wer gewinnt die Auktion", / (ad rank|anzeigenrang|anzeige mit niedrigerem gebot|auktion) /],
    ["sea|Qualitätsfaktor", / (qualitaetsfaktor|qualitaetsfaktors|anzeige mit niedrigerem gebot) /],
    ["sea|Match Types", / (match types|match typen|negative keyword|negative keywords|broad match|phrase match|keyword optionen) /, { nicht: / amazon / }],
    ["sea|Responsive Suchanzeige", / (responsive search ad|rsa|ueberschrift headline in google ads|beschreibung description maximal|anzeigenerweiterungen assets|sitelink erweiterung|dynamisches keyword) /],
    ["sea|Kampagnentypen", / (kampagnentypen|performance max|shopping kampagnen|youtube ad formate) /, { nicht: / (mehr transparenz|zwei modi) / }],
    ["sea|Kennzahlen mit Beispiel", / (ctr|cpc|cpa|cpl|roas|was ist cpm|kpis die bei google ads|kosten pro qualifizierter|abrechnungsmodelle werden bei google|ziel cpa|ziel roas|werbeetat) /, { nicht: / (acos|tacos|break even|conversion rate schlecht|newsletter|impressionen bei) / }],

    ["socialads|Aufbau im Meta Ads", / (struktur werden meta ads|kampagnenziele) /, { nicht: / google ads / }],
    ["socialads|Zielgruppen im Funnel", / (custom audiences?|lookalike audience|zielgruppen typen|retargeting|remarketing|funnel ansatz) /],
    ["socialads|Search und Social", / (pull prinzip|facebook ads und google ads) /],
    ["socialads|Aufbau eines Anzeigen-Creatives", / (creative performance|video ads bei social) /],
    ["socialads|Schnelle Diagnose", / (creative fatigue|ctr ist gut die conversion rate|ad fatigue|frequency bei social media ads) /],
    ["socialads|Der Testkreislauf", / (a b testing split testing|creative fatigue|skalierung|vertical scaling|horizontal scaling) /],

    ["partner|Die drei Wege", / (influencer marketing|affiliate marketing|digital pr) /],
    ["partner|So funktioniert Affiliate", / affiliate /],
    ["partner|Creator-Größen", / (influencer marketing|auswahl von influencern) /],
    ["partner|Abrechnungsmodelle", / (abrechnungsmodelle|cpo modell|was ist cpm) /],

    ["crm|Vom Kontakt zum Stammkunden", / (mql|sql|lead scoring|deal pipeline|hauptziel von customer relationship) /],
    ["crm|Beispiel einer Welcome-Strecke", / (welcome automation|welcome strecke|drip campaign|lead nurturing) /],
    ["crm|Wichtige Automationen", / (marketing automation|warenkorbabbruch|winback kampagne|replenishment|back in stock|trigger|welcome automation|lead nurturing) /, { nicht: / interaktive / }],
    ["crm|Aufbau eines guten Newsletters", / (betreffzeile|preheader|newsletter design|fold eines newsletters|e mail copywriting) /],
    ["crm|Vier Arten der Segmentierung", / segmentierung /],
    ["crm|Newsletter-Kennzahlen", / (ctor|click to open|kpis sind die wichtigsten im e mail|oeffnungsraten?|newsletter kampagne|empfaenger zugestellt|clv|customer lifetime value|mail begriffe) /, { nicht: / mail begriffe / }],

    ["shop|Der Shop-Funnel", / (conversion rate cr im e commerce|e commerce leistung) /],
    ["shop|Produktseite", / (product detail page|pdp|produktbeschreibung|auf der produktseite|customer reviews|online shop texte) /],
    ["shop|Checkout ohne", / (checkout|button loesung|zahlungsmethoden) /],
    ["shop|Geschäfts- und Vertriebsmodelle", / (d2c|dropshipping|omnichannel|multi channel management) /, { nicht: / plattformen unterstuetzen / }],
    ["shop|Shopsysteme", / shopsysteme /],
    ["shop|Shop-Kennzahlen", / (conversion rate cr im e commerce|e commerce leistung|aov|break even roas|break even) /],

    ["marktplatz|Seller oder Vendor", / (seller|vendor|hybrid modell bei amazon) /],
    ["marktplatz|Eigener Shop oder Marktplatz", / (marktplatz gegenueber) /],
    ["marktplatz|Wie ein Produkt gefunden", / amazon seo /],
    ["marktplatz|Amazon-Listing", / (listing optimierung|a\+ content|bullet point bei amazon|amazon listing) /],
    ["marktplatz|Keyword-Recherche für Amazon", / (amazon seo|keyword bei amazon|backend keywords) /],
    ["marktplatz|Amazon-Kennzahlen", / (acos|tacos) /],

    ["texten|Umgekehrte Pyramide", / (inverted pyramid|umgekehrten? pyramide|nicht zu weit unten) /],
    ["texten|Textformeln", / (aida|pas|copywriting modelle) /],
    ["texten|Vom Merkmal zum Nutzen", / (features? und benefits?|nutzen statt nur ein merkmal|produktbeschreibung) /],
    ["texten|Hamburger", / (hamburger|texte kurze saetze|flesch index|zwischenueberschriften und bullet) /],
    ["texten|Vorher und nachher", / sprechenden link texten /],

    ["visuals|CRAP", / (crap|hierarchie im design|gestaltgesetz der naehe) /],
    ["visuals|Drittel-Regel", / (drittel regel|rastergitter) /],
    ["visuals|Farbwirkung", / farbpsychologie /],
    ["visuals|Welches Dateiformat", / (dateiformate|jpeg|format ist fuer ein logo|formaten sollten bilder) /],
    ["visuals|Social-Formate", / (groesse fuer einen instagram|aspect ratios?|standardformat fuer reels|vertical video) /],
    ["visuals|RGB oder CMYK", / (farbmodelle|rgb|cmyk|pdf print) /],

    ["video|Die drei Phasen", / (pre production|post production|phase in der filmproduktion|storyboard) /, { nicht: / audio / }],
    ["video|Bauplan für ein 30", / (aufbau eines reels|reel skript|reel entwurf startet|ersten drei sekunden) /],
    ["video|Hook-Vorlagen", / (hook|hook typen|hooks|hook formel|reel entwurf startet|ersten drei sekunden) /],
    ["video|Einstellungsgrößen", / (cowboy shot|naehe entfernung der kamera) /],
    ["video|Technik-Werte", / (frame rates|fps|standard video formaten) /],
    ["video|Video-Kennzahlen", / (completion rate|watch time|kpis sind wichtig fuer video|wiedergabedauer|hook rate) /],

    ["wordpress|Woraus eine WordPress", / (child theme|wordpress primaer|page builder|premium theme|technische grundlagen sind fuer wordpress|plugins fuer wordpress) /],
    ["wordpress|Seite oder Beitrag", / (posts und pages|kategorien und tags|kategorien in wordpress|wordpress blog) /],
    ["wordpress|Benutzerrollen", / benutzerrollen /],
    ["wordpress|Elementor-Struktur", / (elementor|page templates) /],
    ["wordpress|CSS-Einheiten", / (em und rem|vw und vh|16px|prozentgroessen|einheiten werden fuer responsive) /],

    ["analyse|Measurement Framework", / (measurement framework|erste im web analyse|haupt kpi) /],
    ["analyse|So fließen die Daten", / (google tag manager|formular anfragen in ga4|conversion tracking|data ?layer|consent mode|tracking und analytics) /, { nicht: / (signale|ios) / }],
    ["analyse|Welches Werkzeug", / (welches tool wird verwendet um zu sehen|heatmap|tools helfen bei website analyse|google analytics und google search console|looker studio|data studio|frage dem passenden werkzeug|was ist google analytics 4|monitoring tools) /, { nicht: / (april|datenquellen) / }],
    ["analyse|KPIs nach Funnel", / (level engagement|kpis sind typisch fuer content|metriken sollten in einem social media ads|kpi modell|typische website kpis) /],
    ["analyse|Attribution", / (attribution|attributionsmodelle?|standard attributionsmodell|attributionstyp) /, { nicht: / zeitliche rahmen / }],
    ["analyse|UTM-Link", / (utm|utm source|utm parameter|newsletter link|tracking plan) /],
    ["analyse|Formeln, die du", / (roi|cac|clv|customer lifetime value|conversion rate|kennzahl ihrer formel|gewinnung eines neuen mandanten) /, { nicht: / (optimization|cr im e commerce|ctr ist gut|ki projekten|e mail marketing) / }],
    ["analyse|CRO-Kreislauf", / (conversion rate optimization|cro|a b tests?|a b testing|pie score) /],

    ["projekt|Magisches Dreieck", / (magischen? dreiecks?|magische dreieck|teufelsquadrat) /],
    ["projekt|Kanban-Board", / (kanban|wip limits?) /, { nicht: / kadenzen / }],
    ["projekt|Gantt-Diagramm", / (gantt|critical path|meilensteine|zeitliche abhaengigkeiten) /],
    ["projekt|Klassisch oder agil", / (klassischen? vs agilen?|agile manifest|wasserfall) /],
    ["projekt|Scrum-Ablauf", / (scrum|sprint|product backlog) /, { nicht: / (user stories|story points|definition of done|rollen in|velocity) / }],
    ["projekt|Eisenhower", / eisenhower /],
    ["projekt|RACI", / raci /],

    ["ki|Wie die Begriffe", / (machine learning|deep learning|generativer ki|foundation models) /],
    ["ki|Bausteine eines guten Prompts", / (prompt engineering|role prompting|guten prompt|prompt bausteine|prompt typischerweise besser|schwaechen in diesem prompt|vier bereiche nennt googles prompt|few shot) /, { nicht: / zero shot vs / }],
    ["ki|Prompt-Frameworks", / (prompt frameworks|few shot|zero shot) /],
    ["ki|KI entlang des Funnels", / (ki anwendungen gibt es) /],
    ["ki|Darf ich das in ein KI-Tool", / (mandantendaten|mandantenfaelle|bedenkenlos in ein ki|kostenlose chatgpt|pflichten hat man bei ki und dsgvo|aus datenschutz sicht|ki arbeitsablauf|verbraucher konto) /],
    ["ki|KI oder selbst", / (human in the loop|50 ratgeberartikel|urteil mit aktenzeichen|bgh urteil mit datum|direkt social media posts|ki tools wie chatgpt bei der content) /]
  ];

  /* Welche Rundum-Bereiche gehören zu welchem Modul? (Themen kommen aus RUNDUM_THEMEN.) */
  const MODUL_BEREICHE = {
    1: ["strategie", "funnel"], 2: ["website", "funnel"], 3: ["recht"], 4: ["content", "funnel", "strategie"], 5: ["social", "content", "video"],
    6: ["seo", "geo"], 7: ["crm"], 8: ["sea", "analyse"], 9: ["socialads", "analyse"], 10: ["shop"], 11: ["marktplatz"], 12: ["wordpress", "website"],
    13: ["texten", "seo"], 14: ["visuals"], 15: ["video"], 16: ["analyse"], 17: ["projekt"], 18: ["ki"]
  };

  const NACHBARN = {
    strategie: ["funnel", "content", "analyse"], funnel: ["strategie", "website", "content"], website: ["funnel", "texten", "wordpress"],
    recht: ["crm", "analyse", "ki"], content: ["seo", "social", "texten"], social: ["content", "video", "socialads"], seo: ["geo", "content", "texten"],
    geo: ["seo", "ki", "texten"], sea: ["website", "analyse", "socialads"], socialads: ["social", "sea", "visuals"], partner: ["social", "recht", "content"],
    crm: ["funnel", "recht", "analyse"], shop: ["website", "marktplatz", "analyse"], marktplatz: ["shop", "sea"], texten: ["website", "seo", "content"],
    visuals: ["video", "socialads", "website"], video: ["social", "visuals", "content"], wordpress: ["website", "seo"], analyse: ["funnel", "sea", "website"],
    projekt: ["strategie", "content"], ki: ["geo", "recht", "texten"]
  };

  /* Gleiche Sache, verschiedene Namen. Der erste Name ist die Überschrift der Begriffsseite. */
  const SYN = `CTA (Call-to-Action) = Call to Action = CTA; Suchintention = Search Intent = User Intent; KI-Agent = Agent = KI-Agenten = Agenten; Halluzination = Halluzinationen
    Human-in-the-Loop = Human in the Loop; Few-Shot Prompting = Few-Shot; Systemprompt = System-Prompt = Prompt / System-Prompt; Google Search Console = GSC; Google Analytics 4 = GA4
    Google Tag Manager = GTM; AI Overviews = Google AI Overviews; AI Mode = Google AI Mode = KI-Modus; Absprungrate = Bounce Rate; Engagement Rate = Engagement-Rate = Interaktionsrate
    Long-Tail-Keyword = Longtail-Keyword = Long Tail; Short-Tail-Keyword = Shorttail-Keyword = Short Tail; SMART-Ziele = SMART-Ziel; AI Act = EU AI Act; Negative Prompt = Negative Prompts; Alt-Text = Alt-Texte = Alt-Tag = Alt-Attribut; Core Update = Core Updates
    WDF*IDF = TF*IDF; Reichweite = Reach; Key Event = Schlüsselereignis; Title Tag = Meta Title = Title; Meta Description = Meta-Description; Session = Sitzung; Impressionen = Impression
    CAPI (Conversion API) = Meta Conversions API = Conversions API; Karussell = Carousel; Server-Side Tracking = Serverseitiges Tracking; Umgekehrte Pyramide = Inverted Pyramid
    Onpage-Optimierung = On-Page SEO; Offpage-Optimierung = Off-Page SEO; Zero-Click-Suche = Zero-Click = Zero Clicks; Rich Snippet = Rich Snippets; LLMs.txt = LLM.txt = LLM txt
    Influencer Marketing = Influencer = Influencern; Consent Mode = Consent Mode v2; Community Management = Community-Management; CRO = Conversion Rate Optimization; Strukturierte Daten = Schema.org = Schema Markup
    Double-Opt-in = DOI = Double-Opt-in (DOI); CMP = Consent Management Platform = Consent Manager; AV-Vertrag = Auftragsverarbeitungsvertrag = Auftragsverarbeitung; Amazon Vine = Vine
    TOFU, MOFU, BOFU = TOFU = MOFU = BOFU; Funnel = Marketing Funnel = Conversion Funnel; SWOT-Analyse = SWOT; Text und Data Mining = TDM; Sichere Zone = Safe Zone = Safe Area
    Feature und Benefit = Feature vs. Benefit = Feature / Benefit = Features und Benefits; Frequenz = Frequency; Ad Fatigue = Creative Fatigue; Retargeting = Remarketing; RACI-Matrix = RACI
    Business Model Canvas = BMC; Buy Box = Buy Box (Featured Offer); Trust-Elemente = Vertrauenselemente; Content-Pillar = Content-Säulen; Barrierefreiheit = Accessibility; WebP = WebP / AVIF
    LLM = Large Language Model = Large Language Models; UTM-Parameter = UTM; Keyword-Kannibalisierung = Kannibalisierung; Backlink = Backlinks; Persona = Personas; Cookie = Cookies; Token = Tokens
    Canonical Tag = Canonical Tags; Featured Snippet = Featured Snippets; Anzeigengruppe = Anzeigengruppen; Meilenstein = Meilensteine; WIP-Limit = WIP-Limits; User Story = User Stories; Hook = Hooks
    Hero, Hub & Hygiene = Hero Hub Hygiene; Corporate Identity (CI) = CI / CD; PDCA-Zyklus = PDCA; MoSCoW-Methode = MoSCoW; AIDA-Modell = AIDA; PESO-Modell = PESO; CRAP-Prinzip = CRAP
    Impressum = Impressumspflicht; Analytics = Digital Analytics; Landingpage = Landing Page; Dwell Time = Dwell Time / Watch Time; Watch Time = Watchtime; Organische Reichweite = Organic Reach
    ROAS = Return on Ad Spend; Zielgruppe = Zielgruppen; Keyword = Keywords; Duplicate Content = doppelte Inhalte; Widerspruchsrecht; Deepfake = Deepfakes; Custom GPT = Custom GPTs; A/B-Test = A/B-Tests = A/B-Testing = Split-Testing; Data Layer = DataLayer`;

  /* Als Verbindung oder Stichwort im Fragetext zu allgemein. */
  const ZU_ALLGEMEIN = new Set(
    "projekt story plugin theme wissen skill title klick kanal format kontext rolle aufgabe beispiele grenzen strategie vorlage viral explore domain kategorie beitrag marktplatz metrik assets agent event ereignis url sends saves edits threads content canva ranking token actions plausible creative ci cd cc ui ml dl b2b session timeline keyword prompt social media creator platzhalter originalitaet analytics placement frontend backend domain hosting short feed nutzer container benefit benefits consent".split(" ")
  ).add("social media");
  const STOPP = new Set(
    "welche welcher welches diese dieser wie was wer wann warum wofuer der die das und oder fuer von mit den dem ein eine einer eines auf aus bei nach vor zum zur ist sind wird werden richtig falsch gut guten gute besser wichtig wichtigste wichtigsten kennzahlen aufbau arten beispiel vergleich einfach online marketing ziele typen schritte modell modelle unterschied dich du dein deine".split(" ")
  );

  /* ---------- Text ---------- */

  const norm = (text) =>
    ` ${foldText(text)
      .replace(/&[a-z]+;|­/g, " ")
      .replace(/[^a-z0-9%+]+/g, " ")
      .trim()} `;
  const slugOf = (name) =>
    norm(name)
      .replace(/%/g, " prozent ")
      .replace(/\+/g, " plus ")
      .trim()
      .replace(/ +/g, "-");
  const href = (c) => `#/verknuepfung/${c.slug}`;

  /* Text einer Frage ohne Antwortoptionen. */
  const promptText = (q) => norm(String(q.prompt || "").replace(/<span class="gap">.*?<\/span>/g, " "));

  /* ==========================================================================
     Grafik-Index (klein, für das Quiz-Feedback)
     ========================================================================== */

  let grafikCache = null;
  function grafiken() {
    if (grafikCache) return grafikCache;
    const alle = RUNDUM.flatMap((b) => (b.bloecke || []).map((x, n) => ({ b, x, n, key: `${b.id}|${x.titel}` })));
    const regeln = [];
    const kuratiert = new Set();
    K.forEach(([key, re, opt = {}]) => {
      const g = alle.find((y) => y.key.startsWith(key));
      if (!g) return;
      kuratiert.add(g);
      regeln.push({ g, re, opt });
    });
    /* Grafiken ohne Regel (z. B. später ergänzte): seltene Titelwörter zählen mehr. */
    const df = new Map();
    const woerter = (t) => [...new Set(norm(t).trim().split(" ").filter((w) => w.length > 2 && !STOPP.has(w)))];
    const auto = alle.filter((g) => !kuratiert.has(g)).map((g) => ({ g, w: woerter(g.x.titel) }));
    if (auto.length) alle.forEach((g) => woerter(`${g.x.titel} ${JSON.stringify(Object.values(g.x))}`).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
    const idf = (w) => Math.log((alle.length + 1) / ((df.get(w) || 0) + 1)) + 0.2;
    auto.forEach((a) => (a.w = a.w.map((w) => [w, idf(w)])));
    grafikCache = { alle, regeln, auto };
    return grafikCache;
  }

  let themaBereiche = null;
  function bereicheFuer(item) {
    if (!themaBereiche) {
      themaBereiche = {};
      Object.entries(RUNDUM_THEMEN).forEach(([b, ids]) => ids.forEach((t) => (themaBereiche[t] = themaBereiche[t] || []).push(b)));
    }
    if (!item) return [];
    const r = /^#\/rundum\/([^/]+)/.exec(item.href || "");
    if (r) return [r[1]];
    const thema = item.themeId || (/^#\/thema\/([^/]+)/.exec(item.href || "") || [])[1];
    if (thema) return themaBereiche[thema] || [];
    const m = wbModules.find((x) => x.title === (item.group || item.label));
    return m ? MODUL_BEREICHE[m.id] || [] : [];
  }

  /* Bewertet alle Grafiken für einen Text. Ab 9 Punkten klarer Treffer. */
  function treffer(text, bereiche) {
    const { regeln, auto } = grafiken();
    const punkte = new Map();
    const setze = (g, p) => punkte.set(g, Math.max(punkte.get(g) || 0, p));
    regeln.forEach(({ g, re, opt }) => {
      const daheim = bereiche.includes(g.b.id);
      if ((opt.nur && !daheim) || (opt.nicht && opt.nicht.test(text))) return;
      const m = re.exec(text);
      if (m) setze(g, 10 + (daheim ? 3 : 0) + Math.min(2, m[0].length / 14) - (opt.minus || 0));
    });
    auto.forEach(({ g, w }) => {
      if (!bereiche.includes(g.b.id)) return;
      const gesamt = w.reduce((s, x) => s + x[1], 0);
      const da = w.filter(([x]) => text.includes(` ${x} `));
      const summe = da.reduce((s, x) => s + x[1], 0);
      if (summe >= 3.5 && summe / gesamt >= 0.5 && da.some((x) => x[1] >= 3)) setze(g, 9 + summe / 10);
    });
    return [...punkte].map(([g, p]) => ({ g, p })).sort((a, b) => b.p - a.p);
  }

  const merk = new Map();
  function grafikFuer(item, q) {
    const id = `${questionId(q)}|${(item && (item.href || item.group || item.label)) || ""}`;
    if (merk.has(id)) return merk.get(id);
    const liste = treffer(promptText(q), bereicheFuer(item));
    /* Zweite Grafik nur, wenn sie fast so gut passt wie die erste. */
    const beste = liste.filter((x, i) => x.p >= 8.5 && i < 2 && (i === 0 || x.p >= liste[0].p - 4.6)).map((x) => x.g);
    merk.set(id, beste);
    return beste;
  }

  /* ==========================================================================
     Begriffs-Index: gleiche Begriffe aus Weiterbildung, Themen und Fachgebieten zusammenführen
     ========================================================================== */

  /* Klammerzusatz ist nur dann ein zweiter Name, wenn Kürzel und Langform zusammenpassen. */
  function kuerzelPasst(a, b) {
    const [kurz, lang] = a.length < b.length ? [a, b] : [b, a];
    if (/\s/.test(kurz) || !/[A-Z].*[A-Z]/.test(kurz)) return false;
    const l = foldText(lang).replace(/[^a-z0-9]/g, "");
    const k = foldText(kurz).replace(/[^a-z0-9]/g, "");
    if (!k || l[0] !== k[0]) return false;
    let i = 0;
    for (const z of l) if (z === k[i]) i += 1;
    return i === k.length;
  }
  const schluessel = (name) => norm(name).trim();
  const NUR_VOLL = /\((ChatGPT|Assistent|Prompt|GPT)\)/;

  function namenVon(begriff) {
    const m = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(begriff);
    if (!m || !m[1] || NUR_VOLL.test(begriff)) return [begriff];
    return kuerzelPasst(m[1], m[2]) ? [m[1], m[2]] : [m[1]];
  }

  let indexCache = null;
  function index() {
    if (indexCache) return indexCache;
    const von = new Map();
    const setze = (c, name) => {
      const k = schluessel(name);
      if (!k) return;
      c.keys.add(k);
      if (!c.anzeigen.has(k)) c.anzeigen.set(k, name);
      von.set(k, c);
    };
    const hole = (namen) => {
      const da = [...new Set(namen.map((n) => von.get(schluessel(n))).filter(Boolean))];
      const c = da[0] || { name: namen[0], keys: new Set(), anzeigen: new Map(), neben: new Set(), glossar: [], rundum: [], fix: false };
      da.slice(1).forEach((x) => {
        x.keys.forEach((k) => {
          c.keys.add(k);
          von.set(k, c);
        });
        x.anzeigen.forEach((n, k) => c.anzeigen.set(k, n));
        x.neben.forEach((k) => c.neben.add(k));
        c.glossar.push(...x.glossar);
        c.rundum.push(...x.rundum);
      });
      namen.forEach((n) => setze(c, n));
      return c;
    };
    SYN.split(/[;\n]/)
      .map((z) => z.split(" = ").map((n) => n.trim()).filter(Boolean))
      .filter((g) => g.length)
      .forEach((g) => {
        const c = hole([...namenVon(g[0]), ...g.slice(1)]);
        c.name = g[0];
        c.fix = true;
        /* „TOFU, MOFU, BOFU“ teilen sich eine Seite, bedeuten aber Verschiedenes. */
        if (g[0].includes(",")) g.slice(1).forEach((n) => c.neben.add(schluessel(n)));
      });
    glossaryEntries().forEach((e) => hole(namenVon(e.begriff)).glossar.push(e));
    RUNDUM.forEach((b) =>
      (b.begriffe || []).forEach(([t, kurz, bsp]) => {
        const eintrag = { b, t, kurz, bsp };
        if (von.has(schluessel(t)) || !t.includes(" / ")) {
          hole(namenVon(t)).rundum.push(eintrag);
          return;
        }
        /* „J-Cut / L-Cut“: an jeden vorhandenen Begriff hängen, der Rest führt als zweiter Name dorthin. */
        const teile = t.replace(/\s*\([^)]*\)/g, "").split(" / ");
        const offen = teile.filter((x) => !von.has(schluessel(x)));
        const da = [...new Set(teile.map((x) => von.get(schluessel(x))).filter(Boolean))];
        if (!da.length) {
          const c = hole([t, ...offen]);
          c.rundum.push(eintrag);
          offen.forEach((x) => c.neben.add(schluessel(x)));
        } else {
          da.forEach((c) => c.rundum.push(eintrag));
          offen.filter((x) => !ZU_ALLGEMEIN.has(schluessel(x))).forEach((x) => {
            setze(da[0], x);
            da[0].neben.add(schluessel(x));
          });
        }
      })
    );
    const liste = [...new Set(von.values())].filter((c) => c.glossar.length || c.rundum.length);
    const slugs = new Map();
    /* Eintrag → Begriff nur über die ID: über den Namen fände man jeden fünften Eintrag nicht. */
    const zuGlossar = new Map();
    const zuRundum = new Map();
    liste.forEach((c) => {
      c.glossar.forEach((e) => zuGlossar.set(e.id, c));
      c.rundum.forEach((r) => zuRundum.has(`${r.b.id}|${r.t}`) || zuRundum.set(`${r.b.id}|${r.t}`, c));
      if (!c.fix) c.name = (c.glossar[0] && c.glossar[0].begriff) || c.rundum[0].t;
      c.slug = slugOf(c.name.replace(/\s*\([^)]*\)\s*$/, "")) || slugOf(c.name);
      if (slugs.has(c.slug)) c.slug = slugOf(c.name);
      while (slugs.has(c.slug) || c.slug === "fehler") c.slug += "-2";
      slugs.set(c.slug, c);
      c.bereiche = [...new Set(c.rundum.map((r) => r.b.id))];
      c.color = c.rundum[0] ? rundumGruppe(c.rundum[0].b).color : c.glossar[0].color;
    });
    liste.sort((a, b) => a.name.localeCompare(b.name, "de", { sensitivity: "base" }));
    indexCache = { von, liste, slugs, zuGlossar, zuRundum };
    return indexCache;
  }

  const finde = (s) => index().slugs.get(s) || [index().von.get(schluessel(s))].find((c) => c && c.slug) || null;
  const zuEintrag = (id) => index().zuGlossar.get(id) || null;
  const kurzVon = (c) => eintraege(c)[0].text;

  /* ==========================================================================
     Haupterklärung: überall dieselbe (Suche, Begriffsseite, Liste, Kurztexte)
     ========================================================================== */

  /* Wo mehrere Einträge in Frage kommen: die allgemeinste Erklärung, „gruppe|begriff“.
     Ohne Zeile gilt der Eintrag, der am genauesten so heißt wie der Begriff. */
  const HAUPT = new Set([
    "wb-2|Call-to-Action (CTA)", "wb-1|Marketing Funnel", "wb-6|SEO (Suchmaschinenoptimierung)", "wb-8|SEA (Suchmaschinenwerbung)",
    "wb-6|SERP (Search Engine Results Page)", "wb-6|Search Intent", "wb-6|Meta Title", "wb-6|Google Search Console (GSC)",
    "wb-16|Google Analytics 4 (GA4)", "wb-16|Google Tag Manager (GTM)", "wb-13|Strukturierte Daten (Schema.org)", "wb-16|Bounce Rate",
    "wb-5|Reichweite (Reach)", "wb-5|Carousel", "wb-18|System-Prompt", "wb-18|Human-in-the-Loop", "wb-15|Untertitel (Captions)",
    "wb-13|Inverted Pyramid", "wb-6|On-Page SEO", "wb-6|Off-Page SEO", "recht-datenschutz-2026|AI Act (KI-Verordnung)"
  ]);

  /* Glossareintrag, sonst der erste Eintrag aus den Fachgebieten. Nur ein Glossareintrag hat eine id und einen Stern. */
  function hauptEintrag(c) {
    if (!c.haupt) {
      const f = flach(c.name);
      const rang = (e) => (HAUPT.has(`${e.gruppe}|${e.begriff}`) ? -1 : passt(e.begriff, f));
      c.haupt = [...c.glossar].sort((a, b) => rang(a) - rang(b))[0] || c.rundum[0];
    }
    return c.haupt;
  }

  /* ==========================================================================
     Für die Suche: Welche Begriffe heißen genau so wie die Eingabe?
     ========================================================================== */

  /* Schreibweisen ohne Leerzeichen und Striche: „EEAT“ = „E-E-A-T“, „Landing Page“ = „Landingpage“. */
  const flach = (name) => schluessel(name).replace(/ /g, "");
  /* Gängige deutsche Namen, die in den Begriffslisten nur im Erklärtext stehen. */
  const DEUTSCH = { klickrate: "ctr", klickpreis: "cpc", tausenderkontaktpreis: "cpm", kundenwert: "clv", handlungsaufforderung: "cta", suchabsicht: "suchintention" };
  const ohneKlammer = (name) => name.replace(/\s*\([^)]*\)\s*$/, "");
  const inKlammer = (name) => (/\(([^)]+)\)\s*$/.exec(name) || [])[1] || "";
  const teileVon = (name) => (name.includes(" / ") ? ohneKlammer(name).split(" / ") : []);

  /* Alle Erklärungen eines Begriffs in einheitlicher Form, die Haupterklärung zuerst. */
  function eintraege(c) {
    if (c.eintraege) return c.eintraege;
    const haupt = hauptEintrag(c);
    const quelle = (e) => (e.gruppe.startsWith("wb-") ? `#/weiterbildung/modul/${e.gruppe.slice(3)}` : e.href);
    const alle = [
      ...c.glossar.map((e) => ({ von: e, titel: e.begriff, text: e.kurz, mehr: e.mehr, quelle: e.quelle, href: quelle(e), color: e.color })),
      ...c.rundum.map((r) => ({ von: r, titel: r.t, text: r.kurz, mehr: r.bsp || "", quelle: `Fachgebiet: ${r.b.titel}`, href: `#/rundum/${r.b.id}/begriffe`, color: rundumGruppe(r.b).color, bereich: r.b.id }))
    ];
    c.eintraege = [...alle.filter((e) => e.von === haupt), ...alle.filter((e) => e.von !== haupt)];
    return c.eintraege;
  }

  /* Wie genau passt der Name? 0 = genau oder Kürzel, 1 = ohne Klammerzusatz, 2 = Teil von „A / B“, 3 = anderer Name. */
  function passt(titel, f) {
    if (flach(titel) === f) return 0;
    if (!titel.includes(" / ") && namenVon(titel).length > 1 && namenVon(titel).some((n) => flach(n) === f)) return 0;
    if (flach(ohneKlammer(titel)) === f) return 1;
    return teileVon(titel).some((n) => flach(n) === f) ? 2 : 3;
  }

  let sucheCache = null;
  function sucheIndex() {
    if (sucheCache) return sucheCache;
    const genau = new Map();
    const weit = new Map();
    const dazu = (map, name, c) => {
      const f = flach(name);
      if (f.length < 2) return;
      if (!map.has(f)) map.set(f, new Set());
      map.get(f).add(c);
    };
    index().liste.forEach((c) => {
      [c.name, ...c.keys].forEach((k) => dazu(genau, k, c));
      eintraege(c).forEach((e) => {
        dazu(genau, e.titel, c);
        [ohneKlammer(e.titel), inKlammer(e.titel), ...teileVon(e.titel)].forEach((n) => dazu(weit, n, c));
      });
    });
    sucheCache = { genau, weit };
    return sucheCache;
  }

  /* Ein Begriff = eindeutig, mehrere = mehrdeutig, keiner = kein genauer Treffer. */
  function kandidaten(f) {
    const { genau, weit } = sucheIndex();
    const eigene = [...(genau.get(f) || [])];
    /* „Plugin“ (WordPress) und „Plugin (ChatGPT)“ sind zweierlei. */
    if (eigene.length) return [...eigene, ...[...(weit.get(f) || [])].filter((c) => !eigene.includes(c) && eintraege(c).some((e) => passt(e.titel, f) === 1))];
    const liste = [...(weit.get(f) || [])];
    const da = DEUTSCH[f] && finde(DEUTSCH[f]);
    return da && !liste.includes(da) ? [...liste, da] : liste;
  }

  const formeln = () =>
    RUNDUM.flatMap((b) => (b.bloecke || []).flatMap((x, n) => (x.art === "formel" ? x.formeln.map(([name, formel, beispiel]) => ({ name, formel, beispiel, bereich: b.id, quelle: b.titel, href: `#/rundum/${b.id}/bild/${n}`, color: rundumGruppe(b).color })) : [])));
  const heisst = (x, set) => set.has(flach(x.name)) || set.has(flach(ohneKlammer(x.name)));
  function formelZu(namen, bereiche) {
    const set = new Set(namen.map(flach));
    const platz = (x) => (bereiche.includes(x.bereich) ? bereiche.indexOf(x.bereich) : x.bereich === "analyse" ? 50 : 99);
    return formeln().filter((x) => heisst(x, set)).sort((a, b) => platz(a) - platz(b))[0] || null;
  }

  /* Namen derselben Sache, ohne die Nachbarn aus „A / B“. */
  const eigeneNamen = (c) => [...c.keys].filter((k) => !c.neben.has(k));

  function antwortZu(c, f) {
    const alle = eintraege(c);
    const [beste] = alle.map((e, i) => ({ e, stufe: passt(e.titel, f), i })).sort((a, b) => a.stufe - b.stufe || a.i - b.i);
    /* „B2C“ steht auf der Seite von „D2C“ und darf deren Namen nicht erben. */
    const eigen = !c.neben.has(f) && ![...c.neben].some((k) => flach(k) === f);
    /* „Engagement Rate (GA4)“ rechnet anders als die übrigen Einträge: eigene Formel oder keine. */
    const sonderfall = beste.stufe === 0 && inKlammer(beste.e.titel) && namenVon(beste.e.titel).length === 1 && flach(beste.e.titel) === f;
    const namen = eigen && !sonderfall ? eigeneNamen(c) : [f];
    /* Fragt jemand nach dem Begriff selbst, kommt immer dieselbe Erklärung, egal mit welchem seiner Namen. */
    const selbst = f === flach(c.name) || (eigen && !sonderfall && (!!DEUTSCH[f] || [...c.keys].some((k) => flach(k) === f) || c.glossar.some((e) => flach(e.begriff) === f)));
    const eintrag = selbst ? alle[0] : beste.e;
    return {
      name: selbst || beste.stufe === 3 ? c.name : beste.e.titel,
      eintrag,
      weitere: alle.filter((e, i) => e !== eintrag && alle.findIndex((x) => x.text === e.text && x.titel === e.titel && x.quelle === e.quelle) === i),
      namen,
      begriff: eigen ? c : null,
      seite: c,
      formel: formelZu(namen, [eintrag.bereich, ...c.bereiche].filter(Boolean)),
      href: href(c),
      color: c.color
    };
  }

  /* Kennzahl-Namen, die auch ganz Alltägliches heißen. */
  const FORMEL_ALLGEMEIN = new Set(["umsatz", "wachstum", "gesamtquote", "uebergangsquote"]);
  /* „Post“ steht nur im Zusatz von „Beitrag (Post)“. */
  const nurKlammer = (c, f) => !!c && !sucheIndex().genau.has(f) && !DEUTSCH[f] && eintraege(c).every((e) => passt(e.titel, f) === 3);

  /* Ergebnis für die Suche: { antwort }, { auswahl: […] } oder {}. */
  function nachschlagen(text) {
    const f = flach(text);
    if (f.length < 2) return {};
    const liste = kandidaten(f);
    const x = sucheIndex().genau.has(f) ? null : formeln().find((y) => heisst(y, new Set([f])));
    const ausFormel = x && { name: x.name, eintrag: { text: `Kennzahl aus dem Fachgebiet „${x.quelle}“.`, mehr: "", quelle: "" }, weitere: [], namen: [f], begriff: null, formel: x, href: x.href, color: x.color, nurFormel: true };
    /* „Kontext (Prompt)“ ist nicht einfach „Kontext“: nur anbieten, nicht als Antwort ausgeben. */
    const nurZusatz = (c) => eintraege(c).every((e) => NUR_VOLL.test(e.titel) && flach(e.titel) !== f);
    const antworten = [...liste.map((c) => antwortZu(c, f)), ...(ausFormel ? [ausFormel] : [])];
    if (!antworten.length) return {};
    const sicher = (a) => !a.nurFormel || !FORMEL_ALLGEMEIN.has(f);
    if (antworten.length === 1 && !(liste[0] && nurZusatz(liste[0])) && sicher(antworten[0]) && !nurKlammer(liste[0], f)) return { antwort: antworten[0] };
    /* „MQL / SQL“ ist ein gemeinsamer Eintrag zweier Begriffe: dann deren eigene Namen zeigen. */
    const doppelt = (a) => antworten.filter((b) => b.name === a.name).length > 1;
    return { auswahl: antworten.map((a) => (a.seite && doppelt(a) ? { ...a, name: a.seite.name, eintrag: eintraege(a.seite)[0] } : a)) };
  }

  /* Tippfehler: ähnlich geschriebene Begriffe. */
  function abstand(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let vorvor = [];
    let vor = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i += 1) {
      const jetzt = [i];
      for (let j = 1; j <= b.length; j += 1) {
        jetzt[j] = Math.min(vor[j] + 1, jetzt[j - 1] + 1, vor[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) jetzt[j] = Math.min(jetzt[j], vorvor[j - 2] + 1);
      }
      if (Math.min(...jetzt) > max) return max + 1;
      vorvor = vor;
      vor = jetzt;
    }
    return vor[b.length];
  }
  function aehnliche(text, n = 4) {
    const f = flach(text);
    if (f.length < 3) return [];
    const max = f.length < 5 ? 1 : f.length < 10 ? 2 : 3;
    const beste = new Map();
    [...sucheIndex().genau].forEach(([k, set]) => {
      const d = abstand(f, k, max);
      if (d <= max && k.length > d + 1) set.forEach((c) => { if (!beste.has(c) || beste.get(c) > d) beste.set(c, d); });
    });
    return [...beste].sort((a, b) => a[1] - b[1] || Math.abs(anzeige(a[0]).length - f.length) - Math.abs(anzeige(b[0]).length - f.length)).slice(0, n).map(([c]) => anzeige(c));
  }

  /* Begriffe in einem Text, längste zuerst: „Story Points“ ist nicht auch „Story“. */
  function scanne(text) {
    const { von } = index();
    const w = text.trim().split(" ");
    const gefunden = [];
    for (let i = 0; i < w.length; i += 1) {
      for (let n = Math.min(6, w.length - i); n > 0; n -= 1) {
        const k = w.slice(i, i + n).join(" ");
        const c = von.get(k);
        if (!c || !c.slug || k.length < 3) continue;
        if (!ZU_ALLGEMEIN.has(k) && !gefunden.includes(c)) gefunden.push(c);
        i += n - 1;
        break;
      }
    }
    return gefunden;
  }

  const merkBegriffe = new Map();
  function begriffeFuer(item, q) {
    const id = `${questionId(q)}|${(item && item.href) || ""}`;
    if (merkBegriffe.has(id)) return merkBegriffe.get(id);
    const bereiche = bereicheFuer(item);
    /* Der Text aus Fallbeispielen nennt vieles nebenbei, dort zählt nur die Frage selbst. */
    const text = norm(String(q.prompt || "").replace(/<span class="case-box">[\s\S]*?<\/span>/, " ").replace(/<span class="gap">.*?<\/span>/g, " "));
    const daheim = (c) => c.bereiche.some((b) => bereiche.includes(b));
    const liste = scanne(text)
      .map((c, i) => ({ c, p: (daheim(c) ? 4 : 0) - i * 0.1 }))
      .sort((a, b) => b.p - a.p)
      .map((x) => x.c);
    merkBegriffe.set(id, liste);
    return liste;
  }

  /* „Siehe auch“ nennt den Namen eines Eintrags: erst im selben Bereich, dann überall, sonst wie in der Suche. */
  let eintragNamen = null;
  function sieheZiel(name, gruppe) {
    if (!eintragNamen) {
      eintragNamen = new Map();
      glossaryEntries().forEach((e) =>
        [e.gruppe, ""].forEach((g) => {
          const k = `${g}|${schluessel(e.begriff)}`;
          if (!eintragNamen.has(k)) eintragNamen.set(k, zuEintrag(e.id));
        })
      );
    }
    const k = schluessel(name);
    const c = eintragNamen.get(`${gruppe}|${k}`) || eintragNamen.get(`|${k}`) || index().von.get(k) || index().von.get(schluessel(namenVon(name)[0]));
    return c && c.slug ? c : (nachschlagen(name).antwort || {}).seite || null;
  }

  /* Verwandtschaft: „siehe“-Verweise, Erwähnungen in Erklärungen, gemeinsamer Rundum-Bereich. */
  let netzCache = null;
  function netz() {
    if (netzCache) return netzCache;
    const { liste } = index();
    const kanten = new Map(liste.map((c) => [c, new Map()]));
    const verbinde = (a, b, p) => {
      if (a && b && a !== b && kanten.has(a) && kanten.has(b)) kanten.get(a).set(b, (kanten.get(a).get(b) || 0) + p);
    };
    const erwaehnt = (c, text) =>
      scanne(norm(text)).forEach((z) => {
        verbinde(c, z, 1.5);
        verbinde(z, c, 0.7);
      });
    liste.forEach((c) => {
      c.glossar.forEach((e) => {
        e.siehe.forEach((s) => {
          const z = sieheZiel(s, e.gruppe);
          verbinde(c, z, 3);
          verbinde(z, c, 2);
        });
        erwaehnt(c, `${e.kurz} . ${e.mehr}`);
      });
      c.rundum.forEach((r) => erwaehnt(c, `${r.kurz} . ${r.bsp || ""}`));
    });
    RUNDUM.forEach((b) => {
      const da = liste.filter((c) => c.bereiche.includes(b.id));
      /* Benachbarte Einträge der Begriffsliste hängen enger zusammen. */
      const platz = new Map(da.map((c) => [c, b.begriffe.findIndex((t) => c.rundum.some((r) => r.b === b && r.t === t[0]))]));
      da.forEach((a) => da.forEach((z) => verbinde(a, z, 0.5 + 0.6 / (1 + Math.abs(platz.get(a) - platz.get(z))))));
    });
    netzCache = kanten;
    return kanten;
  }
  const verwandte = (c, n = 10) =>
    [...netz().get(c)]
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map((x) => x[0]);

  /* ==========================================================================
     Quiz: Grafik zur Frage
     ========================================================================== */

  const bildHref = (g) => `#/rundum/${g.b.id}/bild/${g.n}`;
  const offenMerk = new Map();

  function grafikHtml(g, { offen = false, key = "" } = {}) {
    const gr = rundumGruppe(g.b);
    const auf = offenMerk.has(key) ? offenMerk.get(key) : offen;
    return `<details class="vk-grafik rd" style="--c:${gr.color}; --c-soft:${hexToSoft(gr.color)};" ${key ? `data-verknuepfung-auf="${esc(key)}"` : ""} ${auf ? "open" : ""}>
      <summary><span><small>${esc(g.b.titel)}</small><strong>${esc(g.x.titel)}</strong></span>${icon("arrowRight")}</summary>
      ${rundumBlock(g.x)}
      <a class="hit-link" href="${bildHref(g)}">Im Fachgebiet „${esc(g.b.titel)}“ ansehen ${icon("arrowRight")}</a>
    </details>`;
  }

  function quizFeedback(item, q, a) {
    const bilder = grafikFuer(item, q);
    const begriffe = begriffeFuer(item, q);
    if (a.correct) {
      const links = [
        ...bilder.slice(0, 1).map((g) => `<a href="${bildHref(g)}">${esc(g.x.titel)}</a>`),
        ...begriffe.slice(0, 1).map((c) => `<a href="${href(c)}">${esc(c.name)}</a>`)
      ];
      return links.length ? `<p class="vk-dezent">Zum Vertiefen: ${links.join(" · ")}</p>` : "";
    }
    const mitText = begriffe.filter((c) => c.rundum.length).slice(0, 2);
    const rest = begriffe.filter((c) => !mitText.includes(c)).slice(0, 2);
    if (!bilder.length && !mitText.length && !rest.length) return "";
    const id = questionId(q);
    return `<section class="vk-feedback" aria-label="Verknüpftes Wissen">
      ${bilder.length ? `<small class="vk-label">${bilder.length > 1 ? "Grafiken dazu" : "Grafik dazu"}</small>${bilder.map((g, i) => grafikHtml(g, { offen: i === 0, key: `${id}|${g.key}` })).join("")}` : ""}
      ${
        mitText.length || rest.length
          ? `<small class="vk-label">${bilder.length ? "Begriffe dazu" : "Begriffe zum Nachlesen"}</small>
        ${mitText.map((c) => `<a class="vk-begriff" href="${href(c)}" style="--c:${c.color};"><strong>${esc(c.name)}</strong><span>${esc(kurzVon(c))}</span></a>`).join("")}
        ${rest.length ? `<p class="vk-chips">${rest.map((c) => `<a class="chip" href="${href(c)}">${esc(c.name)}</a>`).join("")}</p>` : ""}`
          : ""
      }
    </section>`;
  }

  /* Auf- und Zuklappen überlebt das Neuzeichnen der Frage. */
  document.addEventListener(
    "toggle",
    (e) => {
      const key = e.target && e.target.dataset && e.target.dataset.verknuepfungAuf;
      if (key) offenMerk.set(key, e.target.open);
    },
    true
  );

  /* ==========================================================================
     Begriffsseite
     ========================================================================== */

  let textCache = null;
  function texte() {
    if (textCache) return textCache;
    const gesehen = new Set();
    const fragen = [];
    allQuestions().forEach((e) => {
      const id = questionId(e.q);
      if (gesehen.has(id)) return;
      gesehen.add(id);
      fragen.push({ e, t: promptText(e.q) });
    });
    textCache = { fragen, berichte: themen.flatMap((t) => (t.berichte || []).map((r) => ({ t, r, text: norm(r.html || "") }))) };
    return textCache;
  }
  /* Modul-, Themen- und Rundum-Karten. Eigene und gemerkte Karten können sich ändern und bleiben frisch. */
  const normKarten = new Map();
  function kartenTexte() {
    const fest = RUNDUM.flatMap((b) => rundumCards(b).slice(0, (b.check || []).length));
    return [...allCards(), ...fest].map((c) => {
      const k = `${c.front}|${c.back}`;
      if (!normKarten.has(k)) normKarten.set(k, { v: norm(c.front), h: norm(c.back) });
      return { c, k, ...normKarten.get(k) };
    });
  }

  const namen = (c) => [...c.keys].filter((k) => k.length >= 2);
  const enthaelt = (c, text) => namen(c).some((k) => text.includes(` ${k} `));
  const allgemein = (c) => namen(c).every((k) => ZU_ALLGEMEIN.has(k));
  /* Allgemeine Wörter („Projekt“, „Story“) zählen nur im eigenen Gebiet. */
  const imGebiet = (c, e) => {
    if (!allgemein(c)) return true;
    const m = wbModules.find((x) => x.title === (e.group || e.label));
    return c.glossar.some((g) => (e.themeId ? g.bereich === e.themeId : m && g.gruppe === `wb-${m.id}`)) || bereicheFuer(e).some((b) => c.bereiche.includes(b));
  };

  const fragenZu = (c) =>
    texte()
      .fragen.filter((f) => enthaelt(c, f.t) && imGebiet(c, f.e))
      .map((f) => f.e);

  function kartenZu(c) {
    if (allgemein(c)) return [];
    const alle = kartenTexte();
    const vorn = alle.filter((x) => enthaelt(c, x.v));
    const hinten = vorn.length < 4 ? alle.filter((x) => !vorn.includes(x) && enthaelt(c, x.h)) : [];
    const gesehen = new Set();
    return [...vorn, ...hinten].filter((x) => !gesehen.has(x.k) && gesehen.add(x.k)).map((x) => x.c);
  }

  /* Alle einzelnen Zellen einer Grafik, um Begriffe genau wiederzufinden. */
  const zellenCache = new Map();
  function zellen(x) {
    if (zellenCache.has(x)) return zellenCache.get(x);
    const s = new Set();
    const sammle = (v) => {
      if (Array.isArray(v)) v.forEach(sammle);
      else if (typeof v === "string" && v.length < 40) namenVon(v).forEach((n) => s.add(schluessel(n)));
    };
    Object.entries(x).forEach(([k, v]) => k !== "text" && k !== "art" && sammle(v));
    zellenCache.set(x, s);
    return s;
  }

  function grafikenZu(c) {
    const punkte = new Map();
    const setze = (g, p) => punkte.set(g, Math.max(punkte.get(g) || 0, p));
    namen(c)
      .filter((k) => !ZU_ALLGEMEIN.has(k))
      .forEach((k) => {
        treffer(` ${k} `, c.bereiche).forEach(({ g, p }) => p >= 8.5 && setze(g, p));
        if (k.length < 3) return;
        grafiken().alle.forEach((g) => {
          if (norm(g.x.titel).includes(` ${k} `)) setze(g, 12);
          else if (zellen(g.x).has(k)) setze(g, 9 + (c.bereiche.includes(g.b.id) ? 1 : 0));
        });
      });
    return [...punkte]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map((x) => x[0]);
  }

  /* Orte, an denen der Begriff vorkommt: Module und Themen mit Anzahl. */
  function orteZu(c, fragen) {
    const orte = new Map();
    const ort = (key, label, h, color) => {
      if (!orte.has(key)) orte.set(key, { label, h, color, fragen: 0 });
      return orte.get(key);
    };
    const modul = (m) => ort(`m${m.id}`, `Modul ${m.id}: ${m.topic}`, `#/weiterbildung/modul/${m.id}`, m.color);
    const thema = (t) => ort(t.id, t.titel, `#/thema/${encodeURIComponent(t.id)}`, t.farbe || FARBE);
    c.rundum.forEach(({ b }) => ort(`r${b.id}`, `Fachgebiet: ${b.titel}`, `#/rundum/${b.id}`, rundumGruppe(b).color));
    c.glossar.forEach((e) => {
      const m = wbModules.find((x) => e.gruppe === `wb-${x.id}`);
      const t = themen.find((x) => x.id === e.bereich);
      if (m) modul(m);
      else if (t) thema(t);
    });
    fragen.forEach((e) => {
      const t = themen.find((x) => x.id === e.themeId);
      const m = wbModules.find((x) => x.title === e.group);
      if (t) thema(t).fragen += 1;
      else if (m) modul(m).fragen += 1;
    });
    return [...orte.values()];
  }

  const kuerze = (t, n) => (t.length > n ? `${t.slice(0, n - 1).trim()}…` : t);
  const anzeige = (c) => c.name.replace(/\s*\([^)]{4,}\)$/, "");
  const frageText = (e, n = 400) => esc(kuerze(stripTags(e.q.prompt).replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim(), n));
  const zeile = (e, n) => `<div class="vk-zeile" style="--c:${e.color};"><small>${esc(e.label)}</small><span>${frageText(e, n)}</span></div>`;

  function karteSvg(c, nachbarn) {
    const n = nachbarn.slice(0, 6);
    if (n.length < 2) return "";
    const MX = 180, MY = 165;
    const punkte = n.map((z, i) => {
      const w = (i / n.length) * 2 * Math.PI - Math.PI / 2;
      return { z, x: MX + 118 * Math.cos(w), y: MY + 130 * Math.sin(w) };
    });
    return `<svg class="vk-karte" viewBox="0 0 360 330" role="group" aria-label="Wissenskarte zu ${esc(c.name)}">
      ${punkte.map((p) => `<line x1="${MX}" y1="${MY}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}"/>`).join("")}
      <g class="vk-mitte"><ellipse cx="${MX}" cy="${MY}" rx="66" ry="36"/>${rdSvgText(kuerze(anzeige(c), 26), MX, MY, 13, "vk-t")}</g>
      ${punkte
        .map(
          (p) => `<a class="vk-knoten" href="${href(p.z)}" style="--c:${p.z.color};" aria-label="${esc(p.z.name)}"><ellipse cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" rx="62" ry="32"/>${rdSvgText(kuerze(anzeige(p.z), 26), p.x, p.y, 13, anzeige(p.z).split(" ").some((w) => w.length > 14) ? "vk-t vk-klein" : "vk-t")}</a>`
        )
        .join("")}
    </svg>`;
  }

  const mehr = (liste, n, html) => {
    const rest = liste.slice(n);
    return liste.slice(0, n).map(html).join("") + (rest.length ? `<details class="vk-mehr"><summary>${rest.length} weitere zeigen</summary><div class="stack">${rest.map(html).join("")}</div></details>` : "");
  };

  function andereTreffer(c) {
    const ks = namen(c).filter((k) => k.length >= 3 && !ZU_ALLGEMEIN.has(k));
    if (!ks.length) return [];
    const liste = pluginCall("suche", (text) => {
      const t = norm(text);
      return ks.some((k) => t.includes(` ${k} `));
    }).flat();
    return liste.filter((h) => h && h.href && h.titel).slice(0, 12);
  }

  const abschnitt = (titel, zahl, html) => `<section><h2 class="section-title spaced">${titel}${zahl ? ` <small class="count">${zahl}</small>` : ""}</h2>${html}</section>`;
  const ortHtml = (h, titel, klein, color) => `<a class="vk-ort" href="${esc(h)}" style="--c:${esc(color || FARBE)};"><span>${esc(titel)}</span>${klein ? `<small>${esc(klein)}</small>` : ""}</a>`;

  function viewBegriff(c) {
    const fragen = fragenZu(c);
    const karten = kartenZu(c);
    const bilder = grafikenZu(c);
    const nachbarn = verwandte(c);
    const orte = orteZu(c, fragen);
    const andere = andereTreffer(c);
    const berichte = allgemein(c) ? [] : texte().berichte.filter((x) => enthaelt(c, x.text));
    const fehler = fragen.filter((e) => mistakes.includes(questionId(e.q))).length;
    /* Erklärungen ohne Wiederholungen: Haupterklärung, dann Fachgebiete, dann Module und Themen */
    const gesehen = new Set();
    const [haupt, ...weitere] = eintraege(c);
    const erkl = [haupt, ...weitere.filter((x) => x.bereich), ...weitere.filter((x) => !x.bereich)].filter((x) => !gesehen.has(x.text) && gesehen.add(x.text));
    const erklHtml = (x) =>
      `<div class="vk-erkl" style="--c:${x.color};">${x.titel !== c.name ? `<strong>${esc(x.titel)}</strong>` : ""}<p>${esc(x.text)}</p>${x.mehr ? `<p class="vk-extra">${esc(x.mehr)}</p>` : ""}<a href="${x.href}">${esc(x.quelle)}</a></div>`;
    const auch = [...new Set([...c.glossar.flatMap((e) => namenVon(e.begriff)), ...c.rundum.map((r) => r.t)])]
      .filter((n, i, l) => schluessel(n) !== schluessel(c.name) && !schluessel(c.name).split(" ").includes(schluessel(n)) && !n.includes(" / ") && l.findIndex((y) => schluessel(y) === schluessel(n)) === i)
      .slice(0, 4);

    return {
      title: c.name,
      back: "#/begriffe",
      crumbs: [{ label: "Start", href: "#/" }, { label: "Begriffe", href: "#/begriffe" }, { label: anzeige(c) }],
      html: `${pageHead({ eyebrow: "Begriff", title: esc(c.name), text: auch.length ? `Auch: ${auch.map(esc).join(", ")}` : "", color: c.color, aside: starButton(c, true) })}
        <div class="vk-seite">
        <section><article class="card">${erklHtml(erkl[0])}${erkl.length > 1 ? `<details class="vk-mehr"><summary>${plural(erkl.length - 1, "weitere Erklärung", "weitere Erklärungen")}</summary><div class="stack">${erkl.slice(1).map(erklHtml).join("")}</div></details>` : ""}</article></section>
        ${bilder.length ? abschnitt("Grafiken", bilder.length, `<div class="stack">${bilder.map((g, i) => grafikHtml(g, { offen: i === 0 })).join("")}</div>`) : ""}
        ${
          nachbarn.length
            ? abschnitt("Verwandte Begriffe", 0, `<article class="card vk-netz" style="--c:${c.color};">${karteSvg(c, nachbarn)}<ul>${nachbarn.map((z) => `<li><a href="${href(z)}"><strong>${esc(anzeige(z))}</strong><span>${esc(kuerze(kurzVon(z), 90))}</span></a></li>`).join("")}</ul></article>`)
            : ""
        }
        ${
          fragen.length
            ? abschnitt(
                "Fragen",
                fragen.length,
                `<a class="btn btn-primary vk-ueben" href="${href(c)}/ueben">${icon("quiz")} ${fragen.length > 1 ? `${Math.min(10, fragen.length)} Fragen üben` : "Frage beantworten"}</a>${fehler ? `<p class="hint">${fehler === 1 ? "Eine davon steht" : `${fehler} davon stehen`} in „Meine Fehler“.</p>` : ""}
          <div class="stack">${mehr(fragen, 3, (e) => zeile(e))}</div>`
              )
            : ""
        }
        ${
          karten.length
            ? abschnitt(
                "Karteikarten",
                karten.length,
                `<div class="stack">${mehr(karten, 3, (k) => `<details class="card hit"><summary><span class="q-meta"><span class="source" style="--c:${k.color};">${k.label}</span></span><strong>${k.front}</strong></summary><p>${k.back}</p>${k.href === href(c) ? "" : `<a class="hit-link" href="${k.href}">Zu den Karten ${icon("arrowRight")}</a>`}</details>`)}</div>`
              )
            : ""
        }
        ${
          orte.length
            ? abschnitt(
                "Kommt vor in",
                0,
                `<div class="vk-orte">${orte.map((o) => ortHtml(o.h, o.label, o.fragen ? plural(o.fragen, "Frage", "Fragen") : "", o.color)).join("")}${berichte.map(({ t, r }) => ortHtml(`#/thema/${encodeURIComponent(t.id)}/berichte`, `Bericht: ${r.titel}`, t.titel, t.farbe)).join("")}</div>`
              )
            : ""
        }
        ${andere.length ? abschnitt("Anwenden", 0, `<div class="vk-orte">${andere.map((h) => ortHtml(h.href, h.titel, h.quelle, h.color)).join("")}</div>`) : ""}
        </div>`,
      mount: (root) => wireStars(root.querySelector(".page-head"))
    };
  }

  const quizSeite = ({ titel, eyebrow, back, crumbs, items, color }) => ({
    title: titel,
    back,
    crumbs,
    html: `${pageHead({ eyebrow, title: esc(titel), color })}<div id="vkQuiz"></div>`,
    mount(root) {
      mountQuiz(root.querySelector("#vkQuiz"), items, { color });
    }
  });

  function viewUeben(c) {
    const ids = new Set(mistakes);
    const offen = (e) => ids.has(questionId(e.q));
    const alle = shuffle(fragenZu(c));
    /* Offene Fehler zuerst */
    const items = [...alle.filter(offen), ...alle.filter((e) => !offen(e))].slice(0, 10);
    return quizSeite({ titel: `${anzeige(c)} üben`, eyebrow: "Begriff", back: href(c), color: c.color, items, crumbs: [{ label: "Start", href: "#/" }, { label: anzeige(c), href: href(c) }, { label: "Üben" }] });
  }

  /* ==========================================================================
     Für die Liste „Begriffe“ (main.js)
     ========================================================================== */

  /* Zweite Namen, unter denen man beim Blättern sucht: „TKP“ führt zu „CPM“. Schreibweisen, die ohnehin daneben stünden, fehlen. */
  function zweitnamen(c) {
    const eigen = [c.name, namenVon(c.name)[0]].map(flach);
    const da = new Set();
    return [...c.anzeigen]
      .filter(([k, n]) => {
        const f = flach(k);
        if (f.length < 2 || n.includes(" / ") || n.startsWith(".") || da.has(f) || eigen.some((e) => e.startsWith(f.slice(0, 5)) || f.startsWith(e))) return false;
        da.add(f);
        return true;
      })
      .map(([, n]) => n);
  }

  let listeCache = null;
  function liste() {
    if (!listeCache)
      listeCache = index().liste.map((c) => {
        const [haupt] = eintraege(c);
        return {
          c, name: c.name, href: href(c), color: c.color, text: haupt.text, letter: glossaryLetter(c.name), zweit: zweitnamen(c), glossar: c.glossar,
          gebiete: [...new Set(c.rundum.map((r) => r.b.gruppe))],
          namen: [c.name, ...c.keys].map(schluessel), suchtext: norm(eintraege(c).map((e) => `${e.titel} ${e.text} ${e.mehr}`).join(" "))
        };
      });
    return listeCache;
  }

  /* Suche in der Liste: erst Namen, die so anfangen, dann Namen, die das enthalten, dann die Erklärungen. */
  function filtere(text, zeilen) {
    const q = schluessel(text);
    if (!q) return zeilen;
    const f = flach(text);
    const rang = (z) => {
      if (z.namen.some((n) => n === q || flach(n) === f)) return 0;
      if (z.namen.some((n) => n.startsWith(q) || flach(n).startsWith(f))) return 1;
      if (z.namen.some((n) => ` ${n}`.includes(` ${q}`) || (q.length > 3 && n.includes(q)))) return 2;
      return q.length > 2 && z.suchtext.includes(q.length > 3 ? q : ` ${q}`) ? 3 : 9;
    };
    return zeilen.map((z) => [rang(z), z]).filter(([r]) => r < 9).sort((a, b) => a[0] - b[0]).map(([, z]) => z);
  }

  /* Begriffe, zu denen es offene Fehler gibt, und solche mit vielen Verbindungen. */
  function einstiege() {
    const zaehler = new Map();
    mistakeEntries().forEach((e) =>
      begriffeFuer(e, e.q)
        .slice(0, 2)
        .forEach((c) => zaehler.set(c, (zaehler.get(c) || 0) + 1))
    );
    const grad = new Map([...netz()].map(([c, k]) => [c, [...k.values()].filter((p) => p >= 1.5).length]));
    const punkt = (c, n = 0) => ({ name: anzeige(c), href: href(c), n });
    return {
      fehler: [...zaehler].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c, n]) => punkt(c, n)),
      vernetzt: [...grad].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([c]) => punkt(c))
    };
  }

  /* ==========================================================================
     Fachgebiet: „Hier hängst du noch“
     ========================================================================== */

  /* Wohin gehört eine Frage? Erst eindeutiges Gebiet, dann Grafik, dann Begriff, dann Modul. */
  const merkBereich = new Map();
  function bereichVon(e) {
    const id = `${questionId(e.q)}|${e.href || ""}`;
    if (merkBereich.has(id)) return merkBereich.get(id);
    const daheim = bereicheFuer(e);
    const g = grafikFuer(e, e.q)[0];
    const c = begriffeFuer(e, e.q).find((x) => x.bereiche.some((b) => daheim.includes(b)));
    let b = null;
    if (daheim.length === 1) b = daheim[0];
    else if (g) b = g.b.id;
    else if (c) b = c.bereiche.find((x) => daheim.includes(x));
    else if (!e.themeId) b = daheim[0] || null;
    merkBereich.set(id, b);
    return b;
  }
  const fehlerIn = (b) => mistakeEntries().filter((e) => bereichVon(e) === b.id);

  function rundum(b) {
    const offen = fehlerIn(b);
    const ids = NACHBARN[b.id] || RUNDUM.filter((x) => x.gruppe === b.gruppe && x !== b).map((x) => x.id);
    const nachbarn = ids.map((id) => RUNDUM.find((x) => x.id === id)).filter(Boolean).slice(0, 4);
    const chips = nachbarn.length ? `<div class="vk-chips">${nachbarn.map((x) => `<a class="chip" href="#/rundum/${x.id}">${esc(x.titel)}</a>`).join("")}</div>` : "";
    if (!offen.length) return chips ? `<section class="rd-sec vk-haengt"><h2>Verwandte Fachgebiete</h2>${chips}</section>` : "";
    return `<section class="rd-sec vk-haengt"><h2>Hier hängst du noch</h2>
      <article class="card"><p class="rd-text">${plural(offen.length, "offene Fehlerfrage", "offene Fehlerfragen")} zu diesem Fachgebiet.</p>
        <div class="stack">${offen.slice(0, 3).map((e) => zeile(e, 140)).join("")}</div>
        <div class="rd-actions"><a class="btn btn-primary" href="#/verknuepfung/fehler/${b.id}">${icon("quiz")} ${offen.length > 1 ? "Diese Fehler üben" : "Diesen Fehler üben"}</a></div></article>
      ${chips ? `<h3 class="vk-h3">Verwandte Fachgebiete</h3>${chips}` : ""}
    </section>`;
  }

  function viewFehler(id) {
    const b = RUNDUM.find((x) => x.id === id);
    if (!b) return viewNotFound();
    const crumbs = [{ label: "Start", href: "#/" }, { label: b.titel, href: `#/rundum/${b.id}` }, { label: "Fehler üben" }];
    const items = shuffle(fehlerIn(b)).slice(0, 20);
    if (!items.length) return { title: "Fehler üben", back: `#/rundum/${b.id}`, crumbs, html: `<div class="empty"><h2>Keine offenen Fehler.</h2><p>Zu „${esc(b.titel)}“ ist gerade nichts offen.</p></div>` };
    return quizSeite({ titel: "Fehler üben", eyebrow: b.titel, back: `#/rundum/${b.id}`, crumbs, items, color: rundumGruppe(b).color });
  }

  /* ==========================================================================
     Anmeldung
     ========================================================================== */

  window.LERN_PLUGINS.push({
    id: "verknuepfung",
    route: "verknuepfung",
    quizFeedback,
    rundum,
    view([a, b]) {
      if (a === "fehler" && b) return viewFehler(b);
      const c = finde(a);
      if (!c) return viewNotFound();
      return b === "ueben" ? viewUeben(c) : viewBegriff(c);
    },
    /* Für Suche und „Begriffe“ in main.js, siehe PLUGINS.md */
    nachschlag: {
      liste,
      filtere,
      einstiege,
      zuEintrag,
      hauptEintrag,
      seite: href,
      zuRundum: (b, t) => index().zuRundum.get(`${b.id}|${t}`) || null,
      flach,
      nachschlagen,
      aehnliche,
      begriffe: () => index().liste.map((c) => ({ c, name: c.name, namen: eigeneNamen(c), eintraege: eintraege(c), href: href(c), color: c.color })),
      genau(text) {
        const k = schluessel(text);
        const c = index().von.get(k);
        return c && c.slug && !c.neben.has(k) ? c : null;
      }
    }
  });

  /* Nur für Messungen in der Konsole */
  window.LERN_VERKNUEPFUNG = { grafikFuer, begriffeFuer, bereichVon, index, netz, verwandte, grafikenZu, fragenZu, kartenZu, finde, sieheZiel };
})();
