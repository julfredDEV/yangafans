import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useSendTip() {
  const { user } = useAuth();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ creatorId, amount, message }: { creatorId: string; amount: number; message?: string }) => {
      if (!user) throw new Error("Not authenticated");
      const { data, error } = await supabase.functions.invoke("process-payment", {
        body: { type: "tip", targetId: creatorId, amount, description: message },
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
      qc.invalidateQueries({ queryKey: ["wallet", user?.id] });
      qc.invalidateQueries({ queryKey: ["transactions", user?.id] });
    },
  });
}
