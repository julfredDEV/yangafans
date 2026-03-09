import { useState, createContext, useContext, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";

interface AuthTriggerContextType {
  requireAuth: (action?: string) => boolean;
  showAuthModal: (action?: string) => void;
}

const AuthTriggerContext = createContext<AuthTriggerContextType | undefined>(undefined);

const ACTION_COPY: Record<string, { title: string; desc: string }> = {
  like: { title: "Connectez-vous", desc: "pour liker ce contenu" },
  follow: { title: "Connectez-vous", desc: "pour suivre ce créateur" },
  subscribe: { title: "Connectez-vous", desc: "pour vous abonner" },
  save: { title: "Connectez-vous", desc: "pour sauvegarder ce post" },
  unlock: { title: "Connectez-vous", desc: "pour débloquer ce contenu" },
  comment: { title: "Connectez-vous", desc: "pour commenter" },
  message: { title: "Connectez-vous", desc: "pour envoyer un message" },
  default: { title: "Connectez-vous", desc: "pour continuer" },
};

export function AuthTriggerProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState("default");
  const [googleLoading, setGoogleLoading] = useState(false);

  const requireAuth = (actionName?: string): boolean => {
    if (user) return true;
    showAuthModal(actionName);
    return false;
  };

  const showAuthModal = (actionName?: string) => {
    setAction(actionName || "default");
    setOpen(true);
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const { error } = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (error) toast.error("Erreur de connexion");
      else setOpen(false);
    } catch {
      toast.error("Erreur réseau");
    } finally {
      setGoogleLoading(false);
    }
  };

  const config = ACTION_COPY[action] || ACTION_COPY.default;

  return (
    <AuthTriggerContext.Provider value={{ requireAuth, showAuthModal }}>
      {children}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-[320px] p-0 rounded-2xl overflow-hidden border-border bg-card gap-0">
          <button 
            onClick={() => setOpen(false)} 
            className="absolute top-3 right-3 z-10 p-1 rounded-full hover:bg-secondary transition-colors"
          >
            <X className="h-4 w-4 text-muted-foreground" />
          </button>

          <div className="px-6 pt-8 pb-6">
            {/* Simple text — no icons, no boxes */}
            <h2 className="text-lg font-bold">{config.title}</h2>
            <p className="text-sm text-muted-foreground mt-0.5 mb-6">{config.desc}</p>

            <div className="space-y-2.5">
              {/* Google */}
              <button
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full h-11 rounded-xl border border-border bg-transparent flex items-center justify-center gap-2.5 text-sm font-medium text-foreground hover:bg-secondary/50 transition-colors disabled:opacity-50"
              >
                {googleLoading ? (
                  <span className="animate-spin h-4 w-4 border-2 border-foreground border-t-transparent rounded-full" />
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

              {/* Email */}
              <Button
                onClick={() => { setOpen(false); navigate("/auth"); }}
                variant="outline"
                className="w-full h-11 rounded-xl text-sm font-medium"
              >
                Connexion par email
              </Button>
            </div>

            <p className="text-center text-[11px] text-muted-foreground mt-4">
              Pas de compte ?{" "}
              <button 
                onClick={() => { setOpen(false); navigate("/auth"); }}
                className="text-primary font-semibold"
              >
                S'inscrire
              </button>
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </AuthTriggerContext.Provider>
  );
}

export function useAuthTrigger() {
  const context = useContext(AuthTriggerContext);
  if (!context) throw new Error("useAuthTrigger must be used within AuthTriggerProvider");
  return context;
}
