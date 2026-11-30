"use strict";

/* ==========================================================================
   Online-Marketing rundum: Nachschlage-Landkarte
     #/rundum                 Landkarte mit allen Bereichen
     #/rundum/<id>            ein Bereich, Reiter „Überblick“
     #/rundum/<id>/<reiter>   vorgehen, begriffe, fehler, check, mehr
     #/rundum/<id>/bild/<n>   Überblick mit geöffneter Grafik n (0 = erste)
     #/rundum/<id>/karten     Begriffe und Fragen des Bereichs als Karteikarten
     #/rundum/spickzettel     alle Begriffe, Formeln und Anleitungen filterbar
   Wird VOR main.js geladen und nutzt dessen Helfer erst beim Aufruf.
   ========================================================================== */

const RUNDUM = window.LERN_RUNDUM || [];
const RUNDUM_KEY = "lernapp-rundum";
const RUNDUM_FRISCH_TAGE = 30;

const RUNDUM_GRUPPEN = [
  { id: "fundament", titel: "Fundament", text: "Ziel, Weg, Website, Recht", color: "#2563eb" },
  { id: "sichtbar", titel: "Sichtbar werden", text: "Content, Social, SEO, KI-Suche", color: "#0f766e" },
  { id: "anzeigen", titel: "Werben", text: "Google Ads, Social Ads, Partner", color: "#c2410c" },
  { id: "verkaufen", titel: "Binden & verkaufen", text: "CRM, Newsletter, Shop, Marktplatz", color: "#be185d" },
  { id: "gestalten", titel: "Gestalten", text: "Text, Bild, Video, WordPress", color: "#7c3aed" },
  { id: "steuern", titel: "Steuern", text: "Analyse, Projekte, KI", color: "#4d5b9e" }
];

const RUNDUM_ICONS = {
  journey: '<circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="5" r="2.5"/><path d="M7.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7.5"/>',
  window: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M2.5 9h19M6 6.5h.01M9 6.5h.01"/>',
  scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z"/>',
  chat: '<path d="M21 12a8 8 0 0 1-8 8H4l2-3.5A8 8 0 1 1 21 12z"/>',
  cursor: '<path d="m4 4 7 17 2.5-7.5L21 11z"/>',
  megaphone: '<path d="M3 10v4h4l9 5V5l-9 5zM20 9v6M7 14l1.5 6"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  mail: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6"/>',
  store: '<path d="M4 10v10h16V10M2.5 10 5 4h14l2.5 6a3 3 0 0 1-6 0 3.5 3.5 0 0 1-7 0 3 3 0 0 1-6 0zM9.5 20v-5h5v5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
  kanban: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v9M12 7v5M16 7v7"/>',
  cpu: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M10 10h4v4h-4zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
};

function rundumGruppe(b) {
  return RUNDUM_GRUPPEN.find((g) => g.id === b.gruppe) || RUNDUM_GRUPPEN[0];
}

function rundumIcon(name, cls) {

  return icon(name, cls);
}

/* ---------- Merken, wann ein Bereich zuletzt aufgefrischt wurde ---------- */

function rundumTage(id) {
  const tag = loadJSON(RUNDUM_KEY, {})[id];
  if (!tag) return null;
  return Math.max(0, Math.round((new Date(`${todayStr()}T12:00:00`) - new Date(`${tag}T12:00:00`)) / 86400000));
}

function rundumStand(id) {
  const tage = rundumTage(id);
  if (tage === null) return { status: "neu", label: "noch nicht aufgefrischt" };
  if (tage <= RUNDUM_FRISCH_TAGE) return { status: "frisch", label: tage === 0 ? "heute aufgefrischt" : tage === 1 ? "gestern aufgefrischt" : `vor ${tage} Tagen aufgefrischt` };
  return { status: "alt", label: `vor ${tage} Tagen, wieder dran` };
}

/* Nächster Vorschlag: erst angefangene, die zu lange her sind, dann neue der Reihe nach. */
function rundumVorschlag() {
  const alt = RUNDUM.filter((b) => rundumStand(b.id).status === "alt").sort((a, b) => rundumTage(b.id) - rundumTage(a.id));
  return alt[0] || RUNDUM.find((b) => rundumStand(b.id).status === "neu") || null;
}

/* ---------- Karteikarten (laufen nach dem ersten Lernen in „Heute dran“ mit) ---------- */

function rundumCards(b) {
  const g = rundumGruppe(b);
  const base = { label: `Rundum · ${esc(b.titel)}`, color: g.color, href: `#/rundum/${b.id}` };
  return [
    ...(b.check || []).map(([q, a]) => ({ front: esc(q), back: esc(a), ...base })),
    ...(b.begriffe || []).map(([t, k, bsp]) => ({
      front: esc(t),
      back: `${esc(k)}${bsp ? `<br /><small class="card-more">${esc(bsp)}</small>` : ""}`,
      ...base
    }))
  ];
}

function rundumAllCards() {
  return RUNDUM.flatMap(rundumCards);
}

/* ==========================================================================
   Grafik-Bausteine
   ========================================================================== */

