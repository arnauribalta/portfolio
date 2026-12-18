import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import { LANGS, parsePath, routePath } from "./src/lib/i18n.ts";

const SITE = "https://arnauribaltamarot.com";

export default defineConfig({
  site: SITE,
  i18n: {
    defaultLocale: "es",
    locales: ["es", "ca", "en"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    // Cada URL lleva sus equivalentes en los tres idiomas (los slugs cambian según el idioma)
    sitemap({
      serialize(item) {
        const parsed = parsePath(new URL(item.url).pathname);
        if (parsed) item.links = LANGS.map((lang) => ({ lang, url: SITE + routePath(parsed.route, lang) }));
        return item;
      },
    }),
  ],
  server: { port: 3001 },
  devToolbar: { enabled: false },
});
