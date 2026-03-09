import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Camera, Loader2, Eye, EyeOff, KeyRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { usePageTitle } from "@/hooks/usePageTitle";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

type Step = "welcome" | "email-sent" | "profile";
type AuthMode = "login" | "signup";

const Auth = () => {
  usePageTitle("Connexion", "Connectez-vous à Yangafans");
  // Ensure noIndex for auth pages
  const { user } = useAuth();
  const location = useNavigate();
  const { user, profile, updateProfile, loading: authLoading } = useAuth();

  const [step, setStep] = useState<Step>("welcome");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      if (profile?.username) {
        const settings = (profile as any)?.settings_json as Record<string, any> | null;
        if (settings?.onboarding_completed) {
          navigate("/");
        } else {
          navigate("/onboarding");
        }
      } else {
        setStep("profile");
      }
    }
  }, [user, profile, authLoading, navigate]);

  const handleEmailPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error("Entrez votre adresse email"); return; }
    if (!password) { toast.error("Entrez votre mot de passe"); return; }
    if (authMode === "signup" && password.length < 6) { toast.error("Mot de passe trop court (min 6)"); return; }
    setLoading(true);
    try {
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) toast.error(error.message === "Invalid login credentials" ? "Email ou mot de passe incorrect" : error.message);
      } else {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (error) toast.error(error.message);
        else { toast.success("Vérifiez vos emails."); setStep("email-sent"); }
      }
    } catch { toast.error("Erreur réseau"); }
    finally { setLoading(false); }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const { error } = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin + "/auth",
      });
      if (error) toast.error("Erreur de connexion Google");
    } catch { toast.error("Erreur réseau"); }
    finally { setGoogleLoading(false); }
  };

  const handleAvatarSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Image trop lourde (max 5 Mo)"); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) { toast.error("Choisissez un pseudo"); return; }
    if (username.length < 3) { toast.error("Pseudo trop court (min 3)"); return; }
    setLoading(true);
    try {
      let avatarUrl: string | undefined;
      if (avatarFile && user) {
        const ext = avatarFile.name.split(".").pop();
        const path = `${user.id}/avatar.${ext}`;
        const { error: uploadError } = await supabase.storage.from("avatars").upload(path, avatarFile, { upsert: true });
        if (!uploadError) { const { data } = supabase.storage.from("avatars").getPublicUrl(path); avatarUrl = data.publicUrl; }
      }
      const updates: Record<string, string> = {
        username: username.trim().toLowerCase().replace(/[^a-z0-9_]/g, ""),
        display_name: displayName.trim() || username.trim(),
      };
      if (avatarUrl) updates.avatar_url = avatarUrl;
      const { error } = await updateProfile(updates);
      if (error) {
        if (error.message.includes("duplicate") || error.message.includes("unique")) toast.error("Ce pseudo est déjà pris");
        else toast.error(error.message);
      } else { toast.success("Bienvenue !"); navigate("/onboarding"); }
    } catch { toast.error("Erreur"); }
    finally { setLoading(false); }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Minimal header */}
      <header className="flex items-center justify-center h-12">
        <span className="text-lg font-bold tracking-tight italic text-primary">YANGAFANS</span>
      </header>

      <div className="flex-1 flex flex-col max-w-sm mx-auto w-full px-6">
        {step === "welcome" && (
          <form onSubmit={handleEmailPassword} className="flex-1 flex flex-col animate-fade-in pt-8">
            <div className="flex-1">
              {/* Clean title — no icons, no boxes */}
              <div className="mb-8">
                <h1 className="text-2xl font-bold">
                  {authMode === "login" ? "Bon retour." : "Créer un compte"}
                </h1>
                <p className="text-muted-foreground text-sm mt-1">
                  {authMode === "login"
                    ? "Connectez-vous pour continuer"
                    : "Rejoignez vos créateurs préférés"
                  }
                </p>
              </div>

              {/* Google — clean outline button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full h-11 rounded-xl border border-border bg-transparent flex items-center justify-center gap-3 text-sm font-medium text-foreground hover:bg-secondary/50 transition-colors disabled:opacity-50"
              >
                {googleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                )}
                Continuer avec Google
              </button>

              {/* Divider */}
              <div className="flex items-center gap-3 my-5">
                <div className="flex-1 h-px bg-border" />
                <span className="text-[11px] text-muted-foreground">ou</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              {/* Fields */}
              <div className="space-y-3">
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className="h-11"
                />
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Mot de passe"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 pr-11"
                    autoComplete={authMode === "login" ? "current-password" : "new-password"}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading || !email || !password}
                className="w-full mt-4 h-11 rounded-xl font-semibold"
                size="lg"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                  authMode === "login" ? "Se connecter" : "Créer mon compte"
                )}
              </Button>
            </div>

            {/* Toggle + terms */}
            <div className="pb-8 pt-6">
              <p className="text-center text-sm text-muted-foreground">
                {authMode === "login" ? "Pas de compte ?" : "Déjà un compte ?"}
                {" "}
                <button
                  type="button"
                  onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}
                  className="text-primary font-semibold"
                >
                  {authMode === "login" ? "S'inscrire" : "Se connecter"}
                </button>
              </p>
              <p className="text-[11px] text-muted-foreground text-center mt-3">
                En continuant, vous acceptez nos conditions
              </p>
            </div>
          </form>
        )}

        {step === "email-sent" && (
          <EmailSentStep email={email} />
        )}

        {step === "profile" && (
          <ProfileStep
            username={username} setUsername={setUsername}
            displayName={displayName} setDisplayName={setDisplayName}
            avatarPreview={avatarPreview} fileInputRef={fileInputRef}
            loading={loading} onAvatarSelect={handleAvatarSelect}
            onSubmit={handleCompleteProfile}
          />
        )}
      </div>
    </div>
  );
};

