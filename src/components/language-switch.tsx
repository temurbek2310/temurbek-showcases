import { languages, type Language } from "@/data/i18n";
import { cn } from "@/lib/utils";

interface Props {
  value: Language;
  label: string;
  onChange: (language: Language) => void;
}

export function LanguageSwitch({ value, label, onChange }: Props) {
  return (
    <div role="group" aria-label={label} className="flex items-center rounded-full border border-line p-0.5 font-mono text-xs">
      {languages.map((language) => (
        <button
          key={language}
          type="button"
          lang={language}
          aria-pressed={value === language}
          onClick={() => onChange(language)}
          className={cn(
            "h-8 min-w-9 cursor-pointer rounded-full px-1.5 uppercase sm:min-w-10 sm:px-2 transition-colors",
            value === language ? "bg-white text-black" : "text-muted hover:text-white",
          )}
        >
          {language}
        </button>
      ))}
    </div>
  );
}
