// Fecha del último cambio real de cada página, para el <lastmod> del sitemap.
//
// src/data/lastmod.json guarda, por ruta, la huella del contenido y el día en que cambió. Lo escribe el
// build en local, solo para las páginas que han cambiado, y se sube con el commit.
// En Vercel únicamente se lee: si el contenido de una página no coincide con su huella, la página sale sin
// fecha. Nunca se usa la fecha del build para una página que no ha cambiado.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

const FILE = "src/data/lastmod.json";
const PUBLISHED = "origin/main";

type Entries = Record<string, { fecha: string; huella: string }>;

/** Huella del contenido: título, descripción, datos estructurados y, dentro de <main>, los textos, los
    enlaces y las imágenes. */
export function fingerprint(html: string): string {
  const pick = (pattern: RegExp) => pattern.exec(html)?.[1] ?? "";
  // De una imagen cuentan el nombre y la huella del archivo original, no el tamaño que genera el build. En
  // los SVG, solo el nombre: su huella depende de los finales de línea.
  const original = (value: string) =>
    value.replace(/^\/_astro\/([^.]+)(\.[\w-]{8}).*$/, (_, name, hash) => (value.endsWith(".svg") ? name : name + hash));
  const attributes = (tag: string) => [...tag.matchAll(/\s(?:href|alt|src)="([^"]*)"/g)].map(([, value]) => original(value));
  const main = pick(/<main\b[^>]*>([\s\S]*)<\/main>/)
    .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/g, "")
    .replace(/<[^>]*>/g, (tag) => ` ${attributes(tag).join(" ")} `);
  const data = pick(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/).replace(/\/_astro\/[^"]+/g, original);
  const content = [pick(/<title>([\s\S]*?)<\/title>/), pick(/<meta name="description" content="([^"]*)"/), data, main];
  return createHash("sha256").update(content.join("\n").replace(/\s+/g, " ").trim()).digest("hex").slice(0, 16);
}

/** Integración de Astro: rellena `dates` (ruta → «AAAA-MM-DD»). Debe ir antes que la del sitemap. */
export function lastmod(dates: Map<string, string>): AstroIntegration {
  let root: URL;
  return {
    name: "lastmod",
    hooks: {
      "astro:config:done": ({ config }) => {
        root = config.root;
      },
      "astro:build:done": ({ dir, pages, logger }) => {
        const file = new URL(FILE, root);
        const saved: Entries = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
        const readOnly = Boolean(process.env.CI || process.env.VERCEL);
        // En local manda lo publicado: la fecha de una página que ha cambiado es la del último build antes
        // de publicarla y, si se deshace el cambio, recupera la que tenía
        const reference = (readOnly ? undefined : publishedEntries(root)) ?? saved;
        const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid" }).format(new Date());

        const entries: Entries = {};
        const changed: string[] = [];
        for (const path of pages.map(({ pathname }) => `/${pathname}`).sort()) {
          const page = new URL(`.${path}index.html`, dir);
          if (!existsSync(page)) continue; // 404.html, que no va en el sitemap
          const huella = fingerprint(readFileSync(page, "utf8"));
          const known = reference[path];
          if (known?.huella === huella) entries[path] = known;
          else {
            changed.push(path);
            if (!readOnly) entries[path] = { fecha: today, huella };
          }
          if (entries[path]) dates.set(path, entries[path].fecha);
        }

        if (readOnly) {
          if (changed.length) logger.warn(`Sin lastmod, porque ${FILE} no está al día: ${changed.join(", ")}`);
          return;
        }
        if (changed.length) logger.info(`Páginas con contenido nuevo: ${changed.join(", ")}`);
        const json = (value: Entries) => `${JSON.stringify(value, null, 2)}\n`;
        if (json(entries) !== json(saved)) writeFileSync(file, json(entries));
      },
    },
  };
}

/** Las fechas de la web publicada; nada sin git o si la rama publicada aún no tiene el archivo. */
function publishedEntries(root: URL): Entries | undefined {
  try {
    const args = ["show", `${PUBLISHED}:${FILE}`];
    return JSON.parse(execFileSync("git", args, { cwd: fileURLToPath(root), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }));
  } catch {
    return undefined;
  }
}