function rdTabelle(spalten, zeilen) {
  return `<div class="table-wrap"><table>
    <thead><tr>${spalten.map((s) => `<th>${esc(s)}</th>`).join("")}</tr></thead>
    <tbody>${zeilen.map((z) => `<tr>${z.map((c, i) => `<td data-label="${esc(spalten[i])}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

/* Text mittig in eine SVG setzen, an Leerzeichen umgebrochen */
function rdSvgText(text, x, y, max, cls) {
  const lines = [];
  String(text).split(" ").forEach((w) => {
    const last = lines[lines.length - 1];
    if (last && `${last} ${w}`.length <= max) lines[lines.length - 1] = `${last} ${w}`;
    else lines.push(w);
  });
  const start = y - ((lines.length - 1) * 15) / 2;
  return `<text class="${cls}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x}" y="${start + i * 15}" dominant-baseline="central">${esc(l)}</tspan>`).join("")}</text>`;
}

const RD_BLOCK = {
  tabelle: (x) => rdTabelle(x.spalten, x.zeilen),

  flow: (x) =>
    `<ol class="rd-flow">${x.schritte.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d || "")}</span></li>`).join("")}</ol>`,

  matrix: (x) =>
    `<div class="rd-matrix">${x.felder.map(([t, d]) => `<div><strong>${esc(t)}</strong><span>${esc(d)}</span></div>`).join("")}</div>`,

  funnel: (x) => {
    const n = x.stufen.length;
    return `<div class="rd-funnel">${x.stufen
      .map(([name, sub, text, tag], i) => {
        const von = 100 - i * (58 / n);
        const bis = 100 - (i + 1) * (58 / n);
        const inset = ((1 - bis / von) / 2) * 100;
        return `<div class="rd-funnel-row">
          <div class="rd-funnel-shape" style="--w:${von}%; --inset:${inset}%; --i:${i};"><strong>${esc(name)}</strong><span>${esc(sub)}</span></div>
          <div class="rd-funnel-text">${esc(text)}${tag ? `<b>${esc(tag)}</b>` : ""}</div>
        </div>`;
      })
      .join("")}</div>`;
  },

  trichterliste: (x) => RD_BLOCK.funnel(x),

  kurve: (x) => {
    const W = 640, H = 190, step = W / x.punkte.length;
    const pts = x.punkte.map(([, , v], i) => [step * (i + 0.5), H - 30 - v * 1.3]);
    const path = pts
      .map(([px, py], i) => {
        if (!i) return `M${px},${py}`;
        const [ox, oy] = pts[i - 1];
        const mx = (ox + px) / 2;
        return `C${mx},${oy} ${mx},${py} ${px},${py}`;
      })
      .join(" ");
    return `<div class="rd-kurve">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Stimmungskurve über die Phasen ${esc(x.punkte.map((p) => p[0]).join(", "))}">
        <line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" class="rd-axis"/>
        <path d="${path} L${pts[pts.length - 1][0]},${H} L${pts[0][0]},${H} Z" class="rd-area"/>
        <path d="${path}" class="rd-line"/>
        ${pts.map(([px, py], i) => `<circle cx="${px}" cy="${py}" r="14" class="rd-dot"/><text x="${px}" y="${py}" class="rd-dot-t" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`).join("")}
      </svg>
      <ol>${x.punkte.map(([n, d]) => `<li><strong>${esc(n)}</strong><span>${esc(d)}</span></li>`).join("")}</ol>
    </div>`;
  },

  kreislauf: (x) => {
    const n = x.schritte.length;
    const C = 150, R = 108;
    const pos = (i) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      return [C + R * Math.cos(a), C + R * Math.sin(a), a];
    };
    const pfeile = x.schritte
      .map((_, i) => {
        const a1 = (i / n) * 2 * Math.PI - Math.PI / 2 + 0.3;
        const a2 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2 - 0.3;
        const ex = C + R * Math.cos(a2), ey = C + R * Math.sin(a2);
        const grad = (a2 * 180) / Math.PI + 90;
        return `<path class="rd-arc" d="M${C + R * Math.cos(a1)},${C + R * Math.sin(a1)} A${R},${R} 0 0 1 ${ex},${ey}"/><path class="rd-arc-head" transform="translate(${ex} ${ey}) rotate(${grad})" d="M-5,-6 L5,0 L-5,6 Z"/>`;
      })
      .join("");
    return `<div class="rd-kreislauf">
      <svg viewBox="0 0 300 300" aria-hidden="true">${pfeile}${x.schritte
        .map((_, i) => {
          const [px, py] = pos(i);
          return `<circle cx="${px}" cy="${py}" r="24" class="rd-dot"/><text x="${px}" y="${py}" class="rd-dot-t is-big" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`;
        })
        .join("")}</svg>
      <ol class="rd-nums">${x.schritte.map(([t, d]) => `<li><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></li>`).join("")}</ol>
    </div>`;
  },

  kreise: (x) => {
    const n = x.ringe.length;
    const rings = x.ringe.map((r, i) => ({ r: 140 * ((i + 1) / n), name: r[0], i }));
    const breite = 140 / n;
    return `<div class="rd-kreislauf">
      <svg viewBox="0 0 300 300" aria-hidden="true">${rings
        .slice()
        .reverse()
        .map((k) => `<circle cx="150" cy="150" r="${k.r}" class="rd-ring" style="--i:${n - k.i};"/>`)
        .join("")}${rings
        .map((k) => `<text x="150" y="${k.i ? 150 - k.r + breite / 2 : 150}" class="rd-ring-t" text-anchor="middle" dominant-baseline="central">${esc(k.name)}</text>`)
        .join("")}</svg>
      <ul class="rd-legend">${x.ringe.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join("")}</ul>
    </div>`;
  },

  pyramide: (x) => {
    const n = x.stufen.length;
    return `<div class="rd-pyramide">${x.stufen
      .map(([t, d], i) => {
        const w = 46 + (54 * (x.umgekehrt ? n - 1 - i : i)) / Math.max(1, n - 1);
        return `<div style="--w:${w}%; --i:${x.umgekehrt ? n - 1 - i : i};"><strong>${esc(t)}</strong><span>${esc(d)}</span></div>`;
      })
      .join("")}</div>`;
  },

  stern: (x) => {
    const n = x.aeste.length;
    const C = 180, R = 132;
    const pts = x.aeste.map((t, i) => {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2;
      return [C + R * Math.cos(a), C + R * Math.sin(a), t.replace(/­/g, "- ")];
    });
    return `<svg class="rd-stern" viewBox="0 0 360 360" role="img" aria-label="${esc(x.mitte)}: ${esc(x.aeste.join(", "))}">
      ${pts.map(([px, py]) => `<line x1="${C}" y1="${C}" x2="${px}" y2="${py}" class="rd-spoke"/>`).join("")}
      <circle cx="${C}" cy="${C}" r="54" class="rd-hub"/>${rdSvgText(x.mitte, C, C, 10, "rd-hub-t")}
      ${pts.map(([px, py, t]) => `<circle cx="${px}" cy="${py}" r="46" class="rd-sat"/>${rdSvgText(t, px, py, 11, "rd-sat-t")}`).join("")}
    </svg>`;
  },

  balken: (x) =>
    `<div class="rd-balken">${x.werte.map(([t, v], i) => `<div style="flex:${v}; --i:${i};"><strong>${v} %</strong><span>${esc(t)}</span></div>`).join("")}</div>`,

  anatomie: (x) =>
    x.horizontal
      ? `<div class="rd-url" aria-hidden="true">${x.teile.map(([t], i) => `<span style="--i:${i % 2};">${esc(t)}</span>`).join("")}</div>
         <ul class="rd-legend">${x.teile.map(([t, d]) => `<li><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join("")}</ul>`
      : `<ol class="rd-anatomie">${x.teile.map(([t, d]) => `<li><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></li>`).join("")}</ol>`,

  vergleich: (x) =>
    `<div class="rd-vergleich">${[x.links, x.rechts].map(([t, l]) => `<div><strong>${esc(t)}</strong><ul>${l.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("")}</div>`,

  saeulen: (x) =>
    `<div class="rd-saeulen">${x.saeulen.map(([t, l]) => `<div><strong>${esc(t)}</strong><ul>${l.map((p) => `<li>${esc(p)}</li>`).join("")}</ul></div>`).join("")}</div>`,

  ebenen: (x) =>
    `<ol class="rd-ebenen">${x.ebenen.map(([t, d], i) => `<li style="--i:${i};"><strong>${esc(t)}</strong><span>${esc(d)}</span></li>`).join("")}</ol>`,

  zeitstrahl: (x) =>
    `<ol class="rd-zeit">${x.punkte.map(([z, t, d]) => `<li><b>${esc(z)}</b><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></li>`).join("")}</ol>`,

  erklaerung: (x) =>
    `<div class="rd-erkl">${x.teile.map(([t, l]) => `<section><h4>${esc(t)}</h4><dl>${l.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl></section>`).join("")}</div>`,

  formel: (x) =>
    `<div class="rd-formeln">${x.formeln.map(([n, f, b]) => `<div><strong>${esc(n)}</strong><code>${esc(f)}</code><span>${esc(b)}</span></div>`).join("")}</div>`,

  drittel: () =>
    `<svg class="rd-drittel" viewBox="0 0 360 240" role="img" aria-label="Bild mit Drittel-Raster, Motiv auf dem rechten Schnittpunkt">
      <rect width="360" height="240" rx="14" class="rd-sky"/><path d="M0,160 H360 V226 a14,14 0 0 1 -14,14 H14 a14,14 0 0 1 -14,-14 Z" class="rd-ground"/>
      <circle cx="240" cy="80" r="22" class="rd-motiv"/><path d="M212,160 q0,-56 28,-56 t28,56 z" class="rd-motiv"/>
      <path d="M120,0V240M240,0V240M0,80H360M0,160H360" class="rd-grid"/>
      ${[[120, 80], [240, 80], [120, 160], [240, 160]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" class="rd-cross"/>`).join("")}
    </svg>`,

  farben: (x) =>
    `<div class="rd-farben">${x.farben.map(([h, n, w]) => `<div><i style="background:${h};"></i><strong>${esc(n)}</strong><span>${esc(w)}</span></div>`).join("")}</div>`,

  formate: (x) =>
    `<div class="rd-formate">${x.formate
      .map(([n, w, h, wo, px]) => {
        const s = 84 / Math.max(w, h);
        return `<div><span class="rd-fbox"><i style="width:${w * s}px; height:${h * s}px;"></i></span><strong>${esc(n)}</strong><span>${esc(wo)}</span><small>${esc(px)}</small></div>`;
      })
      .join("")}</div>`,

  dreieck: (x) =>
    `<svg class="rd-dreieck" viewBox="0 0 360 270" role="img" aria-label="Dreieck aus ${esc(x.ecken.join(", "))}, Mitte: ${esc(x.mitte)}">
      <path d="M180,44 L310,220 L50,220 Z" class="rd-tri"/>
      <text x="180" y="24" text-anchor="middle" class="rd-tri-t">${esc(x.ecken[0])}</text>
      <text x="50" y="250" text-anchor="middle" class="rd-tri-t">${esc(x.ecken[1])}</text>
      <text x="310" y="250" text-anchor="middle" class="rd-tri-t">${esc(x.ecken[2])}</text>
      <text x="180" y="165" text-anchor="middle" class="rd-tri-t is-mid">${esc(x.mitte)}</text>
    </svg>`,

  kanban: (x) =>
    `<div class="rd-scroll"><div class="rd-kanban">${x.spalten.map(([t, l]) => `<div><strong>${esc(t)}</strong>${l.map((k) => `<span>${esc(k)}</span>`).join("")}</div>`).join("")}</div></div>`,

  gantt: (x) =>
    `<div class="rd-gantt" style="--n:${x.wochen};"><span></span><div class="rd-gantt-kopf">${Array.from({ length: x.wochen }, (_, i) => `<small>${i + 1}</small>`).join("")}</div>${x.zeilen
      .map(([t, s, l]) => `<strong>${esc(t)}</strong><div class="rd-gantt-z" title="Woche ${s}${l > 1 ? ` bis ${s + l - 1}` : ""}"><i style="grid-column:${s} / span ${l};"></i></div>`)
      .join("")}</div>`
};

function rundumBlock(x) {
  return `<article class="card rd-block" data-art="${esc(x.art)}">
    <h3>${esc(x.titel)}</h3>
    ${x.text ? `<p class="rd-text">${esc(x.text)}</p>` : ""}
    ${RD_BLOCK[x.art] ? RD_BLOCK[x.art](x) : ""}
  </article>`;
}

/* Dieselbe Grafik als aufklappbarer Abschnitt (Text und Grafik bleiben zusammen) */
function rundumKlapp(x, n, offen) {
  return `<details class="card rd-block rd-klapp" id="rd-bild-${n}" data-art="${esc(x.art)}"${offen ? " open" : ""}>
    <summary><h3>${esc(x.titel)}</h3>${icon("arrowRight")}</summary>
    ${x.text ? `<p class="rd-text">${esc(x.text)}</p>` : ""}
    ${RD_BLOCK[x.art] ? RD_BLOCK[x.art](x) : ""}
  </details>`;
}

/* Aufklappbare Grafiken mit Inhaltsliste. basis fehlt = keine Links zu einzelnen Grafiken. */
function rundumGrafiken(bloecke, basis, offen) {
  return `<div class="rd-grafiken">
    <div class="rd-inhalt-kopf"><strong>${plural(bloecke.length, "Grafik", "Grafiken")}</strong><button class="rd-alle" type="button">Alle aufklappen</button></div>
    ${basis ? `<nav class="rd-inhalt" aria-label="Grafiken auf dieser Seite"><ol>${bloecke.map((x, n) => `<li><a href="${basis}/bild/${n}" data-bild="${n}">${esc(x.titel)}</a></li>`).join("")}</ol></nav>` : ""}
    <div class="rd-blocks">${bloecke.map((x, n) => rundumKlapp(x, n, n === offen)).join("")}</div>
  </div>`;
}

/* ---------- Reiter: wechseln ohne Neuaufbau, die Adresse wird ersetzt statt angehängt ---------- */

/* reiter: [[schlüssel, Beschriftung, html]] */
function rundumReiterHtml(reiter, aktiv, label) {
  const weiter = (i) => {
    const n = reiter[i + 1];
    return n ? `<div class="rd-weiter"><button class="btn btn-soft" type="button" data-reiter="${n[0]}">Weiter: ${esc(n[1])} ${icon("arrowRight")}</button></div>` : "";
  };
  return `<div class="tabs rd-reiter" role="tablist" aria-label="${esc(label)}">${reiter
    .map(([k, l]) => `<button class="tab ${k === aktiv ? "is-active" : ""}" type="button" role="tab" id="rd-tab-${k}" aria-controls="rd-panel-${k}" aria-selected="${k === aktiv}" tabindex="${k === aktiv ? 0 : -1}" data-tab="${k}">${esc(l)}</button>`)
    .join("")}</div>
  ${reiter
    .map(([k, , html], i) => `<div class="rd-panel" role="tabpanel" id="rd-panel-${k}" aria-labelledby="rd-tab-${k}" tabindex="0" ${k === aktiv ? "" : "hidden"}>${html}${weiter(i)}</div>`)
    .join("")}`;
}

function rundumReiterMount(root, { basis, start, titel, sub }) {
  const tabs = [...root.querySelectorAll("[data-tab]")];
  const leiste = root.querySelector(".rd-reiter");
  const merke = (hash, label) => {
    try {
      history.replaceState(null, "", hash);
    } catch (error) {
      /* Safari begrenzt schnelle Wechsel, der Reiter selbst funktioniert trotzdem */
    }
    saveJSON(LAST_KEY, { hash, label: titel, sub: label ? `${sub} · ${label}` : sub });
  };
  const mitte = (t) => (leiste.scrollLeft = t.offsetLeft - leiste.offsetLeft - (leiste.clientWidth - t.offsetWidth) / 2);
  mitte(tabs.find((t) => t.classList.contains("is-active")));

  const zeige = (k, fokus) => {
    tabs.forEach((t) => {
      const an = t.dataset.tab === k;
      t.classList.toggle("is-active", an);
      t.setAttribute("aria-selected", an);
      t.tabIndex = an ? 0 : -1;
      root.querySelector(`#rd-panel-${t.dataset.tab}`).hidden = !an;
      if (an) {
        mitte(t);
        merke(k === start ? basis : `${basis}/${k}`, k === start ? "" : t.textContent);
        if (fokus) t.focus({ preventScroll: true });
      }
    });
    /* Wer schon nach unten gescrollt hat, landet am Anfang des neuen Reiters */
    const kopf = root.querySelector(".rd-reiter-start");
    if (kopf.getBoundingClientRect().top < parseFloat(getComputedStyle(kopf).scrollMarginTop)) kopf.scrollIntoView({ block: "start", behavior: "instant" });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => zeige(t.dataset.tab));
    t.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const ziel = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (ziel === undefined) return;
      e.preventDefault();
      zeige(tabs[(ziel + tabs.length) % tabs.length].dataset.tab, true);
    });
  });
  root.querySelectorAll("[data-reiter]").forEach((btn) => btn.addEventListener("click", () => zeige(btn.dataset.reiter, true)));

  root.querySelectorAll(".rd-grafiken").forEach((box) => {
    const alle = [...box.querySelectorAll(".rd-klapp")];
    const knopf = box.querySelector(".rd-alle");
    const stand = () => (knopf.textContent = alle.every((d) => d.open) ? "Alle zuklappen" : "Alle aufklappen");
    knopf.addEventListener("click", () => {
      const auf = !alle.every((d) => d.open);
      alle.forEach((d) => (d.open = auf));
      stand();
    });
    alle.forEach((d) => d.addEventListener("toggle", stand));
    box.querySelectorAll("[data-bild]").forEach((a) =>
      a.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        merke(a.getAttribute("href"), "");
        rundumZeigeBild(root, a.dataset.bild, true);
      })
    );
  });
}

