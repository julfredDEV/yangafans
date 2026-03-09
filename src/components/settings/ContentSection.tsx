import { Switch } from "@/components/ui/switch";
import { ShieldAlert } from "lucide-react";
import { SettingsSubHeader } from "./SettingsSubHeader";

interface ContentSectionProps {
  settings: Record<string, any>;
  onUpdate: (key: string, value: boolean) => void;
  onBack: () => void;
}

export function ContentSection({ settings, onUpdate, onBack }: ContentSectionProps) {
  return (
    <>
      <SettingsSubHeader title="Contenu" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        <div className="p-4 pb-2">
          <p className="text-xs text-muted-foreground">Gérez les types de contenu que vous souhaitez voir</p>
        </div>

        <div className="flex items-center justify-between px-4 py-4 border-b border-border">
          <div className="flex-1 pr-4">
            <p className="text-sm font-medium">Contenu adulte (18+)</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Afficher le contenu marqué comme adulte ou sexy dans votre feed et la page Discover
            </p>
          </div>
          <Switch
            checked={settings.show_adult_content ?? false}
            onCheckedChange={v => onUpdate("show_adult_content", v)}
          />
        </div>

        {settings.show_adult_content && (
          <div className="mx-4 mt-3 p-3 rounded-xl bg-destructive/10 border border-destructive/20">
            <p className="text-xs text-destructive font-medium flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 flex-shrink-0 mt-0.5" />
              En activant cette option, vous confirmez avoir 18 ans ou plus et acceptez de voir du contenu réservé aux adultes.
            </p>
          </div>
        )}

        {settings.preferred_categories && settings.preferred_categories.length > 0 && (
          <div className="px-4 pt-6">
            <p className="text-xs text-muted-foreground mb-3">Vos catégories</p>
            <div className="flex flex-wrap gap-2">
              {settings.preferred_categories.map((cat: string) => (
                <span key={cat} className="px-3 py-1.5 rounded-full bg-secondary text-xs font-medium capitalize">
                  {cat}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
