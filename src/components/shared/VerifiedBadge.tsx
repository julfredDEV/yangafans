import { cn } from "@/lib/utils";
import { CheckCircle2 } from "lucide-react";

interface VerifiedBadgeProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function VerifiedBadge({ className, size = "md" }: VerifiedBadgeProps) {
  const sizeClasses = { sm: "h-3.5 w-3.5", md: "h-4 w-4", lg: "h-5 w-5" };
  return <CheckCircle2 className={cn("text-foreground fill-secondary", sizeClasses[size], className)} />;
}
