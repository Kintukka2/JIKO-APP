// Onboarding, about 90 seconds to the first Spark (spec §13).
// ponytail: the soft Premium mention (step 6) waits for purchases in M5; there is nothing to buy yet.
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Choice } from '@/components/choice';
import { Jiko } from '@/components/jiko';
import { Text } from '@/components/text';
import type { Budget, Place, Stat } from '@/lib/spark';
import { startJourney } from '@/lib/store';
import { radius, space, type, usePalette } from '@/theme';

const STATS: { value: Stat; label: string }[] = [
  { value: 'courage', label: 'Courage' },
  { value: 'curiosity', label: 'Curiosity' },
  { value: 'connection', label: 'Connection' },
  { value: 'body', label: 'Body' },
  { value: 'mind', label: 'Mind' },
];
const PLACES: { value: Place; label: string }[] = [
  { value: 'city', label: 'Big city' },
  { value: 'town', label: 'Town' },
  { value: 'countryside', label: 'Countryside' },
];
const BUDGETS: { value: Budget; label: string }[] = [
  { value: 'free', label: 'Free only' },
  { value: 'some', label: 'A little' },
  { value: 'flexible', label: 'Flexible' },
];

export default function Onboarding() {
  const p = usePalette();
  const [step, setStep] = useState(0);
  const [stats, setStats] = useState<Stat[]>([]);
  const [setting, setSetting] = useState<Place | null>(null);
  const [budget, setBudget] = useState<Budget | null>(null);
  const [name, setName] = useState('');
  const next = () => setStep((s) => s + 1);

  const toggleStat = (s: Stat) => setStats((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s].slice(-2)));

  const finish = () => {
    startJourney({ jikoName: name.trim(), stats, setting: setting!, budget: budget!, createdAt: new Date().toISOString() });
    router.replace('/spark?first=1');
  };

  const steps = [
    {
      title: 'Someone’s sleeping here…',
      body: 'A tiny snow monkey, curled up in the snow. Tap to say hello.',
      action: <Button label="Say hello" onPress={next} />,
    },
    {
      title: 'What would you love more of?',
      body: 'Pick up to two.',
      control: <Choice label="Stats" options={STATS} selected={stats} onToggle={toggleStat} />,
      action: <Button label="Next" onPress={next} disabled={!stats.length} />,
    },
    {
      title: 'Where do you live?',
      body: 'So every quest fits where you are.',
      control: <Choice label="Setting" options={PLACES} selected={setting ? [setting] : []} onToggle={setSetting} />,
      action: <Button label="Next" onPress={next} disabled={!setting} />,
    },
    {
      title: 'How much can a quest cost?',
      body: 'Plenty of adventures are free.',
      control: <Choice label="Budget" options={BUDGETS} selected={budget ? [budget] : []} onToggle={setBudget} />,
      action: <Button label="Next" onPress={next} disabled={!budget} />,
    },
    {
      art: 'snowdrop' as const,
      title: 'They’re awake! What’s their name?',
      body: 'Your snow monkey will grow as you get braver.',
      control: (
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Jiko"
          placeholderTextColor={p.muted}
          maxLength={20}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={() => name.trim() && finish()}
          accessibilityLabel="Your snow monkey's name"
          style={[type.title, styles.input, { color: p.ink, borderColor: p.line, backgroundColor: p.surface }]}
        />
      ),
      action: <Button label="Meet your first Spark" onPress={finish} disabled={!name.trim()} />,
    },
  ];
  const s = steps[step];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: p.bg }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          <View style={[styles.snow, { backgroundColor: p.hutWall }]}>
            <View style={[styles.ground, { backgroundColor: p.surface }]} />
            {/* Asleep through the questions, awake for naming */}
            <Jiko stage={s.art ?? 'asleep'} size={190} label="Your snow monkey" onPress={step === 0 ? next : undefined} />
          </View>
          <View style={styles.dots} accessibilityLabel={`Step ${step + 1} of ${steps.length}`}>
            {steps.map((_, i) => (
              <View key={i} style={[styles.dot, { backgroundColor: i <= step ? p.primary : p.line }]} />
            ))}
          </View>
          <Text variant="display" accessibilityRole="header">
            {s.title}
          </Text>
          <Text tone="muted">{s.body}</Text>
          {s.control}
          <View style={styles.action}>{s.action}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.lg, gap: space.md, flexGrow: 1, maxWidth: 560, width: '100%', alignSelf: 'center' },
  snow: { borderRadius: radius.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end', height: 260 },
  ground: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, borderTopLeftRadius: 200, borderTopRightRadius: 200 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  input: { borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm },
  action: { marginTop: 'auto', paddingTop: space.md },
});
