import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useCheckFollow(creatorId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["follow", user?.id, creatorId],
    queryFn: async () => {
      if (!user || !creatorId) return null;
      const { data, error } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", user.id)
        .eq("creator_id", creatorId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!creatorId,
  });
}

export function useToggleFollow() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ creatorId, isFollowing }: { creatorId: string; isFollowing: boolean }) => {
      if (!user) throw new Error("Not authenticated");
      if (isFollowing) {
        await supabase.from("follows").delete().eq("follower_id", user.id).eq("creator_id", creatorId);
      } else {
        await supabase.from("follows").insert({ follower_id: user.id, creator_id: creatorId });
      }
    },
    onSuccess: (_, { creatorId }) => {
      qc.invalidateQueries({ queryKey: ["follow", user?.id, creatorId] });
      qc.invalidateQueries({ queryKey: ["followerCount"] });
      qc.invalidateQueries({ queryKey: ["feedPosts"] });
    },
  });
}

export function useFollowerCount(creatorId?: string) {
  return useQuery({
    queryKey: ["followerCount", creatorId],
    queryFn: async () => {
      if (!creatorId) return 0;
      const { count, error } = await supabase
        .from("follows")
        .select("id", { count: "exact", head: true })
        .eq("creator_id", creatorId);
      if (error) throw error;
      return count || 0;
    },
    enabled: !!creatorId,
  });
}
