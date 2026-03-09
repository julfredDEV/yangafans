import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function RightSidebar() {
  const suggestedCreators = [
    { id: "1", username: "alex123", displayName: "Alex", avatar: "https://i.pravatar.cc/100?img=11" },
    { id: "2", username: "sarah_style", displayName: "Sarah", avatar: "https://i.pravatar.cc/100?img=5" },
    { id: "3", username: "mike_fitness", displayName: "Mike Coach", avatar: "https://i.pravatar.cc/100?img=12" },
  ];

  return (
    <aside className="hidden lg:block w-[350px] p-4 sticky top-0 h-screen overflow-y-auto">
      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" strokeWidth={1.5} />
        <Input 
          type="text" 
          placeholder="Rechercher" 
          className="pl-10 bg-muted/50 border-transparent rounded-full h-12 focus-visible:ring-1 focus-visible:ring-primary focus-visible:border-primary"
        />
      </div>

      {/* Suggested Creators */}
      <div className="bg-muted/30 rounded-2xl p-4 border border-border/50">
        <h3 className="font-display font-bold text-[15px] mb-4">Suggestions pour vous</h3>
        
        <div className="space-y-4">
          {suggestedCreators.map((creator) => (
            <div key={creator.id} className="flex items-center justify-between">
              <Link to={`/creator/${creator.id}`} className="flex items-center gap-2 overflow-hidden flex-1 active-bounce">
                <Avatar src={creator.avatar} size="sm" alt={creator.displayName} />
                <div className="truncate">
                  <p className="font-bold text-[13px] truncate hover:underline leading-tight">{creator.displayName}</p>
                  <p className="text-muted-foreground text-[11px] truncate">@{creator.username}</p>
                </div>
              </Link>
              <Button size="sm" className="rounded-full bg-foreground text-background hover:bg-foreground/90 font-bold h-7 px-3 text-[11px] ml-2 active-bounce">
                Suivre
              </Button>
            </div>
          ))}
        </div>
        
        <Link to="/discover" className="block text-primary text-sm font-bold mt-4 hover:underline">
          Voir plus
        </Link>
      </div>
      
      {/* Footer links */}
      <div className="mt-6 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground px-2">
        <a href="#" className="hover:underline">Conditions</a>
        <a href="#" className="hover:underline">Confidentialité</a>
        <a href="#" className="hover:underline">Cookies</a>
        <a href="#" className="hover:underline">Accessibilité</a>
        <span>© 2026 Yangafans</span>
      </div>
    </aside>
  );
}
