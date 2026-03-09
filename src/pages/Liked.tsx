import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Heart, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { useLikedPosts } from "@/hooks/useSocial";

const Liked = () => {
  const { data: posts, isLoading } = useLikedPosts();

  return (
    <AppLayout>
      <PageHeader title="Contenus aimés" />

      <div className="pb-24 md:pb-6">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : posts && posts.length > 0 ? (
          <div className="grid grid-cols-3 gap-0.5 p-0.5 animate-fade-in-up">
            {posts.map((post: any) => {
              const media = post.post_media?.[0];
              return (
                <Link key={post.id} to={`/post/${post.id}`} className="relative aspect-square overflow-hidden bg-muted">
                  {media?.media_url ? (
                    <img src={media.media_url} alt="" className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                      {post.caption?.slice(0, 30) || "Post"}
                    </div>
                  )}
                  <div className="absolute bottom-1 left-1 flex items-center gap-0.5 text-white text-[10px] font-medium drop-shadow-lg">
                    <Heart className="h-3 w-3 fill-current" />
                    {post.likes_count}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={Heart}
            title="Aucun contenu aimé"
            description="Les contenus que vous aimez apparaîtront ici"
            action={<Button variant="gold" asChild><Link to="/discover">Découvrir du contenu</Link></Button>}
          />
        )}
      </div>
    </AppLayout>
  );
};

export default Liked;
