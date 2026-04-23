-- EduQuest Initial Schema
-- Egyptian K-12 Educational Gaming Platform
-- Migration 001: Core tables and RLS policies

-- ============================================
-- ENUMS
-- ============================================

CREATE TYPE user_stage AS ENUM ('primary', 'preparatory', 'secondary');
CREATE TYPE game_difficulty AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE game_type AS ENUM ('ImageToText', 'CardMatch', 'TextToImage', 'FillGrid', 'MultipleChoice', 'Ordering');
CREATE TYPE subject_type AS ENUM ('math', 'arabic', 'science', 'english', 'geography', 'history');
CREATE TYPE badge_category AS ENUM ('achievement', 'streak', 'subject', 'social', 'special');
CREATE TYPE badge_rarity AS ENUM ('common', 'uncommon', 'rare', 'epic', 'legendary');

-- ============================================
-- PROFILES TABLE
-- ============================================

CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    arabic_name TEXT NOT NULL,
    stage user_stage NOT NULL DEFAULT 'primary',
    grade INTEGER NOT NULL CHECK (grade BETWEEN 1 AND 12),
    avatar_url TEXT,
    points INTEGER NOT NULL DEFAULT 0,
    level INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX idx_profiles_stage_grade ON profiles(stage, grade);
CREATE INDEX idx_profiles_points ON profiles(points DESC);
CREATE INDEX idx_profiles_email ON profiles(email);

-- ============================================
-- GAMES TABLE
-- ============================================

CREATE TABLE games (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    arabic_title TEXT NOT NULL,
    description TEXT NOT NULL,
    arabic_description TEXT NOT NULL,
    subject subject_type NOT NULL,
    stage user_stage NOT NULL,
    grade INTEGER NOT NULL CHECK (grade BETWEEN 1 AND 12),
    game_type game_type NOT NULL,
    difficulty game_difficulty NOT NULL,
    points_reward INTEGER NOT NULL DEFAULT 10,
    time_limit INTEGER NOT NULL DEFAULT 0, -- 0 = no limit
    thumbnail_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    play_count INTEGER NOT NULL DEFAULT 0,
    average_score DECIMAL(5,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for filtering
CREATE INDEX idx_games_subject ON games(subject);
CREATE INDEX idx_games_stage ON games(stage);
CREATE INDEX idx_games_grade ON games(grade);
CREATE INDEX idx_games_difficulty ON games(difficulty);
CREATE INDEX idx_games_active ON games(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_games_subject_stage_grade ON games(subject, stage, grade);

-- ============================================
-- QUESTIONS TABLE
-- ============================================

CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    text TEXT NOT NULL,
    arabic_text TEXT,
    options JSONB,
    correct_answer TEXT NOT NULL,
    image_url TEXT,
    points INTEGER NOT NULL DEFAULT 10,
    hint TEXT,
    arabic_hint TEXT,
    order_index INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for game questions
CREATE INDEX idx_questions_game_id ON questions(game_id, order_index);

-- ============================================
-- USER GAME SESSIONS TABLE
-- ============================================

CREATE TABLE user_game_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    game_id UUID NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    score INTEGER NOT NULL,
    max_score INTEGER NOT NULL,
    time_taken INTEGER NOT NULL DEFAULT 0,
    correct_answers INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for user history and leaderboards
CREATE INDEX idx_sessions_user_id ON user_game_sessions(user_id, completed_at DESC);
CREATE INDEX idx_sessions_game_id ON user_game_sessions(game_id, score DESC);
CREATE INDEX idx_sessions_score ON user_game_sessions(score DESC);

-- ============================================
-- BADGES TABLE
-- ============================================

CREATE TABLE badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    arabic_name TEXT NOT NULL,
    description TEXT NOT NULL,
    arabic_description TEXT NOT NULL,
    icon_url TEXT NOT NULL,
    color TEXT NOT NULL,
    criteria TEXT NOT NULL,
    arabic_criteria TEXT NOT NULL,
    category badge_category NOT NULL,
    rarity badge_rarity NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for active badges
CREATE INDEX idx_badges_category ON badges(category);
CREATE INDEX idx_badges_rarity ON badges(rarity);

-- ============================================
-- USER BADGES TABLE
-- ============================================

CREATE TABLE user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
    earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    context TEXT,
    UNIQUE(user_id, badge_id)
);

-- Index for user badges
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id, earned_at DESC);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- ============================================
-- PROFILES POLICIES
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Users can insert their own profile (on signup)
CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    WITH CHECK (auth.uid() = id);

-- ============================================
-- GAMES POLICIES
-- ============================================

-- Anyone can view active games
CREATE POLICY "Anyone can view active games"
    ON games FOR SELECT
    USING (is_active = TRUE);

-- Only admins can modify games (requires admin role)
-- TODO: Add admin role check when roles are implemented

-- ============================================
-- QUESTIONS POLICIES
-- ============================================

-- Anyone can view questions for active games
CREATE POLICY "View questions for active games"
    ON questions FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM games
            WHERE games.id = questions.game_id
            AND games.is_active = TRUE
        )
    );

