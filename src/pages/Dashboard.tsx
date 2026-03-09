import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Avatar } from "@/components/shared/Avatar";
import { 
  TrendingUp, Users, ImageIcon, DollarSign, Plus,
  Eye, Trash2, Lock, Unlock, Loader2, Crown, Star, ArrowUpRight,
  CheckCircle2, Circle, Copy, ExternalLink
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCreatorStats } from "@/hooks/useCreatorStats";
import { useMyPosts, useUpdatePost, useDeletePost } from "@/hooks/usePosts";
import { useMySubscribers } from "@/hooks/useSubscriptions";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import { toast } from "sonner";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useMetaTags } from "@/hooks/useMetaTags";

const OnboardingChecklist = ({ profile, stats }: { profile: any; stats: any }) => {
  const isProfileComplete = !!(profile?.bio && profile?.avatar_url);
  const isPriceSet = (stats?.subscriptionPrice || 0) > 0;
  const isPostCreated = (stats?.postsCount || 0) > 0;
  
  const steps = [
    { 
      id: "profile", 
      label: "Compléter ton profil (Photo & Bio)", 
      completed: isProfileComplete,
      link: "/settings"
    },
    { 
      id: "price", 
      label: "Fixer ton prix d'abonnement", 
      completed: isPriceSet,
      link: "/settings"
    },
    { 
      id: "post", 
      label: "Publier ton premier contenu exclusif", 
      completed: isPostCreated,
      link: "/create"
    },
    { 
      id: "share", 
      label: "Partager ton lien sur WhatsApp / TikTok", 
      completed: false, // Always show as CTA until they click? Or just a persistent CTA
      isCta: true
    }
  ];

  const allCompleted = isProfileComplete && isPriceSet && isPostCreated;
  if (allCompleted) return null;

  const copyLink = () => {
    const url = `${window.location.origin}/creator/${profile?.id}`;
    navigator.clipboard.writeText(url);
    toast.success("Lien copié ! Partage-le maintenant.");
  };

  return (
    <div className="mx-6 mb-8 p-6 rounded-2xl border-2 border-primary/20 bg-primary/5">
      <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
        🚀 Checklist de démarrage
      </h3>
      <div className="space-y-3">
        {steps.map((step) => (
          <div key={step.id} className="flex items-center justify-between group">
            <div className="flex items-center gap-3">
              {step.completed ? (
                <CheckCircle2 className="h-5 w-5 text-green-500 fill-green-500/10" />
              ) : (
                <Circle className="h-5 w-5 text-muted-foreground/30" />
              )}
              <span className={cn(
                "text-sm font-medium",
                step.completed ? "text-muted-foreground line-through" : "text-foreground"
              )}>
                {step.label}
              </span>
            </div>
            {!step.completed && (
              step.isCta ? (
                <Button variant="ghost" size="sm" onClick={copyLink} className="h-8 px-2 text-primary hover:text-primary hover:bg-primary/10">
                  <Copy className="h-3.5 w-3.5 mr-1" /> Copier
                </Button>
              ) : (
                <Link to={step.link!}>
                  <Button variant="ghost" size="sm" className="h-8 px-2 text-primary hover:text-primary hover:bg-primary/10">
                    Go <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </Link>
              )
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

function useTopFans() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["topFans", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data: posts } = await supabase
        .from("posts")
        .select("id")
        .eq("creator_id", user.id);
      if (!posts || posts.length === 0) return [];

      const postIds = posts.map(p => p.id);
      const { data: purchases } = await supabase
        .from("purchases")
        .select("buyer_id, amount")
        .in("post_id", postIds);

      if (!purchases || purchases.length === 0) return [];

      const fanMap: Record<string, number> = {};
      purchases.forEach(p => {
        fanMap[p.buyer_id] = (fanMap[p.buyer_id] || 0) + p.amount;
      });

      const sorted = Object.entries(fanMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

      const buyerIds = sorted.map(([id]) => id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", buyerIds);

      return sorted.map(([id, totalSpent], index) => ({
        rank: index + 1,
        userId: id,
        totalSpent,
        profile: profiles?.find(p => p.id === id),
      }));
    },
    enabled: !!user,
  });
}

const Dashboard = () => {
  const { profile } = useAuth();
  const { data: stats, isLoading: statsLoading } = useCreatorStats();
  const { data: posts, isLoading: postsLoading } = useMyPosts();
  const { data: subscribers } = useMySubscribers();
  const { data: topFans, isLoading: fansLoading } = useTopFans();
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();

  const formatXAF = (amount: number) => new Intl.NumberFormat("fr-FR").format(amount) + " XAF";

  const handleToggleVisibility = async (postId: string, currentVisibility: string) => {
    const newVisibility = currentVisibility === "public" ? "blur" : "public";
    try {
      await updatePost.mutateAsync({ postId, updates: { visibility: newVisibility as "public" | "blur" } });
      toast.success("Visibilité mise à jour");
    } catch { toast.error("Erreur"); }
  };

  const handleDeletePost = async (postId: string) => {
    try { await deletePost.mutateAsync(postId); toast.success("Post supprimé"); }
    catch { toast.error("Erreur"); }
  };

  if (statsLoading) {
    return (
      <AppLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Dashboard"
        showBack={false}
      />

      <div className="max-w-2xl mx-auto pb-20 md:pb-8">
        {/* Welcome Section - Minimal */}
        <div className="px-6 pt-8 pb-6">
          <h2 className="text-2xl font-bold tracking-tight">
            {profile?.display_name || profile?.username || "Créateur"}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">Vos performances</p>
        </div>

        <OnboardingChecklist profile={profile} stats={stats} />

        {/* Key Metrics - Clean Cards */}
        <div className="px-6 pb-8 space-y-3">
          <div className="p-5 rounded-2xl border border-border/50 bg-card/30 backdrop-blur-sm">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium mb-1">Revenus du mois</p>
                <p className="text-3xl font-bold tracking-tight">{formatXAF(stats?.earningsMonth || 0)}</p>
              </div>
              <DollarSign className="h-5 w-5 text-primary/40" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-xl border border-border/40 bg-background/50">
              <p className="text-xs text-muted-foreground mb-1.5">Aujourd'hui</p>
              <p className="text-lg font-bold">{formatXAF(stats?.earningsToday || 0)}</p>
            </div>
            <div className="p-4 rounded-xl border border-border/40 bg-background/50">
              <p className="text-xs text-muted-foreground mb-1.5">Abonnés</p>
              <p className="text-lg font-bold">{stats?.subscribersCount || 0}</p>
            </div>
            <div className="p-4 rounded-xl border border-border/40 bg-background/50">
              <p className="text-xs text-muted-foreground mb-1.5">Posts</p>
              <p className="text-lg font-bold">{stats?.postsCount || 0}</p>
            </div>
          </div>
        </div>

        {/* Tabs - Minimal Style */}
        <Tabs defaultValue="overview" className="mt-2">
          <TabsList className="w-full justify-start gap-1 rounded-none border-b border-border/40 bg-transparent h-auto p-0 px-6">
            <TabsTrigger 
              value="overview" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-3 px-0 mr-6"
            >
              Aperçu
            </TabsTrigger>
            <TabsTrigger 
              value="fans" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-3 px-0 mr-6"
            >
              Fans
            </TabsTrigger>
            <TabsTrigger 
              value="media" 
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none pb-3 px-0"
            >
              Médias
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-0 px-6 py-6">
            <div className="mb-6">
              <p className="text-sm font-semibold mb-4">Revenus (7 derniers jours)</p>
              <div className="h-48 rounded-xl border border-border/40 bg-background/30 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.earningsChart || []}>
                    <defs>
                      <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                    <XAxis 
                      dataKey="name" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={11} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={11} 
                      tickFormatter={(v) => `${v / 1000}k`} 
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--background))", 
                        border: "1px solid hsl(var(--border))", 
                        borderRadius: "12px", 
                        fontSize: "12px",
                        padding: "8px 12px"
                      }}
                      formatter={(value: number) => [formatXAF(value), "Revenus"]}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="earnings" 
                      stroke="hsl(var(--primary))" 
                      fillOpacity={1} 
                      fill="url(#colorEarnings)" 
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="text-center p-4 rounded-xl border border-border/40 bg-background/30">
                <p className="text-2xl font-bold mb-1">{stats?.ppvSalesCount || 0}</p>
                <p className="text-xs text-muted-foreground">Ventes PPV</p>
              </div>
              <div className="text-center p-4 rounded-xl border border-border/40 bg-background/30">
                <p className="text-2xl font-bold mb-1">{stats?.subscribersCount || 0}</p>
                <p className="text-xs text-muted-foreground">Abonnés</p>
              </div>
              <div className="text-center p-4 rounded-xl border border-border/40 bg-background/30">
                <p className="text-2xl font-bold mb-1">{stats?.postsCount || 0}</p>
                <p className="text-xs text-muted-foreground">Posts</p>
              </div>
            </div>
          </TabsContent>

          {/* Fans Tab */}
          <TabsContent value="fans" className="mt-0">
            <div className="px-6 pt-6 pb-3">
              <p className="text-sm font-semibold">Top Fans</p>
              <p className="text-xs text-muted-foreground mt-0.5">Par dépenses totales</p>
            </div>

            {fansLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : topFans && topFans.length > 0 ? (
              <div className="px-6 space-y-2">
                {topFans.map((fan) => (
                  <div 
                    key={fan.userId} 
                    className="flex items-center gap-3 p-3 rounded-xl border border-border/30 bg-background/30 hover:bg-accent/30 transition-colors"
                  >
                    <div className="w-6 flex items-center justify-center">
                      {fan.rank <= 3 ? (
                        <Crown 
                          className={cn(
                            "h-4 w-4",
                            fan.rank === 1 && "text-yellow-500",
                            fan.rank === 2 && "text-muted-foreground",
                            fan.rank === 3 && "text-amber-700"
                          )} 
                          fill="currentColor" 
                        />
                      ) : (
                        <span className="text-xs text-muted-foreground font-medium">{fan.rank}</span>
                      )}
                    </div>
                    <Avatar src={fan.profile?.avatar_url || undefined} alt={fan.profile?.username || ""} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{fan.profile?.username || "Utilisateur"}</p>
                      {fan.profile?.display_name && (
                        <p className="text-xs text-muted-foreground truncate">{fan.profile.display_name}</p>
                      )}
                    </div>
                    <span className="text-sm font-semibold">{formatXAF(fan.totalSpent)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12">
                <EmptyState icon={Users} title="Aucun fan pour le moment" description="Vos top fans apparaîtront ici" />
              </div>
            )}

            {subscribers && subscribers.length > 0 && (
              <>
                <div className="px-6 pt-6 pb-3 mt-4 border-t border-border/40">
                  <p className="text-sm font-semibold">Abonnés actifs</p>
                </div>
                <div className="px-6 space-y-2">
                  {subscribers.map((sub: any) => (
                    <div 
                      key={sub.id} 
                      className="flex items-center gap-3 p-3 rounded-xl border border-border/30 bg-background/30"
                    >
                      <Avatar src={sub.subscriber?.avatar_url || undefined} alt={sub.subscriber?.username || ""} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{sub.subscriber?.username || "Utilisateur"}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{formatXAF(sub.amount)}/mois</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </TabsContent>

          {/* Media Tab */}
          <TabsContent value="media" className="mt-0 px-6 pt-6">
            {postsLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {posts.map((post) => (
                  <div key={post.id} className="relative aspect-square rounded-lg overflow-hidden bg-muted group">
                    {post.post_media?.[0] ? (
                      <img 
                        src={post.post_media[0].media_url} 
                        alt="" 
                        className="w-full h-full object-cover" 
                        loading="lazy" 
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="h-6 w-6 text-muted-foreground/40" />
                      </div>
                    )}
                    
                    {/* Hover Overlay - Minimal */}
                    <div className="absolute inset-0 bg-background/0 group-hover:bg-background/60 backdrop-blur-0 group-hover:backdrop-blur-sm transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                      <button 
                        onClick={() => handleToggleVisibility(post.id, post.visibility)} 
                        className="p-2.5 rounded-full bg-background/90 border border-border/50 hover:bg-accent transition-colors"
                      >
                        {post.visibility === "public" ? 
                          <Unlock className="h-4 w-4" /> : 
                          <Lock className="h-4 w-4" />
                        }
                      </button>
                      <Link 
                        to={`/post/${post.id}`} 
                        className="p-2.5 rounded-full bg-background/90 border border-border/50 hover:bg-accent transition-colors"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="p-2.5 rounded-full bg-background/90 border border-border/50 hover:bg-destructive/10 transition-colors">
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer ce post ?</AlertDialogTitle>
                            <AlertDialogDescription>Cette action est irréversible.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeletePost(post.id)}>Supprimer</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                    
                    {post.visibility !== "public" && (
                      <div className="absolute top-2 right-2">
                        <div className="p-1.5 rounded-full bg-background/80 backdrop-blur-sm">
                          <Lock className="h-3 w-3" />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12">
                <EmptyState
                  icon={ImageIcon}
                  title="Aucun contenu"
                  description="Publiez votre premier contenu"
                  action={<Button asChild><Link to="/create">Créer</Link></Button>}
                />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

export default Dashboard;
