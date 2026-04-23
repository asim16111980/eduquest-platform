-- Auto-create profile trigger for new users
-- Run this in Supabase SQL Editor to automatically create profiles for new users

-- Create the function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    arabic_name,
    stage,
    grade,
    points,
    level,
    created_at
  )
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'arabic_name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'primary',
    1,
    0,
    1,
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Also handle OAuth users by updating the function to work with existing users
-- Run this to create profiles for any users without one
INSERT INTO public.profiles (id, email, full_name, arabic_name, stage, grade, points, level, created_at)
SELECT
  id,
  email,
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)) as full_name,
  COALESCE(raw_user_meta_data->>'full_name', split_part(email, '@', 1)) as arabic_name,
  'primary' as stage,
  1 as grade,
  0 as points,
  1 as level,
  created_at
FROM auth.users
WHERE id NOT IN (SELECT id FROM public.profiles)
ON CONFLICT (id) DO NOTHING;
