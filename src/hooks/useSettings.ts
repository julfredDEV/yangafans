import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { supabase } from "@/integrations/supabase/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export interface UserSettings {
  // Privacy
  private_profile?: boolean;
  show_activity?: boolean;
  allow_dms?: boolean;
  
  // Notifications
  push_notifications?: boolean;
  email_notifications?: boolean;
  notify_followers?: boolean;
  notify_purchases?: boolean;
  notify_likes?: boolean;
  notify_comments?: boolean;
  notify_subscriptions?: boolean;
  
  // Content
  show_adult_content?: boolean;
  preferred_categories?: string[];
  
  // Feed
  feed_sort?: string;
  hide_seen_posts?: boolean;
  
  // Media
  autoplay_videos?: boolean;
  mute_autoplay?: boolean;
  hd_on_wifi?: boolean;
  save_original?: boolean;
  
  // Appearance
  theme?: "light" | "dark";
  
  // General
  language?: string;
  onboarding_completed?: boolean;
}

const DEFAULT_SETTINGS: UserSettings = {
  private_profile: false,
  show_activity: true,
  allow_dms: true,
  push_notifications: true,
  email_notifications: true,
  notify_followers: true,
  notify_purchases: true,
  notify_likes: true,
  notify_comments: true,
  notify_subscriptions: true,
  show_adult_content: false,
  autoplay_videos: true,
  mute_autoplay: true,
  hd_on_wifi: true,
  save_original: false,
  theme: "dark",
  language: "fr",
  feed_sort: "recent",
  hide_seen_posts: false,
};

export function useSettings() {
  const { user, profile } = useAuth();
  const { setTheme } = useTheme();
  const queryClient = useQueryClient();

  const storedSettings = (profile as any)?.settings_json as UserSettings | null;
  const settings: UserSettings = { ...DEFAULT_SETTINGS, ...storedSettings };

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: UserSettings) => {
      if (!user) throw new Error("User not authenticated");

      const { error } = await supabase
        .from("profiles")
        .update({ settings_json: newSettings as any })
        .eq("id", user.id);

      if (error) throw error;
      return newSettings;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile", user?.id] });
      toast.success("Paramètres enregistrés");
    },
    onError: (error) => {
      console.error("Failed to update settings:", error);
      toast.error("Erreur lors de la sauvegarde");
    },
  });

  const updateSetting = (key: string, value: boolean | string | string[]) => {
    const newSettings = { ...settings, [key]: value };
    
    // Special handling for theme - update ThemeContext immediately
    if (key === "theme" && (value === "light" || value === "dark")) {
      setTheme(value);
    }
    
    updateSettingsMutation.mutate(newSettings);
  };

  return {
    settings,
    updateSetting,
    isUpdating: updateSettingsMutation.isPending,
  };
}
