import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';
import { colors, goalColors, spacing, typography } from '../theme/theme';
import { allSessions, computeStreak } from '../utils/programHelpers';

const DIFFICULTY_EMOJI: Record<number, string> = { 1: '😩', 2: '😕', 3: '🙂', 4: '😃', 5: '🤩' };

export function ProgressScreen() {
  const { profile, program, history } = useApp();

  const totalMinutes = useMemo(() => {
    if (!program) return 0;
    const sessions = allSessions(program);
    return history.reduce((sum, h) => {
      const s = sessions.find((sess) => sess.id === h.sessionId);
      return sum + (s?.estimatedMinutes ?? 0);
    }, 0);
  }, [program, history]);

  if (!profile || !program) return null;

  const accentColor = goalColors[profile.goal] ?? colors.primary;
  const streak = computeStreak(history);
  const sortedHistory = [...history].sort(
    (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mes progrès</Text>

        <View style={styles.statsRow}>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: accentColor }]}>{history.length}</Text>
            <Text style={styles.statLabel}>séances{'\n'}complétées</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: accentColor }]}>{totalMinutes}</Text>
            <Text style={styles.statLabel}>minutes{'\n'}d'activité</Text>
          </Card>
          <Card style={styles.statCard}>
            <Text style={[styles.statValue, { color: accentColor }]}>{streak}</Text>
            <Text style={styles.statLabel}>jours{'\n'}de suite</Text>
          </Card>
        </View>

        <Text style={styles.sectionTitle}>Historique</Text>
        {sortedHistory.length === 0 && (
          <Card style={{ marginTop: spacing.sm }}>
            <Text style={{ color: colors.textMuted }}>
              Aucune séance complétée pour l'instant. Lancez-vous !
            </Text>
          </Card>
        )}
        {sortedHistory.map((entry, idx) => (
          <Card key={`${entry.sessionId}-${idx}`} style={styles.historyRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.historyTitle}>
                Semaine {entry.week} · Séance {entry.sessionNumber}
              </Text>
              <Text style={styles.historyDate}>
                {new Date(entry.completedAt).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </Text>
            </View>
            {entry.perceivedDifficulty && (
              <Text style={{ fontSize: 22 }}>{DIFFICULTY_EMOJI[entry.perceivedDifficulty]}</Text>
            )}
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.h1, color: colors.text },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  statCard: { flex: 1, alignItems: 'center' },
  statValue: { ...typography.h1, fontSize: 24 },
  statLabel: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xs },
  sectionTitle: { ...typography.h3, color: colors.text, marginTop: spacing.xl, marginBottom: spacing.sm },
  historyRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  historyTitle: { ...typography.bodyBold, color: colors.text },
  historyDate: { ...typography.small, color: colors.textMuted, marginTop: 2, textTransform: 'capitalize' },
});
