// Linking the anonymous account to Apple or Google (decision #53), so Jiko survives a new phone.
// Apple uses the native sheet on iOS; Google goes through the browser on every platform.
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { supabase } from './supabase';

export type Provider = 'apple' | 'google';
export const PROVIDER_NAME: Record<Provider, string> = { apple: 'Apple', google: 'Google' };
/** linked: added to this account. signed-in: switched to the account that already had it. taken: it belongs to another account. */
export type Outcome = 'linked' | 'signed-in' | 'taken' | 'cancelled';

WebBrowser.maybeCompleteAuthSession();

/** Sign in with Apple is offered on iOS, where the App Store requires it alongside Google. */
export function useProviders() {
  const [apple, setApple] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'ios') AppleAuthentication.isAvailableAsync().then(setApple, () => {});
  }, []);
  return (apple ? ['apple', 'google'] : ['google']) as Provider[];
}

/** The Apple or Google identity on the signed-in account, if any. */
export function useLinked() {
  const [linked, setLinked] = useState<{ provider: Provider; email: string | null } | null>(null);
  useEffect(() => {
    const read = (user: { identities?: { provider: string; identity_data?: { email?: string } }[] } | null | undefined) => {
      const id = user?.identities?.find((i) => i.provider === 'apple' || i.provider === 'google');
      setLinked(id ? { provider: id.provider as Provider, email: id.identity_data?.email ?? null } : null);
    };
    supabase.auth.getSession().then(({ data }) => read(data.session?.user));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => read(session?.user));
    return () => data.subscription.unsubscribe();
  }, []);
  return linked;
}

const TAKEN = 'identity_already_exists';

async function apple(mode: 'link' | 'signin'): Promise<Outcome> {
  const nonce = Crypto.randomUUID();
  const hashed = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
  let token: string | null;
  try {
    const cred = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashed,
    });
    token = cred.identityToken;
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return 'cancelled';
    throw e;
  }
  if (!token) throw new Error('Apple sent no token');
  const credentials = { provider: 'apple' as const, token, nonce };
  const { error } = mode === 'link' ? await supabase.auth.linkIdentity(credentials) : await supabase.auth.signInWithIdToken(credentials);
  if (error?.code === TAKEN) return 'taken';
  if (error) throw error;
  return mode === 'link' ? 'linked' : 'signed-in';
}

async function browser(provider: Provider, mode: 'link' | 'signin'): Promise<Outcome> {
  const redirectTo = Linking.createURL('auth-callback');
  const options = { redirectTo, skipBrowserRedirect: true };
  const { data, error } =
    mode === 'link' ? await supabase.auth.linkIdentity({ provider, options }) : await supabase.auth.signInWithOAuth({ provider, options });
  if (error) throw error;
  if (!data.url) throw new Error('No sign-in page');
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return 'cancelled';
  // Supabase puts the code, or the error, in the query or the fragment of the redirect.
  const url = new URL(result.url);
  const params = new URLSearchParams(url.hash.slice(1));
  url.searchParams.forEach((v, k) => params.set(k, v));
  if (params.get('error_code') === TAKEN) return 'taken';
  if (params.get('error')) throw new Error(params.get('error_description') ?? params.get('error')!);
  const code = params.get('code');
  if (!code) throw new Error('No sign-in code');
  const { error: exchange } = await supabase.auth.exchangeCodeForSession(code);
  if (exchange) throw exchange;
  return mode === 'link' ? 'linked' : 'signed-in';
}

/** Adds Apple or Google to the current account ("link"), or switches to the account that has it ("signin"). */
export async function connect(provider: Provider, mode: 'link' | 'signin'): Promise<Outcome> {
  // Linking needs an account to link to: make the anonymous one now if sync hasn't yet (say, offline at onboarding).
  if (mode === 'link' && !(await supabase.auth.getSession()).data.session) {
    const { error } = await supabase.auth.signInAnonymously();
    if (error) throw error;
  }
  return provider === 'apple' && Platform.OS === 'ios' ? apple(mode) : browser(provider, mode);
}
