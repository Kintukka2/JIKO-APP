// The Supabase client. The URL and publishable key are public by design: row-level security does the locking.
// Never put the secret (service role) key here or behind EXPO_PUBLIC_; that one stays in .env for scripts.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://dadxjfrfzncezmehtfoo.supabase.co';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY || 'sb_publishable_Iu9BrvmP4-IJZS6KDpdQ_Q_2x_3HSsT';

export const supabase = createClient(URL, KEY, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false, flowType: 'pkce' },
});

// Refresh the session only while the app is in the foreground.
AppState.addEventListener('change', (s) => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));
