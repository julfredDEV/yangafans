import { useState, useRef, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Avatar } from "@/components/shared/Avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageCircle, Loader2, Send, Lock, DollarSign, ArrowLeft, Image, Check, CheckCheck } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { usePayMessage } from "@/hooks/useMessagePayment";
import { Link, useSearchParams } from "react-router-dom";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

function useConversations() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["conversations", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("conversations")
        .select("*")
        .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
        .order("last_message_at", { ascending: false });
      if (error) throw error;
      if (!data || data.length === 0) return [];

      const otherIds = data.map(c => c.participant_1 === user.id ? c.participant_2 : c.participant_1);
      const { data: profiles } = await supabase.from("profiles").select("*").in("id", otherIds);

      const convIds = data.map(c => c.id);
      const { data: lastMessages } = await supabase
        .from("messages")
        .select("conversation_id, content, created_at, sender_id, is_paid, price, is_read")
        .in("conversation_id", convIds)
        .order("created_at", { ascending: false });

      // Count unread per conversation
      const { data: unreadCounts } = await supabase
        .from("messages")
        .select("conversation_id")
        .in("conversation_id", convIds)
        .eq("is_read", false)
        .neq("sender_id", user.id);

      const unreadMap: Record<string, number> = {};
      unreadCounts?.forEach(m => {
        unreadMap[m.conversation_id] = (unreadMap[m.conversation_id] || 0) + 1;
      });

      return data.map(conv => {
        const otherId = conv.participant_1 === user.id ? conv.participant_2 : conv.participant_1;
        const lastMsg = lastMessages?.find(m => m.conversation_id === conv.id);
        return {
          ...conv,
          otherProfile: profiles?.find(p => p.id === otherId),
          lastMessage: lastMsg,
          unreadCount: unreadMap[conv.id] || 0,
        };
      });
    },
    enabled: !!user,
  });
}

function useMessages(conversationId?: string) {
  return useQuery({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      if (!conversationId) return [];
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return data || [];
    },
    enabled: !!conversationId,
  });
}

