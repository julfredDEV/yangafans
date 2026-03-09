import { Switch } from "@/components/ui/switch";
import { SettingsSubHeader } from "./SettingsSubHeader";

interface FeedPreferencesSectionProps {
  settings: Record<string, any>;
  onUpdate: (key: string, value: boolean | string) => void;
  onBack: () => void;
}

export function FeedPreferencesSection({ settings, onUpdate, onBack }: FeedPreferencesSectionProps) {
  return (
    <>
      <SettingsSubHeader title="Feed & Découverte" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        <div className="p-4 pb-2">
          <p className="text-xs text-muted-foreground">Personnalisez ce que vous voyez dans votre feed</p>
        </div>

        {/* Sort preference */}
        <div className="px-4 py-4 border-b border-border">
          <p className="text-sm font-medium mb-3">Tri du feed</p>
          <div className="space-y-2">
            {[
              { value: "recent", label: "Récents d'abord", desc: "Voir les dernières publications en premier" },
              { value: "popular", label: "Populaires d'abord", desc: "Contenu le plus engageant en priorité" },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => onUpdate("feed_sort", opt.value)}
                className={`w-full text-left p-3 rounded-xl border transition-colors ${
                  settings.feed_sort === opt.value ? "border-primary bg-primary/5" : "border-border"
                }`}
              >
                <p className="text-sm font-medium">{opt.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between px-4 py-4 border-b border-border">
          <div className="flex-1 pr-4">
            <p className="text-sm font-medium">Masquer les posts vus</p>
            <p className="text-xs text-muted-foreground mt-0.5">Ne plus afficher les publications déjà consultées</p>
          </div>
          <Switch
            checked={settings.hide_seen_posts ?? false}
            onCheckedChange={v => onUpdate("hide_seen_posts", v)}
          />
        </div>

        {settings.preferred_categories && settings.preferred_categories.length > 0 && (
          <div className="px-4 pt-6">
            <p className="text-xs text-muted-foreground mb-3">Vos centres d'intérêt</p>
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
