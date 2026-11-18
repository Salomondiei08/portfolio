"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { LINKS_CONSENT_EVENT, installLinksAnalytics, linksAnalyticsAvailable, readLinksConsent, setLinksConsent } from "@/lib/links-analytics";
import styles from "./links-analytics.module.css";

const id = process.env.NEXT_PUBLIC_LINKS_GA_ID ?? "";
function subscribe(change: () => void) {
  window.addEventListener(LINKS_CONSENT_EVENT, change);
  return () => window.removeEventListener(LINKS_CONSENT_EVENT, change);
}
function state() { return linksAnalyticsAvailable(id) ? readLinksConsent() ?? "pending" : "hidden"; }

/** Bio-page statistics remain disabled until a visitor saves an explicit choice. */
export function LinksAnalytics() {
  const consent = useSyncExternalStore(subscribe, state, () => "hidden");
  const [editing, setEditing] = useState(false), [error, setError] = useState(false);
  useEffect(() => { installLinksAnalytics(id); }, []);
  if (consent === "hidden") return null;
  const choose = (value: "accepted" | "rejected") => {
    const saved = setLinksConsent(value);
    setError(!saved); setEditing(!saved);
    if (saved && (consent === "accepted" || consent === "rejected" && value === "accepted")) location.reload();
  };
  if (consent !== "pending" && !editing) return <button type="button" className={styles.preference} onClick={() => consent === "accepted" ? choose("rejected") : setEditing(true)}>{consent === "accepted" ? "Retirer mon accord" : "Choix de confidentialité"}</button>;
  return <section aria-label="Statistiques de visite" className={styles.notice}>
    <p className={styles.title}>Autoriser les statistiques de visite ?</p>
    <details className={styles.details}><summary>Ce qui est mesuré</summary><p>Google Analytics compte les visites, leur provenance et les clics sur ces liens. Aucun texte saisi ni adresse de profil social n’est transmis.</p></details>
    {error && <p role="status" className={styles.error}>Impossible de mémoriser ce choix. La mesure reste désactivée.</p>}
    <div className={styles.actions}><button type="button" onClick={() => choose("rejected")}>Refuser</button><button type="button" className={styles.accept} onClick={() => choose("accepted")}>Autoriser</button></div>
  </section>;
}
