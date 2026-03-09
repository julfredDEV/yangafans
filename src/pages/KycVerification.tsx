import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useKycStatus, useSubmitKyc, uploadKycDocument } from "@/hooks/useKyc";
import { ShieldCheck, Upload, Loader2, CheckCircle2, Clock, XCircle, Camera } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const KycVerification = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: kycStatus, isLoading: statusLoading } = useKycStatus();
  const submitKyc = useSubmitKyc();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: "",
    date_of_birth: "",
    nationality: "Cameroun",
    document_type: "id_card",
  });

  const [files, setFiles] = useState({
    selfie: null as File | null,
    identity_front: null as File | null,
    identity_back: null as File | null,
  });

  const [uploading, setUploading] = useState(false);

  const handleFileChange = (type: keyof typeof files, file: File | null) => {
    setFiles(prev => ({ ...prev, [type]: file }));
  };

  const handleSubmit = async () => {
    if (!files.selfie || !files.identity_front || !files.identity_back || !user) {
      toast.error("Veuillez uploader tous les documents");
      return;
    }

    setUploading(true);
    try {
      const [selfie_url, identity_front_url, identity_back_url] = await Promise.all([
        uploadKycDocument(files.selfie, "selfie", user.id),
        uploadKycDocument(files.identity_front, "identity_front", user.id),
        uploadKycDocument(files.identity_back, "identity_back", user.id),
      ]);

      await submitKyc.mutateAsync({
        ...formData,
        selfie_url,
        identity_front_url,
        identity_back_url,
      });

      toast.success("Vérification soumise avec succès");
      navigate("/settings");
    } catch (error: any) {
      toast.error(error.message || "Erreur lors de la soumission");
    } finally {
      setUploading(false);
    }
  };

  if (statusLoading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  // Status Display
  if (kycStatus) {
    return (
      <AppLayout>
        <PageHeader title="Vérification d'identité" />
        <div className="max-w-lg mx-auto px-6 pt-12 pb-20">
          <div className="text-center space-y-6">
            {kycStatus.status === "pending" && (
              <>
                <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <Clock className="h-10 w-10 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">En cours de vérification</h2>
                  <p className="text-sm text-muted-foreground">
                    Votre demande est en cours d'examen. Vous recevrez une notification une fois traitée.
                  </p>
                </div>
              </>
            )}

            {kycStatus.status === "approved" && (
              <>
                <div className="mx-auto h-20 w-20 rounded-full bg-earn/10 flex items-center justify-center">
                  <CheckCircle2 className="h-10 w-10 text-earn" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">Identité vérifiée</h2>
                  <p className="text-sm text-muted-foreground">
                    Votre compte est maintenant vérifié. Vous bénéficiez du badge et d'un boost sur la plateforme.
                  </p>
                </div>
              </>
            )}

            {kycStatus.status === "rejected" && (
              <>
                <div className="mx-auto h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center">
                  <XCircle className="h-10 w-10 text-destructive" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">Vérification refusée</h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    {kycStatus.rejection_reason || "Veuillez vérifier vos documents et réessayer."}
                  </p>
                  <Button onClick={() => navigate("/settings")} variant="outline" className="rounded-xl">
                    Retour aux paramètres
                  </Button>
                </div>
              </>
            )}

            <Button onClick={() => navigate("/settings")} variant="outline" className="rounded-xl mt-6">
              Retour aux paramètres
            </Button>
          </div>
        </div>
      </AppLayout>
    );
  }

  // Verification Form
  return (
    <AppLayout>
      <PageHeader title="Vérification d'identité" />

      <div className="max-w-lg mx-auto px-6 pt-8 pb-20">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-xl font-bold mb-2">Vérifiez votre identité</h2>
          <p className="text-sm text-muted-foreground">
            Obtenez le badge vérifié et un boost sur la plateforme
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={cn(
                "h-2 flex-1 rounded-full transition-colors",
                s <= step ? "bg-primary" : "bg-border/50"
              )}
            />
          ))}
        </div>

        {/* Step 1: Info */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <Label htmlFor="full_name" className="text-sm font-medium mb-2 block">Nom complet</Label>
              <Input
                id="full_name"
                placeholder="Nom complet"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="rounded-xl"
              />
            </div>

            <div>
              <Label htmlFor="date_of_birth" className="text-sm font-medium mb-2 block">Date de naissance</Label>
              <Input
                id="date_of_birth"
                type="date"
                value={formData.date_of_birth}
                onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                className="rounded-xl"
              />
            </div>

            <div>
              <Label htmlFor="nationality" className="text-sm font-medium mb-2 block">Nationalité</Label>
              <Select value={formData.nationality} onValueChange={(v) => setFormData({ ...formData, nationality: v })}>
                <SelectTrigger id="nationality" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cameroun">Cameroun</SelectItem>
                  <SelectItem value="Sénégal">Sénégal</SelectItem>
                  <SelectItem value="Côte d'Ivoire">Côte d'Ivoire</SelectItem>
                  <SelectItem value="Mali">Mali</SelectItem>
                  <SelectItem value="Burkina Faso">Burkina Faso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="document_type" className="text-sm font-medium mb-2 block">Type de document</Label>
              <Select value={formData.document_type} onValueChange={(v) => setFormData({ ...formData, document_type: v })}>
                <SelectTrigger id="document_type" className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="id_card">Carte d'identité</SelectItem>
                  <SelectItem value="passport">Passeport</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              className="w-full rounded-xl h-11 mt-6"
              onClick={() => setStep(2)}
              disabled={!formData.full_name || !formData.date_of_birth}
            >
              Continuer
            </Button>
          </div>
        )}

        {/* Step 2: Selfie */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-6">
                Prenez un selfie avec votre visage bien visible
              </p>
              <FileUploadBox
                label="Selfie"
                icon={Camera}
                file={files.selfie}
                onChange={(f) => handleFileChange("selfie", f)}
                accept="image/*"
              />
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setStep(1)}>
                Retour
              </Button>
              <Button
                className="flex-1 rounded-xl"
                onClick={() => setStep(3)}
                disabled={!files.selfie}
              >
                Continuer
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: ID Card */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-4">
              <p className="text-sm text-muted-foreground">
                Photographiez le recto et le verso de votre carte d'identité
              </p>
            </div>

            <FileUploadBox
              label="Recto de la carte"
              icon={Upload}
              file={files.identity_front}
              onChange={(f) => handleFileChange("identity_front", f)}
              accept="image/*"
            />

            <FileUploadBox
              label="Verso de la carte"
              icon={Upload}
              file={files.identity_back}
              onChange={(f) => handleFileChange("identity_back", f)}
              accept="image/*"
            />

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 rounded-xl" onClick={() => setStep(2)}>
                Retour
              </Button>
              <Button
                className="flex-1 rounded-xl"
                onClick={handleSubmit}
                disabled={!files.identity_front || !files.identity_back || uploading}
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Soumettre"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
};

function FileUploadBox({
  label,
  icon: Icon,
  file,
  onChange,
  accept,
}: {
  label: string;
  icon: any;
  file: File | null;
  onChange: (file: File | null) => void;
  accept: string;
}) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) onChange(selectedFile);
  };

  return (
    <div>
      <label className="block">
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
        />
        <div
          className={cn(
            "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors",
            file ? "border-primary bg-primary/5" : "border-border/50 hover:border-border"
          )}
        >
          <Icon className={cn("h-8 w-8 mx-auto mb-3", file ? "text-primary" : "text-muted-foreground")} />
          <p className="text-sm font-medium mb-1">{label}</p>
          {file ? (
            <p className="text-xs text-muted-foreground">{file.name}</p>
          ) : (
            <p className="text-xs text-muted-foreground">Cliquer pour uploader</p>
          )}
        </div>
      </label>
    </div>
  );
}

export default KycVerification;
