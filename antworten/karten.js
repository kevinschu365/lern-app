"use strict";
/* Gleiche Karten: je Zeile [Hauptkarte, Zwillinge …] als Karten-IDs (cardId in main.js), dahinter die Vorderseite.
   Alle Karten einer Zeile bedeuten dasselbe und teilen sich einen Lernstand. Angeboten wird nur die Hauptkarte.
   IDs nie ausdenken: node antworten/pruefen-karten.js prüft sie und zeigt mit --liste alle Gruppen. Regeln: antworten/FORMAT.md */
window.LERN_KARTEN_GLEICH = [
  ["c2h1bl8", "c5hhy1j", "c1vdfqy3", "cxz3tz6", "c1f71yon", "cdx4mmn", "c1nyra8"], // Call-to-Action (CTA)
  ["c3hkzrm", "ce612mc", "c19gjaqt", "c22ai67", "c1vb2nhc", "cmubp2t", "c1h4ovxw", "c8274wx", "c1iq1dhr"], // ROAS (Return on Ad Spend)
  ["c7o1ra8", "c1hu77u4", "c1um9nx7", "c81zs2y", "cxxtoiu"], // Customer Journey
  ["c14gy73d", "ccee1z2", "c1qkth1h"], // KPI (Key Performance Indicator)
  ["c1e1cxlg", "c1fl89qc", "c1k3kihl"], // Conversion Rate (CR)
  ["c1i94xxu", "cpt0c6l", "c1r7z084", "cetjvla", "c19gca40"], // Conversion
  ["ctvra65", "cy0c810"], // Bounce Rate
  ["c1vussmd", "c13xgfm1", "c1po8rk2"], // SMART-Ziele
  ["c248848", "cw25zdm", "c13k9sji"], // Content Marketing
  ["c3wr0mv", "cw8a9gp", "c10idjfb", "cvxquhk", "c96mjmc", "c6soql4"], // CPC (Cost per Click)
  ["c6h3d1g", "c1je5qv", "c1g8wm97", "c146hi6x", "c2545fd"], // CPM (Cost per Mille / Tausend)
  ["cat4jxd", "csb8yrs", "c1afeb4c", "czul8bk"], // CAC (Customer Acquisition Cost)
  ["c1jmmxqh", "c1bf5613", "c1fonfxb"], // CPA (Cost per Action / Conversion)
  ["c1lubvmn", "c1fvfc6d", "ctv3xlb", "c1fk1y2x", "c1g1sk9t", "c1dw7hnt", "c16rg1vd"], // CTR (Click-Through Rate)
  ["cpm9zg8", "c1gzuhpf", "cblioqc"], // ROI (Return on Investment)
  ["c1vry7kh", "ckct61w", "cbwou2i", "c1eiyxim"], // CLV (Customer Lifetime Value)
  ["c1piyhsn", "c14nqz3x"], // Retargeting / Remarketing
  ["c15xtfbw", "cuc2vmo", "c1dsgd8y"], // Google Analytics
  ["c13zefmc", "c1h9w4tl", "c1iue99f", "c23a31g", "c8l4h6y"], // XML-Sitemap
  ["c12mw7ns", "c1tqi0ee", "c1xzspi4"], // Core Web Vitals
  ["c1rakti5", "c5u2t5e", "c1jdjt9c"], // LCP (Largest Contentful Paint)
  ["c14s1dp2", "c1ygq8hh", "c1lgt4rd"], // CLS (Cumulative Layout Shift)
  ["czgcyht", "c1yi29ei", "cejg10m"], // INP (Interaction to Next Paint)
  ["c7qq8qs", "c1iktxlw", "c2gb581"], // Prompt Engineering
  ["c7eu184", "c1eo7lqh"], // Engagement-Rate (ER)
  ["c1t0ogp7", "cnpupri", "cuy3fmb", "c1jexuud"], // UTM-Parameter
  ["c14tzanr", "c1eddxgb"], // WooCommerce
  ["c1a3s26p", "ceepn1g"], // Business Model Canvas (BMC)
  ["cvsjbd7", "cw6r8tn"], // Value Proposition
  ["c1a0hqjx", "c1cmz4wj", "c1shgftl"], // SWOT-Analyse
  ["cee7yiy", "c1yzu9rb", "cllbfk5", "c66hjif", "ci5tkaw", "ccd98d2"], // Persona (Marketing)
  ["c1vqz3d5", "c1cabr0f"], // Buyer Persona (Marketing Persona)
  ["c1sfpmoc", "cu5bibh"], // Marketing Automation
  ["c1deias8", "c13we4yv", "c1b961kh", "cwkpr27"], // SEO (Suchmaschinenoptimierung)
  ["c35ljlh", "c1slo5y5", "cn6rykk", "cd9iy0s", "c1ocetpt"], // SEA
  ["cqby0nc", "c149jgd3"], // Affiliate Marketing
  ["c2jqcos", "c19k8fyx"], // Inbound Marketing
  ["c1ytubto", "c1cu064w", "c1b2ztwd"], // Product Owner
  ["c1bazqov", "c5yyo2f"], // Lead Scoring
  ["c1p2tq8f", "c7kjla3"], // Influencer Marketing
  ["cy74ye5", "c146z85y"], // Community Management
  ["c15yliy2", "c1mbc9bk"], // User Generated Content (UGC)
  ["c5aetwj", "c1a08t5w"], // Cross-Selling
  ["c1387syh", "c5ak1nx", "czdh7ao"], // Upselling
  ["c1fvs35w", "cyl7l03"], // Domain
  ["c19qtg43", "c1pzgglv"], // Responsive Design
  ["cez05fr", "c1qe53hw", "cx6089t"], // CRO (Conversion Rate Optimization)
  ["c1uxoacj", "c1157je8"], // Landing Page
  ["cx8rve", "cldhqm7"], // Lead-Generierung
  ["c1clse14", "c1m8yb8o"], // Trust-Elemente
  ["cy4t4nr", "c1xd6as8"], // Page Speed
  ["cvh6lnr", "c369dh2"], // Earned Media
  ["cur20io", "cm0rdro"], // User Intent / Search Intent
  ["cok99q3", "c1ycjilu"], // Search Intent
  ["c17xqy73", "csjqopo", "c10ev5e5"], // Content-Briefing
  ["c1db4sun", "c95fks6", "c1usg34f"], // Empathy Map
  ["cy5bq1n", "c1fia61c"], // Impressions
  ["chbq954", "c10yx0t3"], // Canva
  ["c12uw21y", "c1fhger4"], // SEM
  ["crthv02", "c10ec410", "cwdoj0o"], // Duplicate Content
  ["cifdmra", "c4fouxk"], // Short-Tail Keyword
  ["cxctun2", "cxdf903", "co1tzkj"], // Long-Tail Keyword
  ["cmlqb34", "c1do98uv", "c1t45542"], // On-Page SEO
  ["cn2tg92", "c1lh6u1k", "c1ykyg5p"], // Alt-Text
  ["cmxnh8p", "c1v865zu"], // Server-Side Tracking
  ["cmfi8zl", "c10etzum", "c24eh4w", "c1u00xr4", "chqd6tl"], // Google Search Console (GSC)
  ["c1di3tx9", "c9wnhhb"], // Dropshipping
  ["c1ahqad8", "c1oujm4e"], // Moodboard
  ["c1l1a284", "c1fnddk4"], // Frontend
  ["c1erwmv5", "co1qyf3"], // Gutenberg (Block Editor)
  ["c1e6jj1u", "cpgpq2y", "c1crt6ru"], // Meta-Description
  ["c1q6amr6", "c1s83ked"], // Featured Snippet
  ["cqtoa9u", "cepbi75"], // Midjourney
  ["cp7anin", "c1r5omgi"], // Stable Diffusion
  ["c11an25v", "cpby0gg", "codt4i1"], // Negative Prompts
  ["c77ojae", "ca8j0o7"], // Gemini
  ["c4v4658", "c1hobi6e", "c9ex37d"], // Was ist eine Halluzination?
  ["c1qasahc", "ckce5bu"], // Was ist Few-Shot-Prompting?
  ["c1b1qlqz", "c511tlf"], // Was ist GEO?
  ["c1ca7nsv", "c1by5mgc"], // GEO
  ["c1dslipq", "c17hf3m4"], // Sitemap
  ["c9fri1", "cicog4", "ch3lpdd"], // Above the Fold
  ["c1fjp5a4", "c1vmaal5"], // CMS (Content Management System)
  ["ct4jl8m", "caw80fj", "cwcl86f", "c1pwg220"], // A/B-Testing (Split-Testing)
  ["c1wpld3j", "c1izohr4", "ceqp8a"], // Heatmap (Click, Scroll, Move)
  ["c6wdz4j", "c1gbwux9"], // Omnichannel-Marketing
  ["cn335c8", "c8ymv7i", "c14zhi31"], // E-E-A-T (Google Qualitätskriterien)
  ["cl0kual", "c175j6ec", "c1m8w7jx"], // Tone of Voice (ToV)
  ["c1khqdb4", "cj7k6eg"], // Conversion API (CAPI)
  ["c1hr01qb", "c1l7t59l"], // Multivariate Testing (MVT)
  ["c1gs6ypq", "c10npx1r"], // Corporate Design (CD)
  ["cbdtiqi", "c14hm0eu"], // Marktplatz
  ["c10n0yez", "c1lkktct"], // Shopping Ads
  ["c12qatew", "c1tv6di7"], // UX (User Experience)
  ["c1uhmlr3", "c1fykc3r"], // Customer Data Platform (CDP)
  ["c10va6n5", "c102ldo", "c1k55b3f"], // Large Language Model (LLM)
  ["c8jlrwd", "c1ah2q94"], // Typografie
  ["cchnpni", "cgioaqy", "cie1iuk"], // Rich Snippet
  ["c1g1terw", "c1bckq3z"], // 80/20 Content-Mix
  ["c1cfhtao", "c1fzucsb"], // Meta Pixel
  ["c1ip24yj", "c1ubhtdp"], // Amazon Listing
  ["c1q666en", "cdfgqyk"], // Anchor Text
  ["c10kh9x8", "cma3od2"], // RAW Format
  ["c12807g4", "cg42pdm"], // Frame Rate (fps)
  ["c1lv83tu", "c1ji0w2y"], // Attributionsmodell
  ["c1knl3d4", "c1syr1x6"], // Sprint Retrospektive
  ["chyvcys", "c32r6bf"], // RAG (Retrieval Augmented Generation)
  ["cvl28g8", "c1i76bvp"], // RODES Framework
  ["c1w7a9xb", "cxafyu7"], // RTF Framework
  ["coyuegd", "c19d20l1"], // Personalisierung
  ["c1v3bzyl", "c1ihcxin"], // Social Proof
  ["c1pwuo8h", "c1l02kgn"], // Content Distribution
  ["c1m83dfn", "c1arh0py"], // DAU / MAU
  ["c132rz7r", "c1t7ei61"], // SERP
  ["c1ih6z6k", "c1lw69l1"], // Suchvolumen
  ["c1048f11", "cxu1uia"], // Backlink
  ["ckn22cr", "c4ebnmz"], // NAP
  ["c9ootbg", "cbrou89"], // Was bedeutet Zero-Click?
  ["cdaubkc", "cztcs7c"], // GCLID
  ["cskju1g", "c1602rz4"], // RFM-Analyse
  ["c1tkxfu0", "c3ntjyl"], // Bundling
  ["cu68q60", "c4wfn8i", "c7fdup0"], // A+ Content
  ["c50h4i1", "cblsnm5", "cvbybtz"], // Sponsored Products
  ["c1b3jrcg", "c1i7ln4z"], // Private Label
  ["c1goa800", "c1mqlir0", "c1mmunv7"], // Microcopy
  ["c10zre8g", "c1wkyy59"], // Brand Guidelines
  ["ckqgb3z", "cxgrdh1"], // Gestaltgesetze
  ["c11afs6c", "ct9xi88"], // Page Builder
  ["czqriys", "c1vif7ln"], // Stakeholder
  ["c1ompw44", "colji4n", "cuhkq27"], // User Story
  ["c8z7ws6", "co75c3v"], // Embeddings
  ["cwls2fv", "c1ghys0d"], // 4P-Modell
  ["c16f084y", "c1lvpr8v"], // ACoS (Advertising Cost of Sales)
  ["c1xq4ohi", "c75t4nr"], // AOV (Average Order Value)
  ["clu8zrq", "c1b6rrul"], // Benchmarking
  ["c1v73mg9", "cmcjuh5"], // Brand Registry
  ["cwki870", "c68m5fx"], // CRAP-Prinzip
  ["c1cs2z7f", "cuuje8h"], // DNS (Domain Name System)
  ["c1tvg7j0", "c12icue"], // Eisenhower-Matrix
  ["cft38fx", "cphg47s"], // Farbpsychologie
  ["csoswn3", "c3k2np4"], // Gantt-Diagramm
  ["cnr61xb", "c1450x1p"], // Keyword Planner
  ["c9tgcvg", "c1ef0ex2"], // Magic Studio
  ["c1w091ol", "c1fizp14"], // Measurement Framework
  ["clz0p81", "c1j90cet"], // MoSCoW-Methode
  ["c6f5231", "cdo04k5"], // Multi-Channel-Management
  ["c52pskn", "c1ezfk9j"], // Owned Media
  ["c7ug62e", "c1uwm41m"], // PDCA-Zyklus
  ["cuzu4qt", "cuyirv2"], // Performance Max
  ["c1j3f8hc", "ce0nf1n"], // Permalink
  ["c1ti0mz", "c7tmtj0"], // Pillar Page
  ["c1xtskcx", "c196ofuh"], // Plugin
  ["c8zyr3t", "c1snja89"], // Smart Bidding
  ["cbnkkwb", "cj3hdo9"], // Theme
  ["civowqi", "cbj2ovl"], // Thumbnail
  ["c5ngs3t", "c1qxas5d"], // Visuelle Hierarchie
  ["c1hgg39a", "c12r6ouc"] // Yoast SEO
];
