import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function sendEmail(supabaseAdmin: any, payload: any) {
  try {
    await supabaseAdmin.functions.invoke("send-email", {
      body: payload,
    });
  } catch (err) {
    console.error("Error sending email:", err);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Non autorisé" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUser = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData, error: userError } = await supabaseUser.auth.getUser();
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: "Token invalide" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userId = userData.user.id;

    const { amount, operator } = await req.json();

    if (!amount || amount < 500 || amount > 1000000) {
      return new Response(JSON.stringify({ error: "Montant invalide (min 500 XAF)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!operator || !["orange", "mtn", "airtel"].includes(operator)) {
      return new Response(JSON.stringify({ error: "Opérateur invalide" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get current wallet
    const { data: wallet, error: walletErr } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (walletErr || !wallet) {
      return new Response(JSON.stringify({ error: "Portefeuille introuvable" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (wallet.balance < amount) {
      return new Response(
        JSON.stringify({ error: "Solde insuffisant", balance: wallet.balance, required: amount }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Debit wallet
    const { error: updateErr } = await supabaseAdmin
      .from("wallets")
      .update({ balance: wallet.balance - amount })
      .eq("user_id", userId);

    if (updateErr) throw updateErr;

    // Log transaction
    const operatorNames: Record<string, string> = {
      orange: "Orange Money",
      mtn: "MTN MoMo",
      airtel: "Airtel Money",
    };

    await supabaseAdmin.from("transactions").insert({
      user_id: userId,
      type: "withdrawal",
      amount: -amount,
      description: `Retrait ${operatorNames[operator] || operator}`,
    });

    // Send Email Notification
    const { data: userEmailData } = await supabaseAdmin.rpc("get_user_email", { user_id: userId });
    const userEmail = userEmailData || "";
    if (userEmail) {
      await sendEmail(supabaseAdmin, {
        to: userEmail,
        type: "withdrawal_processed",
        data: {
          amount: amount,
        },
      });
    }

    return new Response(
      JSON.stringify({ success: true, newBalance: wallet.balance - amount }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("wallet-withdraw error:", err);
    return new Response(JSON.stringify({ error: err.message || "Erreur serveur" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
