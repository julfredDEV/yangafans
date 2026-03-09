import { SettingsSubHeader } from "./SettingsSubHeader";
import { UserX } from "lucide-react";

interface BlockedUsersSectionProps {
  onBack: () => void;
}

export function BlockedUsersSection({ onBack }: BlockedUsersSectionProps) {
  return (
    <>
      <SettingsSubHeader title="Utilisateurs bloqués" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        <div className="text-center py-16">
          <UserX className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" strokeWidth={1} />
          <p className="text-sm text-muted-foreground">Aucun utilisateur bloqué</p>
          <p className="text-xs text-muted-foreground mt-2 px-8">
            Vous pouvez bloquer un utilisateur depuis son profil. Les utilisateurs bloqués ne pourront plus voir votre contenu ni vous envoyer de messages.
          </p>
        </div>
      </div>
    </>
  );
}
