import { InfoPageLayout, InfoSection } from "@/components/info/InfoPageLayout";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const Contact = () => {
  const [sending, setSending] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      toast.success("Message envoyé ! Nous vous répondrons sous 24h.");
      setSending(false);
      (e.target as HTMLFormElement).reset();
    }, 800);
  };

  return (
    <InfoPageLayout title="Contact" metaDesc="Contactez l'équipe Yangafans">
      <div className="mb-8">
        <p className="text-sm text-muted-foreground leading-relaxed">
          Une question ? Un problème ? Contactez notre équipe. Nous répondons généralement sous 24 heures.
        </p>
      </div>

      <InfoSection title="Par email">
        <p>Support général : <span className="text-foreground font-medium">support@yangafans.com</span></p>
        <p>Questions légales : <span className="text-foreground font-medium">legal@yangafans.com</span></p>
        <p>Partenariats : <span className="text-foreground font-medium">partners@yangafans.com</span></p>
      </InfoSection>

      <InfoSection title="Formulaire de contact">
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Votre email" type="email" required className="h-11" />
          <Input placeholder="Sujet" required className="h-11" />
          <Textarea placeholder="Votre message..." required className="min-h-[120px] resize-none" />
          <Button type="submit" disabled={sending} className="w-full h-11 rounded-xl font-semibold">
            {sending ? "Envoi..." : "Envoyer"}
          </Button>
        </form>
      </InfoSection>
    </InfoPageLayout>
  );
};

export default Contact;
