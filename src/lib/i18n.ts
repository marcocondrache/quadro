export type Locale = "en" | "it";

const locales: readonly string[] = ["en", "it"] satisfies Locale[];

function isLocale(language: string): language is Locale {
  return locales.includes(language);
}

interface Language {
  locale: Locale;
  /** The browser's own tag, such as "en-GB", so dates and numbers follow its region too. */
  formatLocale: string;
}

const english: Language = { locale: "en", formatLocale: "en" };

/** The first of the browser's languages that quadro speaks, English when it speaks none. */
function browserLanguage(): Language {
  // The build renders no text, and Node has a `navigator` of its own.
  if (typeof window === "undefined") {
    return english;
  }
  for (const tag of navigator.languages) {
    const { language } = new Intl.Locale(tag);
    if (isLocale(language)) {
      return { locale: language, formatLocale: tag };
    }
  }
  return english;
}

/**
 * Read once, when the app loads: every page renders only in the browser, after the
 * sign-in, so no text is ever drawn in another language first.
 */
export const { locale, formatLocale } = browserLanguage();

/** The text in the language of the browser. Every text has its English and its Italian. */
export function t<T>(texts: Record<Locale, T>): T {
  return texts[locale];
}