const Inbox = () => {
  const { user, profile } = useAuth();
  const isCreator = profile?.is_creator;
  const { data: conversations, isLoading } = useConversations();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeConvId, setActiveConvId] = useState<string | null>(searchParams.get("conv"));

  useEffect(() => {
    const convParam = searchParams.get("conv");
    if (convParam && !activeConvId) {
      setActiveConvId(convParam);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, conversations]);

  const { data: messages } = useMessages(activeConvId || undefined);
  const [newMsg, setNewMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [msgPrice, setMsgPrice] = useState("");
  const [showPriceDialog, setShowPriceDialog] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();
  const payMessage = usePayMessage();

  const activeConv = conversations?.find(c => c.id === activeConvId);
  const otherUserId = activeConv
    ? (activeConv.participant_1 === user?.id ? activeConv.participant_2 : activeConv.participant_1)
    : null;

  const filteredConversations = conversations?.filter(conv => {
    if (!searchTerm) return true;
    const name = conv.otherProfile?.display_name || conv.otherProfile?.username || "";
    return name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Realtime for new messages
  useEffect(() => {
    if (!activeConvId) return;
    const channel = supabase
      .channel(`messages-${activeConvId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${activeConvId}` },
        () => { qc.invalidateQueries({ queryKey: ["messages", activeConvId] }); }
      ).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [activeConvId, qc]);

  // Mark messages as read when opening conversation
  useEffect(() => {
    if (!activeConvId || !user) return;
    const markRead = async () => {
      await supabase
        .from("messages")
        .update({ is_read: true })
        .eq("conversation_id", activeConvId)
        .neq("sender_id", user.id)
        .eq("is_read", false);
      qc.invalidateQueries({ queryKey: ["conversations", user.id] });
      qc.invalidateQueries({ queryKey: ["unreadCount"] });
    };
    markRead();
  }, [activeConvId, user, messages]);

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!newMsg.trim() || !activeConvId || !user) return;
    setSending(true);
    try {
      const price = isCreator && msgPrice ? parseInt(msgPrice) : 0;
      await supabase.from("messages").insert({
        conversation_id: activeConvId,
        sender_id: user.id,
        content: newMsg.trim(),
        price,
        is_paid: price === 0,
      });
      await supabase.from("conversations").update({ last_message_at: new Date().toISOString() }).eq("id", activeConvId);
      setNewMsg("");
      setMsgPrice("");
      qc.invalidateQueries({ queryKey: ["messages", activeConvId] });
      qc.invalidateQueries({ queryKey: ["conversations", user.id] });
    } catch {} finally { setSending(false); }
  };

  const handleUnlockMessage = async (msg: any) => {
    if (!otherUserId) return;
    try {
      await payMessage.mutateAsync({ messageId: msg.id, creatorId: msg.sender_id, amount: msg.price });
      toast.success("Message débloqué");
    } catch (err: any) { toast.error(err.message || "Erreur"); }
  };

  // ========== Chat View ==========
  if (activeConvId && activeConv) {
    return (
      <AppLayout>
        <div className="flex flex-col h-[calc(100dvh-3.5rem)] md:h-[calc(100vh-0px)]">
          {/* Chat header */}
          <header className="flex items-center gap-3 px-4 h-14 border-b border-border bg-background/95 backdrop-blur-md flex-shrink-0">
            <button onClick={() => setActiveConvId(null)} className="-ml-1 p-1">
              <ArrowLeft className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <Link to={`/creator/${otherUserId}`} className="flex items-center gap-3 flex-1 min-w-0">
              <Avatar src={activeConv.otherProfile?.avatar_url || undefined} alt="" size="sm" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm leading-tight truncate">{activeConv.otherProfile?.display_name || activeConv.otherProfile?.username || "Utilisateur"}</p>
                <p className="text-[11px] text-muted-foreground">@{activeConv.otherProfile?.username || "user"}</p>
              </div>
            </Link>
          </header>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-1">
            {messages?.map((msg, i) => {
              const isMine = msg.sender_id === user?.id;
              const isLocked = !msg.is_paid && msg.price > 0 && !isMine;
              const showTime = i === 0 || (new Date(msg.created_at).getTime() - new Date(messages[i - 1].created_at).getTime()) > 300000;
              
              return (
                <div key={msg.id}>
                  {showTime && (
                    <p className="text-[10px] text-muted-foreground text-center py-2">
                      {formatMessageTime(msg.created_at)}
                    </p>
                  )}
                  <div className={cn("flex mb-0.5", isMine ? "justify-end" : "justify-start")}>
                    <div className={cn(
                      "max-w-[75%] px-3.5 py-2 text-sm",
                      isMine
                        ? "bg-primary text-primary-foreground rounded-2xl rounded-br-sm"
                        : "bg-secondary rounded-2xl rounded-bl-sm"
                    )}>
                      {isLocked ? (
                        <div className="space-y-2">
                          <div className="blur-sm select-none text-sm">{msg.content.slice(0, 30)}...</div>
                          <button
                            onClick={() => handleUnlockMessage(msg)}
                            className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold bg-background/20 rounded-full py-1.5 active:scale-95 transition-transform"
                            disabled={payMessage.isPending}
                          >
                            {payMessage.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Lock className="h-3 w-3" />{msg.price.toLocaleString()} XAF</>}
                          </button>
                        </div>
                      ) : (
                        <>
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          <div className="flex items-center justify-end gap-1 mt-0.5">
                            {msg.price > 0 && (
                              <span className="text-[10px] opacity-50">{msg.price.toLocaleString()} XAF</span>
                            )}
                            {isMine && (
                              msg.is_read
                                ? <CheckCheck className="h-3 w-3 opacity-60" />
                                : <Check className="h-3 w-3 opacity-40" />
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {(!messages || messages.length === 0) && (
              <div className="flex flex-col items-center justify-center py-16">
                <Avatar src={activeConv.otherProfile?.avatar_url || undefined} alt="" size="xl" />
                <p className="font-semibold text-sm mt-3">{activeConv.otherProfile?.display_name || activeConv.otherProfile?.username}</p>
                <p className="text-xs text-muted-foreground mt-1">Envoyez votre premier message</p>
              </div>
            )}
          </div>

          {/* Input bar */}
          <div className="border-t border-border px-3 py-2 pb-safe bg-background flex-shrink-0">
            {isCreator && msgPrice && (
              <div className="flex items-center gap-1 mb-2 px-2.5 py-1 rounded-full bg-secondary text-xs w-fit">
                <Lock className="h-3 w-3" />{parseInt(msgPrice).toLocaleString()} XAF
                <button onClick={() => setMsgPrice("")} className="ml-1 text-muted-foreground">✕</button>
              </div>
            )}
            <div className="flex items-center gap-2">
              {isCreator && (
                <button onClick={() => setShowPriceDialog(true)} className="flex-shrink-0 p-1">
                  <DollarSign className={cn("h-5 w-5", msgPrice ? "text-primary" : "text-muted-foreground")} />
                </button>
              )}
              <div className="flex-1 flex items-center bg-secondary rounded-full px-4 py-2">
                <input
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  placeholder="Message..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
                />
              </div>
              <button
                onClick={handleSend}
                disabled={sending || !newMsg.trim()}
                className={cn("flex-shrink-0 p-1 transition-opacity", newMsg.trim() ? "opacity-100" : "opacity-0 pointer-events-none")}
              >
                <Send className={cn("h-5 w-5", sending ? "text-muted-foreground" : "text-primary")} />
              </button>
            </div>
          </div>
        </div>

        <Dialog open={showPriceDialog} onOpenChange={setShowPriceDialog}>
          <DialogContent className="max-w-xs">
            <DialogHeader><DialogTitle>Prix du message</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {[100, 250, 500].map(p => (
                  <Button key={p} variant={msgPrice === String(p) ? "default" : "outline"} size="sm"
                    onClick={() => { setMsgPrice(String(p)); setShowPriceDialog(false); }}>
                    {p} XAF
                  </Button>
                ))}
              </div>
              <Input type="number" placeholder="Montant personnalisé" value={msgPrice} onChange={e => setMsgPrice(e.target.value)} />
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1 rounded-full" onClick={() => { setMsgPrice(""); setShowPriceDialog(false); }}>Gratuit</Button>
                <Button className="flex-1 rounded-full" onClick={() => setShowPriceDialog(false)} disabled={!msgPrice}>OK</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </AppLayout>
    );
  }

  // ========== Conversation List ==========
  return (
    <AppLayout>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border">
        <div className="flex items-center justify-between px-4 h-11">
          <h1 className="font-bold text-base">Messages</h1>
          <div className="w-8" />
        </div>
      </header>

      <div className="pb-16 md:pb-4">
        {/* Search */}
        <div className="px-4 py-2">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <Input
              placeholder="Rechercher"
              className="pl-10"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
        ) : filteredConversations && filteredConversations.length > 0 ? (
          <div>
            {filteredConversations.map((conv) => {
              const lastMsg = (conv as any).lastMessage;
              const unread = (conv as any).unreadCount > 0;
              return (
                <button
                  key={conv.id}
                  onClick={() => setActiveConvId(conv.id)}
                  className="w-full flex items-center gap-3 px-4 py-3 active:bg-secondary transition-colors text-left"
                >
                  <div className="relative">
                    <Avatar src={conv.otherProfile?.avatar_url || undefined} alt="" size="lg" />
                    {conv.otherProfile?.is_creator && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                        <Check className="h-2.5 w-2.5 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className={cn("text-sm truncate", unread ? "font-bold" : "font-medium")}>
                        {conv.otherProfile?.display_name || conv.otherProfile?.username || "Utilisateur"}
                      </span>
                      <span className="text-[11px] text-muted-foreground flex-shrink-0 ml-2">
                        {conv.last_message_at ? getTimeAgo(conv.last_message_at) : ""}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-0.5">
                      <p className={cn("text-sm truncate", unread ? "text-foreground" : "text-muted-foreground")}>
                        {lastMsg
                          ? (lastMsg.sender_id === user?.id ? "Vous : " : "") + (lastMsg.is_paid === false && lastMsg.price > 0 ? "🔒 Message payant" : lastMsg.content)
                          : "Nouvelle conversation"
                        }
                      </p>
                      {unread && (
                        <span className="ml-2 flex-shrink-0 min-w-[18px] h-[18px] flex items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold px-1">
                          {(conv as any).unreadCount > 99 ? "99+" : (conv as any).unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={MessageCircle}
            title="Aucun message"
            description="Commencez une conversation avec vos créateurs préférés"
            action={<Button asChild className="rounded-full"><Link to="/discover">Découvrir</Link></Button>}
          />
        )}
      </div>
    </AppLayout>
  );
};

function formatMessageTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) return date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  if (isYesterday) return `Hier ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) + ` ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
}

function getTimeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffH = Math.floor((now.getTime() - date.getTime()) / 3600000);
  if (diffH < 1) return "maintenant";
  if (diffH < 24) return `${diffH}h`;
  const days = Math.floor(diffH / 24);
  if (days < 7) return `${days}j`;
  return `${Math.floor(days / 7)}sem`;
}

export default Inbox;
