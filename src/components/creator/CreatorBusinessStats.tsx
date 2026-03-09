import { DollarSign, Users, TrendingUp, Crown } from "lucide-react";

interface CreatorBusinessStatsProps {
  earnings: number;
  activeFans: number;
  countryRank: number;
  totalCountryCreators: number;
}

function formatEarnings(amount: number): string {
  if (amount >= 10000000) return `8 chiffres`;
  if (amount >= 1000000) return `7 chiffres`;
  if (amount >= 100000) return `6 chiffres`;
  if (amount >= 10000) return `5 chiffres`;
  return `${amount.toLocaleString()} XAF`;
}

export function CreatorBusinessStats({ 
  earnings, 
  activeFans, 
  countryRank,
  totalCountryCreators
}: CreatorBusinessStatsProps) {
  return (
    <div className="grid grid-cols-3 gap-2 mb-4">
      <div className="flex flex-col items-center p-3 rounded-xl bg-primary/10 border border-primary/20">
        <DollarSign className="h-4 w-4 text-primary mb-1" />
        <span className="font-display text-sm font-bold text-primary">
          💰 {formatEarnings(earnings)}
        </span>
        <span className="text-[10px] text-muted-foreground">gagnés ce mois</span>
      </div>
      <div className="flex flex-col items-center p-3 rounded-xl bg-secondary/10 border border-secondary/20">
        <Users className="h-4 w-4 text-secondary mb-1" />
        <span className="font-display text-sm font-bold text-secondary">
          👥 {activeFans.toLocaleString()}
        </span>
        <span className="text-[10px] text-muted-foreground">fans actifs</span>
      </div>
      <div className="flex flex-col items-center p-3 rounded-xl bg-primary/10 border border-primary/20">
        <Crown className="h-4 w-4 text-primary mb-1" />
        <span className="font-display text-sm font-bold text-primary">
          🔥 Top {countryRank}
        </span>
        <span className="text-[10px] text-muted-foreground">du pays</span>
      </div>
    </div>
  );
}
