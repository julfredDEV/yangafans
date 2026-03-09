import { useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Image, Video, X, Globe, Lock, Eye, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useCreatePost } from "@/hooks/usePosts";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { PageHeader } from "@/components/shared/PageHeader";

type Visibility = "public" | "private" | "ppv";

interface MediaFile {
  file: File;
  preview: string;
  type: "image" | "video";
}

const Create = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const createPost = useCreatePost();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [visibility, setVisibility] = useState<Visibility>("public");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<number, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    // Vérifier la limite (max 10 médias)
    if (mediaFiles.length + files.length > 10) {
      toast.error("Maximum 10 médias par publication");
      return;
    }

    // Traiter chaque fichier
    const newMediaFiles: MediaFile[] = [];
    for (const file of files) {
      if (file.size > 500 * 1024 * 1024) {
        toast.error(`${file.name} est trop volumineux (max 500MB)`);
        continue;
      }
      
      const type = file.type.startsWith("video") ? "video" : "image";
      newMediaFiles.push({
        file,
        preview: URL.createObjectURL(file),
        type,
      });
    }

    setMediaFiles(prev => [...prev, ...newMediaFiles]);
  };

  const removeMedia = (index: number) => {
    setMediaFiles(prev => {
      const newFiles = prev.filter((_, i) => i !== index);
      // Révoquer l'URL du preview
      URL.revokeObjectURL(prev[index].preview);
      // Ajuster l'index actuel si nécessaire
      if (currentMediaIndex >= newFiles.length && newFiles.length > 0) {
        setCurrentMediaIndex(newFiles.length - 1);
      } else if (newFiles.length === 0) {
        setCurrentMediaIndex(0);
      }
      return newFiles;
    });
  };

  const handlePublish = async () => {
    if (!user || mediaFiles.length === 0) return;
    setUploading(true);
    
    try {
      // Upload tous les médias
      const uploadedMedias = [];
      for (let i = 0; i < mediaFiles.length; i++) {
        const media = mediaFiles[i];
        const fileExt = media.file.name.split('.').pop();
        const filePath = `${user.id}/${Date.now()}_${i}.${fileExt}`;
        
        // Custom upload with progress tracking
        const { data, error: uploadError } = await supabase.storage
          .from("media")
          .upload(filePath, media.file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) throw uploadError;

        // Simulate progress for smoother UI (Supabase JS client doesn't native support onUploadProgress yet for standard upload)
        // In a real TUS implementation, we'd use the tus-js-client. 
        // For now, we simulate the 'sent' state while waiting for the server response.
        setUploadProgress(prev => ({ ...prev, [i]: 100 }));

        const { data: signedData } = await supabase.storage
          .from("media")
          .createSignedUrl(filePath, 60 * 60 * 24 * 365);
        
        uploadedMedias.push({
          url: signedData?.signedUrl || filePath,
          type: media.type,
        });
      }

      setIsProcessing(true);
      await createPost.mutateAsync({
        caption: description,
        visibility: visibility === "ppv" ? "ppv" : visibility as any,
        price: visibility === "ppv" ? parseInt(price) || 0 : 0,
        mediaUrls: uploadedMedias,
      });

      toast.success("Publication réussie !");
      
      // Nettoyer les previews
      mediaFiles.forEach(media => URL.revokeObjectURL(media.preview));
      
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la publication");
    } finally {
      setUploading(false);
      setIsProcessing(false);
      setUploadProgress({});
    }
  };

  const clearAllMedia = () => {
    mediaFiles.forEach(media => URL.revokeObjectURL(media.preview));
    setMediaFiles([]);
    setCurrentMediaIndex(0);
  };

  const visibilityOptions = [
    { value: "public", icon: Globe, label: "Public", desc: "Visible par tous" },
    { value: "private", icon: Lock, label: "Abonnés", desc: "Réservé aux fans" },
    { value: "ppv", icon: Eye, label: "PPV", desc: "Payant à l'unité" },
  ] as const;

  const currentMedia = mediaFiles[currentMediaIndex];

  return (
    <AppLayout>
      <PageHeader
        title="Nouvelle publication"
        action={
          <Button
            onClick={handlePublish}
            disabled={mediaFiles.length === 0 || uploading}
            variant="ghost"
            size="sm"
            className={cn(
              "font-bold text-sm px-4 h-9 rounded-full transition-all",
              mediaFiles.length > 0 && !uploading ? "text-primary hover:bg-primary/10" : "text-muted-foreground"
            )}
          >
            {uploading ? (
              <div className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{isProcessing ? "Traitement..." : "Envoi..."}</span>
              </div>
            ) : "Publier"}
          </Button>
        }
      />

      <div className="max-w-2xl mx-auto px-4 py-8 pb-24 md:pb-8">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />

        {/* Carrousel de médias ou zone d'upload */}
        {mediaFiles.length > 0 ? (
          <div className="space-y-4">
            {/* Carrousel */}
            <div className="relative rounded-3xl overflow-hidden bg-black aspect-square">
              {/* Média actuel */}
              {currentMedia.type === "video" ? (
                <video
                  key={currentMedia.preview}
                  src={currentMedia.preview}
                  className="w-full h-full object-cover"
                  controls
                  playsInline
                />
              ) : (
                <img
                  src={currentMedia.preview}
                  alt={`Media ${currentMediaIndex + 1}`}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Upload Progress Overlay */}
              {uploading && (
                <div className="absolute inset-0 z-20 bg-black/40 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center">
                  <div className="relative h-20 w-20 mb-4">
                    <svg className="h-full w-full -rotate-90">
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        className="text-white/20"
                      />
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeDasharray={226}
                        strokeDashoffset={226 - (226 * (uploadProgress[currentMediaIndex] || 0)) / 100}
                        className="text-primary transition-all duration-500 ease-out"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-sm font-bold text-white">
                        {uploadProgress[currentMediaIndex] || 0}%
                      </span>
                    </div>
                  </div>
                  <p className="text-white font-bold text-lg mb-1">
                    {isProcessing ? "Finalisation..." : "Téléchargement vers le cloud"}
                  </p>
                  <p className="text-white/70 text-sm">
                    {isProcessing ? "Optimisation de votre vidéo..." : `Média ${currentMediaIndex + 1} sur ${mediaFiles.length}`}
                  </p>
                </div>
              )}

              {/* Boutons de navigation (si plusieurs médias) */}
              {mediaFiles.length > 1 && (
                <>
                  <button
                    onClick={() => setCurrentMediaIndex(prev => (prev - 1 + mediaFiles.length) % mediaFiles.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-black/90 transition-colors backdrop-blur-sm"
                  >
                    <ChevronLeft className="h-6 w-6 text-white" />
                  </button>
                  <button
                    onClick={() => setCurrentMediaIndex(prev => (prev + 1) % mediaFiles.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-black/90 transition-colors backdrop-blur-sm"
                  >
                    <ChevronRight className="h-6 w-6 text-white" />
                  </button>
                </>
              )}

              {/* Indicateurs de position */}
              {mediaFiles.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {mediaFiles.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentMediaIndex(index)}
                      className={cn(
                        "h-1.5 rounded-full transition-all",
                        index === currentMediaIndex
                          ? "w-6 bg-white"
                          : "w-1.5 bg-white/50 hover:bg-white/70"
                      )}
                    />
                  ))}
                </div>
              )}

              {/* Bouton supprimer le média actuel */}
              <button
                onClick={() => removeMedia(currentMediaIndex)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/70 hover:bg-black/90 transition-colors backdrop-blur-sm z-10"
              >
                <X className="h-5 w-5 text-white" />
              </button>

              {/* Compteur de médias */}
              <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-sm">
                <span className="text-white text-sm font-medium">
                  {currentMediaIndex + 1} / {mediaFiles.length}
                </span>
              </div>
            </div>

            {/* Miniatures (si plusieurs médias) */}
            {mediaFiles.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {mediaFiles.map((media, index) => (
                  <button
                    key={media.preview}
                    onClick={() => setCurrentMediaIndex(index)}
                    className={cn(
                      "relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all",
                      index === currentMediaIndex
                        ? "border-primary scale-105"
                        : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    {media.type === "video" ? (
                      <div className="w-full h-full bg-black flex items-center justify-center">
                        <Video className="h-6 w-6 text-white" />
                      </div>
                    ) : (
                      <img
                        src={media.preview}
                        alt={`Miniature ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}
                    
                    {/* Progress indicator on thumbnails */}
                    {uploading && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                        <div className="h-1 w-12 bg-white/20 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-primary transition-all duration-300" 
                            style={{ width: `${uploadProgress[index] || 0}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                ))}
                {/* Bouton ajouter plus */}
                {mediaFiles.length < 10 && (
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-shrink-0 w-20 h-20 rounded-xl border-2 border-dashed border-border bg-secondary/30 hover:bg-secondary/50 flex items-center justify-center transition-colors"
                  >
                    <span className="text-2xl text-muted-foreground">+</span>
                  </button>
                )}
              </div>
            )}

            {/* Caption sous le carrousel */}
            <div className="space-y-3">
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Écrivez une légende..."
                className="border-0 bg-transparent px-0 min-h-[100px] focus-visible:ring-0 resize-none text-base placeholder:text-muted-foreground/60"
              />
            </div>
          </div>
        ) : (
          // Zone d'upload épurée
          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full aspect-square rounded-3xl border-2 border-dashed border-border hover:border-primary/50 bg-secondary/30 hover:bg-secondary/50 transition-all duration-300 flex flex-col items-center justify-center gap-6 group"
          >
            <div className="flex gap-8">
              <div className="p-6 rounded-full bg-background/80 group-hover:scale-110 transition-transform">
                <Image className="h-10 w-10 text-muted-foreground" strokeWidth={1.5} />
              </div>
              <div className="p-6 rounded-full bg-background/80 group-hover:scale-110 transition-transform">
                <Video className="h-10 w-10 text-muted-foreground" strokeWidth={1.5} />
              </div>
            </div>
            <div className="space-y-1 text-center">
              <p className="text-base font-medium text-foreground">Ajouter des médias</p>
              <p className="text-sm text-muted-foreground font-medium">Photos ou vidéos • Max 10 médias • <span className="text-primary font-bold">500 Mo total</span></p>
            </div>
          </button>
        )}

        {/* Contrôles de visibilité */}
        {mediaFiles.length > 0 && (
          <div className="mt-12 space-y-6">
            {/* Visibilité */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                Visibilité
              </label>
              <div className="grid grid-cols-3 gap-3">
                {visibilityOptions.map(({ value, icon: Icon, label, desc }) => (
                  <button
                    key={value}
                    onClick={() => setVisibility(value)}
                    className={cn(
                      "flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all",
                      visibility === value
                        ? "border-primary bg-primary/5"
                        : "border-border bg-secondary/30 hover:border-border/80"
                    )}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.5} />
                    <div className="text-center">
                      <p className="text-sm font-semibold">{label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Prix - uniquement pour PPV */}
            {visibility === "ppv" && (
              <div className="space-y-3">
                <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
                  Prix de déverrouillage
                </label>
                <div className="relative">
                  <Input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="500"
                    min="100"
                    className="text-lg font-semibold text-center h-14"
                  />
                  <span className="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
                    XAF
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
};

export default Create;