function EmailSentStep({ email }: { email: string }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center animate-fade-in text-center">
      <h1 className="text-xl font-bold mb-2">Vérifiez vos emails</h1>
      <p className="text-sm text-muted-foreground mb-1">Un lien a été envoyé à</p>
      <p className="text-sm font-semibold mb-6">{email}</p>
      <p className="text-xs text-muted-foreground max-w-[260px]">
        Cliquez sur le lien dans l'email pour vous connecter. Pensez à vérifier vos spams.
      </p>
    </div>
  );
}

function ProfileStep({
  username, setUsername, displayName, setDisplayName,
  avatarPreview, fileInputRef, loading, onAvatarSelect, onSubmit,
}: {
  username: string; setUsername: (v: string) => void;
  displayName: string; setDisplayName: (v: string) => void;
  avatarPreview: string | null;
  fileInputRef: React.RefObject<HTMLInputElement>;
  loading: boolean;
  onAvatarSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={onSubmit} className="flex-1 flex flex-col animate-fade-in pt-10">
      <div className="flex-1">
        <h1 className="text-xl font-bold mb-1">Votre profil</h1>
        <p className="text-sm text-muted-foreground mb-8">Dernière étape.</p>

        {/* Avatar */}
        <div className="flex justify-center mb-8">
          <button type="button" onClick={() => fileInputRef.current?.click()} className="relative group">
            <div className={cn(
              "h-20 w-20 rounded-full border-2 border-dashed flex items-center justify-center transition-colors",
              avatarPreview ? "border-primary" : "border-border"
            )}>
              {avatarPreview ? (
                <img src={avatarPreview} alt="" className="h-full w-full object-cover rounded-full" />
              ) : (
                <Camera className="h-5 w-5 text-muted-foreground" />
              )}
            </div>
          </button>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={onAvatarSelect} className="hidden" />
        </div>

        <div className="space-y-3">
          <Input placeholder="Pseudo" value={username} onChange={(e) => setUsername(e.target.value)} className="h-11" />
          <Input placeholder="Nom affiché (optionnel)" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="h-11" />
        </div>

        <Button type="submit" disabled={loading || !username.trim()} className="w-full mt-4 h-11 rounded-xl font-semibold" size="lg">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Continuer"}
        </Button>
      </div>
    </form>
  );
}

export default Auth;