/* Erst nach render() scrollen, sonst springt die Seite wieder nach oben */
function rundumSpringe(el) {
  setTimeout(() => el && el.isConnected && el.scrollIntoView({ block: "start", behavior: "instant" }), 0);
}

function rundumZeigeBild(root, n, fokus) {
  const el = root.querySelector(`#rd-bild-${n}`);
  if (!el) return;
  el.open = true;
  el.classList.remove("is-neu");
  void el.offsetWidth;
  el.classList.add("is-neu");
  setTimeout(() => el.classList.remove("is-neu"), 2400);
  if (fokus) el.querySelector("summary").focus({ preventScroll: true });
  rundumSpringe(el);
}

/* ==========================================================================
   Landkarte
   ========================================================================== */

function rundumHomeCard() {
  if (!RUNDUM.length) return "";
  const frisch = RUNDUM.filter((b) => rundumStand(b.id).status === "frisch").length;
  return topicCard({
    href: "#/rundum",
    title: "Online-Marketing rundum",
    subtitle: "Nachschlagen & auffrischen",
    text: "Die Landkarte über alle Bereiche: wichtigste Begriffe, Grafiken, Tabellen und Anleitungen.",
    color: "#0f766e",
    iconName: "mindmap",
    chips: [`${RUNDUM.length} Bereiche`, `${RUNDUM.reduce((s, b) => s + b.begriffe.length, 0)} Begriffe`, `${frisch} aufgefrischt`],
    progress: frisch / RUNDUM.length
  });
}

