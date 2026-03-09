
-- 1. Add settings_json to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS settings_json jsonb DEFAULT '{}';

-- 2. Create follows table (free follow)
CREATE TABLE public.follows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  follower_id uuid NOT NULL,
  creator_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(follower_id, creator_id)
);

ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can follow creators"
  ON public.follows FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users can unfollow"
  ON public.follows FOR DELETE
  USING (auth.uid() = follower_id);

CREATE POLICY "Anyone can see follows"
  ON public.follows FOR SELECT
  USING (true);

-- Index for fast lookups
CREATE INDEX idx_follows_follower ON public.follows(follower_id);
CREATE INDEX idx_follows_creator ON public.follows(creator_id);
