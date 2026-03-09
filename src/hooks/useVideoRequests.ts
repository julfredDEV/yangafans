import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useMyVideoRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["videoRequests", "fan", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("video_requests")
        .select("*")
        .eq("fan_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (!data || data.length === 0) return [];

      const creatorIds = [...new Set(data.map(r => r.creator_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", creatorIds);
      return data.map(r => ({
        ...r,
        creator_profile: profiles?.find(p => p.id === r.creator_id),
      }));
    },
    enabled: !!user,
  });
}

export function useCreatorVideoRequests() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["videoRequests", "creator", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("video_requests")
        .select("*")
        .eq("creator_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (!data || data.length === 0) return [];

      const fanIds = [...new Set(data.map(r => r.fan_id))];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id, username, display_name, avatar_url")
        .in("id", fanIds);
      return data.map(r => ({
        ...r,
        fan_profile: profiles?.find(p => p.id === r.fan_id),
      }));
    },
    enabled: !!user,
  });
}

export function useCreateVideoRequest() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ creatorId, description, price }: { creatorId: string; description: string; price: number }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase.functions.invoke("process-payment", {
        body: { type: "video_request", targetId: creatorId, amount: price, description },
      });
      if (error) {
        try {
          const errBody = await (error as any).context?.json?.();
          if (errBody?.error === "Solde insuffisant") {
            throw new Error(JSON.stringify({ type: "INSUFFICIENT_BALANCE", required: errBody.required, balance: errBody.balance }));
          }
          throw new Error(errBody?.error || error.message || "Erreur");
        } catch (e: any) {
          if (e.message?.includes("INSUFFICIENT_BALANCE")) throw e;
          throw new Error(error.message || "Erreur");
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
      qc.invalidateQueries({ queryKey: ["videoRequests"] });
      qc.invalidateQueries({ queryKey: ["wallet", user?.id] });
      qc.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });
}

export function useRespondVideoRequest() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, videoUrl, status }: { requestId: string; videoUrl?: string; status: "completed" | "rejected" }) => {
      const { error } = await supabase
        .from("video_requests")
        .update({ status, video_url: videoUrl || null, updated_at: new Date().toISOString() })
        .eq("id", requestId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["videoRequests"] });
    },
  });
}
