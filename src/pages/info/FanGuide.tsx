import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";

const FanGuide = () => (
  <InfoPageLayout title="Guide fan" metaDesc="Comment profiter au maximum de Yangafans en tant que fan">
    <p className="text-sm text-muted-foreground mb-8">
      Tout ce que vous devez savoir pour découvrir, soutenir et interagir avec vos créateurs préférés.
    </p>

    <InfoSection title="1. Découvrir des créateurs">
      <p>Parcourez la page Explorer pour trouver des créateurs. Vous pouvez rechercher par nom, parcourir les tendances ou voir les suggestions basées sur vos intérêts.</p>
      <p>Le feed public montre un aperçu du contenu de chaque créateur — si ça vous plaît, abonnez-vous pour voir le reste.</p>
    </InfoSection>

    <InfoSection title="2. S'abonner">
      <p>L'abonnement vous donne accès à tout le contenu réservé aux abonnés d'un créateur. C'est un paiement mensuel qui se renouvelle automatiquement.</p>
      <p>Vous pouvez annuler à tout moment — vous gardez l'accès jusqu'à la fin de la période payée.</p>
    </InfoSection>

    <InfoSection title="3. Acheter du contenu">
      <p>Certains contenus sont en Pay-Per-View (PPV). Vous achetez à l'unité, pas besoin d'abonnement. Une fois acheté, le contenu reste accessible indéfiniment.</p>
    </InfoSection>

    <InfoSection title="4. Votre portefeuille">
      <p>Rechargez via Mobile Money ou carte bancaire. Votre solde sert à payer les abonnements, achats et tips. La recharge est instantanée.</p>
    </InfoSection>

    <InfoSection title="5. Interagir">
      <p><strong className="text-foreground">Likes et commentaires</strong> — Montrez votre soutien. Les créateurs voient qui interagit avec leur contenu.</p>
      <p><strong className="text-foreground">Messages privés</strong> — Discutez directement avec vos créateurs. Certains créateurs activent les messages payants.</p>
      <p><strong className="text-foreground">Tips</strong> — Envoyez un pourboire pour montrer votre appréciation. Le montant est libre.</p>
    </InfoSection>

    <InfoSection title="6. Demander une vidéo">
      <p>Certains créateurs proposent des vidéos personnalisées. Décrivez ce que vous voulez, le créateur fixe le prix. Si le créateur accepte, vous recevez la vidéo dans vos messages.</p>
    </InfoSection>

    <InfoSection title="7. Votre profil">
      <p>Personnalisez votre profil pour que les créateurs vous reconnaissent. Plus vous êtes actif (likes, commentaires, achats), plus vous montez dans le classement fan de vos créateurs préférés.</p>
    </InfoSection>
  </InfoPageLayout>
);

export default FanGuide;