function rundumRad() {
  const C = 200, RA = 190, RI = 78, n = RUNDUM_GRUPPEN.length;
  const p = (r, a) => `${(C + r * Math.cos(a)).toFixed(1)},${(C + r * Math.sin(a)).toFixed(1)}`;
  return `<svg class="rd-rad" viewBox="0 0 400 400" role="group" aria-label="Landkarte der sechs Gebiete">
    ${RUNDUM_GRUPPEN.map((g, i) => {
      const a1 = (i / n) * 2 * Math.PI - Math.PI / 2 - Math.PI / n + 0.018;
      const a2 = a1 + (2 * Math.PI) / n - 0.036;
      const m = (a1 + a2) / 2;
      const tx = C + 134 * Math.cos(m), ty = C + 134 * Math.sin(m);
      const anzahl = RUNDUM.filter((b) => b.gruppe === g.id).length;
      return `<g class="rd-sektor" role="button" tabindex="0" data-ziel="gebiet-${g.id}" style="--c:${g.color};" aria-label="${esc(g.titel)}, ${anzahl} Bereiche">
        <path d="M${p(RI, a1)} L${p(RA, a1)} A${RA},${RA} 0 0 1 ${p(RA, a2)} L${p(RI, a2)} A${RI},${RI} 0 0 0 ${p(RI, a1)} Z"/>
        ${rdSvgText(g.titel, tx, ty - 9, 10, "rd-sektor-t")}
        <text x="${tx}" y="${ty + (g.titel.length > 10 ? 22 : 12)}" text-anchor="middle" dominant-baseline="central" class="rd-sektor-n">${anzahl} Bereiche</text>
      </g>`;
    }).join("")}
    <circle cx="${C}" cy="${C}" r="70" class="rd-rad-mitte"/>
    <text x="${C}" y="${C - 10}" text-anchor="middle" class="rd-rad-t">Online-</text><text x="${C}" y="${C + 12}" text-anchor="middle" class="rd-rad-t">Marketing</text>
  </svg>`;
}

