import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { LANGS, parsePath, routePath } from "./src/lib/i18n.ts";
import { lastmod } from "./src/lib/lastmod.ts";

const SITE = "https://arnauribaltamarot.com";
const lastmodDates = new Map();

export default defineConfig({
  site: SITE,
  prerenderConflictBehavior: "error", // dos páginas con la misma ruta detienen el build
  i18n: {
    defaultLocale: "es",
    locales: ["es", "ca", "en"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    lastmod(lastmodDates), // antes que el sitemap, que usa sus fechas
    // Cada URL lleva la fecha de su último cambio y sus equivalentes en los tres idiomas (los slugs
    // cambian según el idioma)
    sitemap({
      serialize(item) {
        const { pathname } = new URL(item.url);
        const parsed = parsePath(pathname);
        if (parsed) item.links = LANGS.map((lang) => ({ lang, url: SITE + routePath(parsed.route, lang) }));
        const date = lastmodDates.get(pathname);
        if (date) item.lastmod = date;
        return item;
      },
    }),
  ],
  server: { port: 3001 },
  devToolbar: { enabled: false },
});
