import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    category: "Général",
    questions: [
      { q: "C'est quoi Yangafans ?", a: "Yangafans est une plateforme qui permet aux créateurs de monétiser leur contenu directement auprès de leurs fans. Les fans peuvent s'abonner, acheter du contenu exclusif, envoyer des tips et demander des vidéos personnalisées." },
      { q: "Yangafans est gratuit ?", a: "L'inscription est gratuite. Yangafans prélève une commission sur les transactions effectuées par les créateurs (abonnements, ventes, tips). Les fans paient uniquement le contenu et les abonnements qu'ils choisissent." },
      { q: "Quels pays sont supportés ?", a: "Yangafans est disponible dans tous les pays. Les paiements Mobile Money sont actuellement disponibles dans de nombreux pays africains (Cameroun, Côte d'Ivoire, Sénégal, Mali, Burkina Faso, etc.). De nouveaux pays sont ajoutés régulièrement." },
    ],
  },
  {
    category: "Paiements",
    questions: [
      { q: "Comment recharger mon portefeuille ?", a: "Allez dans Portefeuille → Recharger. Vous pouvez payer par Mobile Money (Orange Money, MTN MoMo, Wave) ou par carte bancaire. Le solde est crédité instantanément." },
      { q: "Comment retirer mes gains ?", a: "Les créateurs peuvent retirer via Mobile Money depuis Portefeuille → Retirer. Le traitement est quasi-instantané (30 secondes à quelques minutes). Un montant minimum de retrait peut s'appliquer." },
      { q: "Les paiements sont-ils sécurisés ?", a: "Oui. Toutes les transactions sont chiffrées et traitées par des prestataires de paiement certifiés. Yangafans ne stocke jamais les informations de votre moyen de paiement." },
      { q: "Puis-je me faire rembourser ?", a: "Les achats de contenu et abonnements ne sont pas remboursables. En cas de problème technique empêchant l'accès au contenu acheté, contactez le support." },
    ],
  },
  {
    category: "Créateurs",
    questions: [
      { q: "Comment devenir créateur ?", a: "Depuis votre profil, appuyez sur 'Devenir créateur'. Complétez les informations requises et commencez à publier. Pas de processus d'approbation — commencez tout de suite." },
      { q: "Comment fixer mes prix ?", a: "Vous fixez librement le prix de votre abonnement mensuel et le prix de chaque contenu payant. Vous pouvez aussi proposer des messages payants et des vidéos sur demande à votre tarif." },
      { q: "Quelle est la commission de Yangafans ?", a: "Yangafans prélève une commission sur chaque transaction. Le taux exact est visible dans votre tableau de bord créateur. Le reste est à vous, retirable instantanément." },
    ],
  },
  {
    category: "Compte",
    questions: [
      { q: "Comment supprimer mon compte ?", a: "Paramètres → Contactez le support pour demander la suppression. Vous disposerez de 30 jours pour retirer votre solde restant avant la suppression définitive." },
      { q: "J'ai oublié mon mot de passe", a: "Sur la page de connexion, utilisez 'Connexion par lien magique' avec votre email. Vous recevrez un lien pour vous connecter sans mot de passe." },
      { q: "Comment changer mon pseudo ?", a: "Paramètres → Modifier le profil. Le pseudo doit être unique et ne contenir que des lettres, chiffres et underscores." },
    ],
  },
];

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  return (
    <InfoPageLayout title="FAQ" metaDesc="Questions fréquentes sur Yangafans">
      <p className="text-sm text-muted-foreground mb-8">
        Les réponses aux questions les plus fréquentes.
      </p>

      {FAQ_ITEMS.map((cat) => (
        <div key={cat.category} className="mb-8">
          <h2 className="text-sm font-bold mb-3 text-foreground">{cat.category}</h2>
          <div className="space-y-0.5">
            {cat.questions.map((item) => {
              const key = `${cat.category}-${item.q}`;
              const isOpen = openIndex === key;
              return (
                <button
                  key={key}
                  onClick={() => setOpenIndex(isOpen ? null : key)}
                  className="w-full text-left px-4 py-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-foreground">{item.q}</span>
                    <ChevronDown className={cn("h-4 w-4 text-muted-foreground flex-shrink-0 transition-transform", isOpen && "rotate-180")} />
                  </div>
                  {isOpen && (
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{item.a}</p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </InfoPageLayout>
  );
};

export default FAQ;
