import { useState } from "react";
import { Avatar } from "@/components/shared/Avatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { CreatorBusinessStats } from "@/components/creator/CreatorBusinessStats";
import { Button } from "@/components/ui/button";
import { MessageCircle, Share2, MoreHorizontal } from "lucide-react";

interface CreatorProfileHeaderProps {
  creator: {
    id: string;
    username: string;
    displayName?: string;
    avatar?: string;
    banner?: string;
    bio?: string;
    verified?: boolean;
    stats: {
      posts: number;
      fans: number;
      engagement: number;
    };
    subscriptionPrice?: number;
  };
}

export function CreatorProfileHeader({ creator }: CreatorProfileHeaderProps) {
  const [isFollowing, setIsFollowing] = useState(false);

  // Simulated business stats based on creator data
  const businessStats = {
    earnings: creator.stats.fans * 42,
    activeFans: Math.floor(creator.stats.fans * 0.6),
    countryRank: Math.max(1, Math.floor(50 - creator.stats.fans / 300)),
    totalCountryCreators: 2400,
  };

  return (
    <div className="relative">
      {/* Banner */}
      <div className="h-32 md:h-48 bg-gradient-to-br from-primary/30 via-secondary/20 to-card relative overflow-hidden">
        {creator.banner && (
          <img
            src={creator.banner}
            alt="Banner"
            className="w-full h-full object-cover opacity-60"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
      </div>

      {/* Profile Info */}
      <div className="relative px-4 pb-4">
        {/* Avatar */}
        <div className="absolute -top-12 left-4">
          <div className="p-1 rounded-full bg-background">
            <Avatar
              src={creator.avatar}
              alt={creator.username}
              size="xl"
            />
          </div>
        </div>

        {/* Actions (top right) */}
        <div className="flex justify-end gap-2 pt-3 pb-12">
          <Button variant="ghost" size="icon">
            <Share2 className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon">
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </div>

        {/* Name & Username */}
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold">
              {creator.displayName || creator.username}
            </h1>
            {creator.verified && <VerifiedBadge size="lg" />}
          </div>
          <p className="text-muted-foreground">@{creator.username}</p>
        </div>

        {/* Bio */}
        {creator.bio && (
          <p className="text-foreground/90 mb-4 leading-relaxed">{creator.bio}</p>
        )}

        {/* Business Stats — NEW */}
        <CreatorBusinessStats
          earnings={businessStats.earnings}
          activeFans={businessStats.activeFans}
          countryRank={businessStats.countryRank}
          totalCountryCreators={businessStats.totalCountryCreators}
        />

        {/* Classic Stats */}
        <div className="flex gap-6 mb-6">
          <div className="text-center">
            <div className="font-display font-bold text-xl">{creator.stats.posts}</div>
            <div className="text-xs text-muted-foreground">Posts</div>
          </div>
          <div className="text-center">
            <div className="font-display font-bold text-xl">{creator.stats.fans.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">Fans</div>
          </div>
          <div className="text-center">
            <div className="font-display font-bold text-xl">{creator.stats.engagement}%</div>
            <div className="text-xs text-muted-foreground">Engagement</div>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex gap-3">
          <Button
            variant={isFollowing ? "outline" : "gold"}
            size="lg"
            className="flex-1"
            onClick={() => setIsFollowing(!isFollowing)}
          >
            {isFollowing ? "Abonné" : `S'abonner • ${creator.subscriptionPrice?.toLocaleString()} XAF/mois`}
          </Button>
          <Button variant="glass" size="lg">
            <MessageCircle className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
