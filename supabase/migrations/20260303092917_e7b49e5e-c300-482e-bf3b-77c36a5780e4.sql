
-- Add withdrawal info columns to creator_profiles
ALTER TABLE public.creator_profiles 
ADD COLUMN IF NOT EXISTS withdrawal_operator text,
ADD COLUMN IF NOT EXISTS withdrawal_phone text;
