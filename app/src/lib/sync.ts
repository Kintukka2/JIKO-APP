// Keeps the device save backed up to Supabase (decision #52). The device is the source of truth and works offline;
// this catches up in the background. The anonymous account is made only once onboarding is done.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';

import { isSave, mirrorOf, needsPush, pickCopy } from './save';
import { getState, replaceState, type State, subscribe } from './store';
import { supabase } from './supabase';

const PUSHED = 'jiko/sync/pushed';
const DEBOUNCE = 2000;
const RETRY = 30_000;

let pushedAt: string | null = null;
let connected = false;
let busy = false;
let timer: ReturnType<typeof setTimeout> | undefined;

/** Signs in (anonymously the first time), then settles which copy of the save wins. */
async function connect() {
  if (connected || !getState().profile) return;
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
  }
  const { data: row, error } = await supabase.from('save').select('state, updated_at').maybeSingle();
  if (error) throw error;
  if (pickCopy(getState(), row && { updatedAt: row.updated_at }) === 'pull' && isSave(row?.state)) {
    replaceState(row.state as State);
    pushedAt = row.state.savedAt;
  }
  connected = true;
}

async function push() {
  const s = getState();
  if (!connected || busy || !s.profile || !needsPush(s.savedAt, pushedAt)) return;
  busy = true;
  try {
    const { error } = await supabase.rpc('push_save', { p_state: s, p_updated_at: s.savedAt, p_mirror: mirrorOf(s) });
    if (error) throw error;
    pushedAt = s.savedAt;
    AsyncStorage.setItem(PUSHED, s.savedAt!).catch(() => {});
  } finally {
    busy = false;
  }
  // Something changed while that was in flight.
  if (needsPush(getState().savedAt, pushedAt)) later(DEBOUNCE);
}

function later(ms: number) {
  clearTimeout(timer);
  timer = setTimeout(() => {
    connect()
      .then(push)
      .catch(() => later(RETRY));
  }, ms);
}

/**
 * After signing in to an account that already had a Jiko: its save replaces this device's.
 * Returns false when that account has no save yet; this device's save is then sent up to it.
 */
export async function adoptAccount() {
  clearTimeout(timer);
  connected = false;
  const { data: row, error } = await supabase.from('save').select('state, updated_at').maybeSingle();
  if (error) throw error;
  connected = true;
  if (isSave(row?.state) && row.state.profile) {
    replaceState(row.state as State);
    pushedAt = row.state.savedAt;
    AsyncStorage.setItem(PUSHED, row.state.savedAt!).catch(() => {});
    return true;
  }
  pushedAt = null;
  later(0);
  return false;
}

let started = false;
export async function startSync() {
  if (started) return;
  started = true;
  pushedAt = await AsyncStorage.getItem(PUSHED).catch(() => null);
  subscribe(() => later(DEBOUNCE));
  // Catch up when the app comes back, and send changes right away when it goes to the background.
  AppState.addEventListener('change', () => later(0));
  later(0);
}
