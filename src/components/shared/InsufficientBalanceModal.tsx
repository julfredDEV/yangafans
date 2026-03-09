import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Wallet, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

export interface InsufficientBalanceData {
  required?: number;
  balance?: number;
}

interface InsufficientBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: InsufficientBalanceData | null;
}

export function InsufficientBalanceModal({ isOpen, onClose, data }: InsufficientBalanceModalProps) {
  const navigate = useNavigate();

  const handleRecharge = () => {
    onClose();
    // Navigate to wallet with state to indicate auto-opening the recharge modal
    navigate("/wallet", { state: { action: "recharge" } });
  };

  const missing = data?.required && data?.balance ? Math.max(0, data.required - data.balance) : null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xs sm:max-w-sm rounded-[24px] p-6 text-center border-border/40 shadow-2xl bg-gradient-to-b from-background to-background/95 backdrop-blur-xl">
        
        <div className="mx-auto w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mb-4 relative">
          <Wallet className="h-8 w-8 text-destructive" strokeWidth={1.5} />
          <div className="absolute -top-1 -right-1 w-6 h-6 bg-background rounded-full flex items-center justify-center">
            <AlertCircle className="h-5 w-5 text-destructive" />
          </div>
        </div>

        <h2 className="text-xl font-bold mb-2 tracking-tight">Solde insuffisant</h2>
        
        <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
          Vous n'avez pas assez de fonds dans votre portefeuille pour effectuer cette action.
        </p>

        {data?.required && data?.balance !== undefined && (
          <div className="bg-destructive/5 border border-destructive/10 rounded-2xl p-4 mb-6 space-y-2 text-left">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Action :</span>
              <span className="font-semibold">{data.required.toLocaleString()} XAF</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Solde :</span>
              <span className="font-semibold">{data.balance.toLocaleString()} XAF</span>
            </div>
            <div className="w-full h-px bg-border/40 my-2" />
            <div className="flex justify-between items-center text-sm text-destructive font-bold">
              <span>Manquant :</span>
              <span>{missing?.toLocaleString()} XAF</span>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <Button 
            onClick={handleRecharge} 
            className="w-full h-12 rounded-xl font-semibold bg-primary hover:bg-primary/90 text-primary-foreground transition-all active:scale-[0.98]"
          >
            Recharger mon portefeuille
          </Button>
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="w-full h-11 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-all"
          >
            Plus tard
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
