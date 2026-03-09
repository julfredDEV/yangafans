import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { Avatar } from "@/components/shared/Avatar";
import { useMarkStoryViewed } from "@/hooks/useStoryViews";
import { useDeleteStory } from "@/hooks/useStories";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

export interface Story {
  id: string;
  creatorId: string;
  username: string;
  avatarUrl?: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  caption?: string;
  timestamp: string;
}

interface StoryViewerProps {
  stories: Story[];
  initialIndex: number;
  onClose: () => void;
}

const IMAGE_DURATION = 5000; // 5s for images

export function StoryViewer({ stories, initialIndex, onClose }: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(IMAGE_DURATION);
  const [isPaused, setIsPaused] = useState(false);
  const { mutate: markViewed } = useMarkStoryViewed();
  const { mutate: deleteStory, isPending: isDeleting } = useDeleteStory();
  const { user } = useAuth();
  const story = stories[currentIndex];
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Lock body scroll
  useEffect(() => {
    const originalStyle = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, []);

  const isOwn = user?.id === story?.creatorId;

  // Mark story as viewed when it becomes current
  useEffect(() => {
    if (story) {
      markViewed(story.id);
    }
    // Reset progress and duration on story change
    setProgress(0);
    setIsPaused(false);
    setDuration(story?.mediaType === "image" ? IMAGE_DURATION : IMAGE_DURATION); 
  }, [story?.id, markViewed]);

  const goNext = useCallback(() => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(i => i + 1);
      setProgress(0);
    } else {
      onClose();
    }
  }, [currentIndex, stories.length, onClose]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(i => i - 1);
      setProgress(0);
    }
  }, [currentIndex]);

  // Handle Pause
  useEffect(() => {
    if (videoRef.current) {
      if (isPaused) videoRef.current.pause();
      else videoRef.current.play().catch(() => {});
    }
  }, [isPaused]);

  // Auto-advance timer
  useEffect(() => {
    if (isPaused) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    if (intervalRef.current) clearInterval(intervalRef.current);
    const increment = 100 / (duration / 50); 
    intervalRef.current = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          goNext();
          return 0;
        }
        return p + increment;
      });
    }, 50);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [currentIndex, duration, goNext, isPaused]);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === " ") setIsPaused(p => !p);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, goNext, goPrev]);

  const handleDeleteStory = () => {
    if (!story) return;
    deleteStory(story.id, {
      onSuccess: () => {
        if (currentIndex < stories.length - 1) {
          setCurrentIndex(i => i + 1);
        } else {
          onClose();
        }
      },
    });
  };

  if (!story) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center touch-none select-none overflow-hidden">
      {/* Background Blur for premium feel */}
      <div 
        className="absolute inset-0 z-0 opacity-30 blur-3xl scale-110 pointer-events-none"
        style={{ background: `url(${story.mediaUrl}) center/cover no-repeat` }}
      />
      
      {/* Main Container - Responsive Sizing */}
      <div className="relative z-10 w-full h-full md:h-[92vh] md:max-h-[900px] md:aspect-[9/16] bg-black rounded-none md:rounded-[32px] overflow-hidden shadow-2xl flex flex-col items-center justify-center">
        
        {/* Progress bars - Moved slightly down to avoid potential notch issues on web */}
        <div className="absolute top-0 left-0 right-0 z-50 flex gap-1 p-3 pt-6 md:pt-4">
          {stories.map((_, i) => (
            <div key={i} className="flex-1 h-[2px] rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-none"
                style={{
                  width: i < currentIndex ? "100%" : i === currentIndex ? `${progress}%` : "0%",
                }}
              />
            </div>
          ))}
        </div>

        {/* Header - Fixed to top of container */}
        <div className="absolute top-0 left-0 right-0 z-40 flex items-center gap-3 px-4 pt-10 pb-6 bg-gradient-to-b from-black/80 to-transparent">
          <Avatar src={story.avatarUrl} alt={story.username} size="sm" className="ring-1 ring-white/20" />
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-white text-sm font-bold truncate leading-none">{story.username}</span>
            <span className="text-white/50 text-[10px] uppercase tracking-wider font-bold mt-1">
              {new Date(story.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            {isOwn && (
              <button
                onClick={handleDeleteStory}
                disabled={isDeleting}
                className="p-2 rounded-full bg-white/10 hover:bg-red-500/80 transition-all active:scale-90"
              >
                <Trash2 className="h-4 w-4 text-white" />
              </button>
            )}
            <button onClick={onClose} className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all active:scale-90">
              <X className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        {/* Media Box - Strictly fits the container */}
        <div className="w-full h-full relative bg-neutral-950 flex items-center justify-center">
          {story.mediaType === "video" ? (
            <video
              ref={videoRef}
              key={story.id}
              src={story.mediaUrl}
              className="w-full h-full object-contain md:object-cover"
              autoPlay
              muted
              playsInline
              onLoadedMetadata={(e) => {
                const videoDuration = (e.currentTarget.duration || 5) * 1000;
                setDuration(Math.min(videoDuration, 60000));
                setProgress(0);
              }}
            />
          ) : (
            <img
              key={story.id}
              src={story.mediaUrl}
              alt=""
              className="w-full h-full object-contain md:object-cover"
            />
          )}
        </div>

        {/* Touch zones - Transparent and responsive */}
        <div 
          className="absolute inset-x-0 top-20 bottom-24 z-30 flex"
          onMouseDown={() => setIsPaused(true)}
          onMouseUp={() => setIsPaused(false)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          <div className="w-[25%] h-full" onClick={(e) => { e.stopPropagation(); goPrev(); }} />
          <div className="flex-1 h-full" />
          <div className="w-[25%] h-full" onClick={(e) => { e.stopPropagation(); goNext(); }} />
        </div>

        {/* Pause Overlay Indicator */}
        {isPaused && (
          <div className="absolute inset-0 z-[35] bg-black/20 flex items-center justify-center animate-in fade-in duration-300">
            <div className="p-5 rounded-full bg-black/30 backdrop-blur-xl ring-1 ring-white/10 scale-110">
              <div className="flex gap-2">
                <div className="h-8 w-2.5 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.3)]" />
                <div className="h-8 w-2.5 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.3)]" />
              </div>
            </div>
          </div>
        )}

        {/* Caption Box - Fixed to bottom */}
        {story.caption && (
          <div className="absolute bottom-0 left-0 right-0 z-40 p-6 pb-10 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
            <p className="text-white text-sm font-medium leading-relaxed drop-shadow-lg text-center mx-auto max-w-[90%]">
              {story.caption}
            </p>
          </div>
        )}
      </div>

      {/* Desktop Navigation Arrows (Outside card) */}
      <div className="hidden lg:block pointer-events-none">
        {currentIndex > 0 && (
          <button onClick={goPrev} className="pointer-events-auto absolute left-8 xl:left-12 top-1/2 -translate-y-1/2 z-[60] p-4 rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10 active:scale-95 text-white/80 hover:text-white">
            <ChevronLeft className="h-8 w-8" />
          </button>
        )}
        {currentIndex < stories.length - 1 && (
          <button onClick={goNext} className="pointer-events-auto absolute right-8 xl:right-12 top-1/2 -translate-y-1/2 z-[60] p-4 rounded-full bg-white/5 hover:bg-white/10 transition-all border border-white/10 active:scale-95 text-white/80 hover:text-white">
            <ChevronRight className="h-8 w-8" />
          </button>
        )}
      </div>
    </div>
  );
}
