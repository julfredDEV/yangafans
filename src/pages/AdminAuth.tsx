import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, ShieldCheck, KeyRound } from "lucide-react";
import { useMetaTags } from "@/hooks/useMetaTags";

/**
 * Stealth Admin Authentication Page
 * Accessible via /yanga-hq-access-772
 */
const AdminAuth = () => {
  useMetaTags({ 
    title: "Accès Sécurisé", 
    noIndex: true 
  });
  
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error("Identifiants incorrects.");
        return;
      }

      // Check if the user is actually an admin
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .single();

      if (roleError || !roleData) {
        await supabase.auth.signOut();
        toast.error("Accès restreint. Vous n'êtes pas administrateur.");
        return;
      }

      toast.success("Bienvenue dans le centre de contrôle.");
      navigate("/yanga-hq-access-772/dashboard");
    } catch (err) {
      toast.error("Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Portail de Sécurité</h1>
          <p className="text-zinc-500 text-sm">Veuillez vous authentifier pour accéder au terminal.</p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div className="space-y-2">
            <Input
              type="email"
              placeholder="Identifiant"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-zinc-900/50 border-zinc-800 h-12 focus:ring-primary/50"
              required
            />
          </div>
          <div className="space-y-2">
            <Input
              type="password"
              placeholder="Clé d'accès"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-zinc-900/50 border-zinc-800 h-12 focus:ring-primary/50"
              required
            />
          </div>
          <Button 
            type="submit" 
            className="w-full h-12 font-bold bg-primary hover:bg-primary/90 transition-all active:scale-[0.98]"
            disabled={loading}
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Déverrouiller"}
          </Button>
        </form>

        <div className="pt-8 flex items-center justify-center gap-2 text-[10px] text-zinc-600 uppercase tracking-[0.2em]">
          <KeyRound className="h-3 w-3" />
          <span>Section hautement sécurisée</span>
        </div>
      </div>
    </div>
  );
};

export default AdminAuth;
