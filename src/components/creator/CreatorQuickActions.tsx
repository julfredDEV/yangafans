import { Lock, MessageCircle, Video } from "lucide-react";
import { Link } from "react-router-dom";

export function CreatorQuickActions() {
  return (
    <div className="grid grid-cols-3 gap-3 px-4 py-3 border-b border-border">
      <Link to="/create" className="flex flex-col items-center gap-1.5 py-2">
        <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
          <Lock className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <span className="text-xs text-muted-foreground">Vendre</span>
      </Link>
      <Link to="/inbox" className="flex flex-col items-center gap-1.5 py-2">
        <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
          <MessageCircle className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <span className="text-xs text-muted-foreground">DMs</span>
      </Link>
      <div className="flex flex-col items-center gap-1.5 py-2 opacity-40">
        <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
          <Video className="h-5 w-5" strokeWidth={1.5} />
        </div>
        <span className="text-xs text-muted-foreground">Appel</span>
      </div>
    </div>
  );
}
