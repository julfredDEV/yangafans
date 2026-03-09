import { useState } from "react";
import { usePageTitle } from "@/hooks/usePageTitle";
import { AppLayout } from "@/components/layout/AppLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Input } from "@/components/ui/input";
import { Avatar } from "@/components/shared/Avatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users, Heart, MessageCircle, Lock } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { label: "Tout", value: "all" },
  { label: "🔥 Populaires", value: "popular" },
  { label: "🆕 Nouveaux", value: "new" },
];

function useDiscoverCreators() {
  return useQuery({
    queryKey: ["discoverCreators"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("is_creator", true)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      const creatorIds = data.map(p => p.id);
      const { data: creatorProfiles } = await supabase
        .from("creator_profiles")
        .select("*")
        .in("user_id", creatorIds);
      return data.map(profile => ({
        ...profile,
        creatorProfile: creatorProfiles?.find(cp => cp.user_id === profile.id),
      }));
    },
  });
}

function useExplorePosts(category: string) {
  return useQuery({
    queryKey: ["explorePosts", category],
    queryFn: async () => {
      let query = supabase
        .from("posts")
        .select("id, likes_count, comments_count, visibility, price, post_media(*)")
        .eq("visibility", "public");

      if (category === "popular") {
        query = query.order("likes_count", { ascending: false });
      } else {
        query = query.order("created_at", { ascending: false });
      }

      const { data, error } = await query.limit(30);
      if (error) throw error;
      return data || [];
    },
  });
}

