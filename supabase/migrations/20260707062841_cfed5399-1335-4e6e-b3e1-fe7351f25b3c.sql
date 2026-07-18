
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS username TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_unique ON public.profiles (lower(username)) WHERE username IS NOT NULL;

-- Backfill username from display_name / email prefix when empty
UPDATE public.profiles p
SET username = COALESCE(NULLIF(regexp_replace(lower(coalesce(p.display_name, '')), '[^a-z0-9_]+', '', 'g'), ''), 'user_' || substr(p.id::text, 1, 8))
WHERE p.username IS NULL;

-- Update signup trigger to also seed username
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  base_name TEXT;
  candidate TEXT;
  n INT := 0;
BEGIN
  base_name := COALESCE(
    NULLIF(regexp_replace(lower(coalesce(NEW.raw_user_meta_data->>'username','')), '[^a-z0-9_]+', '', 'g'), ''),
    NULLIF(regexp_replace(lower(coalesce(NEW.raw_user_meta_data->>'display_name','')), '[^a-z0-9_]+', '', 'g'), ''),
    NULLIF(regexp_replace(lower(split_part(NEW.email,'@',1)), '[^a-z0-9_]+', '', 'g'), ''),
    'user'
  );
  candidate := base_name;
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(candidate)) LOOP
    n := n + 1;
    candidate := base_name || n::text;
  END LOOP;

  INSERT INTO public.profiles (id, display_name, username, active_year)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email,'@',1)),
    candidate,
    EXTRACT(YEAR FROM now())::int
  );
  RETURN NEW;
END; $$;
