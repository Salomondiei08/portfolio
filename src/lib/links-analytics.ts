export const LINKS_CONSENT_KEY = "portfolio-links-analytics-v1";
export const LINKS_CONSENT_EVENT = "portfolio-links-analytics-consent";
type Consent = "accepted" | "rejected" | null;
type Command = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { gtag?: Command; dataLayer?: unknown[] };
const sources = ["tiktok", "instagram", "facebook", "youtube", "linkedin", "x", "twitter", "whatsapp", "telegram", "google", "bing", "newsletter", "email", "portfolio"];
const mediums = ["social", "referral", "organic", "email", "cpc", "paid_social", "qr"];
const destinations: Record<string, string> = { TikTok: "tiktok", Instagram: "instagram", YouTube: "youtube", LinkedIn: "linkedin", Facebook: "facebook", "Site web": "website", Email: "email" };
let installed = false, started = false, stopped = false, measurementId = "";
let loader: HTMLScriptElement | undefined;

function campaign(url: URL): Record<string, string> | null {
  if (!url.search) return {};
  const values = [...url.searchParams];
  if (values.length !== 2 || url.searchParams.getAll("utm_source").length !== 1 || url.searchParams.getAll("utm_medium").length !== 1) return null;
  const source = url.searchParams.get("utm_source")!, medium = url.searchParams.get("utm_medium")!;
  return sources.includes(source) && mediums.includes(medium) ? { campaign_source: source, campaign_medium: medium } : null;
}

/** Only the public bio page may load the SDK; queries are restricted to known source/medium pairs. */
export function linksAnalyticsAvailable(id: string): boolean {
  if (!/^G-[A-Z0-9]{6,20}$/.test(id) || typeof location === "undefined") return false;
  try {
    const u = new URL(location.href);
    const production = u.protocol === "https:" && u.hostname === "salomon.reinvent-labs.com" && (!u.port || u.port === "443");
    const development = ["http:", "https:"].includes(u.protocol) && ["localhost", "127.0.0.1"].includes(u.hostname);
    return (production || development) && !u.username && !u.password && u.pathname === "/links" && !u.hash && campaign(u) !== null;
  } catch { return false; }
}

/** Privacy signals and storage failures override a previous opt-in. */
export function readLinksConsent(): Consent {
  try {
    if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl || ["1", "yes"].includes(navigator.doNotTrack ?? "")) return "rejected";
    const value = localStorage.getItem(LINKS_CONSENT_KEY);
    if (value === "accepted") localStorage.setItem(LINKS_CONSENT_KEY, value);
    return value === "accepted" || value === "rejected" ? value : null;
  } catch { return "rejected"; }
}

function referrerOrigin(): string {
  try {
    const u = new URL(document.referrer);
    return ["http:", "https:"].includes(u.protocol) && !u.username && !u.password && !/(^|\.)reinvent-labs\.com$/.test(u.hostname) ? u.origin : "";
  } catch { return ""; }
}

/** Configure canonical context before SDK startup to prevent its initial automatic raw-URL pageview. */
export function startLinksAnalytics() {
  if (started || stopped || !linksAnalyticsAvailable(measurementId) || readLinksConsent() !== "accepted") return;
  started = true;
  const browser = window as AnalyticsWindow, url = new URL(location.href);
  const context = { page_location: `${url.origin}/links`, page_referrer: referrerOrigin(), page_title: "Salomon Diei | Liens", ...campaign(url) };
  browser.dataLayer = [];
  // eslint-disable-next-line prefer-rest-params -- Google's queue requires the native arguments format.
  browser.gtag = function () { browser.dataLayer!.push(arguments); };
  browser.gtag("consent", "default", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  browser.gtag("set", { ...context, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  browser.gtag("js", new Date());
  browser.gtag("config", measurementId, { ...context, cookie_domain: url.hostname, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  browser.gtag("event", "page_view", context);
  loader = document.createElement("script"); loader.async = true; loader.referrerPolicy = "no-referrer";
  loader.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(loader);
}

function stopLinksAnalytics() {
  Reflect.set(window, `ga-disable-${measurementId}`, true);
  if (started && !stopped) {
    const policy = document.createElement("meta"); policy.httpEquiv = "Content-Security-Policy";
    policy.content = "connect-src 'self'; script-src 'self'; img-src 'self' data: blob:; worker-src 'none'";
    document.head.appendChild(policy);
  }
  stopped = true; loader?.remove();
  const browser = window as AnalyticsWindow;
  if (browser.dataLayer) browser.dataLayer.length = 0;
  try {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0];
      if (!/^(_ga(?:_|$)|_gid$|_gat)/.test(name)) continue;
      for (const domain of ["", location.hostname, ".salomon.reinvent-labs.com"]) document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
    }
  } catch { /* Cookie access can be blocked independently from consent storage. */ }
}

/** Persist the choice before permitting any vendor request. */
export function setLinksConsent(value: Exclude<Consent, null>): boolean {
  let saved = false;
  try { localStorage.setItem(LINKS_CONSENT_KEY, value); saved = localStorage.getItem(LINKS_CONSENT_KEY) === value; }
  catch { try { localStorage.removeItem(LINKS_CONSENT_KEY); } catch { /* Remain disabled. */ } }
  if (!saved || value === "rejected") stopLinksAnalytics(); else startLinksAnalytics();
  window.dispatchEvent(new Event(LINKS_CONSENT_EVENT));
  return saved;
}

/** Document-lifetime listeners survive React's development remount; internal exits use a new document. */
export function installLinksAnalytics(id: string) {
  if (installed || !linksAnalyticsAvailable(id)) return;
  installed = true; measurementId = id;
  document.addEventListener("click", (event) => {
    const click = event as MouseEvent;
    if (click.defaultPrevented || click.button !== 0 || click.metaKey || click.ctrlKey || click.altKey || click.shiftKey || !(click.target instanceof Element)) return;
    const anchor = click.target.closest<HTMLAnchorElement>("a[href]");
    if (!anchor || !linksAnalyticsAvailable(measurementId)) return;
    const name = anchor.dataset.platform;
    if (started && !stopped && readLinksConsent() === "accepted" && name && Object.hasOwn(destinations, name)) {
      (window as AnalyticsWindow).gtag?.("event", "bio_link_click", { link_destination: destinations[name] });
    }
    const next = new URL(anchor.href, location.href), current = new URL(location.href);
    if (anchor.target !== "_blank" && !anchor.hasAttribute("download") && next.origin === current.origin && next.pathname !== current.pathname) {
      click.preventDefault(); stopLinksAnalytics(); location.assign(next.href);
    }
  }, true);
  window.addEventListener("storage", (event) => {
    if (event.key !== LINKS_CONSENT_KEY && event.key !== null) return;
    if (readLinksConsent() !== "accepted") { stopLinksAnalytics(); if (started) location.reload(); }
    else if (stopped) location.reload();
    else startLinksAnalytics();
    window.dispatchEvent(new Event(LINKS_CONSENT_EVENT));
  });
  window.addEventListener("hashchange", stopLinksAnalytics);
  window.addEventListener("popstate", () => { stopLinksAnalytics(); if (new URL(location.href).pathname === "/links") location.reload(); });
  window.addEventListener("pageshow", (event) => { if (event.persisted) { stopLinksAnalytics(); location.reload(); } });
  startLinksAnalytics();
}
