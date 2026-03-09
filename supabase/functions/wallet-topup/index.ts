import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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

    if (!amount || amount < 100 || amount > 1000000) {
      return new Response(JSON.stringify({ error: "Montant invalide (100 - 1 000 000 XAF)" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!operator || !["orange", "mtn", "airtel", "mpesa"].includes(operator)) {
      return new Response(JSON.stringify({ error: "Opérateur invalide" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get user profile for email
    const { data: profile } = await supabaseAdmin
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    const userEmail = userData.user.email || `${userId}@temp.com`;

    // Map operators to Moneroo payment methods
    const operatorMap: Record<string, string> = {
      orange: "orange_money_cm",
      mtn: "mtn_momo_cm",
      airtel: "airtel_money_cm",
      mpesa: "m_pesa_ke"
    };

    const monerooMethod = operatorMap[operator] || "orange_money_cm";

    // Call Moneroo API to initialize payment
    const MONEROO_API_KEY = Deno.env.get("MONEROO_API_KEY");
    if (!MONEROO_API_KEY) {
      return new Response(JSON.stringify({ error: "Configuration de paiement manquante" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const displayName = profile?.display_name || profile?.username || "Utilisateur";
    const nameParts = displayName.split(" ");
    const firstName = nameParts[0] || "Utilisateur";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : firstName;

    const monerooPayload = {
      amount,
      currency: "XAF",
      customer: {
        email: userEmail,
        first_name: firstName,
        last_name: lastName,
      },
      description: `Recharge portefeuille ${amount} XAF`,
      return_url: `${supabaseUrl.replace("supabase.co", "lovable.app")}/wallet?status=success`,
      metadata: {
        userId,
        type: "wallet_topup",
        operator
      }
    };

    console.log("Moneroo payment request:", JSON.stringify(monerooPayload));

    const monerooResponse = await fetch("https://api.moneroo.io/v1/payments/initialize", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${MONEROO_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(monerooPayload),
    });

    if (!monerooResponse.ok) {
      const errorText = await monerooResponse.text();
      console.error("Moneroo API error:", errorText);
      return new Response(
        JSON.stringify({ error: "Erreur d'initialisation du paiement" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const monerooData = await monerooResponse.json();
    console.log("Moneroo response:", JSON.stringify(monerooData));

    // Return checkout URL for frontend redirect
    return new Response(
      JSON.stringify({ 
        success: true, 
        checkout_url: monerooData.checkout_url || monerooData.data?.checkout_url,
        transaction_id: monerooData.transaction_id || monerooData.data?.transaction_id
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("wallet-topup error:", err);
    return new Response(JSON.stringify({ error: err.message || "Erreur serveur" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
