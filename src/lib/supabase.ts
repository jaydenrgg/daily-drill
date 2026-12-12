import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Profile } from './profile';

/**
 * Accounts are optional. Without these two variables (see .env.example) the app
 * runs fully offline and the account screens are hidden.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const accountsEnabled = supabase !== null;

if (supabase && Platform.OS !== 'web') {
  // Refresh the session only while the app is in the foreground.
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

export type AuthResult = { ok: true; needsConfirmation: boolean } | { ok: false; error: string };

function client(): SupabaseClient {
  if (!supabase) throw new Error('Accounts are not configured.');
  return supabase;
}

/** Create an account. The profile goes in user metadata so it follows the user. */
export async function signUp(
  email: string,
  password: string,
  profile: Pick<Profile, 'name' | 'goal' | 'level'>,
): Promise<AuthResult> {
  const { data, error } = await client().auth.signUp({
    email: email.trim(),
    password,
    options: { data: profile },
  });
  if (error) return { ok: false, error: error.message };
  // With email confirmation on, Supabase returns a user but no session yet.
  return { ok: true, needsConfirmation: data.session === null };
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { error } = await client().auth.signInWithPassword({ email: email.trim(), password });
  if (error) return { ok: false, error: error.message };
  return { ok: true, needsConfirmation: false };
}

export async function signOut(): Promise<void> {
  await client().auth.signOut();
}

/** Keep the account's copy of the profile in step with local edits. */
export async function syncProfile(profile: Pick<Profile, 'name' | 'goal' | 'level'>) {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  if (data.session) await supabase.auth.updateUser({ data: profile });
}
