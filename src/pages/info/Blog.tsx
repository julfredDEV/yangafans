import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";
import { Card } from "@/components/ui/card";
import { ChevronRight, Calendar, User } from "lucide-react";

const Blog = () => {
  const posts = [
    {
      id: 1,
      title: "Comment maximiser vos revenus sur Yangafans",
      excerpt: "Découvrez les meilleures stratégies pour engager votre audience et booster vos abonnements.",
      author: "L'équipe Yangafans",
      date: "9 Mars 2026",
      category: "Conseils"
    },
    {
      id: 2,
      title: "Le Mobile Money : Le futur de la Creator Economy en Afrique",
      excerpt: "Pourquoi Yangafans a choisi l'intégration native des paiements mobiles par rapport aux cartes bancaires.",
      author: "Product Team",
      date: "7 Mars 2026",
      category: "Fintech"
    }
  ];

  return (
    <InfoPageLayout title="Blog & Actualités" metaDesc="Conseils et actualités pour les créateurs de contenu sur Yangafans.">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {posts.map((post) => (
          <Card key={post.id} className="group overflow-hidden bg-card/50 backdrop-blur-xl border-white/10 hover:border-primary/50 transition-all cursor-pointer">
            <div className="aspect-video bg-muted relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
               <span className="absolute top-4 left-4 bg-primary text-primary-foreground text-[10px] font-bold uppercase px-2 py-1 rounded-full">
                 {post.category}
               </span>
            </div>
            <div className="p-6">
              <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {post.date}</span>
                <span className="flex items-center gap-1"><User className="h-3 w-3" /> {post.author}</span>
              </div>
              <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{post.title}</h3>
              <p className="text-muted-foreground text-sm line-clamp-2 mb-4">{post.excerpt}</p>
              <div className="flex items-center text-primary text-sm font-semibold">
                Lire la suite <ChevronRight className="h-4 w-4 ml-1 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </InfoPageLayout>
  );
};

export default Blog;
