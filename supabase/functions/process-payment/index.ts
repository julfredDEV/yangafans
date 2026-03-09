import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PLATFORM_COMMISSION = 0.2; // 20%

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

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Validate user via getUser (the correct method)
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
    const buyerId = userData.user.id;

    const { type, targetId, amount, description } = await req.json();

    if (!type || !amount || amount <= 0) {
      return new Response(JSON.stringify({ error: "Paramètres invalides" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!["ppv", "subscription", "tip", "message", "video_request"].includes(type)) {
      return new Response(JSON.stringify({ error: "Type de paiement invalide" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Get buyer wallet
    const { data: buyerWallet, error: walletErr } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("user_id", buyerId)
      .single();

    if (walletErr || !buyerWallet) {
      return new Response(JSON.stringify({ error: "Portefeuille introuvable" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (buyerWallet.balance < amount) {
      return new Response(
        JSON.stringify({ error: "Solde insuffisant", balance: buyerWallet.balance, required: amount }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Determine creator ID based on type
    let creatorId: string;

    if (type === "ppv") {
      if (!targetId) {
        return new Response(JSON.stringify({ error: "targetId requis" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: existing } = await supabaseAdmin
        .from("purchases")
        .select("id")
        .eq("buyer_id", buyerId)
        .eq("post_id", targetId)
        .maybeSingle();

      if (existing) {
        return new Response(JSON.stringify({ error: "Déjà acheté" }), {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { data: post, error: postErr } = await supabaseAdmin
        .from("posts")
        .select("creator_id, price")
        .eq("id", targetId)
        .single();

      if (postErr || !post) {
        return new Response(JSON.stringify({ error: "Post introuvable" }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      creatorId = post.creator_id;
    } else if (type === "subscription") {
      if (!targetId) {
        return new Response(JSON.stringify({ error: "targetId requis" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: existingSub } = await supabaseAdmin
        .from("subscriptions")
        .select("id")
        .eq("subscriber_id", buyerId)
        .eq("creator_id", targetId)
        .eq("status", "active")
        .maybeSingle();

      if (existingSub) {
        return new Response(JSON.stringify({ error: "Abonnement déjà actif" }), {
          status: 409,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      creatorId = targetId;
    } else if (type === "message") {
      // For messages: targetId = messageId, we need to look up the message to find the creator
      if (!targetId) {
        return new Response(JSON.stringify({ error: "targetId (messageId) requis" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: message, error: msgErr } = await supabaseAdmin
        .from("messages")
        .select("sender_id, price, is_paid")
        .eq("id", targetId)
        .single();

      if (msgErr || !message) {
        return new Response(JSON.stringify({ error: "Message introuvable" }), {
          status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (message.is_paid) {
        return new Response(JSON.stringify({ error: "Message déjà débloqué" }), {
          status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      creatorId = message.sender_id;
    } else {
      // tip, video_request: targetId = creatorId
      if (!targetId) {
        return new Response(JSON.stringify({ error: "targetId requis" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      creatorId = targetId;
    }

    // Prevent self-purchase
    if (creatorId === buyerId) {
      return new Response(JSON.stringify({ error: "Impossible d'acheter votre propre contenu" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const creatorShare = Math.floor(amount * (1 - PLATFORM_COMMISSION));

    // 3. Debit buyer wallet
    const { error: debitErr } = await supabaseAdmin
      .from("wallets")
      .update({
        balance: buyerWallet.balance - amount,
        total_spent: buyerWallet.total_spent + amount,
      })
      .eq("user_id", buyerId);

    if (debitErr) throw debitErr;

    // 4. Credit creator wallet
    const { data: creatorWallet } = await supabaseAdmin
      .from("wallets")
      .select("*")
      .eq("user_id", creatorId)
      .single();

    if (creatorWallet) {
      await supabaseAdmin
        .from("wallets")
        .update({
          balance: creatorWallet.balance + creatorShare,
          total_earned: creatorWallet.total_earned + creatorShare,
        })
        .eq("user_id", creatorId);
    }

    // 5. Transaction descriptions
    const commPct = 100 - PLATFORM_COMMISSION * 100;
    const txDescriptions: Record<string, { buyer: string; creator: string }> = {
      ppv: { buyer: "Achat contenu PPV", creator: `Vente contenu PPV (${commPct}%)` },
      subscription: { buyer: "Abonnement créateur", creator: `Revenu abonnement (${commPct}%)` },
      tip: { buyer: `Pourboire${description ? `: ${description}` : ""}`, creator: `Pourboire reçu (${commPct}%)` },
      message: { buyer: "Message payant débloqué", creator: `Revenu message payant (${commPct}%)` },
      video_request: { buyer: `Demande vidéo: ${description || ""}`, creator: `Commande vidéo reçue (${commPct}%)` },
    };

    const txType = type === "tip" ? "tip" : type === "message" ? "message" : type === "ppv" ? "purchase" : type === "video_request" ? "purchase" : "subscription";

    await supabaseAdmin.from("transactions").insert([
      {
        user_id: buyerId,
        type: txType,
        amount: -amount,
        description: txDescriptions[type]?.buyer || type,
        reference_id: targetId,
      },
      {
        user_id: creatorId,
        type: "earning",
        amount: creatorShare,
        description: txDescriptions[type]?.creator || type,
        reference_id: targetId,
      },
    ]);

    // 6. Create specific records
    let record;
    if (type === "ppv") {
      const { data, error } = await supabaseAdmin
        .from("purchases")
        .insert({ buyer_id: buyerId, post_id: targetId, amount })
        .select()
        .single();
      if (error) throw error;
      record = data;
    } else if (type === "subscription") {
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabaseAdmin
        .from("subscriptions")
        .insert({ subscriber_id: buyerId, creator_id: creatorId, amount, expires_at: expiresAt })
        .select()
        .single();
      if (error) throw error;
      record = data;

      // Auto-follow on subscription
      const { data: existingFollow } = await supabaseAdmin
        .from("follows")
        .select("id")
        .eq("follower_id", buyerId)
        .eq("creator_id", creatorId)
        .maybeSingle();
      if (!existingFollow) {
        await supabaseAdmin.from("follows").insert({ follower_id: buyerId, creator_id: creatorId });
      }
    } else if (type === "message") {
      // Mark the specific message as paid
      await supabaseAdmin.from("messages").update({ is_paid: true }).eq("id", targetId);
      record = { type: "message", messageId: targetId, paid: true };
    } else if (type === "video_request") {
      const { data, error } = await supabaseAdmin
        .from("video_requests")
        .insert({
          fan_id: buyerId,
          creator_id: creatorId,
          description: description || "Vidéo personnalisée",
          price: amount,
          status: "pending",
        })
        .select()
        .single();
      if (error) throw error;
      record = data;
    } else {
      // tip
      record = { type: "tip", amount };
    }

    // 7. Send Email Notifications
    const { data: creatorEmailData } = await supabaseAdmin.rpc("get_user_email", { user_id: creatorId });
    const creatorEmail = creatorEmailData || "";
    
    const { data: buyerProfile } = await supabaseAdmin
      .from("profiles")
      .select("username")
      .eq("id", buyerId)
      .single();

    if (creatorEmail) {
      if (type === "subscription") {
        await sendEmail(supabaseAdmin, {
          to: creatorEmail,
          type: "new_subscriber",
          data: {
            subscriberUsername: buyerProfile?.username || "un utilisateur",
            amount: amount,
          },
        });
      } else if (type === "tip") {
        await sendEmail(supabaseAdmin, {
          to: creatorEmail,
          type: "tip_received",
          data: {
            senderUsername: buyerProfile?.username || "un utilisateur",
            amount: amount,
            message: description || "",
          },
        });
      }
    }

    return new Response(
      JSON.stringify({ success: true, record, creatorShare, platformFee: amount - creatorShare }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("process-payment error:", err);
    return new Response(JSON.stringify({ error: err.message || "Erreur serveur" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
