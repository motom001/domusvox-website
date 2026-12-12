// Builds www.domusvox.de into site/: the start page and the demo overview, in English (/) and
// German (/de/). Plain HTML and CSS, no framework. The look comes from @basis-app/ui.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { impressumBody, privacyBody } from "./legal.mjs";
import { links, texts } from "./texts.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const SITE = "https://www.domusvox.de";
const { APP, REGISTRY, SOURCE } = links;

/** Escapes text for HTML. Every text from texts.mjs passes through here. */
export function e(text) {
  return String(text).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
}

const ARROW =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/** The package previews on the start page, from the model gallery of the registry. */
const PREVIEWS = [
  "furniture_home-corner_sofa_left",
  "furniture_home-rocking_chair",
  "electrical-chandelier",
  "furniture_home-wood_stove",
  "building_services-heat_pump_outdoor",
  "garden-carport",
  "solar-solar_module",
  "workshop-air_compressor",
];

const SUBPAGES = ["demo", "compare"];
const svg = (inner) =>
  `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">${inner}</svg>`;
const MARKS = {
  yes: svg(
    '<path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  partly: svg(
    '<circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor"/>',
  ),
  no: svg('<path d="M4 8h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
};

/** One cell of the comparison: a mark with its word for screen readers, and a short note. */
function mark(c, [value, note]) {
  return `<td class="site-mark site-mark--${value}"><span class="site-mark__icon">${MARKS[value]}</span><span class="site-sr">${e(c.legend[value])}${note ? ":" : ""}</span>${note ? ` ${e(note)}` : ""}</td>`;
}

function compareTable(c, rows, { caption, id }) {
  const head = `<thead><tr><th scope="col">${e(c.feature)}</th>${c.columns
    .map(
      ([name, what], i) =>
        `<th scope="col"${i === 2 ? ' class="site-ours"' : ""}>${e(name)}<span>${e(what)}</span></th>`,
    )
    .join("")}</tr></thead>`;
  // Each group is a tbody of its own, so its heading names the rows below it.
  const body = rows
    .map((row, i) =>
      row.group !== undefined
        ? `${i ? "</tbody><tbody>" : ""}<tr class="site-compare__group"><th scope="rowgroup" colspan="4">${e(row.group)}</th></tr>`
        : `<tr><th scope="row">${e(row[0])}</th>${row
            .slice(1)
            .map((cell) => mark(c, cell))
            .join("")}</tr>`,
    )
    .join("");
  return `<div class="site-compare" role="region" aria-labelledby="${id}" tabindex="0"><table><caption class="site-sr" id="${id}">${e(caption)}</caption>${head}<tbody>${body}</tbody></table></div>`;
}

function img(name, alt, attrs = "") {
  return `<img src="/assets/img/${name}.webp" alt="${e(alt)}" loading="lazy" decoding="async" ${attrs}>`;
}

function header(t, current, deep) {
  const nav = [
    ["features", `${t.root}#features`],
    ["demo", `${t.root}demo/`],
    ["compare", `${t.root}compare/`],
    ["packages", t.registry],
    ["manual", t.help],
    ["source", SOURCE],
  ]
    .map(
      ([key, href]) =>
        `<a href="${href}"${key === current ? ' aria-current="page"' : ""}>${e(t.nav[key])}</a>`,
    )
    .join("");
  return `<a class="ba-site-skip" href="#main">${e(t.skip)}</a>
<header class="ba-site-header${deep ? " ba-site-header--deep" : ""}">
<div class="ba-site-wrap ba-site-header__bar">
<a class="ba-site-brand" href="${t.root}"><img src="/assets/logo.svg" alt="" width="32" height="32">DomusVox</a>
<nav class="ba-site-nav" aria-label="${e(t.nav.label)}">${nav}</nav>
<div class="ba-site-header__end">
<a href="${otherPath(t, current)}" hreflang="${t.other}" lang="${t.other}" aria-label="${e(t.otherName)}">${t.otherShort}</a>
<a class="ba-site-button ba-site-button--primary ba-site-button--small" href="${APP}/">${e(t.openDemo)}</a>
</div>
</div>
</header>`;
}

function otherPath(t, page) {
  const o = texts[t.other];
  return SUBPAGES.includes(page) ? `${o.root}${page}/` : o.root;
}

function footer(t) {
  const f = t.footer;
  const col = (title, items) =>
    `<div><h2>${e(title)}</h2><ul>${items.map(([text, href]) => `<li><a href="${href}">${e(text)}</a></li>`).join("")}</ul></div>`;
  const help = t.help;
  return `<footer class="ba-site-footer">
<div class="ba-site-wrap">
<div class="ba-site-stack" style="gap: 12px"><a class="ba-site-brand" href="${t.root}"><img src="/assets/logo.svg" alt="" width="28" height="28">DomusVox</a><p style="margin: 0; max-width: 280px; font-size: 0.875rem">${e(f.claim)}</p></div>
${col(f.product, [
  [t.nav.features, `${t.root}#features`],
  [t.nav.demo, `${t.root}demo/`],
  [t.nav.packages, t.registry],
  [f.install, `${help}guides/install-nas/`],
])}
${col(f.join, [
  [t.nav.source, SOURCE],
  [f.contribute, "https://github.com/motom001/domusvox-registry#adding-a-package"],
  [f.report, `${SOURCE}/issues`],
  [f.roadmap, `${SOURCE}/milestones`],
])}
${col(f.know, [
  [t.nav.manual, help],
  [f.concept, `${help}concept/01-overview/`],
  [f.legal, "/impressum/"],
  [f.privacy, "/datenschutz/"],
])}
</div>
</footer>`;
}

function page(t, { path, current, title, description, body, deep = false }) {
  const alt = texts[t.other];
  const otherHref = SITE + (SUBPAGES.includes(current) ? `${alt.root}${current}/` : alt.root);
  return `<!doctype html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(title)}</title>
