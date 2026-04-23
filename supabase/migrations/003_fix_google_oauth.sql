-- ============================================
-- Fix Google OAuth Sign-In Issue
-- Run these parts in order in Supabase SQL Editor
-- ============================================

-- ============================================
-- PART 1: Create the auto-create profile function
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, arabic_name, stage, grade, points, level, created_at)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'primary',
    1,
    0,
    1,
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- PART 2: Create the trigger
-- ============================================
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- PART 3: Disable RLS for testing
-- ============================================
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- ============================================
-- PART 4: Create profiles for existing users
-- ============================================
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

-- ============================================
-- Done! Try signing in with Google again
-- ============================================