function viewRundum(id, sub) {
  Object.assign(ICONS, RUNDUM_ICONS);
  if (!id) return viewRundumKarte();
  if (id === "ganzes") return viewRundumGanzes(sub);
  if (id === "test") return viewRundumTest();
  if (id === "spickzettel") return viewRundumSpick(sub || "begriffe");
  const b = RUNDUM.find((x) => x.id === id);
  if (!b) return viewNotFound();
  return sub === "karten" ? viewRundumDeck(b) : viewRundumBereich(b);
}

function rundumCrumbs(...extra) {
  return [{ label: "Start", href: "#/" }, { label: "Rundum", href: "#/rundum" }, ...extra];
}

function viewRundumKarte() {
  const naechster = rundumVorschlag();
  const gebiete = RUNDUM_GRUPPEN.map((g) => {
    const kacheln = RUNDUM.filter((b) => b.gruppe === g.id)
      .map((b) => {
        const s = rundumStand(b.id);
        return `<a class="module-tile" href="#/rundum/${b.id}" style="--c:${g.color}; --c-soft:${hexToSoft(g.color)};">
          <span class="module-num">${rundumIcon(b.icon)}</span>
          <span class="module-info"><strong>${esc(b.titel)}</strong><span>${esc(b.kurz)}</span><span class="rd-stand is-${s.status}">${esc(s.label)}</span></span>
          <span class="tile-arrow">${icon("arrowRight")}</span>
        </a>`;
      })
      .join("");
    return `<section class="rd-gebiet" id="gebiet-${g.id}" style="--c:${g.color};"><h2>${esc(g.titel)} <small>${esc(g.text)}</small></h2><div class="module-grid">${kacheln}</div></section>`;
  }).join("");

  return {
    title: "Online-Marketing rundum",
    back: "#/",
    crumbs: [{ label: "Start", href: "#/" }, { label: "Online-Marketing rundum" }],
    html: `
      ${pageHead({ eyebrow: "Nachschlagen & auffrischen", title: "Online-Marketing rundum", text: "Alle Bereiche auf einer Karte. Tippe auf ein Gebiet.", color: "#0f766e" })}
      <div class="rd-karte">
        ${rundumRad()}
        <div class="rd-seite">
          <a class="quick" href="#/rundum/ganzes" style="--c:#0f766e;"><span class="quick-icon">${icon("mindmap")}</span><span class="quick-body"><small>Wie alles zusammenarbeitet</small><strong>Das große Ganze</strong></span><span class="tile-arrow">${icon("arrowRight")}</span></a>
          ${
            naechster
              ? `<a class="quick" href="#/rundum/${naechster.id}" style="--c:${rundumGruppe(naechster).color};"><span class="quick-icon">${rundumIcon(naechster.icon)}</span><span class="quick-body"><small>Als Nächstes auffrischen</small><strong>${esc(naechster.titel)}</strong></span><span class="tile-arrow">${icon("arrowRight")}</span></a>`
              : `<div class="empty small">Alles in den letzten ${RUNDUM_FRISCH_TAGE} Tagen aufgefrischt.</div>`
          }
          <a class="quick" href="#/rundum/funnel" style="--c:#2563eb;"><span class="quick-icon">${icon("journey")}</span><span class="quick-body"><small>Der rote Faden durch alle Bereiche</small><strong>Customer Journey &amp; Funnel</strong></span><span class="tile-arrow">${icon("arrowRight")}</span></a>
          <a class="quick" href="#/rundum/spickzettel" style="--c:#0f766e;"><span class="quick-icon">${icon("list")}</span><span class="quick-body"><small>Begriffe, Formeln, Anleitungen</small><strong>Spickzettel</strong></span><span class="tile-arrow">${icon("arrowRight")}</span></a>
          <a class="quick" href="#/rundum/test" style="--c:#7c3aed;"><span class="quick-icon">${icon("award")}</span><span class="quick-body"><small>${rundumTestStand() ? `Zuletzt ${rundumTestStand().richtig} von ${rundumTestStand().gesamt} richtig` : "Alle Bereiche gemischt"}</small><strong>Master-Test</strong></span><span class="tile-arrow">${icon("arrowRight")}</span></a>
        </div>
      </div>
      ${gebiete}`,
    mount(root) {
      root.querySelectorAll("[data-ziel]").forEach((el) => {
        const go = () => root.querySelector(`#${el.dataset.ziel}`).scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        el.addEventListener("click", go);
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go();
          }
        });
      });
    }
  };
}

