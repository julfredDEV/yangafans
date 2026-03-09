import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export interface StoryRow {
  id: string;
  creator_id: string;
  media_url: string;
  media_type: "image" | "video";
  caption: string | null;
  created_at: string;
  expires_at: string;
}

export function useStories() {
  return useQuery({
    queryKey: ["stories"],
    queryFn: async () => {
      // Explicitly filter non-expired stories (RLS also enforces this, but be explicit here)
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from("stories")
        .select("*")
        .gt("expires_at", now)
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Get unique creator IDs
      const creatorIds = [...new Set((data as StoryRow[]).map((s) => s.creator_id))];
      
      if (creatorIds.length === 0) return { stories: [] as StoryRow[], profiles: {} as Record<string, any> };

      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, avatar_url")
        .in("id", creatorIds);

      const profileMap: Record<string, any> = {};
      (profiles || []).forEach((p) => {
        profileMap[p.id] = p;
      });

      return { stories: data as StoryRow[], profiles: profileMap };
    },
    staleTime: 10000, // Refresh every 10s so new stories appear quickly
  });
}

export function useCreateStory() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file, caption }: { file: File; caption?: string }) => {
      if (!user) throw new Error("Non connecté");

      const mediaType = file.type.startsWith("video/") ? "video" : "image";
      const ext = file.name.split(".").pop() || (mediaType === "video" ? "mp4" : "jpg");
      const filePath = `${user.id}/${Date.now()}.${ext}`;

      // Upload to stories bucket
      const { error: uploadError } = await supabase.storage
        .from("stories")
        .upload(filePath, file, { contentType: file.type });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("stories")
        .getPublicUrl(filePath);

      // Insert story record
      const { error: insertError } = await supabase.from("stories").insert({
        creator_id: user.id,
        media_url: urlData.publicUrl,
        media_type: mediaType,
        caption: caption || null,
      });

      if (insertError) throw insertError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
      toast.success("Story publiée !");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erreur lors de la publication");
    },
  });
}

export function useDeleteStory() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (storyId: string) => {
      if (!user) throw new Error("Non connecté");
      const { error } = await supabase
        .from("stories")
        .delete()
        .eq("id", storyId)
        .eq("creator_id", user.id); // Extra safety: only own story
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["stories"] });
      toast.success("Story supprimée");
    },
    onError: (err: Error) => {
      toast.error(err.message || "Erreur lors de la suppression");
    },
  });
}
