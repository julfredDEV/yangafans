import { Switch } from "@/components/ui/switch";
import { SettingsSubHeader } from "./SettingsSubHeader";
import { useWebPush } from "@/hooks/useWebPush";

interface NotificationsSectionProps {
  settings: Record<string, any>;
  onUpdate: (key: string, value: boolean) => void;
  onBack: () => void;
}

const GENERAL = [
  { key: "push_notifications", label: "Notifications push", desc: "Sur votre appareil" },
  { key: "email_notifications", label: "Notifications email", desc: "Résumé par email" },
];

const ACTIVITY = [
  { key: "notify_followers", label: "Nouveaux abonnés", desc: "Quand quelqu'un vous suit" },
  { key: "notify_likes", label: "Likes", desc: "Quand quelqu'un aime votre contenu" },
  { key: "notify_comments", label: "Commentaires", desc: "Nouveaux commentaires sur vos posts" },
  { key: "notify_purchases", label: "Achats & Ventes", desc: "Transactions et déblocages" },
  { key: "notify_subscriptions", label: "Abonnements", desc: "Nouveaux abonnés premium" },
];

export function NotificationsSection({ settings, onUpdate, onBack }: NotificationsSectionProps) {
  const { requestPermission } = useWebPush();

  const handlePushToggle = async (checked: boolean) => {
    if (checked) {
      const granted = await requestPermission();
      if (granted) {
        onUpdate("push_notifications", true);
      }
    } else {
      onUpdate("push_notifications", false);
    }
  };

  return (
    <>
      <SettingsSubHeader title="Notifications" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        <p className="px-4 pt-4 pb-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Général</p>
        
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
          <div>
            <p className="text-sm">Notifications push</p>
            <p className="text-xs text-muted-foreground">Sur votre appareil</p>
          </div>
          <Switch 
            checked={settings.push_notifications ?? false} 
            onCheckedChange={handlePushToggle} 
          />
        </div>

        <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
          <div>
            <p className="text-sm">Notifications email</p>
            <p className="text-xs text-muted-foreground">Résumé par email</p>
          </div>
          <Switch 
            checked={settings.email_notifications ?? true} 
            onCheckedChange={v => onUpdate("email_notifications", v)} 
          />
        </div>

        <p className="px-4 pt-4 pb-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Activité</p>
        {ACTIVITY.map(item => (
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