/* ==========================================================================
   Ein Bereich
   ========================================================================== */

function viewRundumBereich(b) {
  const g = rundumGruppe(b);
  const i = RUNDUM.indexOf(b);
  const prev = RUNDUM[i - 1];
  const next = RUNDUM[i + 1];
  const modul = b.modul && wbModules.find((m) => m.id === b.modul);
  const s = rundumStand(b.id);
  const basis = `#/rundum/${b.id}`;
  const [, , sub, dritter] = currentRoute();
  const bild = sub === "bild" && /^\d+$/.test(dritter || "") && b.bloecke[Number(dritter)] ? Number(dritter) : null;
  const mehr = (rundumThemenHtml(b) + pluginCall("rundum", b).join("")).trim();
  const frischKnopf = (art) => `<button class="btn ${art}" type="button" data-rd-frisch>${icon("check")} Aufgefrischt</button>`;

  const reiter = [
    ["ueberblick", "Überblick", `<h2 class="rd-nur-vorlesen">Überblick</h2>${rundumGrafiken(b.bloecke, basis, bild === null ? 0 : bild)}`],
    ["vorgehen", "So geht’s", `<section class="rd-sec"><h2>${esc(b.vorgehen.titel)}</h2>
        <article class="card"><ol class="rd-nums">${b.vorgehen.schritte.map(([t, d]) => `<li><div><strong>${esc(t)}</strong><span>${esc(d)}</span></div></li>`).join("")}</ol></article></section>`],
    ["begriffe", "Begriffe", `<section class="rd-sec"><h2>Die wichtigsten Begriffe</h2>
        <dl class="card rd-begriffe">${b.begriffe.map(([t, k, bsp]) => `<div><dt>${esc(t)}</dt><dd>${esc(k)}${bsp ? `<em>${esc(bsp)}</em>` : ""}</dd></div>`).join("")}</dl></section>`],
    ["fehler", "Fehler & Check", `<section class="rd-sec"><h2>Typische Fehler</h2>
        <article class="card rd-fehler">${b.fehler.map(([f, r]) => `<div><span class="is-x">${icon("x")}${esc(f)}</span><span class="is-ok">${icon("check")}${esc(r)}</span></div>`).join("")}</article></section>
      <section class="rd-sec" id="rd-check"><h2>Weißt du es noch?</h2>
        <p class="rd-text">Erst im Kopf beantworten, dann antippen.</p>
        <div class="stack">${b.check.map(([q, a]) => `<details class="card hit"><summary><strong>${esc(q)}</strong></summary><p>${esc(a)}</p></details>`).join("")}</div></section>`],
    ["mehr", "Mehr", mehr || `<section class="rd-sec"><h2>Hier geht’s weiter</h2><p class="rd-text">Zu diesem Bereich gibt es noch kein eigenes Thema. Damit kannst du weiterüben:</p><div class="tile-grid">
        ${tile({ href: `${basis}/karten`, title: "Karteikarten", text: "Begriffe und Fragen dieses Bereichs", iconName: "cards", color: g.color })}
        ${tile({ href: "#/rundum/ganzes", title: "Das große Ganze", text: "Wie alle Bereiche zusammenarbeiten", iconName: "mindmap", color: g.color })}
        ${tile({ href: "#/rundum/spickzettel", title: "Spickzettel", text: "Alle Begriffe, Formeln und Anleitungen", iconName: "list", color: g.color })}</div></section>`]
  ];
  const aktiv = sub === "check" ? "fehler" : reiter.some((r) => r[0] === sub) ? sub : "ueberblick";
  const label = aktiv === "ueberblick" ? "" : reiter.find((r) => r[0] === aktiv)[1];

  return {
    title: b.titel,
    lastSub: label ? `Rundum · ${label}` : "Rundum",
    back: "#/rundum",
    crumbs: rundumCrumbs({ label: b.titel }),
    html: `
      <div class="rd" style="--c:${g.color}; --c-soft:${hexToSoft(g.color)};">
      ${pageHead({ eyebrow: g.titel, title: esc(b.titel), text: esc(b.kurz), color: g.color })}
      <p class="rd-merke">${icon("bulb")}<span><strong>Merksatz</strong>${esc(b.merke)}</span></p>
      <div class="rd-status"><span class="rd-stand is-${s.status}" data-rd-stand role="status">${esc(s.label)}</span>${frischKnopf("btn-soft")}</div>
      <div class="rd-reiter-start"></div>
      ${rundumReiterHtml(reiter, aktiv, b.titel)}

      <div class="rd-actions rd-fuss">
        ${frischKnopf("btn-primary")}
        <a class="btn btn-soft" href="${basis}/karten">${icon("cards")} Als Karteikarten</a>
        ${modul ? `<a class="btn btn-ghost" href="#/weiterbildung/modul/${modul.id}/quiz">${icon("quiz")} Quiz zu Modul ${modul.id}</a>` : ""}
      </div>

      <nav class="pager" aria-label="Nachbarbereiche">
        ${prev ? `<a class="pager-link" href="#/rundum/${prev.id}"><small>Vorheriges</small><span>${esc(prev.titel)}</span></a>` : "<span></span>"}
        ${next ? `<a class="pager-link is-next" href="#/rundum/${next.id}"><small>Nächstes</small><span>${esc(next.titel)}</span></a>` : "<span></span>"}
      </nav>
      </div>`,
    mount(root) {
      rundumReiterMount(root, { basis, start: "ueberblick", titel: b.titel, sub: "Rundum" });
      root.querySelectorAll("[data-rd-frisch]").forEach((btn) =>
        btn.addEventListener("click", () => {
          saveJSON(RUNDUM_KEY, { ...loadJSON(RUNDUM_KEY, {}), [b.id]: todayStr() });
          const el = root.querySelector("[data-rd-stand]");
          el.className = "rd-stand is-frisch";
          el.textContent = rundumStand(b.id).label;
          toast(`${b.titel}: aufgefrischt`);
        })
      );
      if (bild !== null) rundumZeigeBild(root, bild);
      else if (sub === "check") rundumSpringe(root.querySelector("#rd-check"));
    }
  };
}

