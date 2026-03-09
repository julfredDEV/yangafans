import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/shared/Avatar";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  ArrowLeft, ArrowRight, Camera, Check, Loader2, Sparkles, Wallet, User, Image as ImageIcon, Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";

const OPERATORS = [
  { id: "mtn", label: "MTN Mobile Money" },
  { id: "orange", label: "Orange Money" },
  { id: "airtel", label: "Airtel Money" },
];

const STEPS = [
  { title: "Profil", icon: User },
  { title: "Tarif", icon: Wallet },
  { title: "Retrait", icon: Sparkles },
];

export default function BecomeCreator() {
  const { user, profile, updateProfile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [displayName, setDisplayName] = useState(profile?.display_name || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState(profile?.avatar_url || "");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [subscriptionPrice, setSubscriptionPrice] = useState("2500");
  const [withdrawalOperator, setWithdrawalOperator] = useState("mtn");
  const [withdrawalPhone, setWithdrawalPhone] = useState("");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleBannerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerFile(file);
    setBannerPreview(URL.createObjectURL(file));
  };

  const validateStep = () => {
    if (step === 0) {
      if (!displayName.trim()) { toast.error("Nom d'affichage requis"); return false; }
      if (!bio.trim() || bio.trim().length < 10) { toast.error("Bio requise (min 10 caractères)"); return false; }
      return true;
    }
    if (step === 1) {
      const price = parseInt(subscriptionPrice);
      if (isNaN(price) || price < 500) { toast.error("Prix minimum : 500 XAF"); return false; }
      if (price > 100000) { toast.error("Prix maximum : 100 000 XAF"); return false; }
      return true;
    }
    if (step === 2) {
      if (!withdrawalPhone.trim() || withdrawalPhone.trim().length < 8) { toast.error("Numéro de téléphone invalide"); return false; }
      return true;
    }
    return true;
  };

  const nextStep = () => { if (!validateStep()) return; setStep((s) => Math.min(s + 1, 2)); };

  const handleSubmit = async () => {
    if (!validateStep() || !user) return;
    setLoading(true);
    try {
      let avatarUrl = profile?.avatar_url || null;
      if (avatarFile) {
        const ext = avatarFile.name.split(".").pop();
        const path = `${user.id}/avatar.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("avatars").upload(path, avatarFile, { upsert: true });
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
        avatarUrl = urlData.publicUrl;
      }

      let bannerUrl: string | null = null;
      if (bannerFile) {
        const ext = bannerFile.name.split(".").pop();
        const path = `${user.id}/banner.${ext}`;
        const { error: uploadErr } = await supabase.storage.from("banners").upload(path, bannerFile, { upsert: true });
        if (uploadErr) throw uploadErr;
        const { data: urlData } = supabase.storage.from("banners").getPublicUrl(path);
        bannerUrl = urlData.publicUrl;
      }

      await updateProfile({ display_name: displayName.trim(), bio: bio.trim(), avatar_url: avatarUrl, is_creator: true });

      const { error: creatorErr } = await supabase.from("creator_profiles").insert({
        user_id: user.id,
        subscription_price: parseInt(subscriptionPrice),
        banner_url: bannerUrl,
        withdrawal_operator: withdrawalOperator,
        withdrawal_phone: withdrawalPhone.trim(),
      } as any);

      if (creatorErr) {
        if (creatorErr.code === "23505") {
          await supabase.from("creator_profiles").update({
            subscription_price: parseInt(subscriptionPrice),
            banner_url: bannerUrl,
            withdrawal_operator: withdrawalOperator,
            withdrawal_phone: withdrawalPhone.trim(),
          } as any).eq("user_id", user.id);
        } else { throw creatorErr; }
      }

      await refreshProfile();
      toast.success("Mode créateur activé ! 🎉");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de l'activation");
    } finally { setLoading(false); }
  };

  return (
    <AppLayout>
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center justify-between px-6 h-16 max-w-lg mx-auto">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-secondary transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <span className="font-bold tracking-tight">Devenir créateur</span>
          <div className="w-9" />
        </div>
      </header>

      <div className="p-6 pb-24 md:pb-8 max-w-lg mx-auto space-y-8 animate-fade-in-up">
        {/* Step indicator - Premium minimalist */}
        <div className="flex items-center justify-center gap-3 px-2">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center">
              <div 
                className={cn(
                  "h-2 rounded-full transition-all duration-500 ease-out",
                  i === step ? "w-10 bg-primary" : i < step ? "w-4 bg-primary/40" : "w-4 bg-muted"
                )} 
              />
              {i < STEPS.length - 1 && <div className="w-1" />}
            </div>
          ))}
        </div>

        {/* Step 0: Profile */}
        {step === 0 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold tracking-tight mb-2">Configurez votre profil</h2>
              <p className="text-sm text-muted-foreground font-medium">Capturez l'attention de vos futurs fans dès le premier coup d'œil.</p>
            </div>
            
            <div className="space-y-6">
              <div className="relative group">
                <label className="block rounded-3xl overflow-hidden h-40 bg-secondary/30 border border-white/5 hover:border-primary/20 transition-all cursor-pointer shadow-inner">
                  {bannerPreview ? (
                    <img src={bannerPreview} alt="Banner" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center gap-2 text-muted-foreground/40">
                      <div className="h-10 w-10 rounded-2xl bg-background/50 flex items-center justify-center">
                        <Plus className="h-5 w-5" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest">Bannière</span>
                    </div>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={handleBannerChange} />
                </label>
                
                <div className="absolute -bottom-6 left-6 story-ring-premium p-[3px] rounded-full bg-background ring-4 ring-background shadow-xl">
                  <label className="relative block h-24 w-24 rounded-full bg-muted overflow-hidden border-2 border-background cursor-pointer group-hover:scale-105 transition-transform">
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-2xl font-bold text-muted-foreground">
                        {(displayName || profile?.username || "A").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="h-6 w-6 text-white" />
                    </div>
                    <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                  </label>
                </div>
              </div>

              <div className="pt-8 space-y-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Nom Public</label>
                  <Input 
                    placeholder="Votre nom de scène" 
                    value={displayName} 
                    onChange={(e) => setDisplayName(e.target.value)} 
                    maxLength={50} 
                    className="h-14 px-5 rounded-[20px] bg-secondary/30 border-white/5 font-bold text-lg"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Biographie</label>
                  <Textarea 
                    placeholder="Dites à vos fans ce qu'ils vont découvrir..." 
                    value={bio} 
                    onChange={(e) => setBio(e.target.value)} 
                    maxLength={300} 
                    className="min-h-[120px] px-5 py-4 rounded-[24px] bg-secondary/30 border-white/5 font-medium leading-relaxed" 
                  />
                  <div className="flex justify-end pr-2 font-mono text-[9px] text-muted-foreground">
                    {bio.length}/300
                  </div>
                </div>
              </div>
            </div>

            <Button className="w-full h-14 rounded-[20px] text-base font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all" onClick={nextStep}>
              Continuer <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        )}

        {/* Step 1: Pricing */}
        {step === 1 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold tracking-tight mb-2">Fixez votre prix</h2>
              <p className="text-sm text-muted-foreground font-medium px-4">Choisissez un montant mensuel attractif pour vos abonnés.</p>
            </div>

            <div className="space-y-6">
              <div className="p-8 rounded-[32px] bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 shadow-inner">
                <label className="text-[10px] font-bold text-primary/70 uppercase tracking-widest block text-center mb-4">Abonnement Mensuel</label>
                <div className="flex items-center justify-center gap-4">
                  <Input 
                    type="number" 
                    min={500} 
                    max={100000} 
                    step={100} 
                    value={subscriptionPrice}
                    onChange={(e) => setSubscriptionPrice(e.target.value)} 
                    className="h-20 w-40 text-center text-4xl font-extrabold bg-transparent border-none focus:ring-0" 
                  />
                  <span className="text-xl font-bold text-muted-foreground opacity-50">XAF</span>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Potentiel de revenus estimé</p>
                <div className="grid grid-cols-2 gap-3">
                  {[10, 100].map((fans) => {
                    const price = parseInt(subscriptionPrice) || 0;
                    const earning = Math.floor(price * fans * 0.8);
                    return (
                      <div key={fans} className="p-5 rounded-[24px] bg-secondary/30 border border-white/5 text-center">
                        <p className="text-lg font-extrabold text-primary">{earning.toLocaleString()} <span className="text-[10px] opacity-70">XAF</span></p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase mt-1">avec {fans} fans</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 p-4 rounded-2xl bg-muted/50 items-center">
                <div className="h-8 w-8 rounded-full bg-background flex items-center justify-center flex-shrink-0 shadow-sm text-xs">ℹ️</div>
                <p className="text-[11px] text-muted-foreground font-medium leading-tight">
                  Vous gardez <span className="text-foreground font-bold italic">80% des revenus</span> générés. La plateforme retient 20% pour les frais de service et processing.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button variant="outline" onClick={() => setStep(0)} className="h-14 flex-1 rounded-[20px] border-white/5 bg-secondary/20 hover:bg-secondary/40 font-bold transition-all">
                Retour
              </Button>
              <Button onClick={nextStep} className="h-14 flex-[2] rounded-[20px] font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all">
                Continuer
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Withdrawal */}
        {step === 2 && (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center">
              <h2 className="text-2xl font-extrabold tracking-tight mb-2">Compte de retrait</h2>
              <p className="text-sm text-muted-foreground font-medium">Où souhaitez-vous recevoir votre argent ?</p>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Opérateur de paiement</label>
                <div className="grid grid-cols-1 gap-2.5">
                  {OPERATORS.map((op) => (
                    <button 
                      key={op.id} 
                      onClick={() => setWithdrawalOperator(op.id)}
                      className={cn(
                        "flex items-center justify-between p-4 px-6 rounded-[24px] border transition-all active:scale-[0.98]",
                        withdrawalOperator === op.id 
                          ? "border-primary bg-primary/10 shadow-[0_0_15px_rgba(var(--primary-rgb),0.1)]" 
                          : "border-white/5 bg-secondary/30 hover:bg-secondary/50"
                      )}
                    >
                      <span className="text-sm font-bold">{op.label}</span>
                      <div className={cn(
                        "h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all",
                        withdrawalOperator === op.id ? "border-primary bg-primary" : "border-muted/30"
                      )}>
                        {withdrawalOperator === op.id && <Check className="h-3 w-3 text-white" />}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Numéro de téléphone</label>
                <Input 
                  type="tel" 
                  placeholder="Ex: 6 XX XX XX XX" 
                  value={withdrawalPhone}
                  onChange={(e) => setWithdrawalPhone(e.target.value)} 
                  maxLength={15}
                  className="h-14 px-5 rounded-[20px] bg-secondary/30 border-white/5 font-bold text-lg"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setStep(1)} 
                className="h-14 flex-1 rounded-[20px] border-white/5 bg-secondary/20 hover:bg-secondary/40 font-bold transition-all"
                disabled={loading}
              >
                Retour
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={loading} 
                className="h-14 flex-[2] rounded-[20px] bg-gradient-to-r from-purple-600 to-indigo-600 border-none font-bold shadow-lg shadow-purple-500/20 active:scale-[0.98] transition-all"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><Sparkles className="h-5 w-5 mr-2" /> Activer mon mode Créateur</>}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