<meta name="description" content="${e(description)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" hreflang="${t.lang}" href="${SITE}${path}">
<link rel="alternate" hreflang="${t.other}" href="${otherHref}">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(description)}">
<meta property="og:image" content="${SITE}/assets/img/house-3d.webp">
<link rel="stylesheet" href="/assets/ui/tokens.css">
<link rel="stylesheet" href="/assets/ui/web.css">
<link rel="stylesheet" href="/assets/site.css">
</head>
<body class="ba-site">
${header(t, current, deep)}
<main id="main">
${body}
</main>
${footer(t)}
</body>
</html>
`;
}

function homePage(t) {
  const h = t.home;
  const facts = h.facts
    .map(([n, text]) => `<div><strong>${e(n)}</strong><span>${e(text)}</span></div>`)
    .join("");
  const people = h.people
    .map(
      ([
        name,
        role,
        quote,
        answer,
      ]) => `<article class="ba-site-card ba-site-persona ba-site-stack" style="gap: 12px">
<div class="ba-site-persona__who"><span class="ba-site-persona__letter" aria-hidden="true">${e(name[0])}</span><div><strong>${e(name)}</strong><br><span class="ba-site-muted">${e(role)}</span></div></div>
<p class="ba-site-persona__quote">${t.lang === "de" ? "„" : "“"}${e(quote)}${t.lang === "de" ? "“" : "”"}</p>
<p class="ba-site-muted" style="margin: 0">${e(answer)}</p>
</article>`,
    )
    .join("");
  const rows = h.rows
    .map((r, i) => {
      const picture = r.phone
        ? `<div class="site-phone-stage">${img(r.img, r.alt, 'width="412" height="839"')}</div>`
        : img(r.img, r.alt, 'class="ba-site-shot" width="1400" height="875"');
      return `<section class="ba-site-split${i % 2 ? " ba-site-split--flip" : ""}" id="${r.id}" aria-labelledby="${r.id}-title">
