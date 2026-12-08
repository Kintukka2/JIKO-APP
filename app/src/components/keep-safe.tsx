// Linking Apple or Google (decision #53): the "Keep Jiko safe" card on the Jiko tab, and the sheet that brings
// a saved Jiko onto this phone (from onboarding, or when the account picked already has one).
import * as AppleAuthentication from 'expo-apple-authentication';
import { router } from 'expo-router';
import { CircleCheck, ShieldCheck } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { connect, PROVIDER_NAME, type Provider, useLinked, useProviders } from '@/lib/account';
import { feel } from '@/lib/feel';
import { useGame } from '@/lib/store';
import { adoptAccount } from '@/lib/sync';
import { radius, space, usePalette } from '@/theme';

import { Button } from './button';
import { Card } from './card';
import { Sheet } from './sheet';
import { Text } from './text';

const OOPS = 'That didn’t work. Check your connection and try again.';

/** Apple's own button on iOS (its guidelines ask for it), then ours for Google. */
function ProviderButtons({ onPick, busy }: { onPick: (p: Provider) => void; busy: boolean }) {
  const p = usePalette();
  const providers = useProviders();
  return (
    <View style={{ gap: space.sm }}>
      {providers.map((provider) =>
        provider === 'apple' ? (
          <AppleAuthentication.AppleAuthenticationButton
            key={provider}
            buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
            buttonStyle={
              p.scheme === 'dark'
                ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
            }
            cornerRadius={radius.md}
            style={styles.apple}
            onPress={() => !busy && onPick(provider)}
          />
        ) : (
          <Button key={provider} kind="secondary" label="Continue with Google" disabled={busy} onPress={() => onPick(provider)} />
        ),
      )}
    </View>
  );
}

/** Signs in to an account that already has a Jiko and loads it onto this phone. */
export function RestoreSheet({
  open,
  onClose,
  provider,
  replacing,
}: {
  open: boolean;
  onClose: () => void;
  /** Set when we already know which account to use (it was just picked to link). */
  provider?: Provider | null;
  /** The name of the Jiko on this phone that would be replaced, if there is one. */
  replacing?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const load = async (pick: Provider) => {
    setBusy(true);
    setNote(null);
    try {
      if ((await connect(pick, 'signin')) !== 'signed-in') return;
      if (await adoptAccount()) {
        feel.win();
        onClose();
        router.replace('/');
      } else setNote(`There’s no Jiko on that ${PROVIDER_NAME[pick]} account yet.`);
    } catch {
      setNote(OOPS);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onClose={busy ? undefined : onClose} label="Bring back your Jiko">
      <Text variant="title">{provider ? `That ${PROVIDER_NAME[provider]} account has a Jiko already` : 'Welcome back'}</Text>
      <Text variant="body" tone="muted">
        {replacing
          ? `Load it on this phone? ${replacing} here, and everything since, will be replaced.`
          : 'Sign in with the account you saved your Jiko to, and we’ll pick up right where you left off.'}
      </Text>
      {provider ? (
        <Button label="Load that Jiko" onPress={() => load(provider)} disabled={busy} />
      ) : (
        <ProviderButtons onPick={load} busy={busy} />
      )}
      {note && (
        <Text variant="caption" tone="muted" style={{ textAlign: 'center' }}>
          {note}
        </Text>
      )}
      <Button kind="ghost" label={replacing ? `Keep ${replacing}` : 'Not now'} onPress={onClose} disabled={busy} />
    </Sheet>
  );
}

/** On the Jiko tab: link an account, or show which one Jiko is saved to. */
export function KeepSafe() {
  const p = usePalette();
  const name = useGame().profile?.jikoName || 'Jiko';
  const linked = useLinked();
  const [busy, setBusy] = useState(false);
  const [taken, setTaken] = useState<Provider | null>(null);
  const [note, setNote] = useState<string | null>(null);

  if (linked)
    return (
      <Card style={styles.row}>
        <View style={[styles.icon, { backgroundColor: p.hutWall }]}>
          <CircleCheck size={24} color={p.secondary} strokeWidth={2.4} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="label" style={{ fontSize: 16 }}>
            {name} is saved to {PROVIDER_NAME[linked.provider]}
          </Text>
          <Text variant="small" tone="muted">
            {linked.email ? `${linked.email}. ` : ''}Sign in on a new phone to bring {name} along.
          </Text>
        </View>
      </Card>
    );

  const link = async (provider: Provider) => {
    setBusy(true);
    setNote(null);
    try {
      const outcome = await connect(provider, 'link');
      if (outcome === 'linked') feel.win();
      if (outcome === 'taken') setTaken(provider);
    } catch {
      setNote(OOPS);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card style={{ gap: space.md }}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: p.hutWall }]}>
          <ShieldCheck size={24} color={p.primary} strokeWidth={2.3} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="label" style={{ fontSize: 16 }}>
            Keep {name} safe
          </Text>
          <Text variant="small" tone="muted">
            Link an account so {name} and every Brave Day come with you to a new phone.
          </Text>
        </View>
      </View>
      <ProviderButtons onPick={link} busy={busy} />
      {note && (
        <Text variant="caption" tone="muted">
          {note}
        </Text>
      )}
      <RestoreSheet open={!!taken} provider={taken} replacing={name} onClose={() => setTaken(null)} />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  icon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  apple: { height: 52, width: '100%' },
});
