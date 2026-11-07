CREATE TABLE public.weekly_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category_key public.category_key NOT NULL,
  scheduled_date DATE NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX weekly_tasks_user_date_idx
ON public.weekly_tasks (user_id, scheduled_date);

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.weekly_tasks TO authenticated;

GRANT ALL ON public.weekly_tasks TO service_role;

ALTER TABLE public.weekly_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own weekly_tasks"
ON public.weekly_tasks
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);