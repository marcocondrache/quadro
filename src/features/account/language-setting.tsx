import { TranslateIcon } from "@phosphor-icons/react";
import { Segmented } from "@/components/segmented";
import { chooseLanguage, type LanguageChoice, languageChoice, t } from "@/lib/i18n";

const options: readonly { value: LanguageChoice; label: string }[] = [
  { value: "browser", label: t({ en: "Automatic", it: "Automatica" }) },
  // Each language is named in itself, so it can be found from the other.
  { value: "en", label: "English" },
  { value: "it", label: "Italiano" },
];

export function LanguageSetting({ className }: { className: string }) {
  return (
    <div className={className}>
      <div className="flex min-h-12 items-center gap-4 text-row">
        <TranslateIcon className="size-6 text-ink-muted" aria-hidden="true" />
        <span>{t({ en: "Language", it: "Lingua" })}</span>
      </div>
      <Segmented
        label={t({ en: "Language", it: "Lingua" })}
        options={options}
        value={languageChoice}
        onChange={chooseLanguage}
        className="mt-2"
      />
    </div>
  );
}
