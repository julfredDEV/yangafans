import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";

const Terms = () => (
  <InfoPageLayout title="Conditions d'utilisation" metaDesc="Conditions générales d'utilisation de Yangafans">
    <p className="text-xs text-muted-foreground mb-6">Dernière mise à jour : Mars 2026</p>

    <InfoSection title="1. Nature du Service">
      <p>Yangafans est une plateforme d'intermédiation technique permettant aux créateurs de contenu ("Créateurs") de proposer des abonnements, du contenu à l'acte (Pay-Per-View) et des services personnalisés à leurs abonnés ("Fans").</p>
      <p>Yangafans n'est pas un éditeur de contenu et n'exerce pas de contrôle éditorial préalable sur les publications des Créateurs.</p>
    </InfoSection>

    <InfoSection title="2. Admissibilité et Inscription">
      <p>L'utilisation de la plateforme est strictement réservée aux personnes physiques âgées de 18 ans ou plus. Lors de l'inscription, vous garantissez l'exactitude des informations fournies.</p>
      <p>Pour les Créateurs, Yangafans se réserve le droit de demander une vérification d'identité (KYC) avant tout retrait de fonds via nos partenaires de paiement.</p>
    </InfoSection>

    <InfoSection title="3. Propriété du Contenu">
      <p>Les Créateurs conservent l'intégralité de leurs droits de propriété intellectuelle sur les contenus publiés. En publiant sur Yangafans, vous accordez à la plateforme une licence mondiale, non exclusive et gratuite pour héberger, stocker et diffuser ledit contenu uniquement pour les besoins du service.</p>
      <p>Le piratage ou la redistribution non autorisée du contenu d'un Créateur en dehors de Yangafans est strictement interdit et pourra faire l'objet de poursuites judiciaires.</p>
    </InfoSection>

    <InfoSection title="4. Système de Paiement et Portefeuille">
      <p>Yangafans utilise un système de crédit virtuel ("Wallet") rechargeable via Mobile Money (Orange Money, MTN MoMo, Wave, M-Pesa, etc.) et cartes bancaires via nos partenaires fintech (PawaPay).</p>
      <p><strong>Commission :</strong> Yangafans prélève une commission de service (indiquée dans les paramètres du créateur) sur chaque transaction pour couvrir les frais de plateforme et de paiement.</p>
      <p><strong>Retraits :</strong> Les retraits sont soumis à un seuil minimum. Yangafans s'engage à traiter les retraits dans les délais les plus brefs, sous réserve de la validation des procédures de sécurité.</p>
    </InfoSection>

    <InfoSection title="5. Politique de Remboursement">
      <p>En raison de la nature numérique et instantanée du contenu, tous les achats (abonnements, PPV, tips) sont définitifs et non remboursables. En cas de litige technique ou de fraude avérée, l'utilisateur doit contacter notre support sous 48h.</p>
    </InfoSection>

    <InfoSection title="6. Sécurité et Contenu Interdit">
      <p>Yangafans applique une politique de tolérance zéro contre :</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>L'exploitation ou la mise en scène de mineurs (CSAM).</li>
        <li>La promotion de la violence extrême, du terrorisme ou de la haine raciale.</li>
        <li>La divulgation non consentie d'informations privées ("doxing").</li>
      </ul>
      <p>Toute violation entraînera la suppression immédiate du compte et le signalement aux autorités compétentes.</p>
    </InfoSection>

    <InfoSection title="7. Droit Applicable et Litiges">
      <p>Les présentes conditions sont régies par les lois en vigueur. En cas de litige, les parties s'engagent à rechercher une solution amiable avant toute action judiciaire. Tout litige non résolu sera porté devant les tribunaux compétents.</p>
    </InfoSection>

    <InfoSection title="8. Contact">
      <p>Support technique et juridique : <span className="text-foreground font-medium">contact@yangafans.com</span></p>
    </InfoSection>
  </InfoPageLayout>
);

export default Terms;