const Discover = () => {
  usePageTitle("Découvrir", "Explorez et découvrez de nouveaux créateurs sur Yangafans");
  const [searchTerm, setSearchTerm] = useState("");
  const [category, setCategory] = useState("all");
  const { data: creators, isLoading } = useDiscoverCreators();
  const { data: explorePosts } = useExplorePosts(category);

  const filteredCreators = creators?.filter(c =>
    !searchTerm ||
    c.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.display_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AppLayout>
      {/* Search bar */}
      <div className="sticky top-0 z-40 bg-background border-b border-border">
        <div className="px-3 py-2">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher des créateurs"
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        {!searchTerm && (
          <div className="px-3 pb-2 overflow-x-auto scrollbar-hide">
            <div className="flex gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.value}
                  onClick={() => setCategory(cat.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors",
                    category === cat.value
                      ? "bg-ink text-ink-foreground"
                      : "bg-secondary text-foreground"
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {searchTerm ? (
        /* Search results — creator list with subscription price */
        <div className="pb-16 md:pb-4">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-11 w-11 rounded-full" />
                  <div className="space-y-1.5"><Skeleton className="h-3.5 w-24" /><Skeleton className="h-3 w-16" /></div>
                </div>
              ))}
            </div>
          ) : filteredCreators && filteredCreators.length > 0 ? (
            <div>
              {filteredCreators.map((creator) => (
                <Link
                  key={creator.id}
                  to={`/creator/${creator.id}`}
                  className="flex items-center gap-3 px-4 py-2.5 active:bg-secondary transition-colors"
                >
                  <Avatar src={creator.avatar_url || undefined} alt={creator.username || "creator"} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-semibold text-sm">{creator.username}</span>
                      {creator.is_creator && <VerifiedBadge size="sm" />}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {creator.creatorProfile?.total_subscribers || 0} abonnés
                      {creator.creatorProfile?.subscription_price ? ` · ${creator.creatorProfile.subscription_price.toLocaleString()} XAF/mois` : ""}
                    </p>
                  </div>
                  <Button variant="default" size="sm" className="rounded-lg text-xs h-8 px-4 font-semibold">
                    {creator.creatorProfile?.subscription_price
                      ? `${(creator.creatorProfile.subscription_price / 1000).toFixed(0)}k XAF`
                      : "Gratuit"
                    }
                  </Button>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState icon={Users} title="Aucun résultat" description="Essayez un autre terme" />
          )}
        </div>
      ) : (
        <div className="pb-16 md:pb-4">
          {/* Suggested creators section */}
          {creators && creators.length > 0 && (
            <div className="px-4 py-3 border-b border-border">
              <p className="text-sm font-bold mb-3">Créateurs populaires</p>
              <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-1">
                {creators.slice(0, 8).map((creator) => (
                  <Link
                    key={creator.id}
                    to={`/creator/${creator.id}`}
                    className="flex flex-col items-center min-w-[100px] max-w-[100px] p-3 border border-border rounded-2xl"
                  >
                    <Avatar src={creator.avatar_url || undefined} alt={creator.username || ""} size="lg" />
                    <p className="text-xs font-semibold mt-2 truncate w-full text-center">{creator.username}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {creator.creatorProfile?.total_subscribers || 0} fans
                    </p>
                    <div className="mt-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                      {creator.creatorProfile?.subscription_price
                        ? `${creator.creatorProfile.subscription_price.toLocaleString()} XAF`
                        : "Gratuit"
                      }
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Explore grid */}
          {explorePosts && explorePosts.length > 0 ? (
            <ExploreGrid posts={explorePosts} />
          ) : (
            <div className="p-4">
              <p className="text-sm text-muted-foreground text-center py-8">Pas encore de contenu à explorer</p>
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
};

function ExploreGrid({ posts }: { posts: any[] }) {
  const items = posts.map(p => ({
    id: p.id,
    url: p.post_media?.[0]?.media_url,
    likes: p.likes_count,
    comments: p.comments_count,
  }));

  const rows: React.ReactNode[] = [];
  let idx = 0;
  let groupIndex = 0;

  while (idx < items.length) {
    for (let r = 0; r < 2 && idx < items.length; r++) {
      const rowItems = items.slice(idx, idx + 3);
      rows.push(
        <div key={`row-${idx}`} className="grid grid-cols-3 gap-0.5">
          {rowItems.map(item => <ExploreCell key={item.id} item={item} />)}
        </div>
      );
      idx += rowItems.length;
    }

    if (idx < items.length) {
      const large = items[idx];
      const small1 = items[idx + 1];
      const small2 = items[idx + 2];
      const leftLarge = groupIndex % 2 === 0;

      rows.push(
        <div key={`special-${idx}`} className="grid grid-cols-3 grid-rows-2 gap-0.5 aspect-[3/2]">
          {leftLarge ? (
            <>
              <div className="col-span-2 row-span-2"><ExploreCell item={large} large /></div>
              <div className="col-span-1 row-span-1">{small1 ? <ExploreCell item={small1} /> : <div className="bg-muted w-full h-full" />}</div>
              <div className="col-span-1 row-span-1">{small2 ? <ExploreCell item={small2} /> : <div className="bg-muted w-full h-full" />}</div>
            </>
          ) : (
            <>
              <div className="col-span-1 row-span-1">{small1 ? <ExploreCell item={small1} /> : <div className="bg-muted w-full h-full" />}</div>
              <div className="col-span-2 row-span-2 col-start-2"><ExploreCell item={large} large /></div>
              <div className="col-span-1 row-span-1">{small2 ? <ExploreCell item={small2} /> : <div className="bg-muted w-full h-full" />}</div>
            </>
          )}
        </div>
      );
      idx += 3;
      groupIndex++;
    }
  }

  return <div className="space-y-0.5">{rows}</div>;
}

function ExploreCell({ item, large }: { item: { id: string; url?: string; likes: number; comments: number }; large?: boolean }) {
  return (
    <Link
      to={`/post/${item.id}`}
      className={cn("relative bg-secondary overflow-hidden group", large ? "w-full h-full" : "aspect-square")}
    >
      {item.url ? (
        <img src={item.url} alt="" loading="lazy" className="w-full h-full object-cover" />
      ) : (
        <div className="w-full h-full bg-muted" />
      )}
      <div className="absolute inset-0 bg-background/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6">
        <div className="flex items-center gap-1.5 text-foreground font-semibold text-sm">
          <Heart className="h-5 w-5 fill-current" />
          {item.likes}
        </div>
        <div className="flex items-center gap-1.5 text-foreground font-semibold text-sm">
          <MessageCircle className="h-5 w-5 fill-current" />
          {item.comments}
        </div>
      </div>
    </Link>
  );
}

export default Discover;