<div class="ba-site-stack">
<div class="ba-site-kicker">${e(r.over)}</div>
<h2 class="ba-site-h2" id="${r.id}-title">${e(r.title)}</h2>
<p class="ba-site-lead">${e(r.text)}</p>
<ul class="ba-site-checks">${r.checks.map((c) => `<li>${e(c)}</li>`).join("")}</ul>
<p style="margin: 0"><a class="site-more" href="${r.demo}">${e(h.showInDemo)} ${ARROW}</a></p>
</div>
<div>${picture}</div>
</section>`;
    })
    .join("\n");
  const previews = PREVIEWS.map(
    (p) =>
      `<img class="ba-site-preview" src="${REGISTRY}/gallery/previews/${p}.png" alt="" loading="lazy" width="240" height="240">`,
  ).join("");
  const body = `<section class="ba-site-band ba-site-band--deep ba-site-on-deep site-hero">
<div class="ba-site-wrap ba-site-split">
<div class="ba-site-stack">
<div class="site-over">${e(h.over)}</div>
<h1 class="ba-site-title">${e(h.claim)}</h1>
<p class="ba-site-lead">${e(h.lead)}</p>
<div class="ba-site-buttons"><a class="ba-site-button ba-site-button--primary" href="${APP}/house-3d.html">${e(h.cta)} ${ARROW}</a><a class="ba-site-button" href="${SOURCE}">${e(h.ctaSource)}</a></div>
</div>
<figure class="site-night">
${img("house-at-night", h.nightAlt, 'width="768" height="608" fetchpriority="high" loading="eager"')}
<figcaption><strong>${e(h.night)}</strong><br>${e(h.nightText)}</figcaption>
</figure>
</div>
</section>
<div class="ba-site-band--surface"><div class="ba-site-wrap ba-site-facts">${facts}</div></div>
<section class="ba-site-band" id="features" aria-labelledby="people-title">
<div class="ba-site-wrap ba-site-stack" style="gap: 32px">
<div class="ba-site-stack" style="gap: 12px"><h2 class="ba-site-h2" id="people-title">${e(h.peopleTitle)}</h2><p class="ba-site-lead">${e(h.peopleLead)}</p></div>
<div class="ba-site-grid" style="--ba-site-min: 240px">${people}</div>
</div>
</section>
<div class="ba-site-wrap site-rows">${rows}</div>
<section class="ba-site-band ba-site-band--surface" aria-labelledby="compare-title">
<div class="ba-site-wrap ba-site-stack" style="gap: 24px">
<div class="ba-site-stack" style="gap: 12px"><h2 class="ba-site-h2" id="compare-title">${e(t.compare.teaserTitle)}</h2><p class="ba-site-lead">${e(t.compare.teaserLead)}</p></div>
${compareTable(
  t.compare,
  t.compare.teaser.map(([g, r]) => t.compare.groups[g][1][r]),
  { caption: t.compare.teaserTitle, id: "compare-teaser" },
)}
<p style="margin: 0"><a class="site-more" href="${t.root}compare/">${e(t.compare.teaserCta)} ${ARROW}</a></p>
</div>
</section>
<section class="ba-site-band ba-site-band--deep ba-site-on-deep" aria-labelledby="packages-title">
<div class="ba-site-wrap ba-site-split">
<div class="ba-site-stack"><h2 class="ba-site-h2" id="packages-title">${e(h.packagesTitle)}</h2><p class="ba-site-lead">${e(h.packagesLead)}</p><div class="ba-site-buttons"><a class="ba-site-button ba-site-button--primary" href="${t.registry}">${e(h.packagesCta)} ${ARROW}</a></div></div>
<div class="site-previews">${previews}</div>
</div>
</section>
<section class="ba-site-band" aria-labelledby="try-title">
<div class="ba-site-wrap ba-site-stack" style="align-items: center; text-align: center">
<h2 class="ba-site-h2" id="try-title">${e(h.tryTitle)}</h2>
<p class="ba-site-lead">${e(h.tryLead)}</p>
<div class="ba-site-buttons" style="justify-content: center"><a class="ba-site-button ba-site-button--primary" href="${APP}/">${e(h.tryCta)} ${ARROW}</a><a class="ba-site-button" href="${t.root}demo/">${e(h.tryWhat)}</a></div>
</div>
</section>`;
  return page(t, {
    path: t.root,
    current: "",
    title: h.title,
    description: h.description,
    body,
    deep: true,
  });
}

function demoPage(t) {
  const d = t.demo;
  const paths = d.paths
    .map(
      (
        [title, minutes, steps, href],
        i,
      ) => `<article class="ba-site-card ba-site-persona ba-site-stack" style="gap: 12px">
