import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Avatar } from "@/components/shared/Avatar";
import { VerifiedBadge } from "@/components/shared/VerifiedBadge";
import { ContentGrid } from "@/components/creator/ContentGrid";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Grid3X3, Lock, MessageCircle, ArrowLeft, Loader2, Gift, Video, Share2 } from "lucide-react";
import { useProfile, useCreatorProfile } from "@/hooks/useProfile";
import { useCreatorPosts } from "@/hooks/usePosts";
import { useCheckSubscription, useSubscribe } from "@/hooks/useSubscriptions";
import { useCheckFollow, useToggleFollow, useFollowerCount } from "@/hooks/useFollows";
import { useSendTip } from "@/hooks/useTips";
import { useCreateVideoRequest } from "@/hooks/useVideoRequests";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useShare } from "@/hooks/useShare";
import { useStartConversation } from "@/hooks/useStartConversation";
import { useWalletUX } from "@/contexts/WalletContext";
import { useMetaTags } from "@/hooks/useMetaTags";

const CreatorProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: profile, isLoading } = useProfile(id);
  const { data: creatorProfile } = useCreatorProfile(id);
  const { data: posts } = useCreatorPosts(id);
  const { data: subscription } = useCheckSubscription(id);
  const { data: followData } = useCheckFollow(id);
  const { data: followerCount } = useFollowerCount(id);
  const subscribe = useSubscribe();
  const toggleFollow = useToggleFollow();
  const sendTip = useSendTip();
  const createVideoRequest = useCreateVideoRequest();
  const { share } = useShare();
  const { startConversation, loading: convLoading } = useStartConversation();
  const { showInsufficientBalance } = useWalletUX();

  const isSubscribed = !!subscription;
  const isFollowing = !!followData;
  const isOwn = user?.id === id;

  // Dynamic OG tags so WhatsApp/Twitter previews show the creator's name and photo
  useMetaTags({
    title: profile?.display_name || profile?.username || "Profil Créateur",
    description: profile?.bio || `Abonnez-vous au contenu exclusif de ${profile?.display_name || profile?.username || "ce créateur"} sur Yangafans.`,
    image: profile?.avatar_url || undefined,
    url: `${window.location.origin}/creator/${id}`,
    type: "profile",
  });

  const [showTipDialog, setShowTipDialog] = useState(false);
  const [tipAmount, setTipAmount] = useState("");
  const [tipMessage, setTipMessage] = useState("");
  const [showVideoDialog, setShowVideoDialog] = useState(false);
  const [videoDesc, setVideoDesc] = useState("");
  const [videoPrice, setVideoPrice] = useState("1000");

  const handleSubscribe = async () => {
    if (!user) { navigate("/auth"); return; }
    if (!id || !creatorProfile) return;
    try { 
      await subscribe.mutateAsync({ creatorId: id, amount: creatorProfile.subscription_price }); 
      toast.success("Abonnement activé !"); 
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

  const handleFollow = () => {
    if (!user) { navigate("/auth"); return; }
    if (!id) return;
    toggleFollow.mutate({ creatorId: id, isFollowing });
  };

  const handleTip = async () => {
    if (!user || !id) return;
    const amt = parseInt(tipAmount);
    if (!amt || amt < 50) { toast.error("Minimum 50 XAF"); return; }
    try {
      await sendTip.mutateAsync({ creatorId: id, amount: amt, message: tipMessage || undefined });
      toast.success(`${amt.toLocaleString()} XAF envoyés`);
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

  const handleVideoRequest = async () => {
    if (!user || !id) return;
    const amt = parseInt(videoPrice);
    if (!amt || amt < 500) { toast.error("Minimum 500 XAF"); return; }
    if (!videoDesc.trim()) { toast.error("Décrivez votre demande"); return; }
    try {
      await createVideoRequest.mutateAsync({ creatorId: id, description: videoDesc.trim(), price: amt });
      toast.success("Demande envoyée");
      setShowVideoDialog(false); setVideoDesc(""); setVideoPrice("1000");
    } catch (err: any) { 
      try {
        const errObj = JSON.parse(err.message);
        if (errObj.type === "INSUFFICIENT_BALANCE") {
          setShowVideoDialog(false);
          showInsufficientBalance({ required: errObj.required, balance: errObj.balance });
          return;
        }
      } catch {}
      toast.error(err.message || "Erreur"); 
    }
  };

  if (isLoading) {
    return <AppLayout><div className="h-11 border-b border-border" /><div className="px-4 pt-6 space-y-3"><Skeleton className="h-20 w-20 rounded-full" /><Skeleton className="h-5 w-32" /></div></AppLayout>;
  }

  if (!profile) {
    return <AppLayout><div className="flex flex-col items-center justify-center min-h-[60vh] p-4"><p className="text-muted-foreground mb-4">Créateur introuvable</p><Button variant="outline" onClick={() => navigate(-1)}>Retour</Button></div></AppLayout>;
  }

  const contentItems = posts?.map(post => ({
    id: post.id,
    thumbnail: post.post_media?.[0]?.media_url || "",
    type: (post.post_media?.[0]?.media_type as "image" | "video") || "image",
    isLocked: post.visibility !== "public" && !isSubscribed && !isOwn,
    isPurchased: isSubscribed || isOwn,
    price: post.price,
  })) || [];

  return (
    <AppLayout>
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border sticky-header">
        <div className="flex items-center justify-between px-4 h-11">
          <button onClick={() => navigate(-1)} className="-ml-1 p-1"><ArrowLeft className="h-6 w-6" strokeWidth={1.5} /></button>
          <span className="font-bold text-sm">{profile.username}</span>
          <div className="w-8">
            <button onClick={() => share(`/creator/${id}`)} className="p-1 -mr-1">
              <Share2 className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[470px] mx-auto pb-16 md:pb-4">
        {/* Banner */}
        <div className="h-36 md:h-48 bg-gradient-to-br from-secondary via-muted to-accent relative overflow-hidden">
          {creatorProfile?.banner_url && (
            <img src={creatorProfile.banner_url} alt="" className="w-full h-full object-cover" />
          )}
        </div>

        {/* Centered avatar */}
        <div className="flex flex-col items-center -mt-12 relative z-10">
          <div className="p-1 rounded-full bg-background">
            <Avatar src={profile.avatar_url || undefined} alt={profile.username || "creator"} size="xl" />
          </div>
          
          <div className="flex items-center gap-1.5 mt-2">
            <h1 className="font-bold text-lg">{profile.display_name || profile.username}</h1>
            {profile.is_creator && <VerifiedBadge size="md" />}
          </div>

          {profile.bio && (
            <p className="text-sm text-muted-foreground text-center mt-1 px-8 max-w-sm">{profile.bio}</p>
          )}

          {/* Stats */}
          <div className="flex items-center gap-8 mt-4">
            <div className="text-center">
              <p className="font-bold text-base">{(posts?.length || 0).toLocaleString()}</p>
              <p className="text-[11px] text-muted-foreground">Posts</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-base">{(followerCount || 0).toLocaleString()}</p>
              <p className="text-[11px] text-muted-foreground">Abonnés</p>
            </div>
            <div className="text-center">
              <p className="font-bold text-base">{(creatorProfile?.total_subscribers || 0).toLocaleString()}</p>
              <p className="text-[11px] text-muted-foreground">Fans</p>
            </div>
          </div>

          {/* Subscribe CTA */}
          {!isOwn && (
            <div className="w-full px-4 mt-4 space-y-2">
              {!isSubscribed ? (
                <Button className="w-full h-11 rounded-full font-semibold" onClick={handleSubscribe} disabled={subscribe.isPending}>
                  {subscribe.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : `S'abonner · ${(creatorProfile?.subscription_price || 0).toLocaleString()} XAF/mois`}
                </Button>
              ) : (
                <Button variant="outline" className="w-full h-11 rounded-full font-semibold" disabled>
                  Abonné ✓
                </Button>
              )}
              <div className="flex gap-2">
                <Button
                  variant={isFollowing ? "outline" : "secondary"}
                  className="flex-1 h-9 text-sm font-semibold rounded-full"
                  onClick={handleFollow}
                  disabled={toggleFollow.isPending}
                >
                  {isFollowing ? "Suivi(e)" : "Suivre"}
                </Button>
                <Button variant="outline" size="icon" className="h-9 w-9 rounded-full"
                  onClick={() => { if (!user) { navigate("/auth"); return; } startConversation(id!); }}
                  disabled={convLoading}>
                  {convLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MessageCircle className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="icon" className="h-9 w-9 rounded-full"
                  onClick={() => { if (!user) { navigate("/auth"); return; } setShowTipDialog(true); }}>
                  <Gift className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-9 w-9 rounded-full"
                  onClick={() => { if (!user) { navigate("/auth"); return; } setShowVideoDialog(true); }}>
                  <Video className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Content tabs */}
        <Tabs defaultValue="all" className="mt-4">
          <TabsList className="w-full justify-around border-t border-b border-border rounded-none bg-transparent h-11 p-0">
            <TabsTrigger value="all" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">
              <Grid3X3 className="h-5 w-5" />
            </TabsTrigger>
            <TabsTrigger value="locked" className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">
              <Lock className="h-5 w-5" />
            </TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="mt-0">
            {contentItems.length > 0 ? <ContentGrid items={contentItems} /> : (
              <div className="text-center py-16">
                <Grid3X3 className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" strokeWidth={1} />
                <p className="text-sm text-muted-foreground">Aucun contenu</p>
              </div>
            )}
          </TabsContent>
          <TabsContent value="locked" className="mt-0">
            {contentItems.filter(i => i.isLocked).length > 0 ? (
              <ContentGrid items={contentItems.filter(i => i.isLocked)} />
            ) : (
              <div className="text-center py-16">
                <Lock className="h-10 w-10 mx-auto text-muted-foreground/30 mb-3" strokeWidth={1} />
                <p className="text-sm text-muted-foreground">Aucun contenu verrouillé</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Tip Dialog */}
      <Dialog open={showTipDialog} onOpenChange={setShowTipDialog}>
        <DialogContent className="max-w-xs">
          <DialogHeader><DialogTitle>Envoyer un pourboire</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {[100, 500, 1000].map(a => (
                <Button key={a} variant={tipAmount === String(a) ? "default" : "outline"} size="sm" onClick={() => setTipAmount(String(a))}>{a.toLocaleString()}</Button>
              ))}
            </div>
            <Input type="number" placeholder="Montant" value={tipAmount} onChange={e => setTipAmount(e.target.value)} min="50" />
            <Input placeholder="Message (optionnel)" value={tipMessage} onChange={e => setTipMessage(e.target.value)} />
            <Button className="w-full" onClick={handleTip} disabled={sendTip.isPending || !tipAmount}>
              {sendTip.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : `Envoyer ${tipAmount ? parseInt(tipAmount).toLocaleString() : 0} XAF`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Video Dialog */}
      <Dialog open={showVideoDialog} onOpenChange={setShowVideoDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Demander une vidéo</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Textarea value={videoDesc} onChange={e => setVideoDesc(e.target.value)} placeholder="Décrivez la vidéo..." className="min-h-[80px]" />
            <div>
              <label className="text-sm mb-1.5 block">Budget (XAF)</label>
              <div className="grid grid-cols-3 gap-2 mb-2">
                {[1000, 2500, 5000].map(p => (
                  <Button key={p} variant={videoPrice === String(p) ? "default" : "outline"} size="sm" onClick={() => setVideoPrice(String(p))}>{p.toLocaleString()}</Button>
                ))}
              </div>
              <Input type="number" placeholder="Montant" value={videoPrice} onChange={e => setVideoPrice(e.target.value)} min="500" />
            </div>
            <Button className="w-full" onClick={handleVideoRequest} disabled={createVideoRequest.isPending || !videoDesc.trim()}>
              {createVideoRequest.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : `Demander · ${videoPrice ? parseInt(videoPrice).toLocaleString() : 0} XAF`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default CreatorProfile;
