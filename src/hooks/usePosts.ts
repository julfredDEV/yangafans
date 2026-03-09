import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Tables } from "@/integrations/supabase/types";

type Post = Tables<"posts">;
type PostMedia = Tables<"post_media">;

export type PostWithMedia = Post & {
  post_media: PostMedia[];
  creator_profile?: Tables<"profiles"> | null;
  isPurchased?: boolean;
  isSubscribed?: boolean;
};

export function useFeedPosts() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["feedPosts", user?.id],
    queryFn: async () => {
      // If logged in, get followed creator IDs to prioritize their content
      let followedCreatorIds: string[] = [];

      if (user) {
        const { data: follows } = await supabase
          .from("follows")
          .select("creator_id")
          .eq("follower_id", user.id);
        followedCreatorIds = follows?.map(f => f.creator_id) || [];
      }

      // Fetch posts: followed creators + own posts + recent public posts
      let query = supabase
        .from("posts")
        .select("*, post_media(*)")
        .order("created_at", { ascending: false })
        .limit(30);

      const { data: posts, error: postsError } = await query;
      if (postsError) throw postsError;
      if (!posts) return [];

      // Get unique creator IDs
      const creatorIds = [...new Set(posts.map(p => p.creator_id))];

      // Fetch profiles for those creators
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .in("id", creatorIds);

      // If user logged in, fetch purchases and active subscriptions
      let purchasedPostIds = new Set<string>();
      let subscribedCreatorIds = new Set<string>();

      if (user) {
        const postIds = posts.map(p => p.id);
        const now = new Date().toISOString();

        const [purchasesRes, subsRes] = await Promise.all([
          supabase
            .from("purchases")
            .select("post_id")
            .eq("buyer_id", user.id)
            .in("post_id", postIds),
          supabase
            .from("subscriptions")
            .select("creator_id")
            .eq("subscriber_id", user.id)
            .eq("status", "active")
            .or(`expires_at.is.null,expires_at.gt.${now}`)
            .in("creator_id", creatorIds),
        ]);

        if (purchasesRes.data) {
          purchasedPostIds = new Set(purchasesRes.data.map(p => p.post_id));
        }
        if (subsRes.data) {
          subscribedCreatorIds = new Set(subsRes.data.map(s => s.creator_id));
        }
      }

      const followedSet = new Set(followedCreatorIds);

      // Sort: followed creators first, then recent
      const enriched = posts.map(post => ({
        ...post,
        creator_profile: profiles?.find(p => p.id === post.creator_id) || null,
        isPurchased: purchasedPostIds.has(post.id) || subscribedCreatorIds.has(post.creator_id) || post.creator_id === user?.id,
        isSubscribed: subscribedCreatorIds.has(post.creator_id),
        _isFollowed: followedSet.has(post.creator_id) || post.creator_id === user?.id,
      })) as (PostWithMedia & { _isFollowed: boolean })[];

      // Prioritize followed creators, then public content
      enriched.sort((a, b) => {
        if (a._isFollowed && !b._isFollowed) return -1;
        if (!a._isFollowed && b._isFollowed) return 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      return enriched as PostWithMedia[];
    },
  });
}

export function useCreatorPosts(creatorId?: string) {
  return useQuery({
    queryKey: ["creatorPosts", creatorId],
    queryFn: async () => {
      if (!creatorId) return [];
      const { data, error } = await supabase
        .from("posts")
        .select("*, post_media(*)")
        .eq("creator_id", creatorId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!creatorId,
  });
}

export function useMyPosts() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["myPosts", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("posts")
        .select("*, post_media(*)")
        .eq("creator_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (post: {
      caption?: string;
      visibility: "public" | "private" | "blur" | "ppv";
      price: number;
      mediaUrls: { url: string; type: "image" | "video" }[];
    }) => {
      if (!user) throw new Error("Not authenticated");

      const { data: postData, error: postError } = await supabase
        .from("posts")
        .insert({
          creator_id: user.id,
          caption: post.caption,
          visibility: post.visibility,
          price: post.price,
        })
        .select()
        .single();

      if (postError) throw postError;

      if (post.mediaUrls.length > 0) {
        const mediaToInsert = post.mediaUrls.map((media, index) => ({
          post_id: postData.id,
          media_url: media.url,
          media_type: media.type as "image" | "video",
          sort_order: index,
        }));

        const { error: mediaError } = await supabase
          .from("post_media")
          .insert(mediaToInsert);

        if (mediaError) throw mediaError;
      }

      return postData;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myPosts"] });
      queryClient.invalidateQueries({ queryKey: ["feedPosts"] });
    },
  });
}

export function useUpdatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ postId, updates }: {
      postId: string;
      updates: Partial<Pick<Post, "caption" | "visibility" | "price" | "is_pinned">>
    }) => {
      const { data, error } = await supabase
        .from("posts")
        .update(updates)
        .eq("id", postId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myPosts"] });
      queryClient.invalidateQueries({ queryKey: ["feedPosts"] });
    },
  });
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase
        .from("posts")
        .delete()
        .eq("id", postId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myPosts"] });
      queryClient.invalidateQueries({ queryKey: ["feedPosts"] });
    },
  });
}
