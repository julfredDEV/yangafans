import { Switch } from "@/components/ui/switch";
import { SettingsSubHeader } from "./SettingsSubHeader";

interface PrivacySectionProps {
  settings: Record<string, any>;
  onUpdate: (key: string, value: boolean) => void;
  onBack: () => void;
}

const ITEMS = [
  { key: "private_profile", label: "Compte privé", desc: "Seuls vos abonnés voient votre contenu" },
  { key: "show_activity", label: "Statut d'activité", desc: "Montrer quand vous êtes en ligne" },
  { key: "allow_dms", label: "Messages", desc: "Autoriser les messages de tous" },
];

export function PrivacySection({ settings, onUpdate, onBack }: PrivacySectionProps) {
  return (
    <>
      <SettingsSubHeader title="Confidentialité" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        {ITEMS.map(item => (
          <div key={item.key} className="flex items-center justify-between px-4 py-3.5 border-b border-border">
            <div>
              <p className="text-sm">{item.label}</p>
              <p className="text-xs text-muted-foreground">{item.desc}</p>
            </div>
            <Switch checked={settings[item.key] ?? true} onCheckedChange={v => onUpdate(item.key, v)} />
          </div>
        ))}
      </div>
    </>
  );
}
