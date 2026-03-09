import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Sidebar } from "@/components/shared/Sidebar";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  CreditCard, 
  ShieldCheck, 
  TrendingUp, 
  AlertTriangle,
  ChevronRight,
  Loader2
} from "lucide-react";

/**
 * Admin Dashboard
 * Accessible via /admin for users with 'admin' role in user_roles table.
 */
const Admin = () => {
  const [activeTab, setActiveTab] = useState("overview");

  // Local formatter for FCFA
  const formatAmount = (amount: number) => {
    return `${amount.toLocaleString()} FCFA`;
  };

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      // GMV (Total spent)
      const { data: walletData } = await supabase
        .from("wallets")
        .select("total_spent");
      const gmv = walletData?.reduce((acc: number, curr: any) => acc + curr.total_spent, 0) || 0;

      // User counts
      const { count: usersCount } = await supabase.from("profiles").select("*", { count: 'exact', head: true });
      const { count: creatorsCount } = await supabase.from("profiles").select("*", { count: 'exact', head: true }).eq("is_creator", true);

      // Pending KYC
      const { count: pendingKyc } = await supabase.from("kyc_verifications").select("*", { count: 'exact', head: true }).eq("status", "pending");

      return { gmv, usersCount, creatorsCount, pendingKyc };
    }
  });

  const { data: recentTransactions } = useQuery({
    queryKey: ["admin-transactions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select(`
          *,
          user:profiles (
            username,
            display_name
          )
        `)
        .order("created_at", { ascending: false })
        .limit(10);
      
      if (error) throw error;
      return data;
    }
  });

  if (statsLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Tableau de bord Admin</h1>
            <p className="text-muted-foreground">Surveillance et gestion de la plateforme Yangafans.</p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="p-6 bg-card/50 backdrop-blur-xl border-white/10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-2xl">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">GMV Global</p>
                  <p className="text-2xl font-bold">{formatAmount(stats?.gmv || 0)}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-xl border-white/10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 rounded-2xl">
                  <Users className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Utilisateurs</p>
                  <p className="text-2xl font-bold">{stats?.usersCount || 0}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-xl border-white/10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-2xl">
                  <ShieldCheck className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">Créateurs</p>
                  <p className="text-2xl font-bold">{stats?.creatorsCount || 0}</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card/50 backdrop-blur-xl border-white/10">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-500/10 rounded-2xl">
                  <AlertTriangle className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">KYC En attente</p>
                  <p className="text-2xl font-bold">{stats?.pendingKyc || 0}</p>
                </div>
              </div>
            </Card>
          </div>

          <Tabs defaultValue="overview" onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-muted/50 p-1 border border-white/10">
              <TabsTrigger value="overview">Aperçu</TabsTrigger>
              <TabsTrigger value="kyc">Validations KYC</TabsTrigger>
              <TabsTrigger value="transactions">Finances</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <Card className="bg-card/50 backdrop-blur-xl border-white/10 overflow-hidden">
                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                  <h3 className="font-semibold text-lg">Transactions Récentes</h3>
                  <button className="text-sm text-primary hover:underline">Voir tout</button>
                </div>
                <div className="divide-y divide-white/5">
                  {recentTransactions?.map((tx: any) => (
                    <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 bg-muted rounded-full flex items-center justify-center font-bold text-xs uppercase">
                          {tx.user?.username?.[0] || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-medium">@{tx.user?.username || 'Anonyme'}</p>
                          <p className="text-xs text-muted-foreground">{new Date(tx.created_at).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-bold ${tx.amount > 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {tx.amount > 0 ? '+' : ''}{formatAmount(tx.amount)}
                        </p>
                        <p className="text-[10px] uppercase tracking-tighter text-muted-foreground">{tx.type}</p>
                      </div>
                    </div>
                  ))}
                  {!recentTransactions?.length && (
                    <p className="p-8 text-center text-muted-foreground">Aucune transaction récente.</p>
                  )}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="kyc">
              <Card className="p-12 text-center bg-card/50 backdrop-blur-xl border-white/10">
                <ShieldCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Gestion des KYC</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  La liste détaillée des créateurs à valider sera implémentée dans la prochaine itération.
                </p>
              </Card>
            </TabsContent>

            <TabsContent value="transactions">
              <Card className="p-12 text-center bg-card/50 backdrop-blur-xl border-white/10">
                <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Historique Financier</h3>
                <p className="text-muted-foreground max-w-sm mx-auto">
                  Accédez à tous les dépôts et retraits Mobile Money de la plateforme.
                </p>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
};

export default Admin;
