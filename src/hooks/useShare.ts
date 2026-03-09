import { toast } from "sonner";

/**
 * Copy a shareable link to clipboard with toast feedback.
 */
export function useShare() {
  const share = async (path: string, label = "Lien copié !") => {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.share) {
        await navigator.share({ url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success(label);
      }
    } catch (err: any) {
      // User cancelled share or clipboard failed — fallback
      if (err?.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(url);
          toast.success(label);
        } catch {
          toast.error("Impossible de copier le lien");
        }
      }
    }
  };

  return { share };
}
