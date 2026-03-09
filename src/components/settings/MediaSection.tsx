import { Switch } from "@/components/ui/switch";
import { SettingsSubHeader } from "./SettingsSubHeader";

interface MediaSectionProps {
  settings: Record<string, any>;
  onUpdate: (key: string, value: boolean | string) => void;
  onBack: () => void;
}

export function MediaSection({ settings, onUpdate, onBack }: MediaSectionProps) {
  return (
    <>
      <SettingsSubHeader title="Médias & Lecture" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        <div className="p-4 pb-2">
          <p className="text-xs text-muted-foreground">Contrôlez la lecture des vidéos et le téléchargement des médias</p>
        </div>

        {[
          { key: "autoplay_videos", label: "Lecture automatique", desc: "Lire les vidéos automatiquement en défilant" },
          { key: "mute_autoplay", label: "Son coupé par défaut", desc: "Les vidéos en autoplay démarrent sans son" },
          { key: "hd_on_wifi", label: "HD uniquement en Wi-Fi", desc: "Économiser les données mobiles en réduisant la qualité" },
          { key: "save_original", label: "Enregistrer en qualité originale", desc: "Télécharger les médias en pleine résolution" },
        ].map(item => (
          <div key={item.key} className="flex items-center justify-between px-4 py-4 border-b border-border">
            <div className="flex-1 pr-4">
              <p className="text-sm font-medium">{item.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
            <Switch
              checked={settings[item.key] ?? false}
              onCheckedChange={v => onUpdate(item.key, v)}
            />
          </div>
        ))}
      </div>
    </>
  );
}
