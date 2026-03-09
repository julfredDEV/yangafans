import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useStoryViews() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["story_views", user?.id],
    queryFn: async () => {
      if (!user) return new Set<string>();
      const { data, error } = await supabase
        .from("story_views")
        .select("story_id")
        .eq("user_id", user.id);

      if (error) throw error;
      return new Set((data || []).map((r) => r.story_id));
    },
    enabled: !!user,
    staleTime: 30000,
  });
}

export function useMarkStoryViewed() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (storyId: string) => {
      if (!user) return;
      await supabase
        .from("story_views")
        .upsert({ user_id: user.id, story_id: storyId }, { onConflict: "user_id,story_id" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["story_views", user?.id] });
    },
  });
}
