import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";

const CreatorGuide = () => (
  <InfoPageLayout title="Guide créateur" metaDesc="Tout ce qu'il faut savoir pour réussir en tant que créateur sur Yangafans">
    <p className="text-sm text-muted-foreground mb-8">
      Ce guide couvre tout ce dont vous avez besoin pour démarrer et maximiser vos revenus sur Yangafans.
    </p>

    <InfoSection title="1. Démarrer">
      <p>Créez votre compte, puis activez le mode créateur depuis votre profil. Aucune validation nécessaire — vous pouvez publier immédiatement.</p>
      <p>Complétez votre profil avec une photo, une bio accrocheuse et définissez votre prix d'abonnement. Un profil complet convertit 3× plus.</p>
    </InfoSection>

    <InfoSection title="2. Publier du contenu">
      <p><strong className="text-foreground">Contenu gratuit</strong> — Attirez de nouveaux fans. Publiez des teasers, des photos de qualité, des extraits. C'est votre vitrine.</p>
      <p><strong className="text-foreground">Contenu payant (PPV)</strong> — Votre contenu premium. Fixez un prix par post. Les fans achètent à l'unité.</p>
      <p><strong className="text-foreground">Contenu abonnés</strong> — Réservé à vos abonnés mensuels. C'est votre revenu récurrent.</p>
      <p>Conseil : publiez régulièrement. Les créateurs qui publient 3 à 5 fois par semaine gagnent en moyenne 2× plus que ceux qui publient une fois par semaine.</p>
    </InfoSection>

    <InfoSection title="3. Stories">
      <p>Les stories disparaissent après 24h. Utilisez-les pour montrer les coulisses, annoncer du nouveau contenu ou créer de l'urgence. Les stories apparaissent en haut du feed de vos fans.</p>
    </InfoSection>

    <InfoSection title="4. Messages privés">
      <p>Les DMs sont un outil de monétisation puissant. Vous pouvez activer les messages payants — chaque fan qui vous envoie un message paie le tarif que vous fixez. C'est aussi un excellent moyen de créer une relation personnelle.</p>
    </InfoSection>

    <InfoSection title="5. Vidéos personnalisées">
      <p>Proposez des vidéos sur demande. Les fans décrivent ce qu'ils veulent, vous fixez votre prix. C'est souvent la source de revenus la plus élevée par transaction.</p>
    </InfoSection>

    <InfoSection title="6. Tips">
      <p>Vos fans peuvent vous envoyer des tips à tout moment sur votre profil. Plus vous interagissez avec eux, plus ils sont généreux.</p>
    </InfoSection>

    <InfoSection title="7. Retirer vos gains">
      <p>Allez dans Portefeuille → Retirer. Choisissez Mobile Money (Orange Money, MTN MoMo, Wave) et recevez votre argent en quelques secondes. Pas de délai d'attente de 7 jours comme sur d'autres plateformes.</p>
    </InfoSection>

    <InfoSection title="8. Conseils pour réussir">
      <ul className="list-none space-y-2">
        <li>→ Publiez régulièrement (minimum 3×/semaine)</li>
        <li>→ Mixez contenu gratuit + payant pour maximiser la conversion</li>
        <li>→ Répondez aux messages — l'engagement crée la fidélité</li>
        <li>→ Utilisez les stories pour annoncer du nouveau contenu</li>
        <li>→ Partagez votre profil Yangafans sur vos autres réseaux sociaux</li>
        <li>→ Proposez des prix accessibles — mieux vaut 100 fans à 1000 XAF que 5 à 10 000</li>
      </ul>
    </InfoSection>
  </InfoPageLayout>
);

export default CreatorGuide;
