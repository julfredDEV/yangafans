import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useMySubscriptions() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["mySubscriptions", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("subscriber_id", user.id)
        .eq("status", "active")
        .or(`expires_at.is.null,expires_at.gt.${now}`);

      if (error) throw error;
      if (!data || data.length === 0) return [];

      // Fetch creator profiles
      const creatorIds = data.map(s => s.creator_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", creatorIds);

      return data.map(sub => ({
        ...sub,
        creator: profiles?.find(p => p.id === sub.creator_id),
      }));
    },
    enabled: !!user,
  });
}

export function useMySubscribers() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["mySubscribers", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("creator_id", user.id)
        .eq("status", "active")
        .or(`expires_at.is.null,expires_at.gt.${now}`);

      if (error) throw error;
      if (!data || data.length === 0) return [];

      const subscriberIds = data.map(s => s.subscriber_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", subscriberIds);

      return data.map(sub => ({
        ...sub,
        subscriber: profiles?.find(p => p.id === sub.subscriber_id),
      }));
    },
    enabled: !!user,
  });
}

export function useSubscribe() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async ({ creatorId, amount }: { creatorId: string; amount: number }) => {
      if (!user) throw new Error("Not authenticated");

      const { data, error } = await supabase.functions.invoke("process-payment", {
        body: { type: "subscription", targetId: creatorId, amount },
      });

      if (error) {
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mySubscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
      queryClient.invalidateQueries({ queryKey: ["wallet", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["transactions", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["feedPosts"] });
      queryClient.invalidateQueries({ queryKey: ["follow"] });
    },
  });
}

export function useCheckSubscription(creatorId?: string) {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["subscription", user?.id, creatorId],
    queryFn: async () => {
      if (!user || !creatorId) return null;
      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("subscriber_id", user.id)
        .eq("creator_id", creatorId)
        .eq("status", "active")
        .or(`expires_at.is.null,expires_at.gt.${now}`)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!user && !!creatorId,
  });
}
