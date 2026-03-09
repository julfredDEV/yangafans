
# FANBASE - Audit Complet & Roadmap Structurelle

## Diagnostic : Ce qui est casse

### Flux Critique 1 : Fan achete du contenu (CASSE)
- **Achat PPV** : `usePurchasePost` insere dans `purchases` mais **ne deduit PAS le wallet du fan** et **ne credite PAS le wallet du createur**
- **Abonnement** : `useSubscribe` insere dans `subscriptions` mais **ne deduit PAS le wallet** et **ne credite PAS le createur**
- **Feed** : `isPurchased` est toujours `false` en dur (ligne 74 de Index.tsx) -- le fan ne voit jamais le contenu debloquer apres paiement
- **Verification solde** : aucune verification que le fan a assez de XAF avant achat
- **Commission plateforme** : inexistante (pas de split 80/20)

### Flux Critique 2 : Createur onboarding (INCOMPLET)
- "Devenir createur" = 1 clic avec prix fixe 2500 XAF, pas d'onboarding (bio, photo, prix, moyen de retrait)
- Pas de page d'onboarding createur structuree
- Le createur ne peut pas definir son prix d'abonnement

### Flux Critique 3 : Wallet (SIMULE)
- Recharge/retrait modifient le wallet directement cote client (pas securise, manipulable)
- Pas de verification serveur, pas de webhook reel
- Les achats PPV et abonnements ne touchent pas au wallet

### Flux Critique 4 : Contenu verrouille (CASSE)
- Le blur s'affiche mais apres achat, le contenu ne se deverrouille pas dans le feed (isPurchased hardcode a false)
- Les medias prives utilisent des signed URLs mais la logique d'acces n'est pas verifiee

### Autres problemes
- **StoriesBar** : affiche les createurs, pas des stories (pas de table stories)
- **Leaderboard** : trie par `created_at` pas par revenus/popularite
- **SocialProof** : donnees inventees (`Math.floor(post.likes_count * 0.1) + 5`)
- **Settings > Privacy/Notifications** : Switchs sans persistence (decoratifs)
- **Inbox** : pas de logique "DM payant" implementee
- **Commission** : aucun calcul 80/20

---

## Plan de Correction en 5 Phases

### PHASE 1 : Boucle de Paiement Complete (PRIORITE ABSOLUE)

**Objectif** : Fan visite profil -> paie -> accede au contenu

**1.1 - Edge function `process-payment`**
Creer une edge function securisee qui :
- Verifie le solde du fan
- Deduit le montant du wallet du fan
- Credite 80% au wallet du createur
- Enregistre les transactions pour les deux parties
- Insere dans `purchases` ou `subscriptions`
- Retourne succes/echec

Cela remplace les mutations client-side non securisees actuelles.

**1.2 - Refactorer `usePurchasePost` et `useSubscribe`**
- Appeler l'edge function au lieu de faire des inserts directs
- Verifier le solde avant de lancer
- Invalider les caches wallet + purchases + subscriptions apres succes

**1.3 - Corriger `isPurchased` dans le Feed**
- Dans `useFeedPosts`, joindre les purchases du user connecte
- Passer le vrai statut `isPurchased` a chaque `FeedCard`
- Le contenu se deverrouille reellement apres achat

**1.4 - Corriger PostDetail**
- Apres achat PPV, le media s'affiche sans blur
- Apres abonnement, tout le contenu du createur est accessible

### PHASE 2 : Onboarding Createur Structure

**2.1 - Creer page `/become-creator`**
Formulaire multi-etapes :
1. Bio + photo de profil + banner
2. Prix d'abonnement (input libre, min 500 XAF)
3. Moyen de retrait (operateur Mobile Money + numero)
4. Confirmation et activation

**2.2 - Ajouter colonne `withdrawal_phone` et `withdrawal_operator` a `creator_profiles`**
Migration pour stocker les infos de retrait.

**2.3 - Remplacer le bouton "Devenir createur" (Profile.tsx)**
Rediriger vers `/become-creator` au lieu du 1-clic actuel.

### PHASE 3 : Securiser le Wallet

**3.1 - Edge function `wallet-topup`**
- Simule la recharge (en attendant une vraie integration Mobile Money)
- Fait la mutation wallet cote serveur uniquement
- Log la transaction

**3.2 - Edge function `wallet-withdraw`**
- Verifie le solde serveur
- Deduit et log
- Retourne confirmation

**3.3 - Retirer les mutations wallet directes du client**
- `Wallet.tsx` appelle les edge functions au lieu de `supabase.from("wallets").update()`

### PHASE 4 : Corriger les Faux Composants

**4.1 - Feed `isPurchased` dynamique**
Le hook `useFeedPosts` charge les purchases du user et les croise avec les posts.

**4.2 - Leaderboard reel**
Trier par nombre d'abonnes (`creator_profiles.total_subscribers`) puis par revenus.

**4.3 - SocialProof reel**
Compter les vrais achats du post au lieu d'inventer des chiffres.

**4.4 - StoriesBar**
Renommer en "Createurs a suivre" ou supprimer la fausse notion de stories.

**4.5 - Settings persistence**
Ajouter une colonne `settings_json` a `profiles` pour stocker les preferences (privacy, notifications).

### PHASE 5 : DM Payants et Polish

**5.1 - Messages payants**
- Permettre au createur de fixer un prix par message
- Le fan doit payer pour lire un message verrouille (via edge function payment)

**5.2 - Compteurs synchronises**
- Trigger DB pour incrementer `posts.likes_count` et `posts.comments_count` quand on insere dans `likes`/`comments`
- Trigger DB pour incrementer `creator_profiles.total_subscribers` et `total_posts`

---

## Resume Technique

| Fichier | Action |
|---------|--------|
| `supabase/functions/process-payment/index.ts` | CREER - logique paiement securisee |
| `supabase/functions/wallet-topup/index.ts` | CREER - recharge serveur |
| `supabase/functions/wallet-withdraw/index.ts` | CREER - retrait serveur |
| `src/hooks/usePurchases.ts` | MODIFIER - appeler edge function |
| `src/hooks/useSubscriptions.ts` | MODIFIER - appeler edge function |
| `src/hooks/usePosts.ts` | MODIFIER - joindre purchases pour isPurchased |
| `src/hooks/useWallet.ts` | MODIFIER - appeler edge functions |
| `src/pages/Index.tsx` | MODIFIER - passer isPurchased reel |
| `src/pages/BecomeCreator.tsx` | CREER - onboarding createur |
| `src/pages/Profile.tsx` | MODIFIER - rediriger vers onboarding |
| `src/pages/Wallet.tsx` | MODIFIER - appeler edge functions |
| `src/pages/Leaderboard.tsx` | MODIFIER - tri par popularite |
| `src/components/feed/SocialProof.tsx` | MODIFIER - donnees reelles |
| `src/components/feed/StoriesBar.tsx` | MODIFIER - renommer |
| Migration SQL | Ajouter colonnes retrait + triggers compteurs |
| `src/App.tsx` | AJOUTER route `/become-creator` |

La Phase 1 est la seule qui compte pour avoir un produit fonctionnel. Sans elle, aucun argent ne circule reellement dans la plateforme.
