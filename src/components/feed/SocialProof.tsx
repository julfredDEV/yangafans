import { Users, Flame, TrendingUp } from "lucide-react";

interface SocialProofProps {
  purchaseCount?: number;
  isLocked?: boolean;
}

export function SocialProof({ purchaseCount = 0, isLocked = false }: SocialProofProps) {
  if (!isLocked || purchaseCount === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mt-2">
      {purchaseCount > 0 && (
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
          <Users className="h-3 w-3" />
          <span>{purchaseCount} fan{purchaseCount > 1 ? "s ont" : " a"} débloqué</span>
        </div>
      )}
      {purchaseCount >= 10 && (
        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-medium">
          <Flame className="h-3 w-3" />
          <span>Contenu populaire</span>
        </div>
      )}
    </div>
  );
}
