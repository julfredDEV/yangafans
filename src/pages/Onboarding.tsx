import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import {
  ArrowRight, Sparkles, Users, Wallet, Check, Loader2, ChevronRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type OnboardingStep = "welcome" | "category" | "creators" | "wallet" | "done";

const CATEGORIES = [
  { value: "fitness", emoji: "💪", label: "Fitness" },
  { value: "music", emoji: "🎵", label: "Musique" },
  { value: "art", emoji: "🎨", label: "Art & Design" },
  { value: "gaming", emoji: "🎮", label: "Gaming" },
  { value: "food", emoji: "🍳", label: "Cuisine" },
  { value: "fashion", emoji: "👗", label: "Mode" },
  { value: "education", emoji: "📚", label: "Éducation" },
  { value: "tech", emoji: "💻", label: "Tech" },
  { value: "lifestyle", emoji: "✨", label: "Lifestyle" },
  { value: "comedy", emoji: "😂", label: "Humour" },
  { value: "beauty", emoji: "💄", label: "Beauté" },
  { value: "sports", emoji: "⚽", label: "Sport" },
  { value: "adult", emoji: "🔞", label: "Adulte (18+)" },
  { value: "sexy", emoji: "🌶️", label: "Sexy" },
];

const WALLET_PACKS = [
  { amount: 1000, label: "1 000 XAF", desc: "Pour essayer" },
  { amount: 2500, label: "2 500 XAF", desc: "Le plus populaire", popular: true },
  { amount: 5000, label: "5 000 XAF", desc: "Pour les fans" },
];

function useSuggestedCreators() {
  return useQuery({
    queryKey: ["onboardingCreators"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url, bio, is_creator")
        .eq("is_creator", true)
        .order("updated_at", { ascending: false })
        .limit(10);
      if (error) throw error;

      const ids = (data || []).map(p => p.id);
      const { data: cp } = await supabase
        .from("creator_profiles")
        .select("user_id, total_subscribers, subscription_price")
        .in("user_id", ids);

      return (data || []).map(p => ({
        ...p,
        subscribers: cp?.find(c => c.user_id === p.id)?.total_subscribers || 0,
        price: cp?.find(c => c.user_id === p.id)?.subscription_price || 0,
      }));
    },
  });
}

function useFollowCreator() {
  const { user } = useAuth();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (creatorId: string) => {
      if (!user) throw new Error("Not authenticated");
      const { data: existing } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", user.id)
        .eq("creator_id", creatorId)
        .maybeSingle();
      if (existing) {
        await supabase.from("follows").delete().eq("id", existing.id);
        return { followed: false };
      } else {
        await supabase.from("follows").insert({ follower_id: user.id, creator_id: creatorId });
        return { followed: true };
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["follows"] });
    },
  });
}

