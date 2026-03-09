import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useMyPurchases() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["myPurchases", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("purchases")
        .select(`
          *,
          post:post_id (
            id,
            caption,
            price,
            post_media (*)
          )
        `)
        .eq("buyer_id", user.id)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useCheckPurchase(postId?: string) {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["purchase", user?.id, postId],
    queryFn: async () => {
      if (!user || !postId) return null;
      const { data, error } = await supabase
        .from("purchases")
        .select("*")
        .eq("buyer_id", user.id)
        .eq("post_id", postId)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user && !!postId,
  });
}

export function usePurchasePost() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async ({ postId, amount }: { postId: string; amount: number }) => {
      if (!user) throw new Error("Not authenticated");
      
      const { data, error } = await supabase.functions.invoke("process-payment", {
        body: { type: "ppv", targetId: postId, amount },
      });
      
      if (error) {
        // Supabase puts the body in error.context for non-2xx responses
        try {
          const errBody = await (error as any).context?.json?.();
          if (errBody?.error === "Solde insuffisant") {
            throw new Error(JSON.stringify({ type: "INSUFFICIENT_BALANCE", required: errBody.required, balance: errBody.balance }));
          }
          throw new Error(errBody?.error || error.message || "Erreur de paiement");
        } catch (e: any) {
          if (e.message?.includes("INSUFFICIENT_BALANCE")) throw e;
          throw new Error(error.message || "Erreur de paiement");
        }
      }
      if (data?.error) {
        if (data.error === "Solde insuffisant") {
          throw new Error(JSON.stringify({ type: "INSUFFICIENT_BALANCE", required: data.required, balance: data.balance }));
        }
        throw new Error(data.error);
      }
      return data;
    },
    onSuccess: (_, { postId }) => {
      queryClient.invalidateQueries({ queryKey: ["myPurchases"] });
      queryClient.invalidateQueries({ queryKey: ["purchase", user?.id, postId] });
      queryClient.invalidateQueries({ queryKey: ["wallet", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["feedPosts"] });
    },
  });
}

// Hook to get sales stats for creator dashboard
export function useMyPostSales() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["myPostSales", user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data: myPosts } = await supabase
        .from("posts")
        .select("id")
        .eq("creator_id", user.id);
      
      if (!myPosts || myPosts.length === 0) return [];
      
      const postIds = myPosts.map(p => p.id);
      
      const { data, error } = await supabase
        .from("purchases")
        .select(`
          *,
          post:post_id (
            id,
            caption,
            price
          ),
          buyer:buyer_id (
            username,
            display_name,
            avatar_url
          )
        `)
        .in("post_id", postIds)
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}
