import { Loader2, Lock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

function useFollowedCreatorsContent() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["creatorHighlights", user?.id],
    queryFn: async () => {
      // Get creators the user follows
      let creatorIds: string[] = [];
      if (user) {
        const { data: follows } = await supabase
          .from("follows")
          .select("creator_id")
          .eq("follower_id", user.id);
        creatorIds = follows?.map(f => f.creator_id) || [];
      }

      // If not following anyone, show popular creators
      if (creatorIds.length === 0) {
        const { data } = await supabase
          .from("profiles")
          .select("id, username, avatar_url, is_creator")
          .eq("is_creator", true)
          .order("updated_at", { ascending: false })
          .limit(12);
        return (data || []).map(c => ({
          id: c.id,
          username: c.username || "user",
          avatarUrl: c.avatar_url,
          hasExclusive: true,
          isFollowed: false,
        }));
      }

      // Get creator profiles with exclusive content indicator
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, avatar_url")
        .in("id", creatorIds);

      // Check which creators have recent exclusive content
      const { data: exclusivePosts } = await supabase
        .from("posts")
        .select("creator_id")
        .in("creator_id", creatorIds)
        .neq("visibility", "public")
        .order("created_at", { ascending: false })
        .limit(50);

      const creatorsWithExclusive = new Set(exclusivePosts?.map(p => p.creator_id) || []);

      return (profiles || []).map(p => ({
        id: p.id,
        username: p.username || "user",
        avatarUrl: p.avatar_url,
        hasExclusive: creatorsWithExclusive.has(p.id),
        isFollowed: true,
      }));
    },
    staleTime: 60000,
  });
}

export function CreatorHighlights() {
  const { data: creators, isLoading } = useFollowedCreatorsContent();

  if (isLoading) {
    return (
      <div className="py-3 px-4 border-b border-border">
        <div className="flex items-center justify-center py-4">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (!creators || creators.length === 0) return null;

  return (
    <div className="py-3 px-4 overflow-x-auto scrollbar-hide border-b border-border">
      <div className="flex gap-4">
        {creators.map((creator) => (
          <Link
            key={creator.id}
            to={`/creator/${creator.id}`}
            className="flex flex-col items-center gap-1.5 min-w-0"
          >
            {/* Ring: gradient if has exclusive content, muted if not */}
            <div className={creator.hasExclusive ? "story-ring" : "p-[2.5px] bg-muted rounded-full"}>
              <div className="bg-background rounded-full p-[2px]">
                <div className="h-[56px] w-[56px] rounded-full bg-muted overflow-hidden relative">
                  {creator.avatarUrl ? (
                    <img src={creator.avatarUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-sm font-semibold text-muted-foreground">
                      {creator.username.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {/* Lock icon for exclusive content */}
                  {creator.hasExclusive && (
                    <div className="absolute bottom-0 right-0 bg-primary rounded-full p-0.5">
                      <Lock className="h-2.5 w-2.5 text-primary-foreground" />
                    </div>
                  )}
                </div>
              </div>
            </div>
            <span className="text-[11px] text-foreground truncate w-[66px] text-center">
              {creator.username}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
