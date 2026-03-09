import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/shared/Avatar";
import { Users, Crown, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useMySubscriptions } from "@/hooks/useSubscriptions";

const Subscriptions = () => {
  const { data: subscriptions, isLoading } = useMySubscriptions();
  const totalMonthly = subscriptions?.reduce((sum, s) => sum + s.amount, 0) || 0;

  return (
    <AppLayout>
      <PageHeader title="Mes abonnements" />

      <div className="p-4 space-y-4 pb-24 md:pb-6 w-full animate-fade-in-up">
        {/* Summary */}
        <Card className="p-4 gradient-card border-primary/30">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl gradient-gold shadow-gold">
              <Crown className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <p className="font-display font-bold text-lg">{subscriptions?.length || 0} abonnements</p>
              <p className="text-sm text-muted-foreground">{totalMonthly.toLocaleString()} XAF/mois</p>
            </div>
          </div>
        </Card>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : subscriptions && subscriptions.length > 0 ? (
          <Card className="divide-y divide-border">
            {subscriptions.map((sub: any) => (
              <Link
                key={sub.id}
                to={`/creator/${sub.creator_id}`}
                className="flex items-center gap-3 p-4 hover:bg-muted/50 active:bg-muted transition-colors"
              >
                <Avatar src={sub.creator?.avatar_url || undefined} alt={sub.creator?.username || "creator"} size="md" />
                <div className="flex-1 min-w-0">
                  <span className="font-semibold text-sm truncate block">
                    {sub.creator?.display_name || sub.creator?.username}
                  </span>
                  <p className="text-xs text-muted-foreground">
                    {sub.expires_at ? `Expire le ${new Date(sub.expires_at).toLocaleDateString('fr-FR')}` : 'Actif'}
                  </p>
                </div>
                <span className="text-sm font-semibold text-primary">
                  {sub.amount.toLocaleString()} XAF
                </span>
              </Link>
            ))}
          </Card>
        ) : (
          <EmptyState
            icon={Users}
            title="Aucun abonnement"
            description="Abonnez-vous à vos créateurs préférés pour accéder à leur contenu"
            action={<Button variant="gold" asChild><Link to="/discover">Découvrir des créateurs</Link></Button>}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default Subscriptions;
