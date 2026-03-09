import { useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { motion, useScroll, useTransform } from "framer-motion";
import { 
  ArrowRight, ShieldCheck, Zap, Heart, Star, UserPlus, 
  CreditCard, Smartphone, CheckCircle2 
} from "lucide-react";

const Landing = () => {
  const { user, loading } = useAuth();
  const { scrollYProgress } = useScroll();
  const yElement = useTransform(scrollYProgress, [0, 1], [0, -50]);

  // Si l'utilisateur est connecté, le rediriger vers le Feed (Index)
  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } }
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-background/80 backdrop-blur-xl z-50 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-display font-black text-2xl italic tracking-tighter text-primary">YANGAFANS</span>
          </div>
          <div className="flex z-10 items-center gap-4">
            <Link to="/auth" className="text-sm font-bold text-foreground/80 hover:text-foreground transition-colors hidden sm:block">
              Se connecter
            </Link>
            <Button asChild className="bg-primary text-white font-bold rounded-full h-10 px-6 shadow-md shadow-primary/20">
              <Link to="/auth">Commencer</Link>
            </Button>
          </div>
        </div>
      </nav>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
              
              <motion.div 
                initial="hidden" 
                animate="visible" 
                variants={staggerContainer}
                className="max-w-2xl"
              >
                <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold mb-6">
                  <Star className="h-4 w-4" fill="currentColor" />
                  La nouvelle ère des créateurs
                </motion.div>
                
                <motion.h1 variants={fadeIn} className="text-5xl lg:text-7xl font-display font-black tracking-tight leading-[1.1] mb-6">
                  Monétisez votre <br className="hidden lg:block" />
                  <span className="text-primary italic">passion.</span>
                </motion.h1>
                
                <motion.p variants={fadeIn} className="text-lg text-muted-foreground font-medium mb-8 max-w-xl">
                  Rejoignez la plateforme la plus moderne pour les créateurs de contenu. Partagez des exclusivités, construisez votre communauté et générez des revenus en toute simplicité.
                </motion.p>
                
                <motion.div variants={fadeIn} className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" className="h-14 px-8 text-base bg-primary text-white font-bold rounded-full shadow-lg shadow-primary/25 active:scale-95 transition-transform" asChild>
                    <Link to="/auth">
                      Créer mon profil <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="h-14 px-8 text-base font-bold rounded-full border-border/50 hover:bg-muted/50 active:scale-95 transition-transform" asChild>
                    <Link to="/discover">
                      Explorer les créateurs
                    </Link>
                  </Button>
                </motion.div>

                <motion.div variants={fadeIn} className="mt-6 text-sm text-muted-foreground/60 max-w-lg italic">
                  Yangafans est la plateforme leader en Afrique pour les créateurs de contenu souhaitant monétiser leur passion via Orange Money, MTN MoMo et plus encore.
                </motion.div>
                
                <motion.div variants={fadeIn} className="mt-10 flex items-center gap-4 text-sm font-medium text-muted-foreground">
                  <div className="flex -space-x-2">
                    {[1,2,3,4].map((i) => (
                      <div key={i} className="w-8 h-8 rounded-full border-2 border-background bg-muted flex items-center justify-center overflow-hidden">
                        <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" />
                      </div>
                    ))}
                  </div>
                  <p>Déjà +10,000 créateurs actifs</p>
                </motion.div>
              </motion.div>

              {/* Floating App Mockup */}
              <motion.div 
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.2, type: "spring" }}
                className="relative lg:ml-auto w-full max-w-[400px] mx-auto perspective-1000"
                style={{ y: yElement }}
              >
                <div className="relative rounded-[2.5rem] bg-black p-2 shadow-2xl border-4 border-muted aspect-[9/19] rotate-y-[-10deg] rotate-x-[5deg] transform-style-preserve-3d">
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-3xl z-20" />
                  <div className="w-full h-full bg-background rounded-[2rem] overflow-hidden flex flex-col relative">
                    
                    {/* Mockup Header */}
                    <div className="px-4 pt-12 pb-4 border-b border-border/50 flex justify-between items-center bg-background/80 backdrop-blur z-10">
                      <span className="font-display font-black text-xl italic tracking-tighter text-primary">YANGAFANS</span>
                      <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                        <Zap className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    
                    {/* Mockup Content */}
                    <div className="flex-1 p-4 bg-muted/20 relative">
                      <div className="w-full aspect-[4/5] bg-muted rounded-2xl overflow-hidden mb-4 relative shadow-sm">
                        <img src="https://images.unsplash.com/photo-1616091093714-c64882e9ab55?q=80&w=600&auto=format&fit=crop" className="w-full h-full object-cover" alt="Mockup Feed" />
                        <div className="absolute bottom-2 left-2 px-2 py-1 bg-background/90 backdrop-blur rounded-lg text-xs font-bold shadow-sm">
                          🔒 Contenu Exclusif
                        </div>
                      </div>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-muted overflow-hidden">
                            <img src="https://i.pravatar.cc/100?img=5" alt="Avatar" />
                          </div>
                          <div>
                            <div className="w-20 h-3 bg-muted rounded-full"></div>
                            <div className="w-12 h-2 bg-muted rounded-full mt-1.5 opacity-50"></div>
                          </div>
                        </div>
                        <div className="w-full h-12 bg-primary text-white rounded-xl flex items-center justify-center font-bold text-sm shadow-md shadow-primary/20">
                          Déverrouiller • 5,000 XAF
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Floating Elements around mockup */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }} 
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -right-6 top-20 bg-background rounded-2xl p-4 shadow-xl border border-border/50 flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center text-success"><CheckCircle2 className="h-5 w-5" /></div>
                  <div>
                    <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Nouveau revenu</p>
                    <p className="font-display font-black text-lg">+15,000 XAF</p>
                  </div>
                </motion.div>
                
              </motion.div>
              
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-muted/30 border-y border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-display font-black tracking-tight mb-4">Tout ce dont vous avez besoin.</h2>
              <p className="text-muted-foreground font-medium text-lg">Une suite d'outils professionnels pensée pour maximiser vos revenus et engager votre communauté.</p>
            </div>
            
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="grid md:grid-cols-3 gap-6"
            >
              {[
                { icon: ShieldCheck, title: "Pay-Per-View", desc: "Verrouillez vos meilleurs contenus et fixez votre prix. Paiements instantanés.", color: "text-primary", bg: "bg-primary/10" },
                { icon: Heart, title: "Abonnements", desc: "Créez des revenus récurrents avec des abonnements mensuels VIP.", color: "text-rose-500", bg: "bg-rose-500/10" },
                { icon: Zap, title: "Pourboires", desc: "Recevez le soutien direct de vos fans les plus fidèles sur votre profil et vos posts.", color: "text-amber-500", bg: "bg-amber-500/10" },
                { icon: CreditCard, title: "Retraits Rapides", desc: "Transférez vos gains vers Mobile Money ou carte bancaire en quelques clics.", color: "text-success", bg: "bg-success/10" },
                { icon: UserPlus, title: "Messagerie Privée", desc: "Discutez en privé avec vos abonnés et vendez du contenu personnalisé.", color: "text-blue-500", bg: "bg-blue-500/10" },
                { icon: Smartphone, title: "Design Natif", desc: "Une expérience premium et ultra-rapide sur mobile, comme une vraie application.", color: "text-indigo-500", bg: "bg-indigo-500/10" }
              ].map((feature, i) => (
                <motion.div key={i} variants={fadeIn} className="bg-background rounded-3xl p-6 border border-border/50 shadow-sm hover:shadow-md transition-shadow">
                  <div className={`w-12 h-12 rounded-2xl ${feature.bg} flex items-center justify-center mb-4`}>
                    <feature.icon className={`h-6 w-6 ${feature.color}`} strokeWidth={2.5} />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground font-medium text-sm leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Popular Creators Section (SEO) */}
        <section className="py-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold mb-12">Créateurs à la une cette semaine</h2>
            <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide">
              {[
                { name: "Saly", cat: "Artiste", img: "https://i.pravatar.cc/150?u=saly" },
                { name: "Djemil", cat: "Fitness", img: "https://i.pravatar.cc/150?u=djemil" },
                { name: "Fatou", cat: "Cuisine", img: "https://i.pravatar.cc/150?u=fatou" },
                { name: "Kader", cat: "Gaming", img: "https://i.pravatar.cc/150?u=kader" },
                { name: "Zoe", cat: "Mode", img: "https://i.pravatar.cc/150?u=zoe" }
              ].map((creator, i) => (
                <Link key={i} to="/discover" className="flex-shrink-0 group">
                  <div className="w-24 h-24 rounded-full p-1 border-2 border-primary/20 group-hover:border-primary transition-colors">
                    <img src={creator.img} alt={creator.name} className="w-full h-full rounded-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                  </div>
                  <p className="text-center mt-3 font-bold text-sm">{creator.name}</p>
                  <p className="text-center text-[10px] text-muted-foreground uppercase">{creator.cat}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5" />
          <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
            <h2 className="text-4xl md:text-6xl font-display font-black tracking-tight mb-6">Prêt à transformer votre influence ?</h2>
            <p className="text-lg text-foreground/70 font-medium mb-10 max-w-2xl mx-auto">
              L'inscription prend moins de 2 minutes. Commencez à publier aujourd'hui et voyez vos premiers revenus demain.
            </p>
            <Button size="lg" className="h-14 px-10 text-lg bg-primary text-white font-bold rounded-full shadow-xl shadow-primary/30 hover:scale-105 transition-transform" asChild>
              <Link to="/auth">
                Démarrer gratuitement
              </Link>
            </Button>
            <p className="mt-4 text-sm font-medium text-muted-foreground">Aucune carte de crédit requise pour s'inscrire.</p>
          </div>
        </section>
      </main>

      {/* Basic Footer */}
      <footer className="bg-muted py-12 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col gap-2 items-center md:items-start">
            <span className="font-display font-black text-xl italic tracking-tighter text-foreground/50">YANGAFANS</span>
            <p className="text-xs font-medium text-muted-foreground">© 2026 Yangafans. Tous droits réservés.</p>
          </div>
          <div className="flex gap-6 text-sm font-medium text-muted-foreground">
            <Link to="/blog" className="hover:text-primary transition-colors">Blog</Link>
            <Link to="/help" className="hover:text-primary transition-colors">Aide</Link>
            <Link to="/terms" className="hover:text-primary transition-colors">Conditions</Link>
            <Link to="/privacy" className="hover:text-primary transition-colors">Confidentialité</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
