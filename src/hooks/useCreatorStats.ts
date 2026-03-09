import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { startOfDay, startOfMonth, subDays, format } from "date-fns";

export function useCreatorStats() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["creatorStats", user?.id],
    queryFn: async () => {
      if (!user) return null;

      const now = new Date().toISOString();
      
      // Get creator profile (for price)
      const { data: creatorProfile } = await supabase
        .from("creator_profiles")
        .select("subscription_price")
        .eq("user_id", user.id)
        .single();

      // Get active subscribers count (with expiry check)
      const { count: subscribersCount } = await supabase
        .from("subscriptions")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id)
        .eq("status", "active")
        .or(`expires_at.is.null,expires_at.gt.${now}`);

      // Get posts count
      const { count: postsCount } = await supabase
        .from("posts")
        .select("*", { count: "exact", head: true })
        .eq("creator_id", user.id);

      // Get PPV sales count
      const { data: myPosts } = await supabase
        .from("posts")
        .select("id")
        .eq("creator_id", user.id);

      const postIds = myPosts?.map(p => p.id) || [];
      let ppvSalesCount = 0;

      if (postIds.length > 0) {
        const { count } = await supabase
          .from("purchases")
          .select("id", { count: "exact", head: true })
          .in("post_id", postIds);
        ppvSalesCount = count || 0;
      }

      // Get earnings from transactions (already net after 80/20 split)
      const { data: transactions } = await supabase
        .from("transactions")
        .select("*")
        .eq("user_id", user.id)
        .eq("type", "earning")
        .order("created_at", { ascending: false });

      const today = startOfDay(new Date());
      const monthStart = startOfMonth(new Date());

      const earningsToday = transactions?.filter(t =>
        new Date(t.created_at) >= today
      ).reduce((sum, t) => sum + t.amount, 0) || 0;

      const earningsMonth = transactions?.filter(t =>
        new Date(t.created_at) >= monthStart
      ).reduce((sum, t) => sum + t.amount, 0) || 0;

      // Earnings chart (last 7 days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = subDays(new Date(), 6 - i);
        return { date: format(date, "yyyy-MM-dd"), label: format(date, "EEE") };
      });

      const earningsChart = last7Days.map(day => ({
        name: day.label,
        earnings: transactions?.filter(t =>
          format(new Date(t.created_at), "yyyy-MM-dd") === day.date
        ).reduce((sum, t) => sum + t.amount, 0) || 0,
      }));

      return {
        subscribersCount: subscribersCount || 0,
        postsCount: postsCount || 0,
        ppvSalesCount,
        earningsToday,
        earningsMonth,
        earningsChart,
        subscriptionPrice: creatorProfile?.subscription_price || 0,
      };
    },
    enabled: !!user,
  });
}
