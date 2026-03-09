import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SettingsSubHeader } from "./SettingsSubHeader";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Mail, Key } from "lucide-react";

interface AccountSecuritySectionProps {
  onBack: () => void;
}

export function AccountSecuritySection({ onBack }: AccountSecuritySectionProps) {
  const { user } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast.success("Mot de passe mis à jour");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      toast.error(err.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SettingsSubHeader title="Sécurité du compte" onBack={onBack} />
      <div className="max-w-[470px] mx-auto pb-24">
        {/* Email info */}
        <div className="px-4 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
            <div>
              <p className="text-sm font-medium">Adresse email</p>
              <p className="text-xs text-muted-foreground">{user?.email || "—"}</p>
            </div>
          </div>
        </div>

        {/* Change password */}
        <div className="px-4 py-4">
          <div className="flex items-center gap-2 mb-4">
            <Key className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
            <p className="text-sm font-medium">Changer le mot de passe</p>
          </div>
          <div className="space-y-3">
            <Input
              type="password"
              placeholder="Nouveau mot de passe"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="Confirmer le mot de passe"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
            />
            <Button
              onClick={handleChangePassword}
              disabled={loading || !newPassword}
              className="w-full rounded-full"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Mettre à jour"}
            </Button>
          </div>
        </div>

        <div className="px-4 mt-6">
          <p className="text-xs text-muted-foreground">
            Pour supprimer votre compte, contactez notre support via la page Contact dans les paramètres.
          </p>
        </div>
      </div>
    </>
  );
}
