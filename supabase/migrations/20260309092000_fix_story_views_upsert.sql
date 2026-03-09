-- Add UPDATE policy for story_views to allow upsert operations
CREATE POLICY "Users can update their own story views"
  ON public.story_views FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
