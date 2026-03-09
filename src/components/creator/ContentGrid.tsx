import { cn } from "@/lib/utils";
import { Play, Heart, Star } from "lucide-react";
import { Link } from "react-router-dom";

interface ContentItem {
  id: string;
  thumbnail: string;
  type: "image" | "video";
  isLocked: boolean;
  isPurchased?: boolean;
  price?: number;
}

interface ContentGridProps {
  items: ContentItem[];
  className?: string;
}

export function ContentGrid({ items, className }: ContentGridProps) {
  return (
    <div className={cn("grid grid-cols-3 gap-0.5", className)}>
      {items.map((item) => {
        const showLocked = item.isLocked && !item.isPurchased;

        return (
          <Link
            key={item.id}
            to={`/post/${item.id}`}
            className="relative aspect-square bg-muted overflow-hidden group"
          >
            <img
              src={item.thumbnail}
              alt=""
              className={cn(
                "w-full h-full object-cover transition-all duration-300",
                "group-hover:scale-105",
                showLocked && "blur-locked"
              )}
            />

            {/* Video indicator */}
            {item.type === "video" && !showLocked && (
              <div className="absolute top-2 right-2">
                <Play className="h-4 w-4 text-white fill-current drop-shadow-lg" />
              </div>
            )}

            {/* Locked: artistic overlay + mini icons */}
            {showLocked && (
              <>
                <div className="absolute inset-0 blur-locked-overlay" />
                <div className="absolute inset-0 flex items-center justify-center z-10">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm">
                      <Heart className="h-4 w-4 text-white fill-current" />
                    </div>
                    <div className="p-2 rounded-full bg-white/10 backdrop-blur-sm">
                      <Star className="h-4 w-4 text-white fill-current" />
                    </div>
                  </div>
                </div>
              </>
            )}
          </Link>
        );
      })}
    </div>
  );
}
