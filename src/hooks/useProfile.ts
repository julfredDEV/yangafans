import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesUpdate } from "@/integrations/supabase/types";

type Profile = Tables<"profiles">;

export function useProfile(userId?: string) {
  return useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, updates }: { userId: string; updates: TablesUpdate<"profiles"> }) => {
      const { data, error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", userId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["profile", data.id] });
    },
  });
}

export function useCreatorProfile(userId?: string) {
  return useQuery({
    queryKey: ["creatorProfile", userId],
    queryFn: async () => {
      if (!userId) return null;
      const { data, error } = await supabase
        .from("creator_profiles")
        .select("*")
        .eq("user_id", userId)
        .single();
      
      if (error && error.code !== "PGRST116") throw error;
      return data;
    },
    enabled: !!userId,
  });
}

export function useBecomeCreator() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ userId, subscriptionPrice }: { userId: string; subscriptionPrice: number }) => {
      // Create creator profile
      const { error: creatorError } = await supabase
        .from("creator_profiles")
        .insert({ user_id: userId, subscription_price: subscriptionPrice });
      
      if (creatorError) throw creatorError;
      
      // Update profile to mark as creator
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ is_creator: true })
        .eq("id", userId);
      
      if (profileError) throw profileError;
    },
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ["profile", userId] });
      queryClient.invalidateQueries({ queryKey: ["creatorProfile", userId] });
    },
  });
}
