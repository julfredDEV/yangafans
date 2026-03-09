import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-moneroo-signature",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    console.log("Moneroo callback received:", JSON.stringify(payload));

    const { status, type, amount, transaction_id, currency, metadata } = payload;

    // Validation des champs requis
    if (!transaction_id || !status || !type) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: transaction_id, status, or type" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Vérification signature Moneroo
    const signature = req.headers.get("x-moneroo-signature");
    const monerooSecret = Deno.env.get("MONEROO_WEBHOOK_SECRET");
    if (monerooSecret && signature) {
      const rawBody = JSON.stringify(payload);
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(monerooSecret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const signatureBuffer = await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody));
      const expectedSignature = Array.from(new Uint8Array(signatureBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      if (signature !== expectedSignature) {
        console.error("Invalid Moneroo signature");
        return new Response(JSON.stringify({ error: "Invalid signature" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      console.log("Moneroo signature verified ✓");
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Vérifier l'idempotence (éviter les doublons)
    const { data: existingTx } = await supabaseAdmin
      .from("transactions")
      .select("id")
      .eq("reference_id", transaction_id)
      .single();

    if (existingTx) {
      console.log(`Transaction ${transaction_id} already processed (idempotent)`);
      return new Response(
        JSON.stringify({ received: true, message: "Already processed" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const parsedAmount = parseFloat(amount) || 0;
    const userId = metadata?.userId || "00000000-0000-0000-0000-000000000000";

    // Logger la transaction (toujours, quel que soit le statut)
    const txType = type === "deposit" ? "deposit" : "deposit"; // On garde "deposit" pour les deux
    const txDescription = 
      type === "deposit"
        ? `Recharge Moneroo ${status}: ${transaction_id}`
        : `Remboursement Moneroo ${status}: ${transaction_id}`;

    await supabaseAdmin.from("transactions").insert({
      user_id: userId,
      type: txType,
      amount: type === "deposit" ? parsedAmount : -parsedAmount,
      description: txDescription,
      reference_id: transaction_id,
      status: status === "SUCCESS" ? "completed" : status === "FAILED" ? "failed" : "pending",
    });

    // Si SUCCESS, mettre à jour le wallet
    if (status === "SUCCESS" && metadata?.userId) {
      const { data: wallet } = await supabaseAdmin
        .from("wallets")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (wallet) {
        let newBalance: number;
        
        if (type === "deposit") {
          // Crédit du wallet
          newBalance = wallet.balance + parsedAmount;
        } else if (type === "refund") {
          // Débit du wallet (remboursement = on retire l'argent)
          newBalance = Math.max(wallet.balance - parsedAmount, 0);
        } else {
          console.error(`Unknown type: ${type}`);
          newBalance = wallet.balance;
        }

        await supabaseAdmin
          .from("wallets")
          .update({ balance: newBalance })
          .eq("user_id", userId);

        console.log(
          `Wallet updated for ${userId}: ${type} ${parsedAmount} XAF, new balance: ${newBalance}`
        );
      } else {
        console.error(`Wallet not found for user: ${userId}`);
      }
    } else if (status === "FAILED") {
      console.log(`Transaction failed: ${transaction_id}`);
    } else if (status === "PENDING") {
      console.log(`Transaction pending: ${transaction_id}`);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("moneroo-payment-callback error:", err);
    return new Response(JSON.stringify({ error: err.message || "Server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
