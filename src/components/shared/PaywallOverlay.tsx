import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

interface PaywallOverlayProps {
  price?: number;
  currency?: string;
  onUnlock?: () => void;
  onSubscribe?: () => void;
  creatorName?: string;
  className?: string;
}

export function PaywallOverlay({ 
  price, currency = "XAF", onUnlock, onSubscribe, creatorName, className 
}: PaywallOverlayProps) {
  return (
    <div className={cn("absolute inset-0 z-10 flex flex-col", className)}>
      {/* Gradient */}
      <div className="absolute inset-0 blur-locked-overlay" />
      
      {/* Simple bottom CTA */}
      <div className="mt-auto relative z-20 flex flex-col items-center gap-2 pb-5 px-5">
        {onUnlock && price ? (
          <button
            className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onUnlock(); }}
          >
            <Lock className="h-3.5 w-3.5" />
            Débloquer · {price.toLocaleString()} {currency}
          </button>
        ) : onUnlock ? (
          <button
            className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onUnlock(); }}
          >
            <Lock className="h-3.5 w-3.5" />
            Débloquer
          </button>
        ) : null}
        
        {onSubscribe && (
          <button
            className="text-xs font-medium text-white/70 hover:text-white transition-colors"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onSubscribe(); }}
          >
            {creatorName ? `S'abonner à ${creatorName}` : "S'abonner"}
          </button>
        )}
      </div>
    </div>
  );
}
