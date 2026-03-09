
-- Create stories table
CREATE TABLE public.stories (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  creator_id uuid NOT NULL,
  media_url text NOT NULL,
  media_type public.media_type NOT NULL DEFAULT 'image',
  caption text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  expires_at timestamp with time zone NOT NULL DEFAULT (now() + interval '24 hours')
);

-- Enable RLS
ALTER TABLE public.stories ENABLE ROW LEVEL SECURITY;

-- Everyone can see non-expired stories
CREATE POLICY "Anyone can view active stories"
  ON public.stories FOR SELECT
  USING (expires_at > now());

-- Creators can insert their own stories
CREATE POLICY "Creators can insert stories"
  ON public.stories FOR INSERT
  WITH CHECK (auth.uid() = creator_id);

-- Creators can delete their own stories
CREATE POLICY "Creators can delete own stories"
  ON public.stories FOR DELETE
  USING (auth.uid() = creator_id);

-- Create stories storage bucket (public for viewing)
INSERT INTO storage.buckets (id, name, public)
VALUES ('stories', 'stories', true);

-- Storage policies for stories bucket
CREATE POLICY "Anyone can view story media"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'stories');

CREATE POLICY "Authenticated users can upload story media"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'stories' AND auth.role() = 'authenticated');

CREATE POLICY "Users can delete own story media"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'stories' AND (storage.foldername(name))[1] = auth.uid()::text);
