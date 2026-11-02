// Consentimiento de cookies con Google Consent Mode. La elección se guarda 12 meses en el
// almacenamiento local; la misma clave la lee el script de GTM de BaseLayout al cargar la página.
const KEY = "cookie-consent";
const VERSION = 1;
const MAX_AGE = 365 * 24 * 60 * 60 * 1000;

type Choice = { v: number; analytics: boolean; ts: number };
type Gtag = (...args: unknown[]) => void;
// gtag, loadAnalytics y disableAnalytics los define el script de analítica de BaseLayout
type ConsentWindow = Window & { gtag?: Gtag; dataLayer?: unknown[]; loadAnalytics?: () => void; disableAnalytics?: () => void };

const w = window as ConsentWindow;

function read(): Choice | null {
  try {
    const choice = JSON.parse(localStorage.getItem(KEY) ?? "null") as Choice | null;
    if (!choice || choice.v !== VERSION || Date.now() - choice.ts > MAX_AGE) return null;
    return choice;
  } catch {
    return null;
  }
}

function write(analytics: boolean) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: VERSION, analytics, ts: Date.now() }));
  } catch {
    // Sin almacenamiento (modo privado estricto): se aplica solo en esta página
  }
}

// Al retirar el consentimiento se borran las cookies de Google Analytics ya guardadas
function clearAnalyticsCookies() {
  const host = location.hostname;
  const domains = ["", host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((name) => name.startsWith("_ga") || name.startsWith("_gid"));
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ""}`;
    }
  }
}

function apply(analytics: boolean) {
  w.gtag?.("consent", "update", { analytics_storage: analytics ? "granted" : "denied" });
  w.dataLayer?.push({ event: "cookie_consent_update", analytics_consent: analytics ? "granted" : "denied" });
  if (analytics) {
    w.loadAnalytics?.();
  } else {
    w.disableAnalytics?.();
    clearAnalyticsCookies();
  }
}

const banner = document.querySelector<HTMLElement>("[data-cookie-banner]");

if (banner) {
  const prefs = banner.querySelector<HTMLElement>("[data-cookie-prefs]")!;
  const analyticsBox = banner.querySelector<HTMLInputElement>("[data-cookie-analytics]")!;
  const configureBtn = banner.querySelector<HTMLButtonElement>('[data-cookie-action="configure"]')!;
  const saveBtn = banner.querySelector<HTMLButtonElement>('[data-cookie-action="save"]')!;
  let returnFocus: HTMLElement | null = null;

  const open = (withPrefs: boolean, focus: boolean) => {
    analyticsBox.checked = read()?.analytics ?? false;
    prefs.hidden = !withPrefs;
    saveBtn.hidden = !withPrefs;
    configureBtn.hidden = withPrefs;
    banner.hidden = false;
    if (focus) (withPrefs ? analyticsBox : configureBtn).focus();
  };

  const decide = (analytics: boolean) => {
    write(analytics);
    apply(analytics);
    banner.hidden = true;
    returnFocus?.focus();
    returnFocus = null;
  };

  banner.addEventListener("click", (event) => {
    const action = (event.target as HTMLElement).closest<HTMLElement>("[data-cookie-action]")?.dataset.cookieAction;
    if (action === "accept") decide(true);
    else if (action === "reject") decide(false);
    else if (action === "save") decide(analyticsBox.checked);
    else if (action === "configure") open(true, true);
  });

  // «Configurar cookies» del pie: vuelve a abrir el panel para cambiar la elección
  document.addEventListener("click", (event) => {
    const trigger = (event.target as HTMLElement).closest<HTMLElement>("[data-cookie-settings]");
    if (!trigger) return;
    event.preventDefault();
    returnFocus = trigger;
    open(true, true);
  });

  if (!read()) open(false, false);
}

export {};