function viewRundumDeck(b) {
  const g = rundumGruppe(b);
  return {
    title: `Karten · ${b.titel}`,
    back: `#/rundum/${b.id}`,
    crumbs: rundumCrumbs({ label: b.titel, href: `#/rundum/${b.id}` }, { label: "Karten" }),
    html: `${pageHead({ eyebrow: b.titel, title: "Karteikarten", text: "Was du hier lernst, kommt danach automatisch in „Heute dran“ wieder.", color: g.color })}<div id="rdDeck"></div>`,
    mount(root) {
      mountDeck(root.querySelector("#rdDeck"), rundumCards(b), { key: `rundum-${b.id}`, color: g.color });
    }
  };
}

/* ==========================================================================
   Spickzettel: alles auf einer Seite, filterbar
   ========================================================================== */

function rundumSpickListe(art) {
  return RUNDUM.map((b) => {
    if (art === "formeln") return [b, b.bloecke.filter((x) => x.art === "formel").flatMap((x) => x.formeln)];
    if (art === "anleitungen") return [b, [[b.vorgehen.titel, b.vorgehen.schritte]]];
    return [b, b.begriffe];
  }).filter(([, l]) => l.length);
}

function rundumSpickHtml(art, query) {
  const terms = foldText(query).split(" ").filter(Boolean);
  const passt = (b, text) => {
    const t = foldText(`${b.titel} ${text}`);
    return terms.every((x) => t.includes(x));
  };
  const html = rundumSpickListe(art)
    .map(([b, liste]) => {
      const g = rundumGruppe(b);
      const treffer = liste.filter((e) => passt(b, e.flat(2).join(" ")));
      if (!treffer.length) return "";
      let inhalt;
      if (art === "formeln") inhalt = RD_BLOCK.formel({ formeln: treffer });
      else if (art === "anleitungen")
        inhalt = treffer
          .map(([t, s]) => `<details class="card hit" ${terms.length ? "open" : ""}><summary><strong>${esc(t)}</strong></summary><ol class="rd-nums">${s.map(([a, d]) => `<li><div><strong>${esc(a)}</strong><span>${esc(d)}</span></div></li>`).join("")}</ol></details>`)
          .join("");
      else inhalt = `<dl class="card rd-begriffe">${treffer.map(([t, k, x]) => `<div><dt>${esc(t)}</dt><dd>${esc(k)}${x ? `<em>${esc(x)}</em>` : ""}</dd></div>`).join("")}</dl>`;
      return `<section class="rd-gebiet rd" style="--c:${g.color};"><h2><a href="#/rundum/${b.id}">${esc(b.titel)}</a></h2>${inhalt}</section>`;
    })
    .join("");
  return html || `<div class="empty small">Nichts gefunden für „${esc(query)}“.</div>`;
}

