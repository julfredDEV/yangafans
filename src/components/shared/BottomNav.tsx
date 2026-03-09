import { cn } from "@/lib/utils";
import { Home, Search, Plus, MessageCircle, User, Bell } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useUnreadCount } from "@/hooks/useUnreadCount";

export function BottomNav() {
  const location = useLocation();
  const { user, profile } = useAuth();
  const isCreator = profile?.is_creator;
  const { data: unreadCount } = useUnreadCount();

  // Guest: just Home + Discover — no flashy login button
  const navItems = !user
    ? [
        { icon: Home, path: "/" },
        { icon: Search, path: "/discover" },
      ]
    : isCreator
    ? [
        { icon: Home, path: "/" },
        { icon: Search, path: "/discover" },
        { type: "create" as const, icon: Plus, path: "/create" },
        { icon: MessageCircle, path: "/inbox", badge: unreadCount },
        { type: "profile" as const, icon: User, path: "/profile" },
      ]
    : [
        { icon: Home, path: "/" },
        { icon: Search, path: "/discover" },
        { icon: MessageCircle, path: "/inbox", badge: unreadCount },
        { icon: Bell, path: "/notifications" },
        { type: "profile" as const, icon: User, path: "/profile" },
      ];

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-md border-t border-border"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-around h-12">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;

          if ("type" in item && item.type === "create") {
            return (
              <Link key={item.path} to={item.path} className="flex items-center justify-center">
                <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
                  <Plus className="h-4 w-4 text-primary-foreground" strokeWidth={2.5} />
                </div>
              </Link>
            );
          }

          if ("type" in item && item.type === "profile" && profile) {
            return (
              <Link key={item.path} to={item.path} className="flex items-center justify-center w-12 h-12">
                <div className={cn("h-6 w-6 rounded-full overflow-hidden border-[1.5px] transition-none", isActive ? "border-foreground" : "border-transparent")}>
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full bg-muted flex items-center justify-center text-[9px] font-bold text-muted-foreground">
                      {(profile.display_name || profile.username || "U").charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
              </Link>
            );
          }

          const badgeCount = "badge" in item ? (item as any).badge : 0;

          return (
            <Link key={item.path} to={item.path} className="relative flex items-center justify-center w-12 h-12">
              <Icon
                className={cn("h-[22px] w-[22px] transition-none", isActive ? "text-foreground" : "text-muted-foreground")}
                strokeWidth={isActive ? 2.5 : 1.5}
                fill={isActive ? "currentColor" : "none"}
              />
              {badgeCount > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[14px] h-3.5 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[9px] font-bold px-1">
                  {badgeCount > 99 ? "99+" : badgeCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
