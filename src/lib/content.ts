// Carga y valida los JSON de src/data. Si alguno no cumple el esquema, el build falla
// con un mensaje que indica el archivo y el campo.
import { z } from "astro/zod";
import { LANGS } from "./i18n";
import siteJson from "../data/site.json";
import experienceJson from "../data/experience.json";
import projectsJson from "../data/projects.json";
import educationJson from "../data/education.json";
import skillsJson from "../data/skills.json";
import servicesJson from "../data/services.json";
import landingsJson from "../data/landings.json";

// ───────────── Esquemas

/** Texto en los tres idiomas. `""` en un campo opcional oculta su bloque. */
const L = z.strictObject({ es: z.string(), ca: z.string(), en: z.string() });
/** Título en dos tonos: ["Primera", "segunda"] o ["Todo"]. */
const TitleParts = z.array(z.string().min(1)).min(1).max(2);
const LTitle = z.strictObject({ es: TitleParts, ca: TitleParts, en: TitleParts });
const Slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "debe ir en kebab-case");
/** Ruta relativa a src/assets (la imagen puede no existir todavía). */
const AssetPath = z.string().min(1);
// video: ruta en public/ ("/video/x.mp4"); src es entonces su portada
const VideoPath = z.string().regex(/^\/video\/[a-z0-9-]+\.mp4$/);
const ImageRef = z.strictObject({ src: AssetPath, alt: L, video: VideoPath.optional() });

const SiteSchema = z.strictObject({
  // gtm: contenedor de Google Tag Manager; ga4: ID de medición de Google Analytics 4 (ambos opcionales)
  meta: z.strictObject({
    siteUrl: z.url(),
    title: L,
    description: L,
    ogImage: L,
    gtm: z.string().regex(/^GTM-[A-Z0-9]+$/).optional(),
    ga4: z.string().regex(/^G-[A-Z0-9]+$/).optional(),
  }),
  person: z.strictObject({
    // businessDescription: qué se ofrece y dónde (datos estructurados del negocio)
    businessDescription: L,
    postalCode: z.string().regex(/^\d{5}$/),
    fullName: z.string().min(1),
    displayName: TitleParts,
    jobTitle: L,
    location: L,
    email: z.email(),
    phone: z.strictObject({ value: z.string(), href: z.string(), visible: z.boolean() }),
    links: z.array(
      z.strictObject({ id: z.string(), label: z.string(), url: z.string(), visible: z.boolean() }),
    ),
    alumniOf: z.array(z.string()),
  }),
  nav: z.strictObject({
    // page: lleva a una página propia; sin ella, a la sección `id` de la portada
    items: z.array(z.strictObject({ id: z.string(), page: z.enum(["about"]).optional(), label: L })),
    cta: z.strictObject({ id: z.string(), label: L }),
    menu: L,
    close: L,
    skip: L,
    langSwitch: L,
    sections: L,
    breadcrumb: L,
  }),
  sections: z.array(z.strictObject({ id: z.string(), dot: L, title: LTitle.optional() })),
  hero: z.strictObject({
    subtitle: L,
    status: z.strictObject({ visible: z.boolean(), text: L }),
    scrollHint: L,
    portrait: ImageRef,
  }),
  // short y cta: resumen de la portada; el resto, en la página «Sobre mí» (page: metadatos y H1)
  about: z.strictObject({
    short: L,
    cta: L,
    page: z.strictObject({ title: L, description: L, heading: LTitle }),
    photo: z.strictObject({ src: AssetPath, cutout: AssetPath.nullable().optional(), alt: L }),
    paragraphs: z.array(L),
    figures: z.array(z.strictObject({ value: L, label: L })),
    badges: z.array(L),
  }),
  experience: z.strictObject({
    intro: L,
    projectLink: L,
    // credito: autoría y licencia de las fotos que no son de Arnau (obligatorio con CC BY)
    photos: z.array(
      z.strictObject({ src: AssetPath, caption: L, video: VideoPath.optional(), credito: z.strictObject({ texto: L, url: z.url() }).optional() }),
    ),
  }),
  projects: z.strictObject({ intro: L, cta: L }),
  // Sección «Servicios» de la portada y textos fijos de las páginas de servicio, de zona y de lugar
  services: z.strictObject({
    intro: L,
    cta: L,
    zonesTitle: L,
    // landingsTitle: páginas por lugar de un servicio; relatedPagesTitle: enlaces de una página por lugar
    landingsTitle: L,
    relatedPagesTitle: L,
    processTitle: L,
    faqTitle: L,
    labels: z.strictObject({ service: L, zone: L }),
    includesTitle: L,
    landingIncludesTitle: L,
    servicesTitle: L,
    projectsTitle: L,
    relatedTitle: L,
    ctaButton: L,
  }),
  zones: z.strictObject({ intro: L }),
  skills: z.strictObject({ intro: L, stackTitle: L, languagesTitle: L }),
  education: z.strictObject({ intro: L, othersTitle: L, academicTitle: L, pdfCta: L }),
  contact: z.strictObject({
    intro: L,
    endpoint: z.url(),
    subject: L,
    fields: z.strictObject({ name: L, email: L, reason: L, message: L, consent: L }),
    reasons: z.array(L),
    submit: L,
    sending: L,
    success: L,
    error: L,
  }),
  projectPage: z.strictObject({
    back: L,
    toc: L,
    meta: z.strictObject({ role: L, period: L, status: L, client: L, team: L }),
    blocks: z.strictObject({
      summary: L,
      challenge: L,
      whatIDid: L,
      features: L,
      decisions: L,
      results: L,
      stack: L,
      skills: L,
      learnings: L,
      gallery: L,
    }),
    prev: L,
    next: L,
    ctaTitle: LTitle,
    ctaButton: L,
  }),
  carousel: z.strictObject({ label: L, prev: L, next: L }),
  footer: z.strictObject({ privacy: L, rights: L }),
  // Banner de cookies (solo se muestra si hay analítica: meta.gtm o meta.ga4)
  cookies: z.strictObject({
    title: L,
    text: L,
    policy: L,
    accept: L,
    reject: L,
    configure: L,
    save: L,
    necessary: z.strictObject({ label: L, text: L }),
    analytics: z.strictObject({ label: L, text: L }),
    footerLink: L,
  }),
  notFound: z.strictObject({ title: LTitle, text: L, button: L }),
});

