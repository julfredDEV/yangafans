import { useState, useRef } from "react";
import { Plus, Loader2 } from "lucide-react";
import { useCreateStory } from "@/hooks/useStories";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function StoryUpload() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const { mutate: createStory, isPending } = useCreateStory();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  // Non-creators see a grayed-out avatar linking to become-creator
  if (!profile?.is_creator) {
    return (
      <button
        onClick={() => navigate("/become-creator")}
        className="flex flex-col items-center gap-1.5 min-w-0"
      >
        <div className="relative">
          <div className="h-[62px] w-[62px] rounded-full bg-muted overflow-hidden border-2 border-border opacity-50">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="h-full w-full object-cover grayscale" />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-lg font-semibold text-muted-foreground">
                {(profile?.username || profile?.display_name || "U").charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-muted-foreground flex items-center justify-center border-2 border-background">
            <Plus className="h-2.5 w-2.5 text-background" />
          </div>
        </div>
        <span className="text-[10px] text-muted-foreground truncate w-[66px] text-center leading-tight">
          Devenir créateur
        </span>
      </button>
    );
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Extra guard: block non-creators from uploading even if button is accessed
    if (!profile?.is_creator) {
      toast.error("Seuls les créateurs peuvent publier des stories");
      return;
    }
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > 100 * 1024 * 1024) {
      toast.error("Fichier trop volumineux (max 100 Mo)");
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const [uploadProgress, setUploadProgress] = useState(0);

  const handlePublish = () => {
    if (!file) return;
    
    // Simulate progress while waiting for Supabase (standard upload doesn't expose progress yet)
    // We set it to 90% immediately as the 'sending' state, then 100 on success.
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress(prev => (prev < 90 ? prev + 5 : prev));
    }, 200);

    createStory({ file }, {
      onSuccess: () => { 
        clearInterval(interval);
        setUploadProgress(100);
        setTimeout(() => {
          setFile(null); 
          setPreview(null); 
          setUploadProgress(0);
        }, 500);
      },
      onError: () => {
        clearInterval(interval);
        setUploadProgress(0);
      }
    });
  };

  const handleCancel = () => {
    setFile(null);
    setPreview(null);
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (preview && file) {
    const isVideo = file.type.startsWith("video/");
    return (
      <div className="fixed inset-0 z-[110] bg-black/95 flex flex-col items-center justify-center p-4 backdrop-blur-md">
        <div className="relative w-full max-w-sm aspect-[9/16] rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/5">
          {isVideo ? (
            <video src={preview} className="w-full h-full object-contain" autoPlay muted loop playsInline />
          ) : (
            <img src={preview} alt="" className="w-full h-full object-contain" />
          )}

          {/* Upload Progress Overlay */}
          {isPending && (
            <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
              <div className="relative h-20 w-20 mb-4">
                <svg className="h-full w-full -rotate-90">
                  <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/20" />
                  <circle
                    cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="4"
                    strokeDasharray={226}
                    strokeDashoffset={226 - (226 * uploadProgress) / 100}
                    className="text-primary transition-all duration-500 ease-out"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-sm font-bold text-white">{uploadProgress}%</span>
                </div>
              </div>
              <p className="text-white font-bold text-lg mb-1">
                {uploadProgress >= 90 ? "Traitement..." : "Envoi de votre story"}
              </p>
              <p className="text-white/70 text-xs">Ne fermez pas l'application</p>
            </div>
          )}
        </div>
        {!isPending && (
          <div className="flex gap-3 mt-8">
            <button onClick={handleCancel} className="px-8 py-3 rounded-2xl bg-white/10 text-white text-sm font-bold backdrop-blur-md hover:bg-white/20 transition-all active:scale-95">
              Annuler
            </button>
            <button onClick={handlePublish} className="px-8 py-3 rounded-2xl bg-primary text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95">
              Publier
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      <input ref={fileInputRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFileSelect} />
      <button 
        onClick={() => fileInputRef.current?.click()} 
        className="flex flex-col items-center gap-1.5 min-w-0 group"
      >
        <div className="relative">
          <div className="h-[62px] w-[62px] rounded-full story-ring-premium p-[3px] bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 group-active:scale-95 transition-transform">
            <div className="h-full w-full rounded-full p-[2px] bg-background">
              <div className="h-full w-full rounded-full bg-muted overflow-hidden">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-lg font-semibold text-muted-foreground">
                    {(profile?.username || profile?.display_name || "M").charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 right-0 h-5 w-5 rounded-full bg-primary flex items-center justify-center border-2 border-background shadow-sm group-hover:scale-110 transition-transform">
            {isPending ? <Loader2 className="h-2.5 w-2.5 animate-spin text-primary-foreground" /> : <Plus className="h-3 w-3 text-primary-foreground" strokeWidth={3} />}
          </div>
        </div>
        <span className="text-[11px] font-medium text-foreground truncate w-[66px] text-center">Ajouter</span>
      </button>
    </>
  );
}