function viewRundumSpick(art) {
  const arten = [["begriffe", "Begriffe", "book"], ["formeln", "Formeln", "chart"], ["anleitungen", "Anleitungen", "check"]];
  if (!arten.some((a) => a[0] === art)) return viewNotFound();
  const zahl = (a) => rundumSpickListe(a).reduce((s, [, l]) => s + l.length, 0);
  return {
    title: "Spickzettel",
    back: "#/rundum",
    crumbs: rundumCrumbs({ label: "Spickzettel" }),
    html: `
      ${pageHead({ eyebrow: "Online-Marketing rundum", title: "Spickzettel", color: "#0f766e" })}
      <nav class="tabs" style="--c:#0f766e; --c-soft:${hexToSoft("#0f766e")};">${arten.map(([k, l, i]) => `<a class="tab ${k === art ? "is-active" : ""}" href="#/rundum/spickzettel/${k}">${icon(i)}<span>${l}</span><small>${zahl(k)}</small></a>`).join("")}</nav>
      <form class="search-box" role="search" onsubmit="return false;">${icon("search")}<input id="rdFilter" type="search" placeholder="Filtern, z. B. CTA, Keyword, ROAS …" aria-label="Spickzettel filtern" autocomplete="off" /></form>
      <div id="rdListe">${rundumSpickHtml(art, "")}</div>`,
    mount(root) {
      const input = root.querySelector("#rdFilter");
      input.addEventListener("input", () => {
        root.querySelector("#rdListe").innerHTML = rundumSpickHtml(art, input.value.trim());
      });
    }
  };
}

/* Treffer für die App-weite Suche */
function rundumSearchHits(matches) {
  return RUNDUM.flatMap((b) => {
    const hit = (titel, text) => (matches(`${titel} ${text}`) ? [{ b, titel, text }] : []);
    return [
      ...hit(b.titel, `${b.kurz} ${b.merke}`),
      ...hit(b.vorgehen.titel, b.vorgehen.schritte.map((s) => s.join(": ")).join(" · ")),
      ...b.bloecke.flatMap((x) => (matches(x.titel) ? [{ b, titel: x.titel, text: x.text || "Grafik oder Tabelle im Überblick." }] : [])),
      ...b.begriffe.flatMap(([t, k, e]) => hit(t, `${k}${e ? ` ${e}` : ""}`))
    ];
  });
}
