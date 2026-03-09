import { AppLayout } from "@/components/layout/AppLayout";
import { FeedCard } from "@/components/feed/FeedCard";
import { SkeletonFeed } from "@/components/shared/SkeletonFeed";
import { SocialProofBar } from "@/components/shared/SocialProof";
import { useFeedPosts } from "@/hooks/usePosts";
import { usePageTitle } from "@/hooks/usePageTitle";
import { Send, Bell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Link, Navigate } from "react-router-dom";
import { timeAgo } from "@/lib/timeAgo";
import { useUnreadCount } from "@/hooks/useNotifications";

const Index = () => {
  usePageTitle("Accueil", "Votre feed Yangafans");
  const { user, profile, loading } = useAuth();
  const { data: posts, isLoading } = useFeedPosts();
  const { data: unreadCount } = useUnreadCount();

  const settings = (profile as any)?.settings_json as Record<string, any> | null;
  if (!loading && user && profile?.username && !settings?.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  return (
    <AppLayout>
      {/* Header — minimal */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border md:hidden">
        <div className="flex items-center justify-between px-4 h-11">
          <span className="text-lg font-black tracking-tight italic">Yangafans</span>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <Link to="/notifications" className="p-1.5 relative">
                  <Bell className="h-5 w-5" strokeWidth={1.5} />
                  {(unreadCount || 0) > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-3.5 min-w-3.5 px-0.5 rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold flex items-center justify-center">
                      {unreadCount! > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
                <Link to="/inbox" className="p-1.5">
                  <Send className="h-5 w-5" strokeWidth={1.5} />
                </Link>
              </>
            ) : (
              <Link to="/auth">
                <span className="text-sm font-semibold text-primary">Connexion</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Subtle social proof for guests */}
      {!user && <SocialProofBar />}

      <main className="pt-2 pb-24 md:pt-4 md:pb-8">
        <div className="max-w-[600px] mx-auto">
          {/* Discovery / Following Horizontal Bar (Style MYM) */}
          <div className="bg-card/30 backdrop-blur-xl border-b border-white/5 py-4 mb-2">
            <div className="px-4 mb-3 flex items-center justify-between">
              <h2 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80">Découvrir les Tops</h2>
              <Link to="/discover" className="text-[10px] font-bold text-primary hover:underline">Voir tout</Link>
            </div>
            <div className="px-4">
              <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                <div className="flex-shrink-0 flex flex-col items-center gap-2">
                  <div className="w-[62px] h-[62px] rounded-full p-0.5 border-2 border-dashed border-muted-foreground/30 flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-muted/20 flex items-center justify-center text-muted-foreground">
                      <Plus className="h-5 w-5" />
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold">Moi</span>
                </div>

                {Array.from({ length: 6 }).map((_, i) => (
                  <Link key={i} to="/discover" className="flex-shrink-0 flex flex-col items-center gap-2 group">
                    <div className="relative w-[62px] h-[62px] rounded-full p-0.5 border-2 border-primary active:scale-95 transition-all">
                      <img 
                        src={`https://i.pravatar.cc/150?u=${i + 20}`} 
                        alt="Creator" 
                        className="w-full h-full rounded-full object-cover"
                      />
                      <div className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-background rounded-full shadow-sm"></div>
                    </div>
                    <span className="text-[10px] font-bold tracking-tight group-hover:text-primary transition-colors">Créateur V.</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="px-4 space-y-4">
            {isLoading ? (
              <SkeletonFeed count={3} />
            ) : posts && posts.length > 0 ? (
              posts.map((post) => (
                <FeedCard
                  key={post.id}
                  id={post.id}
                  creator={{
                    id: post.creator_id,
                    username: post.creator_profile?.username || "user",
                    avatar: post.creator_profile?.avatar_url || undefined,
                    verified: post.creator_profile?.is_creator || false,
                  }}
                  media={{
                    type: (post.post_media?.[0]?.media_type as "image" | "video") || "image",
                    url: post.post_media?.[0]?.media_url || "",
                    aspectRatio: "square",
                  }}
                  content={post.caption || ""}
                  price={post.price}
                  isLocked={post.visibility !== "public" && post.price > 0}
                  isPurchased={!!post.isPurchased}
                  likes={post.likes_count}
                  comments={post.comments_count}
                  timestamp={timeAgo(post.created_at)}
                />
              ))
            ) : (
              <div className="text-center py-20 px-6 bg-card/5 rounded-3xl border border-dashed border-white/5">
                <p className="text-muted-foreground text-sm mb-4">
                  {user 
                    ? "Abonnez-vous à des créateurs pour voir leur contenu ici"
                    : "Découvrez du contenu exclusif de créateurs"
                  }
                </p>
                <Button asChild variant="outline" size="sm" className="rounded-xl border-primary/20 hover:border-primary/50">
                  <Link to="/discover">Découvrir</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </AppLayout>
  );
};

export default Index;
