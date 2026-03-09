import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";

const Privacy = () => (
  <InfoPageLayout title="Politique de confidentialité" metaDesc="Comment Yangafans collecte, utilise et protège vos données personnelles">
    <p className="text-xs text-muted-foreground mb-6">Dernière mise à jour : Mars 2026</p>

    <InfoSection title="1. Collecte des Données">
      <p>Nous collectons les informations nécessaires pour assurer le bon fonctionnement de la monétisation et la sécurité des transactions :</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong className="text-foreground">Compte</strong> : Nom, email, photo de profil.</li>
        <li><strong className="text-foreground">KYC (Créateurs)</strong> : Pièce d'identité et vérification de domicile (uniquement pour les retraits).</li>
        <li><strong className="text-foreground">Paiements</strong> : Numéros de Mobile Money et détails de transactions via PawaPay.</li>
        <li><strong className="text-foreground">Navigation</strong> : Cookies de session et préférences d'affichage.</li>
      </ul>
    </InfoSection>

    <InfoSection title="2. Partage avec des Tiers">
      <p>Vos données ne sont jamais vendues. Elles sont partagées uniquement avec :</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong className="text-foreground">PawaPay</strong> : Pour le traitement sécurisé de vos dépôts et retraits.</li>
        <li><strong className="text-foreground">Supabase</strong> : Pour l'hébergement hautement sécurisé de vos données et médias.</li>
        <li><strong className="text-foreground">Resend</strong> : Pour l'envoi de vos reçus et notifications par email.</li>
      </ul>
    </InfoSection>

    <InfoSection title="3. Protection de la Vie Privée">
      <p>Toutes les communications sur Yangafans sont chiffrées (SSL/TLS). Nous appliquons les principes de "Privacy by Design" pour minimiser la collecte de données sensibles.</p>
    </InfoSection>

    <InfoSection title="4. Vos Droits">
      <p>Conformément aux réglementations sur la protection des données, vous disposez d'un droit d'accès, de rectification et de suppression de vos informations personnelles directement depuis vos <a href="/settings" className="text-primary hover:underline">paramètres</a>.</p>
    </InfoSection>

    <InfoSection title="5. Contact DPO">
      <p>Pour toute question : <span className="text-foreground font-medium">privacy@yangafans.com</span></p>
    </InfoSection>

    <InfoSection title="7. Cookies">
      <p>Yangafans utilise des cookies essentiels pour le fonctionnement de la plateforme (session, préférences). Consultez notre Politique de cookies pour plus de détails.</p>
    </InfoSection>

    <InfoSection title="8. Modifications">
      <p>Cette politique peut être mise à jour. Les modifications significatives vous seront notifiées par email ou notification dans l'application.</p>
    </InfoSection>
  </InfoPageLayout>
);

export default Privacy;
