export type Locale = "en" | "it";

/** A language picked in the settings, or the browser's when none is. */
export type LanguageChoice = Locale | "browser";

const locales: readonly string[] = ["en", "it"] satisfies Locale[];

const choiceKey = "quadro:language";

function isLocale(language: string): language is Locale {
  return locales.includes(language);
}

interface Language {
  locale: Locale;
  /** The browser's own tag, such as "en-GB", so dates and numbers follow its region too. */
  formatLocale: string;
}

const english: Language = { locale: "en", formatLocale: "en" };

/** The first of the browser's languages that quadro speaks and that is allowed, if any. */
function browserLanguage(allowed: (locale: Locale) => boolean): Language | undefined {
  for (const tag of navigator.languages) {
    const { language } = new Intl.Locale(tag);
    if (isLocale(language) && allowed(language)) {
      return { locale: language, formatLocale: tag };
    }
  }
  return undefined;
}

function savedChoice(): LanguageChoice {
  const saved = localStorage.getItem(choiceKey);
  return saved !== null && isLocale(saved) ? saved : "browser";
}

function pickLanguage(choice: LanguageChoice): Language {
  if (choice === "browser") {
    return browserLanguage(() => true) ?? english;
  }
  // The browser's region for the chosen language when it has one, as "it-CH".
  return browserLanguage((locale) => locale === choice) ?? { locale: choice, formatLocale: choice };
}

// The build renders no text, and Node has a `navigator` of its own.
const inBrowser = typeof window !== "undefined";

export const languageChoice: LanguageChoice = inBrowser ? savedChoice() : "browser";

/**
 * Read once, when the app loads: every page renders only in the browser, after the
 * sign-in, so no text is ever drawn in another language first.
 */
export const { locale, formatLocale } = inBrowser ? pickLanguage(languageChoice) : english;

/** Saves the choice and loads the app again, since texts and formats are read once. */
export function chooseLanguage(choice: LanguageChoice) {
  if (choice === "browser") {
    localStorage.removeItem(choiceKey);
  } else {
    localStorage.setItem(choiceKey, choice);
  }
  location.reload();
}

/** The text in the chosen language. Every text has its English and its Italian. */
export function t<T>(texts: Record<Locale, T>): T {
  return texts[locale];
}
