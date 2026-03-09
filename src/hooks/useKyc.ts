import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export function useKycStatus() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["kyc", user?.id],
    queryFn: async () => {
      if (!user) return null;

      const { data, error } = await supabase
        .from("kyc_verifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      return data;
    },
    enabled: !!user,
  });
}

interface KycSubmission {
  full_name: string;
  date_of_birth: string;
  nationality: string;
  document_type: string;
  selfie_url: string;
  identity_front_url: string;
  identity_back_url: string;
}

export function useSubmitKyc() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: KycSubmission) => {
      if (!user) throw new Error("Non authentifié");

      const { data: result, error } = await supabase
        .from("kyc_verifications")
        .insert({
          user_id: user.id,
          full_name: data.full_name,
          date_of_birth: data.date_of_birth,
          nationality: data.nationality,
          document_type: data.document_type,
          selfie_url: data.selfie_url,
          identity_front_url: data.identity_front_url,
          identity_back_url: data.identity_back_url,
          status: "pending",
          submitted_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["kyc", user?.id] });
    },
  });
}

export async function uploadKycDocument(file: File, type: "selfie" | "identity_front" | "identity_back", userId: string): Promise<string> {
  const fileExt = file.name.split(".").pop();
  const fileName = `${Date.now()}-${type}.${fileExt}`;
  const filePath = `${userId}/${type}/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("kyc-documents")
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  const { data } = supabase.storage
    .from("kyc-documents")
    .getPublicUrl(filePath);

  return data.publicUrl;
}
