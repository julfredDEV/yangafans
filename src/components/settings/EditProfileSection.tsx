import { useState, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar } from "@/components/shared/Avatar";
import { Camera, Loader2, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCreatorProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { SettingsSubHeader } from "./SettingsSubHeader";

interface EditProfileSectionProps {
  onBack: () => void;
}

export function EditProfileSection({ onBack }: EditProfileSectionProps) {
  const { user, profile, updateProfile } = useAuth();
  const { data: creatorProfile } = useCreatorProfile(user?.id);
  const isCreator = profile?.is_creator;

  const [displayName, setDisplayName] = useState(profile?.display_name || "");
  const [username, setUsername] = useState(profile?.username || "");
  const [bio, setBio] = useState(profile?.bio || "");
  const [saving, setSaving] = useState(false);

  const avatarRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { error } = await updateProfile({ display_name: displayName, username, bio });
      if (error) {
        toast.error("Erreur");
      } else {
        toast.success("Profil mis à jour");
        onBack();
      }
    } catch {
      toast.error("Erreur");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/avatar.${ext}`;
      const { error: uploadError } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      await updateProfile({ avatar_url: data.publicUrl });
      toast.success("Photo mise à jour");
    } catch (err: any) {
      toast.error(err.message || "Erreur upload");
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/banner.${ext}`;
      const { error: uploadError } = await supabase.storage.from("banners").upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from("banners").getPublicUrl(path);
      await supabase.from("creator_profiles").update({ banner_url: data.publicUrl }).eq("user_id", user.id);
      toast.success("Bannière mise à jour");
    } catch (err: any) {
      toast.error(err.message || "Erreur upload");
    }
  };

  return (
    <>
      <SettingsSubHeader
        title="Modifier le profil"
        onBack={onBack}
        action={
          <button onClick={handleSaveProfile} disabled={saving} className="text-sm font-bold text-primary">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "OK"}
          </button>
        }
      />
      <div className="max-w-[470px] mx-auto pb-24">
        {/* Banner */}
        <input ref={bannerRef} type="file" accept="image/*" className="hidden" onChange={handleBannerUpload} />
        <button
          onClick={() => bannerRef.current?.click()}
          className="w-full h-36 md:h-48 bg-gradient-to-br from-secondary via-muted to-accent relative overflow-hidden group"
        >
          {creatorProfile?.banner_url && (
            <img src={creatorProfile.banner_url} alt="" className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity">
            <ImageIcon className="h-6 w-6 text-white" />
          </div>
          {isCreator && (
            <span className="absolute bottom-2 right-2 text-[10px] text-white/70 bg-black/50 px-2 py-0.5 rounded-full">
              Changer la bannière
            </span>
          )}
        </button>

        {/* Avatar */}
        <input ref={avatarRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
        <div className="flex justify-center -mt-12 relative z-10">
          <button onClick={() => avatarRef.current?.click()} className="relative group">
            <div className="p-[3px] rounded-full bg-gradient-to-br from-primary to-accent">
              <div className="p-[2px] bg-background rounded-full">
                <Avatar src={profile?.avatar_url || undefined} alt="Profil" size="xl" />
              </div>
            </div>
            <div className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary shadow-sm">
              <Camera className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
          </button>
        </div>

        <button onClick={() => avatarRef.current?.click()} className="block mx-auto text-sm font-semibold text-primary mt-2">
          Changer la photo
        </button>

        {/* Fields */}
        <div className="px-4 mt-6 space-y-5">
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Nom d'affichage</label>
            <Input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Votre nom" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Nom d'utilisateur</label>
            <Input value={username} onChange={e => setUsername(e.target.value)} placeholder="@username" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Bio</label>
            <Textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Parlez de vous..." className="min-h-[100px] resize-none" />
          </div>
        </div>
      </div>
    </>
  );
}
