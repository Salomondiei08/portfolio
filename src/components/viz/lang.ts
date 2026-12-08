/** Language of an article and of the figures inside it. */
export type Lang = "en" | "fr";

/** Formats a whole number the way the article's language writes it (1,000 or 1 000). */
export const num = (n: number, lang: Lang) => n.toLocaleString(lang === "fr" ? "fr-FR" : "en-US");
