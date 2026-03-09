import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useState } from "react";

export function useStartConversation() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const startConversation = async (creatorId: string) => {
    if (!user) {
      navigate("/auth");
      return;
    }
    if (creatorId === user.id) return;

    setLoading(true);
    try {
      // Check if conversation already exists
      const { data: existing } = await supabase
        .from("conversations")
        .select("id")
        .or(
          `and(participant_1.eq.${user.id},participant_2.eq.${creatorId}),and(participant_1.eq.${creatorId},participant_2.eq.${user.id})`
        )
        .maybeSingle();

      if (existing) {
        navigate(`/inbox?conv=${existing.id}`);
        return;
      }

      // Create new conversation
      const { data: newConv, error } = await supabase
        .from("conversations")
        .insert({ participant_1: user.id, participant_2: creatorId })
        .select("id")
        .single();

      if (error) throw error;
      navigate(`/inbox?conv=${newConv.id}`);
    } catch {
      navigate("/inbox");
    } finally {
      setLoading(false);
    }
  };

  return { startConversation, loading };
}