-- ============================================
-- USER GAME SESSIONS POLICIES
-- ============================================

-- Users can view their own sessions
CREATE POLICY "Users can view own sessions"
    ON user_game_sessions FOR SELECT
    USING (user_id = auth.uid());

-- Users can insert their own sessions
CREATE POLICY "Users can insert own sessions"
    ON user_game_sessions FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- ============================================
-- BADGES POLICIES
-- ============================================

-- Anyone can view active badges
CREATE POLICY "Anyone can view active badges"
    ON badges FOR SELECT
    USING (is_active = TRUE);

-- ============================================
-- USER BADGES POLICIES
-- ============================================

-- Users can view their own badges
CREATE POLICY "Users can view own badges"
    ON user_badges FOR SELECT
    USING (user_id = auth.uid());

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_games_updated_at
    BEFORE UPDATE ON games
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, full_name, arabic_name, stage, grade, points, level)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'arabic_name', ''),
        (NEW.raw_user_meta_data->>'stage')::user_stage,
        COALESCE((NEW.raw_user_meta_data->>'grade')::integer, 1),
        0,
        1
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION handle_new_user();

-- Function to update game play count
CREATE OR REPLACE FUNCTION update_game_play_count()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE games
    SET play_count = play_count + 1
    WHERE id = NEW.game_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update play count on session creation
CREATE TRIGGER on_game_session_created
    AFTER INSERT ON user_game_sessions
    FOR EACH ROW
    EXECUTE FUNCTION update_game_play_count();

-- ============================================
-- SEED DATA (Optional)
-- ============================================

-- Sample badges
INSERT INTO badges (name, arabic_name, description, arabic_description, icon_url, color, criteria, arabic_criteria, category, rarity) VALUES
    ('First Game', 'أول لعبة', 'Complete your first game', 'أكمل أول لعبة لك', '🎮', '#4F46E5', 'Play any game', 'العب أي لعبة', 'achievement', 'common'),
    ('Math Master', 'خبير الرياضيات', 'Score 100% in a math game', 'احصل على 100% في لعبة رياضيات', '📐', '#3B82F6', 'Perfect math score', 'درجة كاملة في الرياضيات', 'subject', 'uncommon'),
    ('Week Streak', 'أسبوع متواصل', 'Play for 7 consecutive days', 'العب لمدة 7 أيام متتالية', '🔥', '#F97316', '7 day streak', '7 أيام متتالية', 'streak', 'rare'),
    ('Top Player', 'لاعب متصدر', 'Reach the top 10 leaderboard', 'صل إلى المراكز العشرة الأولى', '🏆', '#EAB308', 'Top 10 ranking', 'المراكز العشرة الأولى', 'achievement', 'epic');
