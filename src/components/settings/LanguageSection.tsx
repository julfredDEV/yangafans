import { SettingsSubHeader } from "./SettingsSubHeader";
import { Check } from "lucide-react";

interface LanguageSectionProps {
  settings: Record<string, any>;
  onUpdate: (key: string, value: string) => void;
  onBack: () => void;
}

const LANGUAGES = [
  { code: "fr", label: "Français", native: "Français" },
  { code: "en", label: "English", native: "English" },
];

export function LanguageSection({ settings, onUpdate, onBack }: LanguageSectionProps) {
  const current = settings.language || "fr";

  return (
    <>
      <SettingsSubHeader title="Langue" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        <div className="p-4 pb-2">
          <p className="text-xs text-muted-foreground">Choisissez la langue de l'interface</p>
        </div>

        {LANGUAGES.map(lang => (
          <button
            key={lang.code}
            onClick={() => onUpdate("language", lang.code)}
            className="w-full flex items-center justify-between px-4 py-4 border-b border-border active:bg-secondary transition-colors text-left"
          >
            <div>
              <p className="text-sm font-medium">{lang.label}</p>
              <p className="text-xs text-muted-foreground">{lang.native}</p>
            </div>
            {current === lang.code && <Check className="h-5 w-5 text-primary" />}
          </button>
        ))}
      </div>
    </>
  );
}
