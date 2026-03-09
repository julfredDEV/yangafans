import { useState } from "react";
import { cn } from "@/lib/utils";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowDownLeft, ArrowUpRight, Plus, Loader2 } from "lucide-react";
import { useWallet, useTransactions, useWalletTopup, useWalletWithdraw } from "@/hooks/useWallet";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { PAWAPAY_COUNTRIES } from "@/constants/operators";

const Wallet = () => {
  const { profile } = useAuth();
  const isCreator = profile?.is_creator;
  const { data: wallet, isLoading: walletLoading } = useWallet();
  const { data: transactions, isLoading: txLoading } = useTransactions();
  const walletTopup = useWalletTopup();
  const walletWithdraw = useWalletWithdraw();

  const [showRecharge, setShowRecharge] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [amount, setAmount] = useState("");
  const [country, setCountry] = useState(PAWAPAY_COUNTRIES[0].id);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [operator, setOperator] = useState("");

  const balance = wallet?.balance || 0;

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.action === "recharge") {
      setShowRecharge(true);
      // Clean up state so a refresh doesn't pop it open again
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleRecharge = async () => {
    const val = parseInt(amount);
    if (!val || val < 100) { toast.error("Minimum 100 XAF"); return; }
    try { 
      const result = await walletTopup.mutateAsync({ amount: val, operator: "moneroo" });
      if (result?.checkout_url) {
        // Redirect to Moneroo payment page
        window.location.href = result.checkout_url;
      } else {
        toast.success(`${val.toLocaleString()} XAF ajoutés`); 
        setShowRecharge(false); 
        setAmount(""); 
      }
    } catch (err: any) { 
      toast.error(err.message || "Erreur"); 
    }
  };

  const handleWithdraw = async () => {
    const val = parseInt(amount);
    if (!val || val < 500) { toast.error("Minimum 500 XAF"); return; }
    if (val > balance) { toast.error("Solde insuffisant"); return; }
    if (!phoneNumber) { toast.error("Le numéro de téléphone est requis"); return; }
    if (!operator) { toast.error("Sélectionnez un opérateur"); return; }

    try { 
      await walletWithdraw.mutateAsync({ amount: val, operator, country, phoneNumber }); 
      toast.success(`${val.toLocaleString()} XAF retirés`); 
      setShowWithdraw(false); 
      setAmount(""); 
      setPhoneNumber("");
    } catch (err: any) { 
      toast.error(err.message || "Erreur"); 
    }
  };

  const presets = [500, 1000, 2500, 5000];
  const processing = walletTopup.isPending || walletWithdraw.isPending;

  return (
    <AppLayout>
      <PageHeader title="Portefeuille" />

      <div className="max-w-lg mx-auto pb-20 md:pb-8">
        {/* Balance Card - Elegant */}
        <div className="mx-6 mt-8 mb-8 p-8 rounded-2xl border border-border/50 bg-gradient-to-br from-card/50 to-background/30 backdrop-blur-sm">
          {walletLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-2">Solde disponible</p>
              <p className="text-4xl font-bold tracking-tight mb-8">
                {balance.toLocaleString()}
                <span className="text-lg font-normal text-muted-foreground ml-2">XAF</span>
              </p>

              {/* Actions - Clean Buttons */}
              <div className="flex gap-3">
                <button 
                  onClick={() => { setAmount(""); setShowRecharge(true); }} 
                  className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border border-border/40 hover:bg-accent/30 transition-colors"
                >
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Plus className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">Recharger</span>
                </button>
                {isCreator && (
                  <button 
                    onClick={() => { setAmount(""); setShowWithdraw(true); }} 
                    className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border border-border/40 hover:bg-accent/30 transition-colors"
                  >
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <ArrowUpRight className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-sm font-medium">Retirer</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        {/* Transactions */}
        <div className="px-6">
          <p className="text-sm font-semibold mb-4">Transactions récentes</p>
          {txLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : transactions && transactions.length > 0 ? (
            <div className="space-y-2">
              {transactions.slice(0, 20).map((tx) => (
                <div 
                  key={tx.id} 
                  className="flex items-center gap-3 p-4 rounded-xl border border-border/30 bg-background/30"
                >
                  <div className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0",
                    (tx.type === 'earning' || tx.type === 'deposit') ? "bg-earn/10" : "bg-secondary/50"
                  )}>
                    {(tx.type === 'earning' || tx.type === 'deposit')
                      ? <ArrowDownLeft className="h-4 w-4 text-earn" />
                      : <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{tx.description || tx.type}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(tx.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <span className={cn(
                    "text-sm font-semibold", 
                    (tx.type === 'earning' || tx.type === 'deposit') ? 'text-earn' : 'text-foreground'
                  )}>
                    {tx.type === 'earning' || tx.type === 'deposit' ? '+' : '-'}{Math.abs(tx.amount).toLocaleString()} XAF
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-sm text-muted-foreground">Aucune transaction</p>
            </div>
          )}
        </div>
      </div>

      {/* Recharge Dialog */}
      <Dialog open={showRecharge} onOpenChange={setShowRecharge}>
        <DialogContent className="max-w-sm rounded-[32px] border-white/5 bg-background/80 backdrop-blur-2xl p-0 overflow-hidden shadow-2xl">
          <div className="p-8 pb-4">
            <h2 className="text-xl font-bold tracking-tight mb-1">Recharger</h2>
            <p className="text-sm text-muted-foreground">Ajoutez des fonds à votre portefeuille.</p>
          </div>
          
          <div className="px-8 pb-8 space-y-6">
            <div className="grid grid-cols-4 gap-2">
              {presets.map(p => (
                <button 
                  key={p} 
                  onClick={() => setAmount(String(p))}
                  className={cn(
                    "py-3 rounded-2xl border transition-all font-bold text-xs active:scale-95",
                    amount === String(p) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary/40 border-white/5 hover:bg-secondary"
                  )}
                >
                  {p.toLocaleString()}
                </button>
              ))}
            </div>
            
            <div className="relative">
              <Input 
                type="number" 
                placeholder="Montant personnalisé" 
                value={amount} 
                onChange={e => setAmount(e.target.value)}
                className="h-14 px-5 rounded-[20px] bg-secondary/30 border-white/5 text-lg font-bold placeholder:font-medium placeholder:text-muted-foreground/40 focus:ring-primary/20"
              />
              <span className="absolute right-5 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">XAF</span>
            </div>

            <Button 
              className="w-full h-14 rounded-[20px] text-base font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all" 
              onClick={handleRecharge} 
              disabled={processing || !amount}
            >
              {processing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                `Payer ${amount ? parseInt(amount).toLocaleString() : 0} XAF`
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={showWithdraw} onOpenChange={setShowWithdraw}>
        <DialogContent className="max-w-[400px] rounded-[32px] border-white/5 bg-background/80 backdrop-blur-2xl p-0 overflow-hidden shadow-2xl overflow-y-auto max-h-[90vh]">
          <div className="p-8 pb-4 sticky top-0 bg-background/60 backdrop-blur-md z-10 border-b border-white/5">
            <h2 className="text-xl font-bold tracking-tight mb-1">Retirer des fonds</h2>
            <div className="flex items-center justify-between mt-4 p-3.5 rounded-2xl bg-primary/10 border border-primary/20 shadow-inner">
              <span className="text-xs font-bold text-primary/70 uppercase tracking-widest">Disponible</span>
              <span className="text-lg font-extrabold">{balance.toLocaleString()} XAF</span>
            </div>
          </div>
          
          <div className="p-8 pt-6 space-y-7">
            {/* Amount Selection */}
            <div className="space-y-3">
              <div className="grid grid-cols-4 gap-2">
                {[500, 1000, 2500].map(p => (
                  <button 
                    key={p} 
                    onClick={() => setAmount(String(p))}
                    className={cn(
                      "py-2.5 rounded-xl border transition-all font-bold text-[10px] active:scale-95",
                      amount === String(p) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary/40 border-white/5 hover:bg-secondary"
                    )}
                  >
                    {p.toLocaleString()}
                  </button>
                ))}
                <button 
                  onClick={() => setAmount(String(balance))}
                  className={cn(
                    "py-2.5 rounded-xl border transition-all font-bold text-[10px] active:scale-95",
                    amount === String(balance) ? "bg-primary text-primary-foreground border-primary" : "bg-secondary/40 border-white/5 hover:bg-secondary text-primary"
                  )}
                >
                  Tout
                </button>
              </div>
              <div className="relative">
                <Input 
                  type="number" 
                  placeholder="Montant" 
                  value={amount} 
                  onChange={e => setAmount(e.target.value)}
                  className="h-12 px-5 rounded-[16px] bg-secondary/30 border-white/5 text-base font-bold placeholder:font-medium placeholder:text-muted-foreground/40"
                />
              </div>
            </div>

            <div className="space-y-6">
              {/* Country Selection */}
              <div className="space-y-2.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Pays</label>
                <Select value={country} onValueChange={(val) => { setCountry(val); setOperator(""); }}>
                  <SelectTrigger className="h-12 rounded-[16px] bg-secondary/30 border-white/5 font-medium px-5">
                    <SelectValue placeholder="Pays" />
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-white/5 bg-background/95 backdrop-blur-xl">
                    {PAWAPAY_COUNTRIES.map(c => (
                      <SelectItem key={c.id} value={c.id} className="rounded-xl focus:bg-primary/10">
                        {c.flag} {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Phone Number */}
              <div className="space-y-2.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Numéro Mobile Money</label>
                <Input 
                  type="tel"
                  placeholder="ex: 690000000"
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  className="h-12 px-5 rounded-[16px] bg-secondary/30 border-white/5 font-bold"
                />
              </div>

              {/* Method Selection */}
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Méthode</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {PAWAPAY_COUNTRIES.find(c => c.id === country)?.operators.map(op => (
                    <button 
                      key={op.id} 
                      onClick={() => setOperator(op.id)}
                      className={cn(
                        "flex items-center gap-3 p-3.5 rounded-2xl border transition-all active:scale-[0.98]", 
                        operator === op.id 
                          ? 'border-primary bg-primary/10 shadow-[0_0_15px_rgba(var(--primary-rgb),0.1)]' 
                          : 'border-white/5 bg-secondary/20 hover:bg-secondary/40'
                      )}
                    >
                      <div className={cn("w-3 h-3 rounded-full shadow-sm", op.color)} />
                      <span className="text-xs font-bold">{op.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <Button 
              className="w-full h-14 rounded-[20px] text-base font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-all mt-4" 
              onClick={handleWithdraw} 
              disabled={processing || !amount || !operator || !phoneNumber}
            >
              {processing ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                `Confirmer le retrait`
              )}
            </Button>
            
            <p className="text-[10px] text-center text-muted-foreground/60 font-medium px-4">
              Les retraits sont généralement traités instantanément vers votre compte Mobile Money.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
};

export default Wallet;
