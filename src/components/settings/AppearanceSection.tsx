import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { SettingsSubHeader } from "./SettingsSubHeader";

interface AppearanceSectionProps {
  onBack: () => void;
}

const THEMES = [
  { value: "light" as const, label: "Clair", desc: "Thème lumineux par défaut", icon: Sun },
  { value: "dark" as const, label: "Sombre", desc: "Moins de fatigue oculaire", icon: Moon },
];

export function AppearanceSection({ onBack }: AppearanceSectionProps) {
  const { theme, setTheme } = useTheme();

  return (
    <>
      <SettingsSubHeader title="Apparence" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        <div className="p-4 pb-2">
          <p className="text-xs text-muted-foreground">Choisissez le thème de l'application</p>
        </div>
        {THEMES.map(item => (
          <button
            key={item.value}
            onClick={() => setTheme(item.value)}
            className="w-full flex items-center gap-3 px-4 py-3.5 border-b border-border active:bg-secondary transition-colors text-left"
          >
            <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center flex-shrink-0">
              <item.icon className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
            <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${theme === item.value ? "border-primary" : "border-muted-foreground/30"}`}>
              {theme === item.value && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
