import { cn } from "@/lib/utils";
import { Heart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BlurOverlayProps {
  price?: number;
  currency?: string;
  onUnlock?: () => void;
  onSubscribe?: () => void;
  className?: string;
}

export function BlurOverlay({ price, currency = "XAF", onUnlock, onSubscribe, className }: BlurOverlayProps) {
  return (
    <div className={cn("absolute inset-0 z-10 flex flex-col", className)}>
      {/* Artistic gradient overlay */}
      <div className="absolute inset-0 blur-locked-overlay" />

      {/* Buttons anchored at bottom */}
      <div className="mt-auto relative z-20 flex items-center justify-center gap-3 pb-6 px-4">
        {onUnlock && price ? (
          <Button
            variant="glass"
            className="rounded-full h-9 px-5 text-sm gap-2 border-white/20 text-white bg-white/10 backdrop-blur-md hover:bg-white/20"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onUnlock(); }}
          >
            <Heart className="h-4 w-4 fill-current" />
            Unlock · {price.toLocaleString()} {currency}
          </Button>
        ) : (
          <Button
            variant="glass"
            className="rounded-full h-9 px-5 text-sm gap-2 border-white/20 text-white bg-white/10 backdrop-blur-md hover:bg-white/20"
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onUnlock?.(); }}
          >
            <Heart className="h-4 w-4 fill-current" />
            Unlock
          </Button>
        )}
        <Button
          variant="glass"
          className="rounded-full h-9 px-5 text-sm gap-2 border-white/20 text-white bg-white/10 backdrop-blur-md hover:bg-white/20"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onSubscribe?.(); }}
        >
          <Star className="h-4 w-4 fill-current" />
          Subscribe
        </Button>
      </div>
    </div>
  );
}
