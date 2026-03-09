import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const FROM_EMAIL = "Fanbase <noreply@fanbase.app>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface EmailPayload {
  to: string;
  type: "new_subscriber" | "tip_received" | "withdrawal_processed" | "welcome_creator" | "welcome_fan";
  data: Record<string, string | number>;
}

function getEmailTemplate(type: EmailPayload["type"], data: Record<string, string | number>): { subject: string; html: string } {
  const base = (content: string) => `
    <!DOCTYPE html>
    <html lang="fr">
    <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #0a0a0a; color: #e5e5e5; margin: 0; padding: 0; }
      .container { max-width: 520px; margin: 40px auto; background: #111; border-radius: 16px; overflow: hidden; border: 1px solid #222; }
      .header { background: linear-gradient(135deg, #7c3aed, #4f46e5); padding: 32px 32px 24px; text-align: center; }
      .logo { color: #fff; font-size: 22px; font-weight: 700; letter-spacing: -0.5px; }
      .body { padding: 32px; }
      .title { font-size: 20px; font-weight: 700; color: #fff; margin-bottom: 12px; }
      .text { font-size: 15px; color: #aaa; line-height: 1.6; margin-bottom: 24px; }
      .amount { font-size: 32px; font-weight: 800; color: #7c3aed; margin: 16px 0; }
      .btn { display: inline-block; background: #7c3aed; color: #fff; text-decoration: none; padding: 14px 28px; border-radius: 10px; font-weight: 600; font-size: 15px; }
      .footer { padding: 20px 32px; border-top: 1px solid #1e1e1e; text-align: center; }
      .footer-text { font-size: 12px; color: #555; }
    </style>
    </head>
    <body><div class="container">
      <div class="header"><div class="logo">⚡ FANBASE</div></div>
      <div class="body">${content}</div>
      <div class="footer"><p class="footer-text">Fanbase · La plateforme des créateurs africains<br>
      <a href="https://fanbase.app" style="color:#555;">fanbase.app</a></p></div>
    </div></body></html>
  `;

  switch (type) {
    case "new_subscriber":
      return {
        subject: `🎉 Nouveau(elle) abonné(e) : @${data.subscriberUsername}`,
        html: base(`
          <div class="title">Tu as un nouvel abonné ! 🎉</div>
          <p class="text"><strong style="color:#fff">@${data.subscriberUsername}</strong> vient de s'abonner à ta page pour <strong style="color:#7c3aed">${Number(data.amount).toLocaleString('fr-FR')} XAF/mois</strong>.</p>
          <p class="text">Continue à publier du contenu exclusif pour le fidéliser. 🔥</p>
          <a href="https://fanbase.app/dashboard" class="btn">Voir mon Dashboard</a>
        `),
      };

    case "tip_received":
      return {
        subject: `💸 Pourboire reçu : ${Number(data.amount).toLocaleString('fr-FR')} XAF`,
        html: base(`
          <div class="title">Quelqu'un t'a envoyé un pourboire !</div>
          <div class="amount">${Number(data.amount).toLocaleString('fr-FR')} XAF</div>
          <p class="text">De la part de <strong style="color:#fff">@${data.senderUsername}</strong>${data.message ? ` · "${data.message}"` : ''}.</p>
          <a href="https://fanbase.app/wallet" class="btn">Voir mon portefeuille</a>
        `),
      };

    case "withdrawal_processed":
      return {
        subject: `✅ Retrait traité : ${Number(data.amount).toLocaleString('fr-FR')} XAF`,
        html: base(`
          <div class="title">Ton retrait a été traité !</div>
          <div class="amount">${Number(data.amount).toLocaleString('fr-FR')} XAF</div>
          <p class="text">Le virement vers ton compte Mobile Money est en cours. Compte entre 1 et 24h pour le recevoir.</p>
          <a href="https://fanbase.app/wallet" class="btn">Voir mes transactions</a>
        `),
      };

    case "welcome_creator":
      return {
        subject: `🚀 Bienvenue sur Fanbase, ${data.name} !`,
        html: base(`
          <div class="title">Bienvenue dans la famille Fanbase ! 🙌</div>
          <p class="text">Ton espace créateur est prêt. Partage ton lien unique pour attirer tes premiers fans :</p>
          <p style="font-size:18px;font-weight:700;color:#7c3aed;margin:16px 0;">fanbase.app/creator/${data.userId}</p>
          <p class="text">3 étapes pour commencer :<br>1️⃣ Fixe ton prix d'abonnement<br>2️⃣ Publie ton premier contenu exclusif<br>3️⃣ Partage ton lien sur WhatsApp</p>
          <a href="https://fanbase.app/dashboard" class="btn">Aller sur mon Dashboard</a>
        `),
      };

    case "welcome_fan":
      return {
        subject: `✨ Bienvenue sur Fanbase !`,
        html: base(`
          <div class="title">Bienvenue sur Fanbase ! 👋</div>
          <p class="text">Découvre le contenu exclusif de tes créateurs africains préférés et supporte-les directement via Mobile Money.</p>
          <a href="https://fanbase.app/discover" class="btn">Découvrir les créateurs</a>
        `),
      };

    default:
      return { subject: "Fanbase", html: base(`<p class="text">Notification de Fanbase.</p>`) };
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!RESEND_API_KEY) {
      console.warn("RESEND_API_KEY not set — email skipped");
      return new Response(JSON.stringify({ skipped: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 });
    }

    const payload: EmailPayload = await req.json();
    const { subject, html } = getEmailTemplate(payload.type, payload.data);

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM_EMAIL, to: payload.to, subject, html }),
    });

    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Resend API error");

    return new Response(JSON.stringify({ success: true, id: result.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    console.error("send-email error:", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
