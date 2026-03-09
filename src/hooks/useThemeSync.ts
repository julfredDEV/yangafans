import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";

/**
 * Hook to sync theme between database and ThemeContext
 * Must be used inside a component that's wrapped by both AuthProvider and ThemeProvider
 */
export function useThemeSync() {
  const { profile } = useAuth();
  const { theme, setTheme } = useTheme();

  // Sync theme from database when profile loads
  useEffect(() => {
    if (profile && (profile as any).settings_json?.theme) {
      const dbTheme = (profile as any).settings_json.theme;
      if ((dbTheme === "light" || dbTheme === "dark") && dbTheme !== theme) {
        setTheme(dbTheme);
      }
    }
  }, [profile, theme, setTheme]);
}
