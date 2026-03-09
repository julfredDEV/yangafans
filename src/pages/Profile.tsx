import { AppLayout } from "@/components/layout/AppLayout";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Grid3X3, Heart, Bookmark, Settings, Users, Film, Share2, Wallet, Plus, Play, ChevronRight, Sparkles } from "lucide-react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useWallet } from "@/hooks/useWallet";
import { useMySubscriptions } from "@/hooks/useSubscriptions";
import { useMyPurchases } from "@/hooks/usePurchases";
import { useCreatorProfile } from "@/hooks/useProfile";
import { useCreatorPosts } from "@/hooks/usePosts";
import { useFollowerCount } from "@/hooks/useFollows";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar } from "@/components/shared/Avatar";
import { ContentGrid } from "@/components/creator/ContentGrid";
import { useShare } from "@/hooks/useShare";

function useLikedPosts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["likedPosts", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("likes")
        .select("post_id, posts(id, post_media(media_url))")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });
}

function useSavedPosts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["savedPosts", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("saves")
        .select("post_id, posts(id, post_media(media_url))")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    enabled: !!user,
  });
}

const Profile = () => {
  const { user, profile } = useAuth();
  usePageTitle(profile?.username ? `@${profile.username}` : "Profil", "Votre profil Yangafans");
  const { data: wallet } = useWallet();
  const { data: subscriptions } = useMySubscriptions();
  const { data: purchases } = useMyPurchases();
  const { data: likedPosts } = useLikedPosts();
  const { data: savedPosts } = useSavedPosts();
  const { data: creatorProfile } = useCreatorProfile(user?.id);
  const { data: posts } = useCreatorPosts(user?.id);
  const { data: followerCount } = useFollowerCount(user?.id);
  const navigate = useNavigate();
  const { share } = useShare();
  const isCreator = profile?.is_creator;

  const subscriptionCount = subscriptions?.length || 0;
  const settings = (profile?.settings_json as any) || {};
  const categories: string[] = settings.preferred_categories || [];
  const category = categories[0] || (isCreator ? "Créateur" : undefined);

  const contentItems = posts?.map(post => ({
    id: post.id,
    thumbnail: post.post_media?.[0]?.media_url || "",
    type: (post.post_media?.[0]?.media_type as "image" | "video") || "image",
    isLocked: false,
    isPurchased: true,
    price: post.price,
  })) || [];

  const PostGrid = ({ items }: { items: any[] }) => (
    <div className="grid grid-cols-3 gap-2 p-4">
      {items.map((item: any) => {
        const post = item.posts;
        const media = post?.post_media?.[0];
        const isVideo = media?.media_type === "video";
        
        return (
          <Link 
            key={item.post_id} 
            to={`/post/${item.post_id}`} 
            className="aspect-square rounded-xl overflow-hidden bg-muted hover:opacity-90 transition-all active:scale-95 relative group"
          >
            {media?.media_url ? (
              <>
                <img src={media.media_url} alt="" loading="lazy" className="w-full h-full object-cover" />
                {isVideo && (
                  <div className="absolute top-2 right-2 p-1 rounded-full bg-black/40 backdrop-blur-md">
                    <Play className="h-2.5 w-2.5 text-white fill-white" />
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full bg-muted/50 flex items-center justify-center">
                <Film className="h-5 w-5 text-muted-foreground/20" />
              </div>
            )}
          </Link>
        );
      })}
    </div>
  );

  return (
    <AppLayout>
      {/* Header - Frosted Glass & Premium Pill */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center justify-between px-6 h-16">
          {/* Hide balance in header if we show the wallet card below (for fans) or if preferred for creators */}
          <div className="w-10" /> 
          <span className="font-bold tracking-tight text-foreground/90">{profile?.username || "Profil"}</span>
          <div className="flex items-center gap-1">
            <button onClick={() => share("/profile")} className="p-2.5 rounded-full hover:bg-secondary transition-colors">
              <Share2 className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <Link to="/settings" className="p-2.5 rounded-full hover:bg-secondary transition-colors">
              <Settings className="h-5 w-5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-[600px] mx-auto pb-20 md:pb-8">
        {/* Banner - Rounded */}
        <div className="h-40 md:h-48 bg-gradient-to-br from-secondary/30 via-muted/20 to-accent/30 relative overflow-hidden mx-4 mt-4 rounded-2xl">
          {creatorProfile?.banner_url && (
            <img src={creatorProfile.banner_url} alt="" className="w-full h-full object-cover" />
          )}
        </div>

        {/* Profile Info Section */}
        <div className="px-6 -mt-12 relative z-10">
          <div className="flex items-end justify-between mb-4">
            {/* Avatar with ring */}
            <div className="story-ring-premium p-[3px] rounded-full">
              <div className="p-[3px] bg-background rounded-full">
                <div className="h-24 w-24 rounded-full bg-muted overflow-hidden border-4 border-background">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-2xl font-bold text-muted-foreground">
                      {(profile?.username || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              {isCreator ? (
                <Button variant="outline" className="h-10 px-6 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 active:scale-95 transition-all font-semibold" asChild>
                  <Link to="/dashboard">Dashboard</Link>
                </Button>
              ) : (
                <Button 
                  className="h-10 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 border-none shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 active:scale-95 transition-all font-semibold" 
                  onClick={() => navigate("/become-creator")}
                >
                  <Sparkles className="mr-2 h-4 w-4 fill-white" />
                  Devenir créateur
                </Button>
              )}
            </div>
          </div>

          {/* Name + Bio */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-0.5">
              <h1 className="font-bold text-2xl tracking-tight">{profile?.display_name || profile?.username}</h1>
              {isCreator && <VerifiedBadge size="md" />}
            </div>
            {category && (
              <p className="text-sm font-medium text-primary mb-3">{category}</p>
            )}
            {profile?.bio && (
              <p className="text-[15px] leading-relaxed text-foreground/80 whitespace-pre-line mt-4 font-medium">{profile.bio}</p>
            )}
          </div>

          {/* Quick Wallet Summary for Fans */}
          {!isCreator && user && (
            <div className="mb-8 p-4 rounded-2xl bg-gradient-to-br from-secondary/50 to-background border border-white/5 shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Wallet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Votre Solde</p>
                    <p className="text-lg font-bold">{(wallet?.balance || 0).toLocaleString()} XAF</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="rounded-xl border-primary/20 text-primary hover:bg-primary/5 font-bold" asChild>
                  <Link to="/wallet">Recharger <Plus className="ml-1 h-3.5 w-3.5" /></Link>
                </Button>
              </div>
            </div>
          )}

          {/* Stats - Premium Pills */}
          <div className="flex flex-wrap gap-2 mb-8">
            {isCreator && (
              <div className="px-4 py-2 rounded-full border border-white/5 bg-secondary/40 backdrop-blur-sm shadow-sm group hover:border-primary/20 transition-colors">
                <span className="text-[15px] font-bold">{(posts?.length || 0).toLocaleString()}</span>
                <span className="text-xs text-muted-foreground ml-1.5 font-medium">posts</span>
              </div>
            )}
            <div className="px-4 py-2 rounded-full border border-white/5 bg-secondary/40 backdrop-blur-sm shadow-sm hover:border-primary/20 transition-colors">
              <span className="text-[15px] font-bold">{(followerCount || 0).toLocaleString()}</span>
              <span className="text-xs text-muted-foreground ml-1.5 font-medium">followers</span>
            </div>
            <div className="px-4 py-2 rounded-full border border-white/5 bg-secondary/40 backdrop-blur-sm shadow-sm hover:border-primary/20 transition-colors">
              <span className="text-[15px] font-bold">{subscriptionCount.toLocaleString()}</span>
              <span className="text-xs text-muted-foreground ml-1.5 font-medium">abonnements</span>
            </div>
            {isCreator && (
              <div className="px-4 py-2 rounded-full border border-white/5 bg-secondary/40 backdrop-blur-sm shadow-sm hover:border-primary/20 transition-colors">
                <span className="text-[15px] font-bold">{(creatorProfile?.total_subscribers || 0).toLocaleString()}</span>
                <span className="text-xs text-muted-foreground ml-1.5 font-medium">fans</span>
              </div>
            )}
          </div>
        </div>

        {/* Content Tabs - Minimal Style */}
        <Tabs defaultValue={isCreator ? "posts" : "purchases"} className="mt-4">
          <TabsList className="w-full justify-around border-t border-b border-border/40 rounded-none bg-transparent h-12 p-0">
            {isCreator && (
              <TabsTrigger 
                value="posts" 
                className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none"
              >
                <Grid3X3 className="h-5 w-5" />
              </TabsTrigger>
            )}
            <TabsTrigger 
              value="purchases" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <Film className="h-5 w-5" />
            </TabsTrigger>
            <TabsTrigger 
              value="subscriptions" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <Users className="h-5 w-5" />
            </TabsTrigger>
            <TabsTrigger 
              value="liked" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <Heart className="h-5 w-5" />
            </TabsTrigger>
            <TabsTrigger 
              value="saved" 
              className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              <Bookmark className="h-5 w-5" />
            </TabsTrigger>
          </TabsList>

          {isCreator && (
            <TabsContent value="posts" className="mt-0">
              {contentItems.length > 0 ? <ContentGrid items={contentItems} /> : (
                <EmptyTab icon={<Grid3X3 className="h-10 w-10" strokeWidth={1} />} text="Aucun post" />
              )}
            </TabsContent>
          )}

          <TabsContent value="purchases" className="mt-0">
            {purchases && purchases.length > 0 ? (
              <PostGrid items={purchases.map((p: any) => ({ post_id: p.post_id, posts: { id: p.post_id, post_media: [] } }))} />
            ) : (
              <EmptyTab icon={<Film className="h-10 w-10" strokeWidth={1} />} text="Aucun achat" />
            )}
          </TabsContent>

          <TabsContent value="subscriptions" className="mt-0">
            {subscriptions && subscriptions.length > 0 ? (
              <div className="p-4 space-y-2">
                {subscriptions.map((sub: any) => (
                  <Link
                    key={sub.id}
                    to={`/creator/${sub.creator_id}`}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border/30 bg-background/30 hover:bg-accent/30 transition-colors"
                  >
                    <Avatar src={sub.creator?.avatar_url || undefined} alt={sub.creator?.username || ""} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{sub.creator?.username || "Créateur"}</p>
                      <p className="text-xs text-muted-foreground">{sub.amount?.toLocaleString()} XAF/mois</p>
                    </div>
                    <span className="text-xs text-earn font-semibold">Actif</span>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyTab icon={<Users className="h-10 w-10" strokeWidth={1} />} text="Aucun abonnement" cta={{ label: "Découvrir", to: "/discover" }} />
            )}
          </TabsContent>

          <TabsContent value="liked" className="mt-0">
            {likedPosts && likedPosts.length > 0 ? (
              <PostGrid items={likedPosts} />
            ) : (
              <EmptyTab icon={<Heart className="h-10 w-10" strokeWidth={1} />} text="Aucun like" />
            )}
          </TabsContent>

          <TabsContent value="saved" className="mt-0">
            {savedPosts && savedPosts.length > 0 ? (
              <PostGrid items={savedPosts} />
            ) : (
              <EmptyTab icon={<Bookmark className="h-10 w-10" strokeWidth={1} />} text="Aucun contenu enregistré" />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AppLayout>
  );
};

function EmptyTab({ icon, text, cta }: { icon: React.ReactNode; text: string; cta?: { label: string; to: string } }) {
  return (
    <div className="text-center py-20">
      <div className="mx-auto text-muted-foreground/20 mb-4">{icon}</div>
      <p className="text-sm text-muted-foreground">{text}</p>
      {cta && (
        <Button variant="outline" size="sm" className="mt-4 rounded-xl" asChild>
          <Link to={cta.to}>{cta.label}</Link>
        </Button>
      )}
    </div>
  );
}

export default Profile;
