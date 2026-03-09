import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Avatar } from "@/components/shared/Avatar";
import {
  Lock, Bell, HelpCircle, FileText, BookOpen, Users, Info, MessageSquare, Shield,
  LogOut, ChevronRight, Sun, Moon, ShieldAlert, ArrowLeft, Globe, Play,
  UserX, Eye, ShieldCheck, CheckCircle2, Clock, XCircle
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useKycStatus } from "@/hooks/useKyc";
import { useSettings } from "@/hooks/useSettings";
import { useThemeSync } from "@/hooks/useThemeSync";
import { cn } from "@/lib/utils";

import { EditProfileSection } from "@/components/settings/EditProfileSection";
import { PrivacySection } from "@/components/settings/PrivacySection";
import { NotificationsSection } from "@/components/settings/NotificationsSection";
import { AppearanceSection } from "@/components/settings/AppearanceSection";
import { ContentSection } from "@/components/settings/ContentSection";
import { FeedPreferencesSection } from "@/components/settings/FeedPreferencesSection";
import { MediaSection } from "@/components/settings/MediaSection";
import { AccountSecuritySection } from "@/components/settings/AccountSecuritySection";
import { BlockedUsersSection } from "@/components/settings/BlockedUsersSection";
import { LanguageSection } from "@/components/settings/LanguageSection";

type SettingsSection = "main" | "profile" | "privacy" | "notifications" | "appearance" | "content" | "feed" | "media" | "security" | "blocked" | "language";

