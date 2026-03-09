import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const packs = [
  { id: "starter", amount: 5000, bonus: 0, label: "Starter" },
  { id: "popular", amount: 15000, bonus: 2000, label: "Popular", popular: true },
  { id: "vip", amount: 50000, bonus: 15000, label: "VIP" },
];

interface CreditPacksProps {
  onSelect?: (pack: { amount: number; bonus: number }) => void;
  className?: string;
}

export function CreditPacks({ onSelect, className }: CreditPacksProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-semibold">Packs</p>
      {packs.map((pack) => {
        const total = pack.amount + pack.bonus;
        return (
          <button key={pack.id}
            className={cn("w-full flex items-center justify-between p-3 rounded-lg border transition-colors active:bg-secondary",
              pack.popular ? "border-foreground" : "border-border")}
            onClick={() => onSelect?.({ amount: pack.amount, bonus: pack.bonus })}>
            <div>
              <span className="font-semibold text-sm">{total.toLocaleString()} XAF</span>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>Payer {pack.amount.toLocaleString()}</span>
                {pack.bonus > 0 && <span className="text-earn font-medium">+{pack.bonus.toLocaleString()} bonus</span>}
              </div>
            </div>
            <span className={cn("px-3 py-1.5 rounded-md text-xs font-semibold", pack.popular ? "bg-primary text-primary-foreground" : "border border-border")}>
              {pack.popular && "★ "}Choisir
            </span>
          </button>
        );
      })}
    </div>
  );
}