const ExperienceSchema = z.array(
  z.strictObject({
    id: z.string(),
    orden: z.number(),
    visible: z.boolean(),
    tipo: z.enum(["trabajo", "emprendimiento", "logro"]),
    periodo: L,
    rol: L,
    organizacion: z.string(),
    lugar: z.string().nullable(),
    resumen: L.nullable(),
    proyecto: Slug.nullable(),
  }),
);

const ProjectSchema = z.strictObject({
  slug: Slug,
  visible: z.boolean(),
  mostrarDetalle: z.boolean(),
  orden: z.number(),
  titulo: LTitle,
  logo: AssetPath.nullable(),
  categoria: L.nullable(),
  cliente: z.string().nullable(),
  rol: L.nullable(),
  periodo: L.nullable(),
  estado: L.nullable(),
  equipo: L.nullable(),
  tags: z.array(L),
  resumenCorto: L,
  resumen: L.nullable(),
  reto: L.nullable(),
  queHice: z.array(L),
  funcionalidades: z.array(z.strictObject({ titulo: L, texto: L })),
  decisiones: z.array(L),
  resultados: z.array(z.strictObject({ valor: L, etiqueta: L, nota: L.nullable() })),
  stack: z.array(z.string()),
  aptitudes: z.array(L),
  aprendizajes: z.array(L),
  enlaces: z.array(z.strictObject({ label: L, url: z.url() })),
  // animacion: portada dibujada en vivo en lugar de imagen («grafo»: grafo neuronal animado)
  imagenes: z.strictObject({ cover: ImageRef.nullable(), galeria: z.array(ImageRef), animacion: z.enum(["grafo"]).optional() }),
});

