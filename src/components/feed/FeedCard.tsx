import { cn } from "@/lib/utils";
import { Heart, MessageCircle, Bookmark, Send } from "lucide-react";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { PaywallOverlay } from "@/components/shared/PaywallOverlay";
import { Link, useNavigate } from "react-router-dom";
import { useLikeStatus, useToggleLike, useSaveStatus, useToggleSave } from "@/hooks/useSocial";
import { useAuth } from "@/contexts/AuthContext";
import { useAuthTrigger } from "@/components/auth/AuthTrigger";
import { useShare } from "@/hooks/useShare";

interface FeedCardProps {
  id: string;
  creator: { id: string; username: string; avatar?: string; verified?: boolean };
  media: { type: "image" | "video"; url: string; aspectRatio?: "square" | "portrait" | "landscape" };
  content?: string;
  price?: number;
  isLocked?: boolean;
  isPurchased?: boolean;
  likes: number;
  comments: number;
  timestamp: string;
}

export function FeedCard({
  id, creator, media, content, price = 0,
  isLocked = false, isPurchased = false, likes, comments, timestamp,
}: FeedCardProps) {
  const { user } = useAuth();
  const { requireAuth } = useAuthTrigger();
  const navigate = useNavigate();
  const { data: isLiked } = useLikeStatus(id);
  const { data: isSaved } = useSaveStatus(id);
  const toggleLike = useToggleLike();
  const toggleSave = useToggleSave();
  const { share } = useShare();
  const showLocked = isLocked && !isPurchased;

  const handleLike = () => {
    if (!requireAuth("like")) return;
    toggleLike.mutate({ postId: id, isLiked: !!isLiked });
  };

  const handleSave = () => {
    if (!requireAuth("save")) return;
    toggleSave.mutate({ postId: id, isSaved: !!isSaved });
  };

  const handleUnlock = () => {
    if (!requireAuth("unlock")) return;
    navigate(`/post/${id}`);
  };

  const handleSubscribe = () => {
    if (!requireAuth("subscribe")) return;
    navigate(`/creator/${creator.id}`);
  };

  return (
    <article className="border-b border-border bg-card">
      {/* Header — username + avatar */}
      <div className="flex items-center justify-between px-3 py-2">
        <Link to={`/creator/${creator.id}`} className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-muted overflow-hidden flex-shrink-0">
            {creator.avatar ? (
              <img src={creator.avatar} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs font-semibold text-muted-foreground">
                {creator.username.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            <span className="font-semibold text-sm">{creator.username}</span>
            {creator.verified && <VerifiedBadge size="sm" />}
          </div>
        </Link>
        <span className="text-xs text-muted-foreground">{timestamp}</span>
      </div>

      {/* Media — full width, square crop */}
      <Link to={`/post/${id}`} className="block relative">
        <div className="relative aspect-square bg-muted overflow-hidden">
          {media.type === "video" ? (
            <video src={showLocked ? undefined : media.url} className={cn("w-full h-full object-cover", showLocked && "blur-locked")} muted />
          ) : (
            <img src={media.url} alt="" loading="lazy" className={cn("w-full h-full object-cover", showLocked && "blur-locked")} />
          )}
          {showLocked && (
            <PaywallOverlay
              price={price || undefined}
              creatorName={creator.username}
              onUnlock={handleUnlock}
              onSubscribe={handleSubscribe}
            />
          )}
        </div>
      </Link>

      {/* Actions — Like, Comment | Bookmark */}
      <div className="px-3 pt-1 pb-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center -ml-2">
            <button onClick={handleLike} className="p-2">
              <Heart className={cn("h-6 w-6", isLiked ? "fill-red-500 text-red-500" : "text-foreground")} strokeWidth={1.5} />
            </button>
            <Link to={`/post/${id}`} className="p-2">
              <MessageCircle className="h-6 w-6 text-foreground" strokeWidth={1.5} />
            </Link>
            <button className="p-2" onClick={() => share(`/post/${id}`)}>
              <Send className="h-[22px] w-[22px] text-foreground" strokeWidth={1.5} />
            </button>
          </div>
          <button onClick={handleSave} className="p-2 -mr-2">
            <Bookmark className={cn("h-6 w-6", isSaved ? "fill-foreground text-foreground" : "text-foreground")} strokeWidth={1.5} />
          </button>
        </div>

        {/* Likes count */}
        <p className="font-semibold text-sm">{likes.toLocaleString()} J'aime</p>

        {/* Caption */}
        {content && (
          <p className="text-sm mt-0.5">
            <Link to={`/creator/${creator.id}`} className="font-semibold mr-1">{creator.username}</Link>
            <span>{content}</span>
          </p>
        )}

        {/* Comments link */}
        {comments > 0 && (
          <Link to={`/post/${id}`} className="text-sm text-muted-foreground mt-0.5 block">
            Voir les {comments} commentaires
          </Link>
        )}
      </div>
    </article>
  );
}
