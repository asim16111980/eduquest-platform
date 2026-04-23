/**
 * @file Vite environment type declarations
 * @description Type declarations for Vite and environment variables
 * @module vite-env
 */

/// <reference types="vite/client" />

/**
 * Environment variables interface
 */
interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string;
  readonly VITE_SUPABASE_ANON_KEY: string;
}

/**
 * Import meta interface
 */
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