const Onboarding = () => {
  const navigate = useNavigate();
  const { user, profile, updateProfile } = useAuth();
  const [step, setStep] = useState<OnboardingStep>("welcome");
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(new Set());
  const [followedIds, setFollowedIds] = useState<Set<string>>(new Set());
  const [pendingId, setPendingId] = useState<string | null>(null);
  const { data: creators, isLoading } = useSuggestedCreators();
  const followMutation = useFollowCreator();

  const completeOnboarding = async () => {
    if (!user) return;
    const currentSettings = (profile as any)?.settings_json || {};
    await updateProfile({
      settings_json: {
        ...currentSettings,
        onboarding_completed: true,
        preferred_categories: Array.from(selectedCategories),
        show_adult_content: selectedCategories.has("adult") || selectedCategories.has("sexy"),
      } as any,
    });
    navigate("/", { replace: true });
  };

  const handleFollow = async (creatorId: string) => {
    setPendingId(creatorId);
    try {
      const result = await followMutation.mutateAsync(creatorId);
      setFollowedIds(prev => {
        const next = new Set(prev);
        if (result.followed) next.add(creatorId);
        else next.delete(creatorId);
        return next;
      });
    } catch {
      toast.error("Erreur");
    } finally {
      setPendingId(null);
    }
  };

  const toggleCategory = (value: string) => {
    setSelectedCategories(prev => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };

  const steps: OnboardingStep[] = ["welcome", "category", "creators", "wallet"];
  const currentIdx = steps.indexOf(step);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress bar */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="flex gap-1.5 px-6 py-3">
          {steps.map((s, i) => (
            <div
              key={s}
              className={cn(
                "flex-1 h-1 rounded-full transition-all duration-300",
                i <= currentIdx ? "bg-ink" : "bg-border"
              )}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col max-w-md mx-auto w-full pt-4">
        {/* Step 1: Welcome */}
        {step === "welcome" && (
          <div className="flex-1 flex flex-col p-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <div className="h-24 w-24 rounded-[32px] bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center mb-8 shadow-2xl shadow-primary/20">
                <Sparkles className="h-12 w-12 text-white" />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight mb-4">
                Bienvenue,{" "}
                <span className="text-primary">{profile?.display_name || profile?.username || ""}</span> 👋
              </h1>
              <p className="text-muted-foreground font-medium max-w-xs mb-12">
                Rejoignez la plus grande communauté de créateurs d'Afrique centrale.
              </p>

              <div className="w-full space-y-4 text-left">
                {[
                  { icon: Users, text: "Découvrez des contenus exclusifs" },
                  { icon: Wallet, text: "Soutenez vos artistes préférés" },
                  { icon: Sparkles, text: "Expérience premium, sans publicité" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-4 p-4 rounded-[24px] bg-secondary/30 border border-white/5 backdrop-blur-sm">
                    <div className="h-10 w-10 rounded-2xl bg-background flex items-center justify-center flex-shrink-0 shadow-sm">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-sm font-bold">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button
              onClick={() => setStep("category")}
              className="w-full h-14 rounded-[24px] text-base font-bold mt-10 shadow-lg shadow-primary/20 active:scale-[0.98] transition-all"
            >
              Démarrer l'aventure <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        )}

        {/* Step 2: Category selection */}
        {step === "category" && (
          <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-right-6 duration-500">
            <div className="px-8 pt-4 pb-6">
              <h1 className="text-2xl font-extrabold tracking-tight mb-2">Vos intérêts</h1>
              <p className="text-sm font-medium text-muted-foreground">
                Personnalisez votre feed selon vos goûts.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-4 scrollbar-hide">
              <div className="grid grid-cols-2 gap-3 pb-8">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategories.has(cat.value);
                  const isAdult = cat.value === "adult" || cat.value === "sexy";
                  return (
                    <button
                      key={cat.value}
                      onClick={() => toggleCategory(cat.value)}
                      className={cn(
                        "flex flex-col items-center justify-center p-6 rounded-[32px] border-2 transition-all active:scale-[0.98] group",
                        isSelected
                          ? isAdult
                            ? "border-destructive bg-destructive/10"
                            : "border-primary bg-primary/5 shadow-[0_0_20px_rgba(var(--primary-rgb),0.1)]"
                          : "border-white/5 bg-secondary/20 hover:bg-secondary/40"
                      )}
                    >
                      <span className="text-3xl mb-3 group-hover:scale-110 transition-transform">{cat.emoji}</span>
                      <span className={cn(
                        "text-xs font-bold uppercase tracking-widest",
                        isSelected ? "text-foreground" : "text-muted-foreground/60"
                      )}>{cat.label}</span>
                      
                      {isSelected && (
                        <div className={cn(
                          "absolute top-3 right-3 h-5 w-5 rounded-full flex items-center justify-center shadow-sm",
                          isAdult ? "bg-destructive text-white" : "bg-primary text-primary-foreground"
                        )}>
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adult warning - Floating fixed at bottom? No, just in a sticky-like zone */}
            {(selectedCategories.has("adult") || selectedCategories.has("sexy")) && (
              <div className="px-8 py-2">
                <div className="p-4 rounded-2xl bg-destructive/10 border border-destructive/20 animate-in fade-in duration-300">
                  <p className="text-[10px] text-destructive font-bold text-center leading-tight">
                    ⚠️ En sélectionnant ces catégories, vous confirmez avoir plus de 18 ans.
                  </p>
                </div>
              </div>
            )}

            <div className="p-8 pt-4">
              <Button
                onClick={() => setStep("creators")}
                className="w-full h-14 rounded-[24px] text-base font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all"
                disabled={selectedCategories.size === 0}
              >
                Continuer ({selectedCategories.size}) <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Follow creators */}
        {step === "creators" && (
          <div className="flex-1 flex flex-col animate-in fade-in slide-in-from-right-6 duration-500">
            <div className="px-8 pt-4 pb-6">
              <h1 className="text-2xl font-extrabold tracking-tight mb-2">Suivez nos stars</h1>
              <p className="text-sm font-medium text-muted-foreground">
                Inspiration garantie pour votre feed.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-6 scrollbar-hide">
              {isLoading ? (
                <div className="flex justify-center py-20">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : creators && creators.length > 0 ? (
                <div className="space-y-3 pb-8">
                  {creators.map((creator) => {
                    const isFollowed = followedIds.has(creator.id);
                    return (
                      <div
                        key={creator.id}
                        className="flex items-center gap-4 p-4 rounded-[24px] border border-white/5 bg-secondary/20 transition-all hover:bg-secondary/40"
                      >
                        <Avatar src={creator.avatar_url || undefined} alt={creator.username || ""} size="lg" className="border-2 border-background" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="font-bold text-sm truncate">{creator.username}</span>
                            <VerifiedBadge size="sm" />
                          </div>
                          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest truncate">
                            {creator.subscribers.toLocaleString()} fans
                          </p>
                        </div>
                        <Button
                          variant={isFollowed ? "secondary" : "default"}
                          size="sm"
                          className={cn(
                            "rounded-[16px] text-[11px] h-9 px-5 font-bold transition-all active:scale-95",
                            isFollowed ? "bg-primary/10 text-primary hover:bg-primary/20" : ""
                          )}
                          onClick={() => handleFollow(creator.id)}
                          disabled={pendingId === creator.id}
                        >
                          {pendingId === creator.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : isFollowed ? (
                            "Suivi"
                          ) : (
                            "Suivre"
                          )}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-20 grayscale opacity-40">
                  <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Users className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-bold text-muted-foreground">Pas encore de créateurs</p>
                </div>
              )}
            </div>

            <div className="p-8 pt-4">
              <Button
                onClick={() => setStep("wallet")}
                className="w-full h-14 rounded-[24px] text-base font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all"
              >
                {followedIds.size > 0 ? `C'est parti (${followedIds.size})` : "Plus tard"} <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Wallet top-up */}
        {step === "wallet" && (
          <div className="flex-1 flex flex-col p-8 animate-in fade-in slide-in-from-right-6 duration-500">
            <div className="text-center mb-10">
              <h1 className="text-2xl font-extrabold tracking-tight mb-2">Prêt à soutenir ?</h1>
              <p className="text-sm font-medium text-muted-foreground">
                Rechargez votre portefeuille pour ne rien rater.
              </p>
            </div>

            <div className="flex-1 space-y-4">
              {WALLET_PACKS.map((pack) => (
                <button
                  key={pack.amount}
                  onClick={() => {
                    navigate(`/wallet`, { state: { action: "recharge" } });
                    completeOnboarding();
                  }}
                  className={cn(
                    "w-full flex items-center justify-between p-6 rounded-[32px] border-2 transition-all active:scale-[0.98] group",
                    pack.popular
                      ? "border-primary bg-primary/5 shadow-[0_0_25px_rgba(var(--primary-rgb),0.1)]"
                      : "border-white/5 bg-secondary/20 hover:bg-secondary/40"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-12 w-12 rounded-[18px] flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-110",
                      pack.popular ? "bg-primary text-white" : "bg-secondary text-primary"
                    )}>
                      <Wallet className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-extrabold text-base">{pack.label}</p>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60 tracking-widest">{pack.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-primary opacity-40" />
                </button>
              ))}

              <div className="pt-8 text-center space-y-1">
                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest">
                  Paiement 100% sécurisé
                </p>
                <div className="flex items-center justify-center gap-4 opacity-30 grayscale">
                    <span className="text-[9px] font-black uppercase">MTN MoMo</span>
                    <span className="text-[9px] font-black uppercase">Orange Money</span>
                    <span className="text-[9px] font-black uppercase">Free</span>
                </div>
              </div>
            </div>

            <div className="pt-8">
              <Button
                variant="ghost"
                onClick={completeOnboarding}
                className="w-full h-14 rounded-[24px] text-sm font-bold text-muted-foreground hover:bg-secondary/50"
              >
                Ignorer pour l'instant
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
