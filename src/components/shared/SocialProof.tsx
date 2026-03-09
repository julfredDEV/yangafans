import { Users, TrendingUp, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

function usePlatformStats() {
  return useQuery({
    queryKey: ["platformStats"],
    queryFn: async () => {
      const [creatorsRes, postsRes] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }).eq("is_creator", true),
        supabase.from("posts").select("id", { count: "exact", head: true }),
      ]);
      return {
        creators: creatorsRes.count || 0,
        posts: postsRes.count || 0,
      };
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function SocialProofBar() {
  const { data: stats } = usePlatformStats();

  if (!stats || (stats.creators === 0 && stats.posts === 0)) return null;

  return (
    <div className="flex items-center justify-center gap-6 px-4 py-3 border-b border-border bg-primary/5">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Users className="h-3.5 w-3.5 text-primary" />
        <span className="font-semibold text-foreground">{stats.creators.toLocaleString()}</span> créateurs
      </div>
      <div className="h-3 w-px bg-border" />
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <TrendingUp className="h-3.5 w-3.5 text-primary" />
        <span className="font-semibold text-foreground">{stats.posts.toLocaleString()}</span> publications
      </div>
    </div>
  );
}

export function SocialProofSection() {
  const { data: stats } = usePlatformStats();

  return (
    <div className="px-6 py-8 text-center">
      <h3 className="text-lg font-bold mb-2">Rejoignez la communauté</h3>
      <p className="text-sm text-muted-foreground mb-6">
        Des créateurs partagent du contenu exclusif chaque jour
      </p>

      <div className="flex items-center justify-center gap-4">
        {[
          { icon: Users, value: stats?.creators || 0, label: "Créateurs" },
          { icon: TrendingUp, value: stats?.posts || 0, label: "Publications" },
          { icon: Star, value: "4.8", label: "Note moyenne" },
        ].map((stat, i) => (
          <div key={i} className="flex-1 p-3 rounded-xl bg-secondary border border-border">
            <stat.icon className="h-5 w-5 text-primary mx-auto mb-1.5" />
            <p className="text-lg font-bold">{typeof stat.value === "number" ? stat.value.toLocaleString() : stat.value}</p>
            <p className="text-[10px] text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