const EducationSchema = z.strictObject({
  titulos: z.array(
    z.strictObject({
      id: z.string(),
      titulo: L,
      centro: z.string(),
      periodo: L.nullable(),
      detalle: L.nullable(),
    }),
  ),
  otros: z.array(L),
  trabajos: z.array(
    z.strictObject({
      id: z.string(),
      asignatura: L,
      titulo: L,
      descripcion: L,
      equipo: L.nullable(),
      pdf: z.string().startsWith("/"),
    }),
  ),
});

const SkillsSchema = z.strictObject({
  grupos: z.array(z.strictObject({ id: z.string(), titulo: L, items: z.array(L) })),
  stack: z.array(z.string()),
  idiomas: z.array(z.strictObject({ idioma: L, nivel: L })),
});

/** Lugar de los datos estructurados (`areaServed`). */
const Area = z.strictObject({ tipo: z.enum(["AdministrativeArea", "City", "Country", "Place"]), nombre: z.string().min(1) });
/** Página de servicio o de zona. Las zonas llevan `area` y no usan `incluye`. En los textos, una línea en
    blanco separa párrafos. `caso` es el proyecto que se explica en la página. */
const ServicePageSchema = z.strictObject({
  id: Slug,
  orden: z.number(),
  visible: z.boolean(),
  area: Area.optional(),
  slug: z.strictObject({ es: Slug, ca: Slug, en: Slug }),
  nombre: L,
  resumenCorto: L,
  metaTitle: L,
  descripcion: L,
  titulo: LTitle,
  entradilla: L,
  bloques: z.array(z.strictObject({ titulo: L, texto: L })),
  proceso: z.array(z.strictObject({ titulo: L, texto: L })).min(1).optional(),
  incluye: z.array(L),
  caso: z.strictObject({ proyecto: Slug, titulo: L, texto: L, enlace: L }).optional(),
  faq: z.array(z.strictObject({ pregunta: L, respuesta: L })).min(1).optional(),
  proyectos: z.array(Slug),
});
const ServicesSchema = z.strictObject({ servicios: z.array(ServicePageSchema), zonas: z.array(ServicePageSchema) });

const RoutePath = z.string().regex(/^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/, "debe ir en kebab-case, sin barra inicial ni final");
/** Página de servicio + lugar: `slug` es la ruta después de /servicios/ y `lugar`, su miga de pan. La
    enlazan su `servicio` y su `zona`, y ella enlaza las páginas `cercanas` (por id). */
const LandingSchema = ServicePageSchema.omit({ area: true, slug: true }).extend({
  slug: z.strictObject({ es: RoutePath, ca: RoutePath, en: RoutePath }),
  servicio: Slug,
  zona: Slug,
  areas: z.array(Area).min(1),
  lugar: L,
  cercanas: z.array(Slug),
});

// ───────────── Validación

/** Cualquier objeto con una clave de idioma debe tener las tres (es, ca, en). */
function assertAllLanguages(node: unknown, path: string): void {
  if (Array.isArray(node)) {
    node.forEach((item, i) => assertAllLanguages(item, `${path}[${i}]`));
    return;
  }
  if (node && typeof node === "object") {
    const keys = Object.keys(node);
    if (LANGS.some((lang) => keys.includes(lang))) {
      const missing = LANGS.filter((lang) => !keys.includes(lang));
      if (missing.length) {
        throw new Error(`[src/data/${path}] falta el texto en: ${missing.join(", ")}`);
      }
    }
    for (const [key, value] of Object.entries(node)) assertAllLanguages(value, `${path}.${key}`);
  }
}

function load<T extends z.ZodType>(schema: T, data: unknown, file: string): z.infer<T> {
  assertAllLanguages(data, file);
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`\n\nsrc/data/${file} no cumple el esquema:\n${z.prettifyError(result.error)}\n`);
  }
  return result.data;
}

export const site = load(SiteSchema, siteJson, "site.json");
/** Hay analítica configurada: se cargan los scripts de Google y el banner de cookies */
export const hasAnalytics = Boolean(site.meta.gtm || site.meta.ga4);
const experience = load(ExperienceSchema, experienceJson, "experience.json");
const projects = load(z.array(ProjectSchema), projectsJson, "projects.json");
export const education = load(EducationSchema, educationJson, "education.json");
export const skills = load(SkillsSchema, skillsJson, "skills.json");

