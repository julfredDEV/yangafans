import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useStories, StoryRow } from "@/hooks/useStories";
import { useStoryViews } from "@/hooks/useStoryViews";
import { StoryViewer, Story } from "@/components/stories/StoryViewer";
import { StoryUpload } from "@/components/stories/StoryUpload";
import { cn } from "@/lib/utils";

export function StoriesBar() {
  const { data, isLoading } = useStories();
  const { data: viewedIds } = useStoryViews();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerIndex, setViewerIndex] = useState(0);

  const stories = data?.stories || [];
  const profiles = data?.profiles || {};

  // Group stories by creator for the ring display
  const creatorIds = [...new Set(stories.map((s) => s.creator_id))];

  // Check if a creator has any unseen stories
  const hasUnseenStories = (creatorId: string) => {
    if (!viewedIds) return true; // Default to unseen if not loaded
    return stories.some((s) => s.creator_id === creatorId && !viewedIds.has(s.id));
  };

  // Build viewer stories list (all stories flat)
  const viewerStories: Story[] = stories.map((s) => {
    const p = profiles[s.creator_id];
    return {
      id: s.id,
      creatorId: s.creator_id,
      username: p?.username || "user",
      avatarUrl: p?.avatar_url || undefined,
      mediaUrl: s.media_url,
      mediaType: s.media_type,
      caption: s.caption || undefined,
      timestamp: s.created_at,
    };
  });

  const handleCreatorClick = (creatorId: string) => {
    const idx = viewerStories.findIndex((s) => s.creatorId === creatorId);
    if (idx >= 0) {
      setViewerIndex(idx);
      setViewerOpen(true);
    }
  };

  return (
    <>
      <div className="py-3 px-4 overflow-x-auto scrollbar-hide border-b border-border">
        <div className="flex gap-4">
          <StoryUpload />

          {isLoading ? (
            <div className="flex items-center justify-center px-4 py-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : (
            creatorIds.map((creatorId) => {
              const p = profiles[creatorId];
              if (!p) return null;
              const unseen = hasUnseenStories(creatorId);
              return (
                <button
                  key={creatorId}
                  onClick={() => handleCreatorClick(creatorId)}
                  className="flex flex-col items-center gap-1.5 min-w-0 relative"
                >
                  <div className={unseen ? "story-ring-unseen" : "story-ring"}>
                    <div className="story-ring-inner">
                      <div className="h-[56px] w-[56px] rounded-full bg-muted overflow-hidden">
                        {p.avatar_url ? (
                          <img src={p.avatar_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-sm font-semibold text-muted-foreground">
                            {(p.username || "U").charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs text-foreground truncate w-[66px] text-center">
                    {p.username || "user"}
                  </span>
                </button>
              );
            })
          )}

          {/* No empty state text — less is more */}
        </div>
      </div>

      {viewerOpen && viewerStories.length > 0 && (
        <StoryViewer
          stories={viewerStories}
          initialIndex={viewerIndex}
          onClose={() => setViewerOpen(false)}
        />
      )}
    </>
  );
}
