import { useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { usePageTitle } from "@/hooks/usePageTitle";
import { Avatar } from "@/components/shared/Avatar";
import { Loader2, Heart, UserPlus, ShoppingBag, MessageCircle, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { timeAgo } from "@/lib/timeAgo";

const NOTIF_ICONS: Record<string, { icon: typeof Heart; color: string }> = {
  like: { icon: Heart, color: "text-heart" },
  follow: { icon: UserPlus, color: "text-primary" },
  purchase: { icon: ShoppingBag, color: "text-earn" },
  comment: { icon: MessageCircle, color: "text-blue" },
  subscription: { icon: Star, color: "text-star" },
};

function useNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;

      // Fetch actor profiles
      const actorIds = [...new Set((data || []).map(n => n.actor_id).filter(Boolean))];
      let profiles: any[] = [];
      if (actorIds.length > 0) {
        const { data: p } = await supabase
          .from("profiles")
          .select("id, username, display_name, avatar_url")
          .in("id", actorIds);
        profiles = p || [];
      }

      return (data || []).map(n => ({
        ...n,
        actor: profiles.find(p => p.id === n.actor_id),
      }));
    },
    enabled: !!user,
  });
}

function useMarkAllRead() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!user) return;
      await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unreadNotifications"] });
    },
  });
}

export function useUnreadCount() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["unreadNotifications", user?.id],
    queryFn: async () => {
      if (!user) return 0;
      const { count, error } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
      if (error) return 0;
      return count || 0;
    },
    enabled: !!user,
    refetchInterval: 30000,
  });
}

const Notifications = () => {
  usePageTitle("Notifications", "Vos notifications Yangafans");
  const { data: notifications, isLoading } = useNotifications();
  const markAllRead = useMarkAllRead();

  useEffect(() => {
    // Mark all as read on visit
    const timer = setTimeout(() => markAllRead.mutate(), 1000);
    return () => clearTimeout(timer);
  }, []);

  // Group: today, this week, earlier
  const today: any[] = [];
  const thisWeek: any[] = [];
  const earlier: any[] = [];
  const now = new Date();

  notifications?.forEach(n => {
    const d = new Date(n.created_at);
    const diffDays = (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24);
    if (diffDays < 1) today.push(n);
    else if (diffDays < 7) thisWeek.push(n);
    else earlier.push(n);
  });

  const NotifItem = ({ notif }: { notif: any }) => {
    const config = NOTIF_ICONS[notif.type] || NOTIF_ICONS.like;
    const Icon = config.icon;
    const linkTo = notif.post_id ? `/post/${notif.post_id}` : notif.actor_id ? `/creator/${notif.actor_id}` : "#";

    return (
      <Link
        to={linkTo}
        className={`flex items-center gap-3 px-4 py-3 active:bg-secondary transition-colors ${!notif.is_read ? "bg-primary/5" : ""}`}
      >
        <div className="relative flex-shrink-0">
          <Avatar src={notif.actor?.avatar_url || undefined} alt={notif.actor?.username || ""} size="md" />
          <div className={`absolute -bottom-0.5 -right-0.5 p-0.5 rounded-full bg-background`}>
            <Icon className={`h-3 w-3 ${config.color}`} fill="currentColor" />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm">
            <span className="font-semibold">{notif.actor?.username || "Quelqu'un"}</span>{" "}
            <span className="text-muted-foreground">{notif.message || getDefaultMessage(notif.type)}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">{timeAgo(notif.created_at)}</p>
        </div>
        {notif.post_id && (
          <div className="h-10 w-10 rounded bg-muted flex-shrink-0" />
        )}
      </Link>
    );
  };

  const Section = ({ title, items }: { title: string; items: any[] }) => {
    if (items.length === 0) return null;
    return (
      <div>
        <p className="text-sm font-bold px-4 py-2">{title}</p>
        {items.map(n => <NotifItem key={n.id} notif={n} />)}
      </div>
    );
  };

  return (
    <AppLayout>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 h-11">
          <h1 className="font-bold text-base">Notifications</h1>
        </div>
      </header>

      <div className="max-w-[470px] mx-auto pb-16 md:pb-4">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : notifications && notifications.length > 0 ? (
          <>
            <Section title="Aujourd'hui" items={today} />
            <Section title="Cette semaine" items={thisWeek} />
            <Section title="Plus tôt" items={earlier} />
          </>
        ) : (
          <div className="text-center py-20">
            <Heart className="h-12 w-12 mx-auto text-muted-foreground/20 mb-3" strokeWidth={1} />
            <p className="text-sm text-muted-foreground">Aucune notification</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

function getDefaultMessage(type: string) {
  switch (type) {
    case "like": return "a aimé votre publication";
    case "follow": return "a commencé à vous suivre";
    case "purchase": return "a acheté votre contenu";
    case "comment": return "a commenté votre publication";
    case "subscription": return "s'est abonné(e)";
    default: return "a interagi avec vous";
  }
}

export default Notifications;
