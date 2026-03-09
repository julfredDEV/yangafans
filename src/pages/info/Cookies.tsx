import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";

const Cookies = () => (
  <InfoPageLayout title="Politique de cookies" metaDesc="Comment Yangafans utilise les cookies">
    <p className="text-xs text-muted-foreground mb-6">Dernière mise à jour : Mars 2026</p>

    <InfoSection title="Qu'est-ce qu'un cookie ?">
      <p>Un cookie est un petit fichier stocké sur votre appareil lorsque vous visitez un site web. Il permet au site de se souvenir de vos préférences et actions.</p>
    </InfoSection>

    <InfoSection title="Cookies utilisés par Yangafans">
      <p><strong className="text-foreground">Cookies essentiels</strong> — Nécessaires au fonctionnement de la plateforme. Ils gèrent votre session de connexion et vos préférences de base (thème, langue).</p>
      <p><strong className="text-foreground">Cookies de performance</strong> — Nous aident à comprendre comment la plateforme est utilisée pour l'améliorer (pages visitées, temps de chargement). Ces données sont anonymisées.</p>
    </InfoSection>

    <InfoSection title="Ce que nous n'utilisons PAS">
      <p>Yangafans n'utilise pas de cookies publicitaires et ne partage aucune donnée de navigation avec des réseaux publicitaires tiers.</p>
    </InfoSection>

    <InfoSection title="Gestion des cookies">
      <p>Vous pouvez désactiver les cookies dans les paramètres de votre navigateur. Attention : la désactivation des cookies essentiels peut empêcher le bon fonctionnement de la plateforme.</p>
    </InfoSection>
  </InfoPageLayout>
);

export default Cookies;
