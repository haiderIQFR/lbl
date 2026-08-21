import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, goalColors, radius, spacing, typography } from '../theme/theme';
import { findSessionById } from '../utils/programHelpers';
import { buildSteps, PHASE_LABELS, SessionStep } from '../utils/sessionSteps';

type Props = NativeStackScreenProps<RootStackParamList, 'SessionPlayer'>;

export function SessionPlayerScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const { profile, program, completeSession } = useApp();

  const session = useMemo(
    () => (program ? findSessionById(program, sessionId) : null),
    [program, sessionId],
  );
  const steps = useMemo<SessionStep[]>(() => (session ? buildSteps(session) : []), [session]);

  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(steps[0]?.durationSeconds ?? 0);
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState(false);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentStep = steps[stepIndex];
  const accentColor = profile ? goalColors[profile.goal] ?? colors.primary : colors.primary;

  useEffect(() => {
    if (paused || finished || !currentStep) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [paused, finished, stepIndex, currentStep]);

  useEffect(() => {
    if (secondsLeft !== 0 || !currentStep) return;
    const timeout = setTimeout(() => goToNext(), 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft]);

  const goToNext = () => {
    if (stepIndex + 1 < steps.length) {
      const nextIndex = stepIndex + 1;
      setStepIndex(nextIndex);
      setSecondsLeft(steps[nextIndex].durationSeconds);
    } else {
      setFinished(true);
    }
  };

  const goToPrevious = () => {
    if (stepIndex === 0) return;
    const prevIndex = stepIndex - 1;
    setStepIndex(prevIndex);
    setSecondsLeft(steps[prevIndex].durationSeconds);
  };

  const handleFinish = async () => {
    if (!session) return;
    await completeSession({
      sessionId: session.id,
      week: session.week,
      sessionNumber: session.sessionNumber,
      completedAt: new Date().toISOString(),
      perceivedDifficulty: rating ?? undefined,
    });
    navigation.goBack();
  };

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ color: colors.text, padding: spacing.lg }}>Séance introuvable.</Text>
      </SafeAreaView>
    );
  }

  if (finished) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.finishedWrap}>
          <Text style={styles.finishedEmoji}>🎉</Text>
          <Text style={styles.finishedTitle}>Séance terminée !</Text>
          <Text style={styles.finishedSubtitle}>
            Bravo {profile?.firstName}, vous avez complété "{session.title}".
          </Text>

          <Text style={[typography.bodyBold, { color: colors.text, marginTop: spacing.lg }]}>
            Comment vous sentez-vous ?
          </Text>
          <View style={styles.ratingRow}>
            {([1, 2, 3, 4, 5] as const).map((r) => (
              <Pressable key={r} onPress={() => setRating(r)} style={styles.ratingItem}>
                <Text style={{ fontSize: 28, opacity: rating === r ? 1 : 0.4 }}>
                  {['😩', '😕', '🙂', '😃', '🤩'][r - 1]}
                </Text>
              </Pressable>
            ))}
          </View>

          <Button label="Retour à l'accueil" onPress={handleFinish} style={{ marginTop: spacing.xl, width: '100%' }} />
        </View>
      </SafeAreaView>
    );
  }

  const isRest = currentStep.kind === 'rest';
  const overallProgress = (stepIndex + (1 - secondsLeft / currentStep.durationSeconds)) / steps.length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.closeButton}>✕</Text>
        </Pressable>
        <Text style={styles.phaseLabel}>{PHASE_LABELS[currentStep.phase]}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ProgressBar progress={overallProgress} color={accentColor} />

      <View style={styles.body}>
        {isRest ? (
          <>
            <Text style={styles.restLabel}>Récupération</Text>
            <Text style={styles.timer}>{secondsLeft}s</Text>
            {currentStep.nextExercise && (
              <Text style={styles.nextUp}>
                Ensuite : {currentStep.nextExercise.icon} {currentStep.nextExercise.name}
              </Text>
            )}
          </>
        ) : (
          <>
            <Text style={styles.exerciseIcon}>{currentStep.exercise.icon}</Text>
            <Text style={styles.exerciseName}>{currentStep.exercise.name}</Text>
            {currentStep.totalRounds > 1 && (
              <Text style={styles.roundLabel}>
                Série {currentStep.roundIndex} / {currentStep.totalRounds}
              </Text>
            )}
            <Text style={[styles.timer, { color: accentColor }]}>{secondsLeft}s</Text>
            <View style={styles.instructions}>
              {currentStep.exercise.instructions.map((line, idx) => (
                <Text key={idx} style={styles.instructionLine}>
                  • {line}
                </Text>
              ))}
            </View>
          </>
        )}
      </View>

      <View style={styles.controls}>
        <Pressable onPress={goToPrevious} style={styles.controlButton} disabled={stepIndex === 0}>
          <Text style={[styles.controlText, stepIndex === 0 && { opacity: 0.3 }]}>⏮</Text>
        </Pressable>
        <Pressable
          onPress={() => setPaused((p) => !p)}
          style={[styles.playButton, { backgroundColor: accentColor }]}
        >
          <Text style={styles.playText}>{paused ? '▶' : '⏸'}</Text>
        </Pressable>
        <Pressable onPress={goToNext} style={styles.controlButton}>
          <Text style={styles.controlText}>⏭</Text>
        </Pressable>
      </View>
      <Text style={styles.stepCounter}>
        Étape {stepIndex + 1} / {steps.length}
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  closeButton: { color: colors.textMuted, fontSize: 20 },
  phaseLabel: { ...typography.bodyBold, color: colors.text },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.lg },
  restLabel: { ...typography.h2, color: colors.secondary },
  exerciseIcon: { fontSize: 56 },
  exerciseName: { ...typography.h1, color: colors.text, textAlign: 'center', marginTop: spacing.sm },
  roundLabel: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  timer: { fontSize: 64, fontWeight: '800', color: colors.text, marginVertical: spacing.lg },
  nextUp: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm, textAlign: 'center' },
  instructions: { gap: spacing.xs, marginTop: spacing.md },
  instructionLine: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xl, marginBottom: spacing.sm },
  controlButton: { padding: spacing.md },
  controlText: { fontSize: 24, color: colors.text },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playText: { fontSize: 28, color: colors.background },
  stepCounter: { ...typography.small, color: colors.textMuted, textAlign: 'center', marginBottom: spacing.lg },
  finishedWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  finishedEmoji: { fontSize: 64 },
  finishedTitle: { ...typography.h1, color: colors.text, marginTop: spacing.md, textAlign: 'center' },
  finishedSubtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm, textAlign: 'center' },
  ratingRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  ratingItem: { padding: spacing.xs },
});
