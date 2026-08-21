import { Exercise, WorkoutSession } from '../types';

export type StepPhase = 'echauffement' | 'principal' | 'retour_au_calme';

export interface SessionStep {
  key: string;
  phase: StepPhase;
  kind: 'work' | 'rest';
  exercise: Exercise;
  nextExercise?: Exercise;
  durationSeconds: number;
  roundIndex: number;
  totalRounds: number;
}

const PHASE_BLOCKS: { phase: StepPhase; field: keyof WorkoutSession }[] = [
  { phase: 'echauffement', field: 'warmup' },
  { phase: 'principal', field: 'main' },
  { phase: 'retour_au_calme', field: 'cooldown' },
];

export function buildSteps(session: WorkoutSession): SessionStep[] {
  const steps: SessionStep[] = [];

  for (const { phase, field } of PHASE_BLOCKS) {
    const block = session[field] as WorkoutSession['warmup'];
    block.forEach((sessionExercise, exIndex) => {
      for (let round = 1; round <= sessionExercise.rounds; round++) {
        steps.push({
          key: `${phase}-${exIndex}-work-${round}`,
          phase,
          kind: 'work',
          exercise: sessionExercise.exercise,
          durationSeconds: sessionExercise.workSeconds,
          roundIndex: round,
          totalRounds: sessionExercise.rounds,
        });

        const isLastRound = round === sessionExercise.rounds;
        const isLastExercise = exIndex === block.length - 1;
        if (sessionExercise.restSeconds > 0 && !(isLastRound && isLastExercise)) {
          const nextExercise = !isLastRound
            ? sessionExercise.exercise
            : block[exIndex + 1]?.exercise;
          steps.push({
            key: `${phase}-${exIndex}-rest-${round}`,
            phase,
            kind: 'rest',
            exercise: sessionExercise.exercise,
            nextExercise,
            durationSeconds: sessionExercise.restSeconds,
            roundIndex: round,
            totalRounds: sessionExercise.rounds,
          });
        }
      }
    });
  }

  return steps;
}

export const PHASE_LABELS: Record<StepPhase, string> = {
  echauffement: 'Échauffement',
  principal: 'Exercice principal',
  retour_au_calme: 'Retour au calme',
};
