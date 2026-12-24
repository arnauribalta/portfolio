// Datos estructurados (schema.org) que comparten varias páginas. La persona y el negocio tienen un
// @id fijo: cualquier página puede enlazarlos y todas hablan de la misma entidad.
import { getImage } from "astro:assets";
import { getSection, getServices, getZones, site, skills } from "./content";
import { getAsset } from "./images";
import { LANGS, routePath, t, type Lang } from "./i18n";

const { siteUrl } = site.meta;

export const PERSON_ID = `${siteUrl}/#person`;
export const BUSINESS_ID = `${siteUrl}/#negocio`;

export const absUrl = (path: string): string => new URL(path, siteUrl).href;

const { person } = site;
const [locality = "", region = ""] = t(person.location, "es").split(",").map((s) => s.trim());
const address = {
  "@type": "PostalAddress",
  addressLocality: locality,
  addressRegion: region,
  postalCode: person.postalCode,
  addressCountry: "ES",
};
const contactPoint = {
  email: `mailto:${person.email}`,
  ...(person.phone.visible ? { telephone: person.phone.href.replace(/^tel:/, "") } : {}),
};

/** Nombre del sitio en los resultados de Google, que lo lee en la portada. */
export function websiteNode() {
  return { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: person.fullName, url: absUrl("/") };
}

/** `full`: también estudios y competencias, que solo se leen en la página «Sobre mí». */
export async function personNode(lang: Lang, full = false) {
  const portrait = getAsset(site.hero.portrait.src);
  const image = portrait && (await getImage({ src: portrait, width: Math.min(800, portrait.width), format: "webp" }));
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: person.fullName,
    url: absUrl(routePath({ name: "home" }, lang)),
    jobTitle: t(person.jobTitle, lang),
    ...contactPoint,
    address,
    knowsLanguage: [...LANGS],
    sameAs: person.links.filter((l) => l.visible && /^https?:/.test(l.url)).map((l) => l.url),
    ...(image ? { image: absUrl(image.src) } : {}),
    ...(full
      ? {
          alumniOf: person.alumniOf.map((name) => ({ "@type": "CollegeOrUniversity", name })),
          knowsAbout: skills.grupos.flatMap(({ items }) => items.map((item) => t(item, lang))),
        }
      : {}),
  };
}

/** La actividad como negocio local: zonas donde trabaja y catálogo de servicios. */
export function businessNode(lang: Lang) {
  return {
    "@type": "LocalBusiness",
    "@id": BUSINESS_ID,
    name: person.fullName,
    url: absUrl(routePath({ name: "home" }, lang)),
    image: absUrl(t(site.meta.ogImage, lang)),
    description: t(person.businessDescription, lang),
    founder: { "@id": PERSON_ID },
    ...contactPoint,
    address,
    areaServed: getZones().flatMap((zone) => (zone.area ? [{ "@type": zone.area.tipo, name: zone.area.nombre }] : [])),
    knowsLanguage: [...LANGS],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: t(site.services.servicesTitle, lang),
      itemListElement: getServices().map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: t(service.nombre, lang),
          url: absUrl(routePath({ name: "service", id: service.id }, lang)),
        },
      })),
    },
  };
}

/** Miga de pan: `path` es la ruta de la página («/servicios/diseno-web/»). */
export type Crumb = { name: string; path: string };

export const homeCrumb = (lang: Lang): Crumb => ({
  name: t(getSection("inicio").dot, lang),
  path: routePath({ name: "home" }, lang),
});

export function breadcrumbNode(crumbs: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: absUrl(crumb.path),
    })),
  };
}
