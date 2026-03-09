import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useLikeStatus(postId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["like", postId, user?.id],
    queryFn: async () => {
      if (!user || !postId) return false;
      const { data } = await supabase
        .from("likes")
        .select("id")
        .eq("user_id", user.id)
        .eq("post_id", postId)
        .maybeSingle();
      return !!data;
    },
    enabled: !!user && !!postId,
  });
}

export function useToggleLike() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, isLiked }: { postId: string; isLiked: boolean }) => {
      if (!user) throw new Error("Not authenticated");
      if (isLiked) {
        await supabase.from("likes").delete().eq("user_id", user.id).eq("post_id", postId);
      } else {
        await supabase.from("likes").insert({ user_id: user.id, post_id: postId });
      }
    },
    onSuccess: (_, { postId }) => {
      qc.invalidateQueries({ queryKey: ["like", postId] });
      qc.invalidateQueries({ queryKey: ["liked-posts"] });
      qc.invalidateQueries({ queryKey: ["feedPosts"] });
      qc.invalidateQueries({ queryKey: ["post", postId] });
    },
  });
}

export function useSaveStatus(postId?: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["save", postId, user?.id],
    queryFn: async () => {
      if (!user || !postId) return false;
      const { data } = await supabase
        .from("saves")
        .select("id")
        .eq("user_id", user.id)
        .eq("post_id", postId)
        .maybeSingle();
      return !!data;
    },
    enabled: !!user && !!postId,
  });
}

export function useToggleSave() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, isSaved }: { postId: string; isSaved: boolean }) => {
      if (!user) throw new Error("Not authenticated");
      if (isSaved) {
        await supabase.from("saves").delete().eq("user_id", user.id).eq("post_id", postId);
      } else {
        await supabase.from("saves").insert({ user_id: user.id, post_id: postId });
      }
    },
    onSuccess: (_, { postId }) => {
      qc.invalidateQueries({ queryKey: ["save", postId] });
      qc.invalidateQueries({ queryKey: ["saved-posts"] });
    },
  });
}

export function useLikedPosts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["liked-posts", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data: likeRows, error } = await supabase
        .from("likes")
        .select("post_id, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (!likeRows || likeRows.length === 0) return [];

      const postIds = likeRows.map(l => l.post_id);
      const { data: posts } = await supabase
        .from("posts")
        .select("*, post_media(*)")
        .in("id", postIds);

      return likeRows.map(l => {
        const post = posts?.find(p => p.id === l.post_id);
        return post ? { ...post, liked_at: l.created_at } : null;
      }).filter(Boolean);
    },
    enabled: !!user,
  });
}

export function useSavedPosts() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["saved-posts", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data: saveRows, error } = await supabase
        .from("saves")
        .select("post_id, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (!saveRows || saveRows.length === 0) return [];

      const postIds = saveRows.map(s => s.post_id);
      const { data: posts } = await supabase
        .from("posts")
        .select("*, post_media(*)")
        .in("id", postIds);

      return saveRows.map(s => {
        const post = posts?.find(p => p.id === s.post_id);
        return post ? { ...post, saved_at: s.created_at } : null;
      }).filter(Boolean);
    },
    enabled: !!user,
  });
}

export function useComments(postId?: string) {
  return useQuery({
    queryKey: ["comments", postId],
    queryFn: async () => {
      if (!postId) return [];
      const { data, error } = await supabase
        .from("comments")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      if (!data || data.length === 0) return [];

      const userIds = [...new Set(data.map(c => c.user_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, avatar_url, display_name")
        .in("id", userIds);
      return data.map(c => ({
        ...c,
        profile: profiles?.find(p => p.id === c.user_id),
      }));
    },
    enabled: !!postId,
  });
}

export function useAddComment() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, content }: { postId: string; content: string }) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase
        .from("comments")
        .insert({ user_id: user.id, post_id: postId, content });
      if (error) throw error;
    },
    onSuccess: (_, { postId }) => {
      qc.invalidateQueries({ queryKey: ["comments", postId] });
      qc.invalidateQueries({ queryKey: ["post", postId] });
    },
  });
}
