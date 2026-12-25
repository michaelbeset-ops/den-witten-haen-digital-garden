// Na `vite build`: maak per pagina een eigen HTML-bestand (dist/menu.html enz.).
//
// GitHub Pages kent geen client-side routes. Zonder deze bestanden valt elke
// subpagina terug op 404.html: de bezoeker ziet de pagina wel, maar Google
// krijgt een 404-status, en alle pagina's hebben dezelfde titel en een
// canonical naar de homepage. GitHub Pages serveert /menu direct uit menu.html
// (status 200, zonder doorverwijzing).
import { readFileSync, writeFileSync } from "node:fs";

const SITE = "https://denwittenhaen.com";
const DIST = new URL("../dist/", import.meta.url);

const routes = {
  menu: {
    title: "Menu | Den Witten Haen, lunchroom in Dordrecht",
    description:
      "Bekijk het menu van Den Witten Haen: koffie, lunch, tosti's, high tea en groepslunches in het historische centrum van Dordrecht.",
  },
  reserveren: {
    title: "Reserveren | Den Witten Haen, Dordrecht",
    description:
      "Reserveer online een tafel voor lunch of high tea bij Den Witten Haen in Dordrecht. Direct bevestiging per e-mail.",
  },
  groepen: {
    title: "Groepen & Vergaderen | Den Witten Haen, Dordrecht",
    description:
      "Groepslunch, feest of vergadering in een monumentaal pand in Dordrecht. Zalen en arrangementen bij Den Witten Haen.",
  },
  locaties: {
    title: "Locatie | Den Witten Haen, Dordrecht",
    description:
      "Den Witten Haen ligt aan de Groenmarkt in het historische centrum van Dordrecht, met een verborgen stadstuin. Route en openingstijden.",
  },
  team: {
    title: "Ons Team | Den Witten Haen, Dordrecht",
    description:
      "Maak kennis met het team van Den Witten Haen, een inclusieve lunchroom in Dordrecht en onderdeel van Philadelphia.",
  },
  privacy: {
    title: "Privacybeleid | Den Witten Haen",
    description: "Hoe Den Witten Haen omgaat met uw persoonsgegevens.",
  },
  cookies: {
    title: "Cookiebeleid | Den Witten Haen",
    description: "Den Witten Haen gebruikt alleen functionele cookies.",
  },
  annuleren: {
    title: "Reservering annuleren | Den Witten Haen",
    description: "Annuleer uw reservering bij Den Witten Haen.",
    noindex: true,
  },
};

const base = readFileSync(new URL("index.html", DIST), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function replaceOnce(html, pattern, replacement, what, route) {
  if (!pattern.test(html)) throw new Error(`prerender-routes: ${what} niet gevonden in index.html (route ${route})`);
  return html.replace(pattern, replacement);
}

for (const [route, meta] of Object.entries(routes)) {
  const url = `${SITE}/${route}`;
  let html = base;
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`, "<title>", route);
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`, "canonical", route);
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`, "og:url", route);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(meta.description)}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(meta.title)}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(meta.description)}" />`);
  if (meta.noindex) html = html.replace("</head>", `    <meta name="robots" content="noindex" />\n  </head>`);
  writeFileSync(new URL(`${route}.html`, DIST), html);
}

console.log(`prerender-routes: ${Object.keys(routes).length} pagina's geschreven`);
