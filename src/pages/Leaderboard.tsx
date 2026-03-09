import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { Flame, Loader2, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

function useLeaderboard() {
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const { data: creatorProfiles, error: cpErr } = await supabase
        .from("creator_profiles")
        .select("user_id, total_subscribers, total_posts, subscription_price, is_verified")
        .order("total_subscribers", { ascending: false })
        .limit(20);
      if (cpErr) throw cpErr;
      if (!creatorProfiles || creatorProfiles.length === 0) return [];

      const userIds = creatorProfiles.map(cp => cp.user_id);
      const { data: profiles, error: pErr } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url, is_creator")
        .in("id", userIds);
      if (pErr) throw pErr;

      return creatorProfiles.map(cp => {
        const profile = profiles?.find(p => p.id === cp.user_id);
        return { ...cp, ...profile, id: cp.user_id };
      }).filter(c => c.username);
    },
  });
}

const medals = ["🥇", "🥈", "🥉"];

const Leaderboard = () => {
  const { data: creators, isLoading } = useLeaderboard();

  return (
    <AppLayout>
      <PageHeader
        title="Classement"
        icon={<Flame className="h-5 w-5 text-secondary" />}
      />

      <div className="p-4 space-y-4 pb-24 md:pb-6 w-full animate-fade-in-up">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : creators && creators.length > 0 ? (
          <>
            {/* Top 3 Podium - uses CSS order */}
            {creators.length >= 3 && (
              <div className="flex items-end justify-center gap-4 pt-6 pb-4">
                {/* 2nd place */}
                <Link to={`/creator/${creators[1].id}`} className="flex flex-col items-center order-1">
                  <Avatar src={creators[1].avatar_url || undefined} alt={creators[1].username || ""} size="lg" />
                  <span className="text-lg mt-1">{medals[1]}</span>
                  <span className="text-xs font-semibold truncate max-w-[70px] mt-0.5">
                    {creators[1].display_name || creators[1].username}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{creators[1].total_subscribers} fans</span>
                </Link>
                {/* 1st place */}
                <Link to={`/creator/${creators[0].id}`} className="flex flex-col items-center order-2 -mt-4">
                  <Avatar src={creators[0].avatar_url || undefined} alt={creators[0].username || ""} size="xl" />
                  <span className="text-2xl mt-1">{medals[0]}</span>
                  <span className="text-sm font-bold truncate max-w-[80px] mt-0.5">
                    {creators[0].display_name || creators[0].username}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{creators[0].total_subscribers} fans</span>
                </Link>
                {/* 3rd place */}
                <Link to={`/creator/${creators[2].id}`} className="flex flex-col items-center order-3">
                  <Avatar src={creators[2].avatar_url || undefined} alt={creators[2].username || ""} size="lg" />
                  <span className="text-lg mt-1">{medals[2]}</span>
                  <span className="text-xs font-semibold truncate max-w-[70px] mt-0.5">
                    {creators[2].display_name || creators[2].username}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{creators[2].total_subscribers} fans</span>
                </Link>
              </div>
            )}

            {/* Full list */}
            <Card className="divide-y divide-border">
              {creators.map((item, index) => (
                <Link
                  key={item.id}
                  to={`/creator/${item.id}`}
                  className="flex items-center gap-3 p-3.5 hover:bg-muted/50 active:bg-muted transition-colors"
                >
                  <div className={cn(
                    "h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0",
                    index < 3 ? "gradient-gold text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}>
                    {index + 1}
                  </div>
                  <Avatar src={item.avatar_url || undefined} alt={item.username || "creator"} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-sm truncate">
                        {item.display_name || item.username}
                      </span>
                      {item.is_verified && <VerifiedBadge size="sm" />}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {item.total_subscribers} abonnés • {item.total_posts} posts
                    </span>
                  </div>
                </Link>
              ))}
            </Card>
          </>
        ) : (
          <EmptyState
            icon={Users}
            title="Aucun créateur"
            description="Les créateurs apparaîtront ici une fois inscrits"
          />
        )}
      </div>
    </AppLayout>
  );
};

export default Leaderboard;
