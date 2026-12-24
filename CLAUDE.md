# Portfolio-CV de Arnau Ribalta Marot

Web personal que hace de CV: arnauribaltamarot.com. Astro estático, trilingüe (ES por defecto, CA en /ca/, EN en /en/), desplegado en Vercel desde `main`.

## Reglas
- El contenido vive en `src/data/*.json`. Para cambiar textos, edita los JSON; no escribas contenido dentro de los componentes.
- Todo texto visible tiene `es`, `ca` y `en`. No añadas uno sin los otros (el build falla si falta alguno).
- No inventes datos. Si falta algo, pregunta a Arnau.
- Nunca publiques precios de proyectos, cifras internas de clientes o empresas, datos de Taurus, credenciales ni enlaces a repos privados.
- `visible: false` oculta un elemento en toda la web. Un proyecto tiene tarjeta y página solo si `visible` y `mostrarDetalle` son `true`.
- Imágenes en `src/assets/` (rutas relativas a esa carpeta en los JSON). Si falta una imagen, la web usa un placeholder: el build nunca debe fallar por eso.
- Diseño: tokens en `src/styles/global.css` (estética de adriansaenz.com: oscuro, Playfair Display + Montserrat, títulos en dos tonos, tiles que se invierten al pasar el ratón). No añadas colores ni fuentes nuevas.
- Analítica, solo con consentimiento: Google Analytics 4 (`meta.ga4` en `site.json`) va directo con gtag.js y no se carga hasta que se aceptan las cookies; Google Tag Manager (`meta.gtm`) se carga siempre con Consent Mode, que lo deniega todo por defecto. El banner (`CookieBanner.astro`, `src/scripts/cookies.ts`) concede o retira la analítica. No añadas GA4 dentro de GTM (se contaría doble). Si se añaden etiquetas nuevas en GTM (por ejemplo, de publicidad), hay que ampliar el banner y la tabla de cookies de las páginas de privacidad.
- Antes de cada commit: `npm run build` sin errores (incluye `astro check`). Commits en español con Conventional Commits.
- Servidor local: `npm run dev` → http://localhost:3001

## Rutas
| ES | CA | EN |
|---|---|---|
| `/` | `/ca/` | `/en/` |
| `/sobre-mi/` | `/ca/sobre-mi/` | `/en/about/` |
| `/proyectos/<slug>/` | `/ca/projectes/<slug>/` | `/en/projects/<slug>/` |
| `/privacidad/` | `/ca/privacitat/` | `/en/privacy/` |
| `/servicios/<slug>/` | `/ca/serveis/<slug>/` | `/en/services/<slug>/` |
| `/servicios/<servicio>/<lugar>/` | `/ca/serveis/<servei>/<lloc>/` | `/en/services/<service>/<place>/` |
| `/zonas/<slug>/` | `/ca/zones/<slug>/` | `/en/areas/<slug>/` |

Las equivalencias están en `src/lib/i18n.ts`. Los textos legales están en las propias páginas de privacidad.

## Portada y «Sobre mí»
- La portada es comercial: Hero, Servicios, Proyectos, Sobre mí (resumen), Zonas y Contacto. El H1 es el nombre de Arnau (lo quiere así): lo que se quiere posicionar va en `meta.title` y `meta.description`, nunca como texto oculto, que Google penaliza. Los metadatos y los datos estructurados solo dicen lo que también se ve en la web (las excepciones son el cargo, `jobTitle`, y el código postal).
- La trayectoria, las competencias, la formación y los casos académicos están en la página «Sobre mí» (`AboutView.astro`). Los enlaces antiguos (`/#trayectoria`…) redirigen allí con un script de `HomeView.astro`.
- Si cambias el orden o las secciones, actualiza a la vez `nav.items` y `sections` en `site.json`, los `ids` de `DotNav` en cada vista, los fondos por sección de `global.css` y el enlace «Desliza» de `Hero.astro`, que lleva a la segunda sección.
- Los datos estructurados comunes (`Person` en `/#person`, `LocalBusiness` en `/#negocio` y las migas de pan) están en `src/lib/schema.ts`: enlázalos por su `@id` y no los dupliques.

## Servicios y zonas (SEO local)
- Las páginas de servicio y de zona viven en `src/data/services.json` (`servicios` y `zonas`). Cada una tiene un `id` fijo y un `slug` por idioma; `metaTitle`, `descripcion` y `titulo` (H1) llevan el servicio y la zona que se quiere posicionar.
- `proyectos` enlaza los casos reales: la página del servicio los muestra y cada proyecto enlaza de vuelta a sus servicios.
- Las zonas llevan `area`, que alimenta `areaServed` en los datos estructurados de la home (`businessNode`, en `src/lib/schema.ts`). Su `metaTitle` apunta a «marketing digital + lugar», para no competir con las páginas de «diseño web + lugar».
- Las páginas de servicio + lugar viven en `src/data/landings.json`: `slug` es la ruta después de `/servicios/`; `servicio` y `zona` deciden desde qué páginas se enlazan; `areas` son los lugares de sus datos estructurados, y `cercanas`, las páginas vecinas que enlaza. Si se oculta el servicio, se ocultan con él. En la página de su zona sustituyen a la tarjeta del servicio general si una de sus `areas` es la misma que la de la zona (mismo `tipo` y `nombre`). Cada proyecto enlaza las páginas de lugar que lo explican en `caso`.
- La página general del servicio (`/servicios/diseno-web/`) es la de toda Cataluña: no crees otra.
- No generes una por cada combinación servicio × zona. Cada una necesita la aprobación de Arnau y texto propio (500-800 palabras) sobre las necesidades de ese lugar; si acaba diciendo lo mismo que el servicio o la zona, no se publica.
- No inventes clientes o casos en una zona: solo lo que ya consta en los proyectos y la trayectoria. Del lugar, geografía y lo que necesitan sus negocios; días de mercado, ferias, leyes o cifras, solo si los da Arnau.

## Fechas del sitemap
- El `<lastmod>` de cada página sale de `src/data/lastmod.json`, que guarda la huella de su contenido y el día en que cambió. Lo actualiza `npm run build` en local (`src/lib/lastmod.ts`): súbelo en el mismo commit que el cambio y no lo edites a mano.
- En Vercel solo se lee: si el contenido de una página no coincide con su huella, sale sin fecha y el build lo avisa.
- Las fechas se comparan con lo publicado (`origin/main`). Haz `git pull` antes de empezar y, si una rama tarda días en publicarse, un build justo antes de fusionarla.

## Añadir un proyecto
1. Añade un objeto a `src/data/projects.json` con la misma forma que los demás (slug en kebab-case, `orden`, textos en es/ca/en).
2. Pon sus imágenes en `src/assets/img/proyectos/<slug>/` y su logo en `src/assets/logos/`: en color, en la versión que se lee sobre fondo oscuro (SVG o PNG transparente). El logo hace de imagen del proyecto si no hay portada.
3. Si también es experiencia, añade una entrada en `src/data/experience.json` con `"proyecto": "<slug>"`.
4. `npm run build` y revisa `/proyectos/<slug>/`, `/ca/projectes/<slug>/` y `/en/projects/<slug>/`.
