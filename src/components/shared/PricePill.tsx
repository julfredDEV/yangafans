import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

interface PricePillProps {
  price: number;
  currency?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  locked?: boolean;
}

export function PricePill({ price, currency = "XAF", className, size = "md", locked = true }: PricePillProps) {
  const sizeClasses = { sm: "px-2 py-0.5 text-xs", md: "px-2.5 py-1 text-sm", lg: "px-3 py-1.5 text-sm" };
  return (
    <div className={cn("inline-flex items-center gap-1.5 rounded-full font-semibold bg-background/90 backdrop-blur-sm text-foreground shadow-xs", sizeClasses[size], className)}>
      {locked && <Lock className="h-3 w-3" />}
      <span>{price.toLocaleString()}</span>
      <span className="opacity-50">{currency}</span>
    </div>
  );
}