const Settings = () => {
  usePageTitle("Paramètres", "Gérez vos paramètres de compte Yangafans");
  useThemeSync(); // Sync theme from database on mount
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuth();
  const { theme } = useTheme();
  const { data: kycStatus } = useKycStatus();
  const { settings, updateSetting } = useSettings();
  const [section, setSection] = useState<SettingsSection>("main");

  const getKycStatusDisplay = () => {
    if (!kycStatus) return { text: "Non vérifié", icon: ShieldCheck, color: "text-muted-foreground" };
    if (kycStatus.status === "pending") return { text: "En attente", icon: Clock, color: "text-primary" };
    if (kycStatus.status === "approved") return { text: "Vérifié", icon: CheckCircle2, color: "text-earn" };
    if (kycStatus.status === "rejected") return { text: "Refusé", icon: XCircle, color: "text-destructive" };
    return { text: "Non vérifié", icon: ShieldCheck, color: "text-muted-foreground" };
  };

  if (section === "profile") return <AppLayout><EditProfileSection onBack={() => setSection("main")} /></AppLayout>;
  if (section === "privacy") return <AppLayout><PrivacySection settings={settings} onUpdate={updateSetting} onBack={() => setSection("main")} /></AppLayout>;
  if (section === "notifications") return <AppLayout><NotificationsSection settings={settings} onUpdate={updateSetting} onBack={() => setSection("main")} /></AppLayout>;
  if (section === "appearance") return <AppLayout><AppearanceSection onBack={() => setSection("main")} /></AppLayout>;
  if (section === "content") return <AppLayout><ContentSection settings={settings} onUpdate={updateSetting} onBack={() => setSection("main")} /></AppLayout>;
  if (section === "feed") return <AppLayout><FeedPreferencesSection settings={settings} onUpdate={updateSetting} onBack={() => setSection("main")} /></AppLayout>;
  if (section === "media") return <AppLayout><MediaSection settings={settings} onUpdate={updateSetting} onBack={() => setSection("main")} /></AppLayout>;
  if (section === "security") return <AppLayout><AccountSecuritySection onBack={() => setSection("main")} /></AppLayout>;
  if (section === "blocked") return <AppLayout><BlockedUsersSection onBack={() => setSection("main")} /></AppLayout>;
  if (section === "language") return <AppLayout><LanguageSection settings={settings} onUpdate={updateSetting} onBack={() => setSection("main")} /></AppLayout>;

  return (
    <AppLayout>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border/40">
        <div className="flex items-center justify-between px-6 h-14">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-accent/50 transition-colors">
            <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
          </button>
          <span className="font-semibold">Paramètres</span>
          <div className="w-9" />
        </div>
      </header>

      <div className="max-w-[600px] mx-auto pb-24">
        {/* Profile Card - Elegant */}
        <button 
          onClick={() => setSection("profile")} 
          className="w-full flex items-center gap-4 px-6 py-5 border-b border-border/40 hover:bg-accent/30 transition-colors text-left mx-auto"
        >
          <Avatar src={profile?.avatar_url || undefined} alt="Profil" size="lg" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold">{profile?.display_name || profile?.username || "Utilisateur"}</p>
            <p className="text-sm text-muted-foreground">Modifier le profil</p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </button>

        {/* Compte & Sécurité */}
        <div className="mt-6">
          <p className="px-6 pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Compte</p>
          <div className="space-y-px">
            {/* KYC Verification Row */}
            <Link
              to="/verify"
              className="w-full flex items-center gap-4 px-6 py-4 hover:bg-accent/30 transition-colors text-left"
            >
              {(() => {
                const status = getKycStatusDisplay();
                const StatusIcon = status.icon;
                return (
                  <>
                    <StatusIcon className={cn("h-5 w-5", status.color)} strokeWidth={1.5} />
                    <div className="flex-1">
                      <span className="text-sm">Vérification d'identité</span>
                      <p className={cn("text-xs mt-0.5", status.color)}>{status.text}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </>
                );
              })()}
            </Link>
            {[
              { icon: Lock, label: "Confidentialité", action: () => setSection("privacy"), desc: settings.private_profile ? "Profil privé" : "Profil public" },
              { icon: Shield, label: "Sécurité du compte", action: () => setSection("security") },
              { icon: UserX, label: "Utilisateurs bloqués", action: () => setSection("blocked") },
            ].map(item => (
              <SettingsRow key={item.label} item={item} />
            ))}
          </div>
        </div>

        {/* Expérience */}
        <div className="mt-8">
          <p className="px-6 pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Expérience</p>
          <div className="space-y-px">
            {[
              { icon: Bell, label: "Notifications", action: () => setSection("notifications") },
              { icon: Eye, label: "Feed & Découverte", action: () => setSection("feed"), desc: settings.feed_sort === "popular" ? "Populaires d'abord" : "Récents d'abord" },
              { icon: ShieldAlert, label: "Contenu", action: () => setSection("content"), desc: settings.show_adult_content ? "18+ activé" : "Standard" },
              { icon: Play, label: "Médias & Lecture", action: () => setSection("media"), desc: settings.autoplay_videos ? "Autoplay activé" : "Autoplay désactivé" },
              { icon: theme === "dark" ? Moon : Sun, label: "Apparence", action: () => setSection("appearance") },
              { icon: Globe, label: "Langue", action: () => setSection("language"), desc: settings.language === "en" ? "English" : "Français" },
            ].map(item => (
              <SettingsRow key={item.label} item={item} />
            ))}
          </div>
        </div>

        {/* Aide & Guides */}
        <div className="mt-8">
          <p className="px-6 pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Aide & Guides</p>
          <div className="space-y-px">
            {[
              { icon: HelpCircle, label: "FAQ", path: "/faq" },
              { icon: MessageSquare, label: "Contact", path: "/contact" },
              { icon: BookOpen, label: "Guide créateur", path: "/guide/creator" },
              { icon: Users, label: "Guide fan", path: "/guide/fan" },
            ].map(item => (
              <Link 
                key={item.path} 
                to={item.path} 
                className="w-full flex items-center gap-4 px-6 py-4 hover:bg-accent/30 transition-colors text-left"
              >
                <item.icon className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                <span className="flex-1 text-sm">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>

        {/* Informations */}
        <div className="mt-8">
          <p className="px-6 pb-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Informations</p>
          <div className="space-y-px">
            {[
              { icon: Info, label: "À propos", path: "/about" },
              { icon: FileText, label: "Conditions d'utilisation", path: "/terms" },
              { icon: Shield, label: "Confidentialité", path: "/privacy" },
              { icon: FileText, label: "Cookies", path: "/cookies" },
              { icon: Users, label: "Règles communautaires", path: "/community-guidelines" },
            ].map(item => (
              <Link 
                key={item.path} 
                to={item.path} 
                className="w-full flex items-center gap-4 px-6 py-4 hover:bg-accent/30 transition-colors text-left"
              >
                <item.icon className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
                <span className="flex-1 text-sm">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>

        {/* Déconnexion */}
        <button 
          onClick={() => { signOut(); navigate("/auth"); }} 
          className="w-full flex items-center gap-4 px-6 py-5 mt-8 hover:bg-destructive/10 transition-colors text-left rounded-xl mx-6 max-w-[calc(100%-48px)]"
        >
          <LogOut className="h-5 w-5 text-destructive" strokeWidth={1.5} />
          <span className="text-sm font-medium text-destructive">Déconnexion</span>
        </button>

        <p className="text-center text-xs text-muted-foreground mt-12">Yangafans © 2026</p>
      </div>
    </AppLayout>
  );
};

function SettingsRow({ item }: { item: { icon: any; label: string; action: () => void; desc?: string } }) {
  return (
    <button 
      onClick={item.action} 
      className="w-full flex items-center gap-4 px-6 py-4 hover:bg-accent/30 transition-colors text-left"
    >
      <item.icon className="h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
      <div className="flex-1">
        <span className="text-sm">{item.label}</span>
        {item.desc && <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>}
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}

export default Settings;
