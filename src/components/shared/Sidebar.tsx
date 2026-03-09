import { cn } from "@/lib/utils";
import {
  Home, Search, Plus, MessageCircle,
  Settings, LogOut, BarChart3, Wallet, LogIn,
  HelpCircle, ShieldCheck
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export function Sidebar() {
  const location = useLocation();
  const { user, profile, isAdmin, signOut } = useAuth();
  const isCreator = profile?.is_creator;

  const publicNav = [
    { icon: Home, label: "Accueil", path: "/" },
    { icon: Search, label: "Explorer", path: "/discover" },
  ];

  const fanNav = [
    { icon: Home, label: "Accueil", path: "/" },
    { icon: Search, label: "Explorer", path: "/discover" },
    { icon: MessageCircle, label: "Messages", path: "/inbox" },
    { icon: Wallet, label: "Portefeuille", path: "/wallet" },
  ];

  const creatorNav = [
    { icon: Home, label: "Accueil", path: "/" },
    { icon: Search, label: "Explorer", path: "/discover" },
    { icon: MessageCircle, label: "Messages", path: "/inbox" },
    { icon: BarChart3, label: "Dashboard", path: "/dashboard" },
    { icon: Wallet, label: "Portefeuille", path: "/wallet" },
    { icon: Plus, label: "Publier", path: "/create", isCta: true },
  ];

  const mainNav = !user ? publicNav : isCreator ? creatorNav : fanNav;

  const renderItem = (item: { icon: typeof Home; label: string; path: string; isCta?: boolean }) => {
    const isActive = location.pathname === item.path;
    const Icon = item.icon;

    if (item.isCta) {
      return (
        <Link key={item.path} to={item.path}
          className="flex items-center gap-4 px-3 py-3 rounded-xl bg-ink text-ink-foreground font-semibold text-base mt-1 hover:opacity-90 transition-opacity">
          <Icon className="h-6 w-6" strokeWidth={2} />
          <span>{item.label}</span>
        </Link>
      );
    }

    return (
      <Link key={item.path} to={item.path}
        className={cn("flex items-center gap-4 px-3 py-3 rounded-lg transition-colors text-base",
          isActive ? "font-bold text-foreground" : "font-normal text-foreground hover:bg-secondary")}>
        <Icon className="h-6 w-6" strokeWidth={isActive ? 2.5 : 1.5} fill={isActive ? "currentColor" : "none"} />
        <span>{item.label}</span>
      </Link>
    );
  };

  return (
    <aside className="hidden md:flex flex-col h-screen sticky top-0 border-r border-border w-[220px] xl:w-[245px] px-3 py-4">
      <Link to="/" className="px-3 pt-4 pb-8">
        <span className="text-xl font-black tracking-tight italic">Yangafans</span>
      </Link>

      <nav className="flex-1 space-y-0.5">
        {mainNav.map(renderItem)}
      </nav>

      <div className="space-y-0.5 pt-2 border-t border-border">
        {user && profile ? (
          <>
            <Link to="/profile"
              className={cn("flex items-center gap-3 px-3 py-3 rounded-lg transition-colors",
                location.pathname === "/profile" ? "font-bold" : "hover:bg-secondary")}>
              <div className="h-7 w-7 rounded-full bg-muted overflow-hidden flex-shrink-0">
                {profile.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs font-bold text-muted-foreground">
                    {(profile.display_name || profile.username || "U").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <span className="text-base">{profile.display_name || profile.username || "Profil"}</span>
            </Link>
            <Link to="/settings"
              className={cn("flex items-center gap-4 px-3 py-3 rounded-lg transition-colors text-base",
                location.pathname === "/settings" ? "font-bold text-foreground" : "font-normal text-foreground hover:bg-secondary")}>
              <Settings className="h-6 w-6" strokeWidth={location.pathname === "/settings" ? 2.5 : 1.5} />
              <span>Paramètres</span>
            </Link>
            <Link to="/help"
              className={cn("flex items-center gap-4 px-3 py-3 rounded-lg transition-colors text-base",
                location.pathname === "/help" ? "font-bold text-foreground" : "font-normal text-foreground hover:bg-secondary")}>
              <HelpCircle className="h-6 w-6" strokeWidth={location.pathname === "/help" ? 2.5 : 1.5} />
              <span>Aide</span>
            </Link>
            {isAdmin && (
              <Link to="/admin"
                className={cn("flex items-center gap-4 px-3 py-3 rounded-lg transition-colors text-base text-primary/80 hover:text-primary",
                  location.pathname === "/admin" ? "font-bold text-primary" : "font-normal hover:bg-primary/5")}>
                <ShieldCheck className="h-6 w-6" strokeWidth={location.pathname === "/admin" ? 2.5 : 1.5} />
                <span>Admin</span>
              </Link>
            )}
            <button onClick={() => signOut()}
              className="flex items-center gap-4 px-3 py-3 rounded-lg w-full text-foreground hover:bg-secondary transition-colors text-base">
              <LogOut className="h-6 w-6" strokeWidth={1.5} />
              <span>Déconnexion</span>
            </button>
          </>
        ) : (
          <Link to="/auth"
            className="flex items-center gap-4 px-3 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 transition-opacity">
            <LogIn className="h-6 w-6" strokeWidth={2} />
            <span>Connexion</span>
          </Link>
        )}
      </div>
    </aside>
  );
}