const servicePages = load(ServicesSchema, servicesJson, "services.json");
const landings = load(z.array(LandingSchema), landingsJson, "landings.json");

const slugs = projects.map((p) => p.slug);
const duplicated = slugs.filter((slug, i) => slugs.indexOf(slug) !== i);
if (duplicated.length) {
  throw new Error(`src/data/projects.json: slug repetido (${duplicated.join(", ")})`);
}

for (const page of [...servicePages.servicios, ...servicePages.zonas, ...landings]) {
  const unknown = [...page.proyectos, ...(page.caso ? [page.caso.proyecto] : [])].filter((slug) => !slugs.includes(slug));
  if (unknown.length) throw new Error(`src/data: "${page.id}" enlaza proyectos que no existen (${unknown.join(", ")})`);
}

for (const [file, pages] of [
  ["services.json", servicePages.servicios],
  ["services.json", servicePages.zonas],
  ["landings.json", landings],
] as const) {
  const ids = pages.map((page) => page.id);
  const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (repeated.length) throw new Error(`src/data/${file}: id repetido (${repeated.join(", ")})`);
}

landings.forEach((page) => {
  const fail = (problem: string) => {
    throw new Error(`src/data/landings.json: "${page.id}" ${problem}`);
  };
  const exists = servicePages.servicios.some((s) => s.id === page.servicio) && servicePages.zonas.some((z) => z.id === page.zona);
  if (!exists) fail("necesita un servicio y una zona que existan");
  const unknown = page.cercanas.filter((id) => id === page.id || !landings.some((p) => p.id === id));
  if (unknown.length) fail(`tiene en "cercanas" páginas que no existen o a sí misma (${unknown.join(", ")})`);
});

// ───────────── Tipos y helpers

export type Site = z.infer<typeof SiteSchema>;
export type Project = z.infer<typeof ProjectSchema>;
export type ServicePage = z.infer<typeof ServicePageSchema>;
export type LandingPage = z.infer<typeof LandingSchema>;
export type ExperienceEntry = z.infer<typeof ExperienceSchema>[number];
export type ImageRefData = z.infer<typeof ImageRef>;

const byOrder = (a: { orden: number }, b: { orden: number }) => a.orden - b.orden;

/** Proyectos con tarjeta y página: `visible && mostrarDetalle`, por `orden`. */
export function getProjects(): Project[] {
  return projects.filter((p) => p.visible && p.mostrarDetalle).sort(byOrder);
}

export function getProject(slug: string | null | undefined): Project | undefined {
  return slug ? getProjects().find((p) => p.slug === slug) : undefined;
}

/** Páginas de servicio visibles, por `orden`. */
export function getServices(): ServicePage[] {
  return servicePages.servicios.filter((s) => s.visible).sort(byOrder);
}

/** Páginas de zona visibles, por `orden`. */
export function getZones(): ServicePage[] {
  return servicePages.zonas.filter((z) => z.visible).sort(byOrder);
}

/** Páginas de servicio + lugar visibles, por `orden`. Si se oculta su servicio, se ocultan con él. */
export function getLandings(): LandingPage[] {
  const services = getServices().map((s) => s.id);
  return landings.filter((p) => p.visible && services.includes(p.servicio)).sort(byOrder);
}

/** Servicios que citan un proyecto (campo `proyectos`). */
export function getServicesForProject(slug: string): ServicePage[] {
  return getServices().filter((s) => s.proyectos.includes(slug));
}

/** Entradas visibles de la trayectoria, por `orden`. */
export function getExperience(): ExperienceEntry[] {
  return experience.filter((e) => e.visible).sort(byOrder);
}

export function getSection(id: string): Site["sections"][number] {
  const section = site.sections.find((s) => s.id === id);
  if (!section) throw new Error(`src/data/site.json: falta la sección "${id}" en "sections"`);
  return section;
}

/** Nombre del proyecto en texto plano (título en dos tonos unido). */
export function projectName(parts: string[]): string {
  return parts.join(" ");
}

/** Iniciales para los monogramas («AR»). */
export function initials(): string {
  return site.person.fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}
