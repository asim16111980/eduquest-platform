# EduQuest - Egyptian K-12 Educational Gaming Platform

A comprehensive educational gaming platform built for Egyptian students, featuring gamified learning across 6 subjects with multiple game types, real-time progress tracking, and an admin dashboard.

## 🎯 Features

### Student Experience
- **6 Subject Areas**: Mathematics, Science, Arabic, English, History, Geography
- **6 Game Types**: Multiple Choice, Card Match, Fill Grid, Image to Text, Text to Image, Ordering
- **Gamification System**: Points, levels (6 tiers), 12 achievement badges
- **Progress Tracking**: Real-time statistics, charts, and leaderboards
- **Profile Management**: Editable personal info, security settings, statistics

### Admin Dashboard
- **Overview**: Stats, user growth charts, subject distribution
- **User Management**: Search, filter, CRUD operations, bulk actions
- **Games Management**: Create/edit games with question editor
- **Content Management**: Subjects, badges, announcements
- **Analytics**: Performance metrics, usage heatmaps, improvement insights

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand with persistence
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Backend**: Supabase (Auth + Database)
- **Routing**: React Router v6

## 📦 Setup

### Prerequisites
- Node.js 18+ and npm
- Supabase account

### Installation

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd eduquest
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env.local
   ```
   
   Edit `.env.local` with your Supabase credentials:
   - `VITE_SUPABASE_URL` - Your Supabase project URL
   - `VITE_SUPABASE_ANON_KEY` - Your anonymous/public key

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Build for production**
   ```bash
   npm run build
   ```

## 📁 Project Structure

```
src/
├── components/
│   ├── dashboard/      # Dashboard sections (sidebar, stats, etc.)
│   ├── games/          # 6 game type components
│   ├── profile/        # Profile sections
│   ├── forms/          # Form components (FormField, PasswordInput)
│   ├── layout/         # AuthLayout, etc.
│   └── ui/             # Button, Badge, Spinner
├── hooks/
│   ├── useAuth.ts      # Authentication hook
│   ├── useToast.ts     # Toast notifications
│   └── useGameTimer.ts # Game timer with visibility handling
├── lib/
│   ├── constants.ts    # App constants (stages, subjects, routes)
│   ├── validationSchemas.ts # Zod schemas with Arabic messages
│   ├── gameService.ts  # Supabase game data service
│   └── supabase.ts     # Supabase client
├── pages/
│   ├── Admin/          # Admin dashboard (5 sub-pages)
│   ├── Dashboard/      # Student dashboard
│   ├── Games/          # Games list with filters
│   ├── Play/           # Game player page
│   ├── Leaderboard/    # Leaderboard with tabs
│   ├── Profile/        # User profile
│   └── Auth/           # Login, Register, ForgotPassword
├── routes/
│   ├── AppRouter.tsx   # Main router
│   ├── ProtectedRoute.tsx
│   └── PublicRoute.tsx
├── store/
│   ├── authStore.ts    # Auth state
│   ├── gamificationStore.ts # Points, levels, badges
│   ├── gameSessionStore.ts  # Active game session
│   ├── gamesListStore.ts    # Games list filters
│   └── uiStore.ts      # UI state
└── types/
    ├── auth.types.ts
    ├── game.types.ts
    └── user.types.ts
```

## 🎮 Game Types

1. **MultipleChoice**: 4-option cards with immediate feedback
2. **CardMatch**: Memory matching game (4x4 or 6x4 grid)
3. **FillGrid**: Crossword-style with RTL support and hints
4. **ImageToText**: Show image, type the answer
5. **TextToImage**: Show text, select matching image
6. **Ordering**: Drag-and-drop or arrow-based ordering

## 📊 Gamification

### Points System
- Easy game: +10 points
- Medium game: +20 points
- Hard game: +35 points
- Perfect score bonus: +15 points
- Daily login: +5 points
- 7-day streak: +50 points

### Level Tiers
1. مبتدئ (Beginner): 0-99 points
2. متعلم (Learner): 100-249 points
3. متقدم (Advanced): 250-499 points
4. محترف (Professional): 500-999 points
5. خبير (Expert): 1000-1999 points
6. أسطورة (Legend): 2000+ points

### Badges (12 total)
- أول لعبة (First Game)
- النجم الذهبي (Golden Star) - 5 perfect games
- المثابر (Persistent) - 7-day streak
- متعدد المواهب (Multi-talented) - All 6 subjects
- And 8 more subject-specific badges

## 🔒 Security

- Role-based access control (admin routes)
- Supabase Row Level Security (RLS) policies
- Input sanitization for user content
- Environment variables for secrets
- Rate limiting on authentication
- XSS prevention (no unsafe innerHTML)

## 📝 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 5173) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run lint` | Run ESLint |

## 🌍 Localization

- Full Arabic RTL support
- All error messages in Arabic
- Arabic/English name fields
- Egyptian educational system stages

## 📄 License

MIT
