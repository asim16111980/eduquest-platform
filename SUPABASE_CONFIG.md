# Supabase Configuration Guide

## Authentication Setup (PKCE Flow)

This project uses **PKCE (Proof Key for Code Exchange)** flow for authentication, which is more secure and prevents cookie stripping issues in Chrome.

### Supabase Dashboard Configuration

Go to **Supabase Dashboard** → **Authentication** → **URL Configuration** and configure:

#### 1. Site URL
```
http://localhost:5173           # Development
https://your-production-domain.com  # Production
```

#### 2. Redirect URLs (Allow List)
Add the following URLs to prevent Chrome from stripping cookies:

```
http://localhost:5173/auth/callback
http://localhost:3000/auth/callback
http://localhost:3001/auth/callback
http://localhost:3002/auth/callback
https://your-production-domain.com/auth/callback
```

> **Important**: Chrome may block navigation if it detects Supabase as an "intermediary" without direct user interaction. Adding all possible redirect URLs prevents this.

#### 3. OAuth Providers (Google, etc.)

For each OAuth provider:

1. Go to **Authentication** → **Providers** → Enable provider
2. Configure the redirect URI in the provider's console:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
3. Add your app's callback URL in the provider's console:
   ```
   http://localhost:5173/auth/callback  # Development
   https://your-domain.com/auth/callback  # Production
   ```

## Client Configuration

The Supabase client is configured in `src/lib/supabase.ts` with PKCE:

```typescript
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    flowType: 'pkce',              // ✅ PKCE instead of implicit
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storage: window.localStorage,
    storageKey: 'eduquest_auth',
  },
});
```

## Troubleshooting

### Chrome Cookie Stripping

If you see warnings about "intermediary" in navigation chain:

1. Verify all redirect URLs are added in Supabase Dashboard
2. Ensure `flowType: 'pkce'` is set in the client
3. Check that the callback URL matches exactly (including port)

### Session Not Persisting

1. Check browser console for errors
2. Verify `localStorage` is accessible
3. Ensure RLS policies allow profile access

### OAuth Callback Fails

1. Check provider credentials in Supabase Dashboard
2. Verify redirect URIs match exactly
3. Check browser console for CORS errors

## Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

Optional:
- `VITE_APP_URL` - Your app's URL (for OAuth redirects)
