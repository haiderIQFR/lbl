import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors, goalColors, radius, spacing, typography } from '../theme/theme';
import { isSessionCompleted } from '../utils/programHelpers';

export function ProgramScreen() {
  const { profile, program, history } = useApp();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [openWeek, setOpenWeek] = useState<number | null>(1);

  if (!profile || !program) return null;
  const accentColor = goalColors[profile.goal] ?? colors.primary;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mon programme</Text>
        <Text style={styles.subtitle}>8 semaines · 3 séances par semaine</Text>

        {program.weeks.map((week) => {
          const isOpen = openWeek === week.week;
          const doneCount = week.sessions.filter((s) => isSessionCompleted(s.id, history)).length;

          return (
            <Card key={week.week} style={{ marginTop: spacing.md }}>
              <Pressable
                onPress={() => setOpenWeek(isOpen ? null : week.week)}
                style={styles.weekHeader}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.weekTitle}>
                    Semaine {week.week} {week.isDeload ? '· 🌿' : ''}
                  </Text>
                  <Text style={styles.weekTheme}>{week.theme}</Text>
                </View>
                <Text style={styles.weekCount}>
                  {doneCount}/{week.sessions.length}
                </Text>
              </Pressable>

              {isOpen && (
                <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
                  {week.sessions.map((session) => {
                    const done = isSessionCompleted(session.id, history);
                    return (
                      <Pressable
                        key={session.id}
                        onPress={() => navigation.navigate('SessionPlayer', { sessionId: session.id })}
                        style={[styles.sessionRow, done && { borderColor: accentColor }]}
                      >
                        <View
                          style={[
                            styles.checkCircle,
                            done && { backgroundColor: accentColor, borderColor: accentColor },
                          ]}
                        >
                          {done && <Text style={{ color: colors.background }}>✓</Text>}
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.sessionRowTitle}>Séance {session.sessionNumber}</Text>
                          <Text style={styles.sessionRowFocus}>{session.focus}</Text>
                        </View>
                        <Text style={styles.sessionRowMinutes}>{session.estimatedMinutes} min</Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </Card>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  weekHeader: { flexDirection: 'row', alignItems: 'center' },
  weekTitle: { ...typography.h3, color: colors.text },
  weekTheme: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  weekCount: { ...typography.bodyBold, color: colors.textMuted },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionRowTitle: { ...typography.bodyBold, color: colors.text },
  sessionRowFocus: { ...typography.small, color: colors.textMuted },
  sessionRowMinutes: { ...typography.caption, color: colors.textMuted },
});
