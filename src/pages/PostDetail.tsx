import { useParams, useNavigate, Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/shared/Avatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { PricePill } from "@/components/shared/PricePill";
import { BlurOverlay } from "@/components/shared/BlurOverlay";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Heart, MessageCircle, Bookmark, Send,
  Gift, Loader2, ArrowLeft, MoreHorizontal, Share2
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useCheckPurchase, usePurchasePost } from "@/hooks/usePurchases";
import { useCheckSubscription } from "@/hooks/useSubscriptions";
import { useLikeStatus, useToggleLike, useSaveStatus, useToggleSave, useComments, useAddComment } from "@/hooks/useSocial";
import { useSendTip } from "@/hooks/useTips";
import { toast } from "sonner";
import { timeAgo } from "@/lib/timeAgo";
import { Input } from "@/components/ui/input";
import { useShare } from "@/hooks/useShare";
import { useWalletUX } from "@/contexts/WalletContext";

function usePost(postId?: string) {
  return useQuery({
    queryKey: ["post", postId],
    queryFn: async () => {
      if (!postId) return null;
      const { data, error } = await supabase
        .from("posts")
        .select("*, post_media(*)")
        .eq("id", postId)
        .single();
      if (error) throw error;
      const { data: creator } = await supabase.from("profiles").select("*").eq("id", data.creator_id).single();
      const { count } = await supabase.from("purchases").select("id", { count: "exact", head: true }).eq("post_id", postId);
      return { ...data, creator, purchaseCount: count || 0 };
    },
    enabled: !!postId,
  });
}

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: post, isLoading } = usePost(id);
  const { data: purchase } = useCheckPurchase(id);
  const { data: subscription } = useCheckSubscription(post?.creator_id);
  const purchasePost = usePurchasePost();
  const { data: isLiked } = useLikeStatus(id);
  const { data: isSaved } = useSaveStatus(id);
  const toggleLike = useToggleLike();
  const toggleSave = useToggleSave();
  const { data: comments } = useComments(id);
  const addComment = useAddComment();
  const sendTip = useSendTip();
  const [comment, setComment] = useState("");
  const [showTipDialog, setShowTipDialog] = useState(false);
  const [tipAmount, setTipAmount] = useState("");
  const [tipMessage, setTipMessage] = useState("");
  const { share } = useShare();
  const { showInsufficientBalance } = useWalletUX();

  const handleLike = () => { if (!user) { navigate("/auth"); return; } if (id) toggleLike.mutate({ postId: id, isLiked: !!isLiked }); };
  const handleSave = () => { if (!user) { navigate("/auth"); return; } if (id) toggleSave.mutate({ postId: id, isSaved: !!isSaved }); };
  const handleComment = () => {
    if (!user) { navigate("/auth"); return; }
    if (!comment.trim() || !id) return;
    addComment.mutate({ postId: id, content: comment.trim() });
    setComment("");
  };

  const handleTip = async () => {
    if (!user || !post) return;
    const amt = parseInt(tipAmount);
    if (!amt || amt < 50) { toast.error("Minimum 50 XAF"); return; }
    try {
      await sendTip.mutateAsync({ creatorId: post.creator_id, amount: amt, message: tipMessage || undefined });
      toast.success(`Pourboire de ${amt.toLocaleString()} XAF envoyé !`);
      setShowTipDialog(false); setTipAmount(""); setTipMessage("");
    } catch (err: any) {
      try {
        const errObj = JSON.parse(err.message);
        if (errObj.type === "INSUFFICIENT_BALANCE") {
          setShowTipDialog(false);
          showInsufficientBalance({ required: errObj.required, balance: errObj.balance });
          return;
        }
      } catch {}
      toast.error(err.message || "Erreur"); 
    }
  };

  if (isLoading) {
    return <AppLayout><div className="flex items-center justify-center min-h-[60vh]"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div></AppLayout>;
  }
  if (!post) {
    return <AppLayout><div className="flex flex-col items-center justify-center min-h-[60vh] p-4"><p className="text-muted-foreground mb-4">Post introuvable</p><Button variant="outline" onClick={() => navigate(-1)}>Retour</Button></div></AppLayout>;
  }

  const isOwner = user?.id === post.creator_id;
  const hasAccess = isOwner || !!purchase || !!subscription;
  const showLocked = post.visibility !== "public" && !hasAccess;
  const mediaUrl = post.post_media?.[0]?.media_url;
  const mediaType = post.post_media?.[0]?.media_type;
  const commentCount = comments?.length || post.comments_count || 0;

  const handlePurchase = async () => {
    if (!user) { navigate("/auth"); return; }
    try { 
      await purchasePost.mutateAsync({ postId: post.id, amount: post.price }); 
      toast.success("Contenu débloqué !"); 
    } catch (err: any) { 
      try {
        const errObj = JSON.parse(err.message);
        if (errObj.type === "INSUFFICIENT_BALANCE") {
          showInsufficientBalance({ required: errObj.required, balance: errObj.balance });
          return;
        }
      } catch {}
      toast.error(err.message || "Erreur"); 
    }
  };

  return (
    <AppLayout>
      {/* Apple Style Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center justify-between px-4 h-14">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center justify-center h-10 w-10 -ml-2 rounded-full hover:bg-white/5 active:scale-90 transition-all"
          >
            <ArrowLeft className="h-6 w-6" strokeWidth={2} />
          </button>
          <span className="text-sm font-bold tracking-tight">Publication</span>
          <button className="flex items-center justify-center h-10 w-10 -mr-2 rounded-full hover:bg-white/5">
            <MoreHorizontal className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>
      </header>

      <div className="max-w-[540px] mx-auto pb-32">
        {/* Creator Row */}
        <div className="flex items-center gap-3 px-4 py-4">
          <Link to={`/creator/${post.creator_id}`}>
            <Avatar src={post.creator?.avatar_url || undefined} alt="" size="md" className="ring-2 ring-primary/10" />
          </Link>
          <div className="flex-1 min-w-0">
            <Link to={`/creator/${post.creator_id}`} className="flex items-center gap-1">
              <span className="font-bold text-sm tracking-tight">{post.creator?.username || "utilisateur"}</span>
              {post.creator?.is_creator && <VerifiedBadge size="sm" />}
            </Link>
            <span className="text-[11px] font-medium text-muted-foreground/70">{timeAgo(post.created_at)}</span>
          </div>
          {!isOwner && (
            <Button 
              size="sm" 
              variant="secondary" 
              className="h-8 rounded-full bg-primary/10 hover:bg-primary/20 text-primary border-none text-[12px] font-bold px-4"
              onClick={() => setShowTipDialog(true)}
            >
              Plus
            </Button>
          )}
        </div>

        {/* Media — Rounded corners on Desktop, full width on mobile */}
        <div className="relative w-full overflow-hidden md:rounded-[24px] bg-neutral-900 group shadow-2xl shadow-black/50">
          {mediaUrl ? (
            mediaType === "video" ? (
              <video
                src={showLocked ? undefined : mediaUrl}
                className={cn("w-full h-auto max-h-[70vh] object-contain", showLocked && "blur-2xl scale-110 opacity-50")}
                controls={!showLocked}
                playsInline
                autoPlay={!showLocked}
                muted
                loop
              />
            ) : (
              <img
                src={mediaUrl}
                alt=""
                className={cn("w-full h-auto max-h-[70vh] object-contain", showLocked && "blur-2xl scale-110 opacity-50")}
                loading="eager"
              />
            )
          ) : (
            <div className="w-full aspect-[4/5] bg-neutral-900 flex items-center justify-center">
               <Loader2 className="h-6 w-6 animate-spin text-muted-foreground/20" />
            </div>
          )}
          
          {showLocked && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
              <div className="absolute top-4 right-4 animate-in fade-in zoom-in duration-500">
                <PricePill price={post.price} size="lg" premium />
              </div>
              <BlurOverlay 
                price={post.price} 
                onUnlock={handlePurchase} 
                isLocked={true}
              />
            </div>
          )}
        </div>

        {/* Engagement Bar & Info */}
        <div className="px-4 pt-5 pb-2">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={handleLike} 
                className={cn(
                  "flex items-center justify-center h-10 w-10 rounded-full transition-all active:scale-[0.8]",
                  isLiked ? "bg-red-500/10" : "bg-white/5 hover:bg-white/10"
                )}
              >
                <Heart className={cn("h-6 w-6", isLiked ? "fill-red-500 text-red-500" : "text-foreground")} strokeWidth={2} />
              </button>
              
              <button 
                className="flex items-center justify-center h-10 w-10 rounded-full bg-white/5 hover:bg-white/10 active:scale-[0.8] transition-all"
                onClick={() => document.getElementById('comment-input')?.focus()}
              >
                <MessageCircle className="h-6 w-6" strokeWidth={2} />
              </button>
              
              <button 
                className="flex items-center justify-center h-10 w-10 rounded-full bg-white/5 hover:bg-white/10 active:scale-[0.8] transition-all"
                onClick={() => share(`/post/${id}`)}
              >
                <Share2 className="h-[22px] w-[22px]" strokeWidth={2} />
              </button>
            </div>
            
            <button 
              onClick={handleSave} 
              className={cn(
                "flex items-center justify-center h-10 w-10 rounded-full transition-all active:scale-[0.8]",
                isSaved ? "bg-primary/10" : "bg-white/5 hover:bg-white/10"
              )}
            >
              <Bookmark className={cn("h-6 w-6", isSaved ? "fill-primary text-primary" : "text-foreground")} strokeWidth={2} />
            </button>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight">{post.likes_count.toLocaleString()} j'aime</span>
              <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
              <span className="text-sm font-bold text-muted-foreground/80">{commentCount} commentaires</span>
            </div>

            {/* Caption MOVED HERE */}
            {post.caption && (
              <div className="bg-secondary/20 p-4 rounded-[20px] border border-white/5">
                <p className="text-[14px] leading-relaxed font-medium">
                  <span className="font-bold mr-2">{post.creator?.username}</span>
                  {post.caption}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Comments Section - Integrated in flow */}
        <div className="px-4 mt-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/50">Commentaires</h3>
          </div>
          
          <div className="space-y-6">
            {comments && comments.length > 0 ? (
              comments.map((c: any) => (
                <div key={c.id} className="flex gap-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <Avatar src={c.profile?.avatar_url || undefined} alt="" size="sm" className="mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="bg-secondary/30 px-3 py-2.5 rounded-[18px] inline-block max-w-[90%]">
                      <p className="text-[13.5px] leading-relaxed">
                        <span className="font-bold mr-1.5 block text-xs text-primary/80 mb-0.5">{c.profile?.username || "user"}</span>
                        {c.content}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 mt-1.5 ml-2">
                      <span className="text-[10px] font-bold text-muted-foreground/50">{timeAgo(c.created_at)}</span>
                      <button className="text-[10px] font-bold text-muted-foreground/50 hover:text-foreground">Répondre</button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 opacity-40">
                <MessageCircle className="h-10 w-10 mx-auto mb-2 stroke-[1]" />
                <p className="text-xs font-bold uppercase tracking-widest">Aucun commentaire pour le moment</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Comment Input — Glassmorphism */}
      <div className="fixed bottom-0 md:bottom-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-2xl border-t border-white/5 pb-8 mb-safe">
        <div className="flex items-center gap-3 max-w-[540px] mx-auto px-4 py-3">
          <Avatar src={(user as any)?.user_metadata?.avatar_url} alt="" size="sm" className="hidden sm:block" />
          <div className="relative flex-1">
            <input
              id="comment-input"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Écrire un commentaire..."
              className="w-full h-11 bg-white/[0.03] border border-white/10 rounded-[22px] px-5 text-sm outline-none placeholder:text-muted-foreground/50 focus:border-primary/50 focus:bg-white/[0.06] transition-all"
              onKeyDown={(e) => e.key === "Enter" && handleComment()}
            />
            {comment.trim() && (
              <button 
                onClick={handleComment} 
                disabled={addComment.isPending} 
                className="absolute right-2 top-1.5 h-8 px-4 rounded-full bg-primary text-white text-[12px] font-bold active:scale-95 transition-all shadow-lg shadow-primary/20"
              >
                {addComment.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Envoyer"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tip Dialog */}
      <Dialog open={showTipDialog} onOpenChange={setShowTipDialog}>
        <DialogContent className="max-w-[340px] rounded-[32px] border-white/5 bg-neutral-900/95 backdrop-blur-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-center mb-4 tracking-tight">Envoyer un cadeau</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              {[100, 500, 1000].map(a => (
                <button 
                  key={a} 
                  onClick={() => setTipAmount(String(a))}
                  className={cn(
                    "flex flex-col items-center justify-center h-16 rounded-[20px] transition-all border font-bold text-xs gap-1",
                    tipAmount === String(a) ? "bg-primary border-primary text-white shadow-lg shadow-primary/20" : "bg-white/5 border-white/5 hover:bg-white/10"
                  )}
                >
                  <Gift className="h-4 w-4" />
                  {a.toLocaleString()}
                </button>
              ))}
            </div>
            
            <div className="space-y-3">
              <Input 
                type="number" 
                placeholder="Montant libre" 
                value={tipAmount} 
                onChange={e => setTipAmount(e.target.value)} 
                min="50"
                className="h-12 rounded-[16px] bg-white/5 border-white/5 focus:border-primary/30"
              />
              <Input 
                placeholder="Un petit mot ? (optionnel)" 
                value={tipMessage} 
                onChange={e => setTipMessage(e.target.value)}
                className="h-12 rounded-[16px] bg-white/5 border-white/5 focus:border-primary/30"
              />
            </div>
            
            <Button 
              className="w-full h-14 rounded-[20px] bg-primary hover:bg-primary/90 text-white font-bold text-base shadow-xl shadow-primary/20" 
              onClick={handleTip} 
              disabled={sendTip.isPending || !tipAmount}
            >
              {sendTip.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : `Envoyer ${tipAmount ? parseInt(tipAmount).toLocaleString() : 0} XAF`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default PostDetail;