<div style="display: flex; justify-content: space-between; align-items: center"><span class="site-step" aria-hidden="true">${i + 1}</span><span class="ba-site-chip">${minutes} ${e(d.minutes)}</span></div>
<h3 class="ba-site-h3">${e(title)}</h3>
<ol class="ba-site-muted" style="margin: 0; padding-left: 20px">${steps.map((s) => `<li>${e(s)}</li>`).join("")}</ol>
<div style="margin-top: auto"><a class="ba-site-button ba-site-button--small" href="${href}">${e(d.start)} ${ARROW}</a></div>
</article>`,
    )
    .join("");
  const groups = d.groups
    .map(
      ([
        title,
        cards,
      ]) => `<section class="ba-site-stack" style="gap: 16px" aria-label="${e(title)}">
<h3 class="ba-site-h3" style="font-size: 1.375rem">${e(title)}</h3>
<div class="ba-site-grid">${cards
        .map(
          ([pic, name, text, path]) => `<a class="ba-site-card" href="${APP}${path}">
${img(pic, "", 'class="ba-site-card__media" width="1400" height="875"')}
<div class="ba-site-card__body"><strong style="font-size: 1.0625rem">${e(name)}</strong><p>${e(text)}</p><code class="ba-site-code">app.domusvox.de${e(path)}</code></div>
</a>`,
        )
        .join("")}</div>
</section>`,
    )
    .join("\n");
  const body = `<section class="ba-site-band ba-site-band--surface">
<div class="ba-site-wrap ba-site-split">
<div class="ba-site-stack">
<h1 class="ba-site-title">${e(d.heading)}</h1>
<p class="ba-site-lead">${e(d.lead)}</p>
<div class="ba-site-buttons"><a class="ba-site-button ba-site-button--primary" href="${APP}/">${e(d.open)} ${ARROW}</a><a class="ba-site-button" href="${APP}/?demo=still">${e(d.still)}</a></div>
</div>
<div>${img("house-3d", d.img, 'class="ba-site-shot" width="1400" height="876" fetchpriority="high" loading="eager"')}</div>
</div>
</section>
<section class="ba-site-band" aria-labelledby="paths-title" style="padding-bottom: 24px">
<div class="ba-site-wrap ba-site-stack">
<div class="ba-site-stack" style="gap: 8px"><h2 class="ba-site-h2" id="paths-title">${e(d.pathsTitle)}</h2><p class="ba-site-lead">${e(d.pathsLead)}</p></div>
<div class="ba-site-grid">${paths}</div>
</div>
</section>
<section class="ba-site-band" aria-labelledby="views-title">
<div class="ba-site-wrap ba-site-stack" style="gap: 40px">
<div class="ba-site-stack" style="gap: 8px"><h2 class="ba-site-h2" id="views-title">${e(d.viewsTitle)}</h2><p class="ba-site-lead">${e(d.viewsLead)}</p></div>
${groups}
<div class="site-home-note">
<div><strong>${e(d.homeTitle)}</strong><p>${e(d.homeText)}</p></div>
<a class="ba-site-button ba-site-button--primary" href="${t.help}guides/install-nas/">${e(d.homeCta)} ${ARROW}</a>
</div>
</div>
</section>`;
  return page(t, {
    path: `${t.root}demo/`,
    current: "demo",
    title: d.title,
    description: d.description,
    body,
  });
}

function comparePage(t) {
  const c = t.compare;
  const rows = c.groups.flatMap(([group, list]) => [{ group }, ...list]);
  const body = `<section class="ba-site-band"><div class="ba-site-wrap ba-site-stack" style="gap: 24px">
