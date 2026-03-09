import { cn } from "@/lib/utils";

interface AvatarProps {
  src?: string;
  alt: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  className?: string;
  storyRing?: boolean;
}

const sizeMap = {
  xs: "h-6 w-6",
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
  xl: "h-20 w-20",
};

export function Avatar({ src, alt, size = "md", className, storyRing }: AvatarProps) {
  const inner = (
    <div className={cn("rounded-full overflow-hidden bg-muted flex-shrink-0", sizeMap[size])}>
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <div className="h-full w-full flex items-center justify-center">
          <span className="font-semibold text-muted-foreground text-sm">
            {alt.charAt(0).toUpperCase()}
          </span>
        </div>
      )}
    </div>
  );

  if (storyRing) {
    return (
      <div className={cn("story-ring flex-shrink-0", className)}>
        <div className="story-ring-inner">{inner}</div>
      </div>
    );
  }

  return <div className={cn("flex-shrink-0", className)}>{inner}</div>;
}
