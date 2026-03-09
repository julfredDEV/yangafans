import { cn } from "@/lib/utils";
import { Crown, Medal, Award, Star } from "lucide-react";

export type FanRank = "bronze" | "silver" | "gold" | "diamond";

interface FanRankBadgeProps {
  totalSpent: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const rankThresholds: { rank: FanRank; min: number }[] = [
  { rank: "diamond", min: 200000 },
  { rank: "gold", min: 50000 },
  { rank: "silver", min: 10000 },
  { rank: "bronze", min: 0 },
];

export function getFanRank(totalSpent: number): FanRank {
  for (const { rank, min } of rankThresholds) {
    if (totalSpent >= min) return rank;
  }
  return "bronze";
}

export function getNextRank(currentRank: FanRank): { rank: FanRank; threshold: number } | null {
  const map: Record<FanRank, { rank: FanRank; threshold: number } | null> = {
    bronze: { rank: "silver", threshold: 10000 },
    silver: { rank: "gold", threshold: 50000 },
    gold: { rank: "diamond", threshold: 200000 },
    diamond: null,
  };
  return map[currentRank];
}

const rankConfig: Record<FanRank, {
  label: string;
  icon: typeof Crown;
  gradient: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  glow: string;
}> = {
  bronze: {
    label: "Bronze",
    icon: Medal,
    gradient: "from-amber-700 to-amber-900",
    textColor: "text-amber-400",
    bgColor: "bg-amber-500/10",
    borderColor: "border-amber-500/30",
    glow: "",
  },
  silver: {
    label: "Silver",
    icon: Award,
    gradient: "from-slate-300 to-slate-500",
    textColor: "text-slate-300",
    bgColor: "bg-slate-400/10",
    borderColor: "border-slate-400/30",
    glow: "",
  },
  gold: {
    label: "Gold",
    icon: Star,
    gradient: "from-yellow-400 to-amber-500",
    textColor: "text-yellow-400",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/30",
    glow: "shadow-[0_0_12px_hsl(43,79%,46%,0.3)]",
  },
  diamond: {
    label: "Diamond",
    icon: Crown,
    gradient: "from-cyan-300 via-blue-400 to-purple-500",
    textColor: "text-cyan-300",
    bgColor: "bg-cyan-400/10",
    borderColor: "border-cyan-400/30",
    glow: "shadow-[0_0_16px_hsl(190,80%,60%,0.4)]",
  },
};

const sizeMap = {
  sm: { icon: "h-3 w-3", text: "text-[10px]", padding: "px-1.5 py-0.5", gap: "gap-1" },
  md: { icon: "h-4 w-4", text: "text-xs", padding: "px-2 py-1", gap: "gap-1.5" },
  lg: { icon: "h-5 w-5", text: "text-sm", padding: "px-3 py-1.5", gap: "gap-2" },
};

export function FanRankBadge({ totalSpent, size = "sm", showLabel = true, className }: FanRankBadgeProps) {
  const rank = getFanRank(totalSpent);
  const config = rankConfig[rank];
  const s = sizeMap[size];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full font-semibold",
        s.padding, s.gap, s.text,
        config.bgColor, config.borderColor, config.textColor, config.glow,
        "border",
        className
      )}
    >
      <Icon className={s.icon} />
      {showLabel && <span>{config.label}</span>}
    </div>
  );
}