<div class="ba-site-stack" style="gap: 12px"><h1 class="ba-site-title">${e(c.heading)}</h1><p class="ba-site-lead">${e(c.lead)}</p><p class="ba-site-muted site-legend">${["yes", "partly", "no"].map((v) => `<span class="site-mark site-mark--${v}"><span class="site-mark__icon">${MARKS[v]}</span>${e(v === "partly" ? c.partlyHint : c.legend[v])}</span>`).join("")}</p></div>
<figure class="site-compare-shot">${img("fuse-box-compare", c.img, 'class="ba-site-shot" width="1400" height="875"')}<figcaption class="ba-site-muted">${e(c.caption)}</figcaption></figure>
${compareTable(c, rows, { caption: c.heading, id: "compare-all" })}
<p class="ba-site-muted" style="margin: 0; max-width: 760px">${e(c.note)}</p>
<div class="ba-site-buttons"><a class="ba-site-button ba-site-button--primary" href="${APP}/">${e(c.tryCta)} ${ARROW}</a><a class="ba-site-button" href="${t.root}demo/">${e(t.nav.demo)}</a></div>
</div></section>`;
  return page(t, {
    path: `${t.root}compare/`,
    current: "compare",
    title: c.title,
    description: c.description,
    body,
  });
}

// German pages with an English section: the German text is the binding one.
function legalPage(path, title, body) {
  const t = texts.de;
  return page(t, {
    path,
    current: "",
    title: `${title} · DomusVox`,
    description: title,
    body: `<section class="ba-site-band"><div class="ba-site-wrap site-legal">${body}</div></section>`,
  });
}

function notFoundPage() {
  const t = texts.en;
  const n = t.notFound;
  const body = `<section class="ba-site-band"><div class="ba-site-wrap ba-site-stack"><h1 class="ba-site-title">${e(n.title)}</h1><p class="ba-site-lead">${e(n.text)}</p><p lang="de" class="ba-site-lead">${e(texts.de.notFound.text)}</p><div class="ba-site-buttons"><a class="ba-site-button ba-site-button--primary" href="/">${e(n.back)}</a><a class="ba-site-button" href="/de/" lang="de">${e(texts.de.notFound.back)}</a></div></div></section>`;
  return page(t, { path: "/404.html", current: "", title: n.title, description: n.text, body });
}

export function build(out = join(root, "site")) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const files = {};
  for (const t of Object.values(texts)) {
    files[join(t.root, "index.html")] = homePage(t);
    files[join(t.root, "demo", "index.html")] = demoPage(t);
    files[join(t.root, "compare", "index.html")] = comparePage(t);
  }
  files["/impressum/index.html"] = legalPage("/impressum/", "Impressum", impressumBody());
  files["/datenschutz/index.html"] = legalPage("/datenschutz/", "Datenschutz", privacyBody());
  files["/404.html"] = notFoundPage();
  for (const [path, html] of Object.entries(files)) {
    mkdirSync(dirname(join(out, path)), { recursive: true });
    writeFileSync(join(out, path), html);
  }
  cpSync(join(root, "assets"), join(out, "assets"), { recursive: true });
  const ui = dirname(require.resolve("@basis-app/ui/tokens.css"));
  mkdirSync(join(out, "assets", "ui"), { recursive: true });
  cpSync(join(ui, "tokens.css"), join(out, "assets", "ui", "tokens.css"));
  cpSync(require.resolve("@basis-app/ui/web.css"), join(out, "assets", "ui", "web.css"));
  writeFileSync(join(out, "CNAME"), "www.domusvox.de\n");
  writeFileSync(join(out, ".nojekyll"), "");
  writeFileSync(join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  const urls = Object.keys(files)
    .filter((p) => p.endsWith("index.html"))
    .map((p) => `<url><loc>${SITE}${p.replace(/index\.html$/, "")}</loc></url>`)
    .join("");
  writeFileSync(
    join(out, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
  );
  return Object.keys(files);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pages = build();
  console.log(`Built ${pages.length} pages into site/`);
}
