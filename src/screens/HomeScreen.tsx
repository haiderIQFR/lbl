import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../context/AppContext';
import { colors, goalColors, spacing, typography } from '../theme/theme';
import { GOAL_LABELS } from '../utils/programGenerator';
import { bmiCategoryLabel, computeBodyMetrics, fitnessLevelLabel } from '../utils/metrics';
import { computeStreak, findNextSession, programProgress } from '../utils/programHelpers';
import { RootStackParamList } from '../navigation/types';

export function HomeScreen() {
  const { profile, program, history } = useApp();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  if (!profile || !program) return null;

  const metrics = computeBodyMetrics(profile);
  const nextSession = findNextSession(program, history);
  const progress = programProgress(program, history);
  const streak = computeStreak(history);
  const accentColor = goalColors[profile.goal] ?? colors.primary;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.greeting}>Bonjour {profile.firstName} 👋</Text>
        <Text style={styles.subGreeting}>
          {streak > 0
            ? `${streak} jour${streak > 1 ? 's' : ''} de suite, continuez comme ça !`
            : "Prêt·e pour une nouvelle séance ?"}
        </Text>

        {nextSession ? (
          <Card style={{ borderColor: accentColor, marginTop: spacing.lg }}>
            <Text style={[typography.caption, { color: accentColor }]}>PROCHAINE SÉANCE</Text>
            <Text style={styles.sessionTitle}>{nextSession.title}</Text>
            <Text style={styles.sessionFocus}>{nextSession.focus}</Text>
            <Text style={styles.sessionMeta}>
              ⏱ {nextSession.estimatedMinutes} min · {nextSession.main.length} exercices
            </Text>
            <Button
              label="Commencer la séance"
              onPress={() => navigation.navigate('SessionPlayer', { sessionId: nextSession.id })}
              style={{ marginTop: spacing.md }}
            />
          </Card>
        ) : (
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={styles.sessionTitle}>🎉 Programme terminé !</Text>
            <Text style={styles.sessionFocus}>
              Bravo, vous avez terminé les 8 semaines. Rendez-vous dans Profil pour générer un
              nouveau programme.
            </Text>
          </Card>
        )}

        <Card style={{ marginTop: spacing.md }}>
          <Text style={typography.h3}>
            <Text style={{ color: colors.text }}>Progression du programme</Text>
          </Text>
          <View style={{ marginTop: spacing.sm }}>
            <ProgressBar progress={progress} color={accentColor} />
            <Text style={styles.progressLabel}>
              {history.length} / {program.weeks.length * program.weeks[0].sessions.length} séances
              complétées
            </Text>
          </View>
        </Card>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{metrics.bmi}</Text>
            <Text style={styles.statLabel}>IMC{'\n'}{bmiCategoryLabel(metrics.bmiCategory)}</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={styles.statValue}>{metrics.tdee}</Text>
            <Text style={styles.statLabel}>kcal / jour{'\n'}estimées</Text>
          </Card>
        </View>

        <Card style={{ marginTop: spacing.md }}>
          <Text style={typography.bodyBold}>{GOAL_LABELS[profile.goal]}</Text>
          <Text style={styles.progressLabel}>
            Niveau de départ : {fitnessLevelLabel(program.fitnessLevel)}
          </Text>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  greeting: { ...typography.h1, color: colors.text },
  subGreeting: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  sessionTitle: { ...typography.h2, color: colors.text, marginTop: spacing.xs },
  sessionFocus: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  sessionMeta: { ...typography.small, color: colors.textMuted, marginTop: spacing.sm },
  progressLabel: { ...typography.small, color: colors.textMuted, marginTop: spacing.xs },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: { ...typography.h1, color: colors.primary },
  statLabel: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xs },
});
