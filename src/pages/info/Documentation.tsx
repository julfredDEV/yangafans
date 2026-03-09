import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { 
  Search, BookOpen, CreditCard, ShieldCheck, 
  UserPlus, Zap, MessageCircle, Video, 
  HelpCircle, ArrowRight, ChevronRight,
  Layout, Sparkles, AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const HELP_CATEGORIES = [
  {
    id: "getting-started",
    title: "Démarrer",
    icon: Zap,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
    items: [
      { title: "Comment s'inscrire ?", link: "/faq#Général-Comment s'inscrire ?" },
      { title: "Devenir créateur", link: "/guide/creator#1. Démarrer" },
      { title: "Configurer son profil", link: "/guide/creator#1. Démarrer" },
      { title: "Lien magique de connexion", link: "/faq#Compte-J'ai oublié mon mot de passe" }
    ]
  },
  {
    id: "monetization",
    title: "Monétisation",
    icon: Sparkles,
    color: "text-purple-500",
    bg: "bg-purple-500/10",
    items: [
      { title: "Prix d'abonnement", link: "/guide/creator#2. Publier du contenu" },
      { title: "Contenu PPV (Pay-per-view)", link: "/guide/creator#2. Publier du contenu" },
      { title: "Vidéos personnalisées", link: "/guide/creator#5. Vidéos personnalisées" },
      { title: "Messages payants", link: "/guide/creator#4. Messages privés" }
    ]
  },
  {
    id: "payments",
    title: "Paiements & Wallet",
    icon: CreditCard,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
    items: [
      { title: "Recharger son solde", link: "/faq#Paiements-Comment recharger mon portefeuille ?" },
      { title: "Retirer ses gains (Mobile Money)", link: "/guide/creator#7. Retirer vos gains" },
      { title: "Frais et commissions", link: "/faq#Créateurs-Quelle est la commission de Yangafans ?" },
      { title: "Sécurité des transactions", link: "/faq#Paiements-Les paiements sont-ils sécurisés ?" }
    ]
  },
  {
    id: "safety",
    title: "Sécurité & Confidentialité",
    icon: ShieldCheck,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
    items: [
      { title: "Règles de la communauté", link: "/community-guidelines" },
      { title: "Signaler un contenu", link: "/faq#Compte-Comment supprimer mon compte ?" },
      { title: "Protection des données", link: "/privacy" },
      { title: "Conditions d'utilisation", link: "/terms" }
    ]
  }
];

const QUICK_LINKS = [
  { title: "Guide Complet Créateur", icon: BookOpen, path: "/guide/creator" },
  { title: "Guide Complet Fan", icon: UserPlus, path: "/guide/fan" },
  { title: "Questions Fréquentes (FAQ)", icon: HelpCircle, path: "/faq" },
  { title: "Contact Support", icon: MessageCircle, path: "/contact" },
];

const Documentation = () => {
  const [search, setSearch] = useState("");

  const filteredCategories = HELP_CATEGORIES.map(cat => ({
    ...cat,
    items: cat.items.filter(item => 
      item.title.toLowerCase().includes(search.toLowerCase())
    )
  })).filter(cat => cat.items.length > 0);

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto px-6 py-12 pb-24">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold tracking-tight mb-4">Centre d'Aide</h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Tout ce dont vous avez besoin pour maîtriser Yangafans et booster vos revenus.
          </p>
          
          <div className="mt-8 max-w-2xl mx-auto relative group">
            <div className="absolute inset-0 bg-primary/5 rounded-2xl blur-xl group-focus-within:bg-primary/10 transition-all"></div>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher une aide (ex: retrait, abonnement...)" 
                className="h-14 pl-12 pr-4 rounded-2xl border-white/10 bg-background/50 backdrop-blur-md text-base focus-visible:ring-primary/50"
              />
            </div>
          </div>
        </div>

        {/* Quick Links Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link 
                key={link.path} 
                to={link.path}
                className="p-4 rounded-2xl border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 transition-all text-center group"
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <span className="text-xs font-semibold">{link.title}</span>
              </Link>
            )
          })}
        </div>

        {/* Categories Grid */}
        <div className="grid md:grid-cols-2 gap-8">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <div key={cat.id} className="space-y-4">
                  <div className="flex items-center gap-3 mb-6">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", cat.bg)}>
                      <Icon className={cn("h-5 w-5", cat.color)} />
                    </div>
                    <h2 className="text-xl font-bold">{cat.title}</h2>
                  </div>
                  
                  <div className="space-y-1">
                    {cat.items.map((item, idx) => (
                      <Link 
                        key={idx} 
                        to={item.link}
                        className="flex items-center justify-between p-4 rounded-xl hover:bg-white/5 group transition-colors border border-transparent hover:border-white/5"
                      >
                        <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">
                          {item.title}
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary transition-colors group-hover:translate-x-1" />
                      </Link>
                    ))}
                  </div>
                </div>
              )
            })
          ) : (
            <div className="col-span-2 text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
              <AlertCircle className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">Aucun résultat trouvé</h3>
              <p className="text-muted-foreground text-sm">Essayez d'autres mots-clés ou consultez les guides complets.</p>
              <Button 
                variant="ghost" 
                className="mt-6 text-primary"
                onClick={() => setSearch("")}
              >
                Effacer la recherche
              </Button>
            </div>
          )}
        </div>

        {/* Pro Tip Section */}
        <div className="mt-20 p-8 rounded-3xl bg-gradient-to-br from-primary/20 to-indigo-500/10 border border-primary/20 relative overflow-hidden group">
          <div className="absolute -top-24 -right-24 h-64 w-64 bg-primary/20 blur-[80px] rounded-full group-hover:bg-primary/30 transition-all duration-700"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-primary mb-2">
              <Sparkles className="h-5 w-5 fill-primary/20" />
              <span className="text-sm font-bold tracking-wider uppercase">Pro Tip</span>
            </div>
            <h3 className="text-2xl font-bold mb-4">Besoin d'un accompagnement VIP ?</h3>
            <p className="text-muted-foreground leading-relaxed mb-6 max-w-xl">
              Les créateurs certifiés sur Yangafans bénéficient d'un gestionnaire de compte dédié pour les aider à optimiser leurs contenus et exploser leurs revenus.
            </p>
            <Button className="rounded-xl shadow-lg shadow-primary/20">
              Contacter l'équipe VIP
            </Button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

// Simple internal Button component for the empty state
const Button = ({ children, variant, className, onClick }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "px-4 py-2 rounded-lg font-medium transition-all text-sm",
      variant === "ghost" ? "hover:bg-primary/10" : "bg-primary text-primary-foreground hover:opacity-90",
      className
    )}
  >
    {children}
  </button>
);

export default Documentation;
