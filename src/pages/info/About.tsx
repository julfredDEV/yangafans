import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";

const About = () => (
  <InfoPageLayout title="À propos" metaDesc="Yangafans — la plateforme de monétisation pour créateurs africains">
    <div className="mb-8">
      <h1 className="text-xl font-bold mb-2 tracking-tight italic">Yangafans</h1>
      <p className="text-sm text-muted-foreground leading-relaxed">
        Yangafans est la plateforme de monétisation de contenu conçue pour les créateurs africains. Nous transformons l'audience en revenus quotidiens grâce à des paiements instantanés en Mobile Money.
      </p>
    </div>

    <InfoSection title="Notre mission">
      <p>Permettre à chaque créateur de vivre de sa passion. Pas demain, pas dans un mois — aujourd'hui. Avec des retraits en 30 secondes sur Mobile Money, chaque fan qui s'abonne ou débloque du contenu, c'est de l'argent réel dans votre poche.</p>
    </InfoSection>

    <InfoSection title="Comment ça marche">
      <p><strong className="text-foreground">Pour les créateurs</strong> — Publiez du contenu gratuit ou premium, fixez vos prix, recevez des abonnements, des tips et des demandes de vidéos personnalisées. Retirez vos gains instantanément.</p>
      <p><strong className="text-foreground">Pour les fans</strong> — Découvrez des créateurs, accédez à du contenu exclusif, interagissez directement via messages privés et soutenez vos favoris.</p>
    </InfoSection>

    <InfoSection title="Pourquoi Yangafans">
      <ul className="list-none space-y-2">
        <li><strong className="text-foreground">Retraits instantanés</strong> — Orange Money, MTN MoMo, Wave. Pas d'attente.</li>
        <li><strong className="text-foreground">Conçu pour l'Afrique</strong> — Optimisé pour les réseaux mobiles, pas besoin de carte bancaire.</li>
        <li><strong className="text-foreground">Monétisation multiple</strong> — Abonnements, contenu payant, tips, messages payants, vidéos sur demande.</li>
        <li><strong className="text-foreground">Vous gardez le contrôle</strong> — Vos contenus, vos prix, votre audience.</li>
      </ul>
    </InfoSection>

    <InfoSection title="Contact">
      <p>Email : <span className="text-foreground font-medium">contact@yangafans.com</span></p>
    </InfoSection>
  </InfoPageLayout>
);

export default About;
