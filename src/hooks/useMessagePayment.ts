import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function usePayMessage() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ messageId, amount }: { messageId: string; creatorId?: string; amount: number }) => {
      if (!user) throw new Error("Not authenticated");
      
      // Pass messageId as targetId - the edge function looks up the message sender
      const { data, error } = await supabase.functions.invoke("process-payment", {
        body: { type: "message", targetId: messageId, amount },
      });
      if (error) throw new Error(error.message || "Erreur");
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["messages"] });
      qc.invalidateQueries({ queryKey: ["wallet", user?.id] });
      qc.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });
}
