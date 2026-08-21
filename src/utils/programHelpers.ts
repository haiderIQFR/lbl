import { CompletedSession, FitnessProgram, WorkoutSession } from '../types';

export function allSessions(program: FitnessProgram): WorkoutSession[] {
  return program.weeks.flatMap((w) => w.sessions);
}

export function isSessionCompleted(sessionId: string, history: CompletedSession[]): boolean {
  return history.some((h) => h.sessionId === sessionId);
}

export function findNextSession(
  program: FitnessProgram,
  history: CompletedSession[],
): WorkoutSession | null {
  const sessions = allSessions(program);
  return sessions.find((s) => !isSessionCompleted(s.id, history)) ?? null;
}

export function findSessionById(program: FitnessProgram, sessionId: string): WorkoutSession | null {
  return allSessions(program).find((s) => s.id === sessionId) ?? null;
}

export function computeStreak(history: CompletedSession[]): number {
  if (history.length === 0) return 0;
  const dates = history
    .map((h) => new Date(h.completedAt))
    .sort((a, b) => b.getTime() - a.getTime());

  let streak = 0;
  let cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  const dayKeys = new Set(
    dates.map((d) => {
      const clone = new Date(d);
      clone.setHours(0, 0, 0, 0);
      return clone.getTime();
    }),
  );

  // Autorise de démarrer le streak hier si rien n'a encore été fait aujourd'hui
  if (!dayKeys.has(cursor.getTime())) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (dayKeys.has(cursor.getTime())) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function programProgress(program: FitnessProgram, history: CompletedSession[]): number {
  const total = allSessions(program).length;
  if (total === 0) return 0;
  const done = history.length;
  return Math.min(1, done / total);
}
