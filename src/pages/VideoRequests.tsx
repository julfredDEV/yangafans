import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/shared/Avatar";
import { Video, Loader2, Clock, CheckCircle, XCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useMyVideoRequests, useCreatorVideoRequests, useRespondVideoRequest } from "@/hooks/useVideoRequests";
import { timeAgo } from "@/lib/timeAgo";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const statusConfig: Record<string, { label: string; icon: typeof Clock; color: string }> = {
  pending: { label: "En attente", icon: Clock, color: "text-yellow-500" },
  completed: { label: "Livrée", icon: CheckCircle, color: "text-green-500" },
  rejected: { label: "Refusée", icon: XCircle, color: "text-destructive" },
};

const VideoRequests = () => {
  const { profile } = useAuth();
  const isCreator = profile?.is_creator;
  const { data: fanRequests, isLoading: fanLoading } = useMyVideoRequests();
  const { data: creatorRequests, isLoading: creatorLoading } = useCreatorVideoRequests();
  const respondRequest = useRespondVideoRequest();

  const requests = isCreator ? creatorRequests : fanRequests;
  const isLoading = isCreator ? creatorLoading : fanLoading;

  const pendingCount = requests?.filter((r: any) => r.status === "pending").length || 0;

  const handleRespond = async (requestId: string, status: "completed" | "rejected") => {
    try {
      await respondRequest.mutateAsync({ requestId, status });
      toast.success(status === "completed" ? "Vidéo livrée !" : "Demande refusée");
    } catch (err: any) {
      toast.error(err.message || "Erreur");
    }
  };

  return (
    <AppLayout>
      <PageHeader
        title="Vidéos à la demande"
        icon={<Video className="h-5 w-5 text-primary" />}
      />

      <div className="p-4 space-y-4 pb-24 md:pb-6 w-full animate-fade-in-up">
        {/* Summary */}
        {requests && requests.length > 0 && (
          <div className="flex gap-3">
            <Card className="flex-1 p-3.5 text-center">
              <div className="font-display font-bold text-lg">{requests.length}</div>
              <div className="text-[10px] text-muted-foreground">Total</div>
            </Card>
            <Card className="flex-1 p-3.5 text-center">
              <div className="font-display font-bold text-lg text-yellow-500">{pendingCount}</div>
              <div className="text-[10px] text-muted-foreground">En attente</div>
            </Card>
          </div>
        )}

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : requests && requests.length > 0 ? (
          requests.map((req: any) => {
            const cfg = statusConfig[req.status] || statusConfig.pending;
            const StatusIcon = cfg.icon;
            const otherProfile = isCreator ? req.fan_profile : req.creator_profile;

            return (
              <Card key={req.id} className="p-4">
                <div className="flex items-start gap-3">
                  <Avatar
                    src={otherProfile?.avatar_url || undefined}
                    alt={otherProfile?.username || "user"}
                    size="md"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-sm">
                        {otherProfile?.display_name || otherProfile?.username || "Utilisateur"}
                      </span>
                      <div className={cn("flex items-center gap-1 text-xs", cfg.color)}>
                        <StatusIcon className="h-3.5 w-3.5" />
                        {cfg.label}
                      </div>
                    </div>
                    <p className="text-sm text-foreground/80 mb-2">{req.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">{timeAgo(req.created_at)}</span>
                      <span className="text-sm font-semibold text-primary">{req.price.toLocaleString()} XAF</span>
                    </div>

                    {isCreator && req.status === "pending" && (
                      <div className="flex gap-2 mt-3">
                        <Button variant="gold" size="sm" className="flex-1"
                          onClick={() => handleRespond(req.id, "completed")} disabled={respondRequest.isPending}>
                          <CheckCircle className="h-4 w-4 mr-1" />Livrer
                        </Button>
                        <Button variant="outline" size="sm"
                          onClick={() => handleRespond(req.id, "rejected")} disabled={respondRequest.isPending}>
                          <XCircle className="h-4 w-4 mr-1" />Refuser
                        </Button>
                      </div>
                    )}

                    {req.status === "completed" && req.video_url && (
                      <div className="mt-3">
                        <video src={req.video_url} controls className="w-full rounded-lg max-h-64" />
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })
        ) : (
          <EmptyState
            icon={Video}
            title="Aucune demande"
            description={isCreator
              ? "Vos fans pourront vous demander des vidéos personnalisées"
              : "Demandez une vidéo personnalisée à vos créateurs préférés"}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default VideoRequests;
