import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";

const CommunityGuidelines = () => (
  <InfoPageLayout title="Règles communautaires" metaDesc="Les règles de la communauté Yangafans — respect, sécurité, authenticité">
    <p className="text-sm text-muted-foreground mb-6">
      Yangafans est un espace de création et de partage. Pour que tout le monde y trouve sa place, voici les règles que chacun doit respecter.
    </p>

    <InfoSection title="Respect mutuel">
      <p>Traitez les autres comme vous aimeriez être traité. Le harcèlement, l'intimidation, les insultes et les discours haineux (basés sur la race, le genre, l'orientation sexuelle, la religion, le handicap ou l'origine) sont strictement interdits.</p>
    </InfoSection>

    <InfoSection title="Authenticité">
      <p>Soyez vous-même. Les faux profils, l'usurpation d'identité et les comptes trompeurs seront supprimés. Les créateurs doivent publier du contenu original ou dont ils détiennent les droits.</p>
    </InfoSection>

    <InfoSection title="Protection des mineurs">
      <p>Yangafans est réservé aux personnes de 18 ans et plus. Tout contenu impliquant des mineurs est strictement interdit et entraînera la suppression immédiate du compte et un signalement aux autorités.</p>
    </InfoSection>

    <InfoSection title="Contenu interdit">
      <ul className="list-disc pl-5 space-y-1">
        <li>Violence réelle, torture, gore</li>
        <li>Promotion du terrorisme ou de la radicalisation</li>
        <li>Vente de substances illicites ou d'armes</li>
        <li>Arnaques, phishing, fraude</li>
        <li>Spam et contenu trompeur</li>
        <li>Partage non autorisé de contenus privés d'autres personnes</li>
      </ul>
    </InfoSection>

    <InfoSection title="Propriété intellectuelle">
      <p>Ne publiez pas de contenu dont vous ne détenez pas les droits. Si vous estimez qu'un contenu viole vos droits, signalez-le et nous agirons rapidement.</p>
    </InfoSection>

    <InfoSection title="Signalement et modération">
      <p>Si vous voyez un contenu qui enfreint ces règles, signalez-le. Notre équipe examine chaque signalement et prend les mesures nécessaires :</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>Avertissement</li>
        <li>Suppression du contenu</li>
        <li>Suspension temporaire</li>
        <li>Suppression définitive du compte</li>
      </ul>
    </InfoSection>

    <InfoSection title="Conséquences">
      <p>Les violations graves ou répétées entraînent la suppression du compte sans possibilité de recours. Le solde restant pourra être gelé en cas de fraude avérée.</p>
    </InfoSection>
  </InfoPageLayout>
);

export default CommunityGuidelines;
