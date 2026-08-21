import { EXERCISES } from '../data/exercises';
import {
  Exercise,
  FitnessLevel,
  FitnessProgram,
  Goal,
  ProgramWeek,
  SessionExercise,
  UserProfile,
  WorkoutSession,
} from '../types';

const TOTAL_WEEKS = 8;
const SESSIONS_PER_WEEK = 3;
const DELOAD_WEEKS = [4, 8];

const pool = (...ids: string[]): Exercise[] => ids.map((id) => EXERCISES[id]);

const POOLS = {
  cardio_leger: pool('marche_sur_place', 'talons_fesses', 'marche_rapide'),
  cardio_modere: pool('pas_chasses', 'jumping_jack_doux', 'montees_genoux'),
  renforcement_bas: pool('squat_chaise', 'squat_corps', 'fentes_avant'),
  renforcement_haut: pool('pompes_mur', 'pompes_genoux'),
  renforcement_complet: pool('gainage_genoux', 'gainage_planche', 'superman'),
  mobilite: pool('rotations_epaules', 'cercles_bassin', 'respiration_profonde'),
  etirement: pool('etirement_mollets', 'etirement_dos', 'etirement_ischios'),
};

interface LevelParams {
  difficultyCap: 1 | 2 | 3;
  baseWorkSeconds: number;
  baseRestSeconds: number;
  baseRounds: number;
  maxRounds: number;
  mainExerciseCount: number;
}

const LEVEL_PARAMS: Record<FitnessLevel, LevelParams> = {
  debutant_prudent: {
    difficultyCap: 1,
    baseWorkSeconds: 20,
    baseRestSeconds: 30,
    baseRounds: 1,
    maxRounds: 2,
    mainExerciseCount: 3,
  },
  debutant: {
    difficultyCap: 2,
    baseWorkSeconds: 25,
    baseRestSeconds: 20,
    baseRounds: 1,
    maxRounds: 3,
    mainExerciseCount: 4,
  },
  debutant_actif: {
    difficultyCap: 3,
    baseWorkSeconds: 30,
    baseRestSeconds: 15,
    baseRounds: 2,
    maxRounds: 3,
    mainExerciseCount: 4,
  },
};

// Poids (importance relative) de chaque catégorie dans le bloc principal, selon l'objectif
const GOAL_MAIN_WEIGHTS: Record<Goal, Partial<Record<keyof typeof POOLS, number>>> = {
  perte_de_poids: { cardio_modere: 2, cardio_leger: 1, renforcement_complet: 1 },
  endurance: { cardio_modere: 2, cardio_leger: 2 },
  renforcement_musculaire: { renforcement_haut: 2, renforcement_bas: 2, renforcement_complet: 1 },
  bien_etre: { mobilite: 1, cardio_leger: 1, renforcement_bas: 1 },
  remise_en_forme: {
    cardio_leger: 1,
    cardio_modere: 1,
    renforcement_haut: 1,
    renforcement_bas: 1,
    renforcement_complet: 1,
  },
};

const GOAL_LABELS: Record<Goal, string> = {
  perte_de_poids: 'Perte de poids',
  remise_en_forme: 'Remise en forme générale',
  endurance: "Amélioration de l'endurance",
  renforcement_musculaire: 'Renforcement musculaire',
  bien_etre: 'Bien-être et souplesse',
};

function filterByDifficulty(exercises: Exercise[], cap: number): Exercise[] {
  const filtered = exercises.filter((e) => e.difficulty <= cap);
  return filtered.length > 0 ? filtered : exercises.filter((e) => e.difficulty === 1);
}

function pickCyclic<T>(items: T[], offset: number, count: number): T[] {
  if (items.length === 0) return [];
  const result: T[] = [];
  for (let i = 0; i < count; i++) {
    result.push(items[(offset + i) % items.length]);
  }
  return result;
}

function buildExpandedMainPool(goal: Goal, cap: number): Exercise[] {
  const weights = GOAL_MAIN_WEIGHTS[goal];
  const expanded: Exercise[] = [];
  (Object.keys(weights) as (keyof typeof POOLS)[]).forEach((category) => {
    const weight = weights[category] ?? 1;
    const exercises = filterByDifficulty(POOLS[category], cap);
    for (let i = 0; i < weight; i++) {
      expanded.push(...exercises);
    }
  });
  return expanded;
}

function toSessionExercise(exercise: Exercise, workSeconds: number, restSeconds: number, rounds: number): SessionExercise {
  return { exercise, workSeconds, restSeconds, rounds };
}

function estimateMinutes(session: Omit<WorkoutSession, 'estimatedMinutes'>): number {
  const blocks = [...session.warmup, ...session.main, ...session.cooldown];
  const totalSeconds = blocks.reduce(
    (sum, b) => sum + b.rounds * (b.workSeconds + b.restSeconds),
    0,
  );
  return Math.max(10, Math.round(totalSeconds / 60));
}

function buildSession(
  week: number,
  sessionNumber: number,
  profile: UserProfile,
  params: LevelParams,
  workSeconds: number,
  restSeconds: number,
  rounds: number,
): WorkoutSession {
  const cap = params.difficultyCap;
  const globalOffset = (week - 1) * SESSIONS_PER_WEEK + (sessionNumber - 1);

  const warmupPool = [
    ...filterByDifficulty(POOLS.mobilite, cap),
    ...filterByDifficulty(POOLS.cardio_leger, cap),
  ];
  const warmupExercises = pickCyclic(warmupPool, globalOffset, 3);
  const warmup = warmupExercises.map((e) => toSessionExercise(e, 25, 10, 1));

  const mainPool = buildExpandedMainPool(profile.goal, cap);
  const mainExercisesRaw = pickCyclic(mainPool, globalOffset * 2, params.mainExerciseCount);
  // Évite les doublons dans une même séance
  const seen = new Set<string>();
  const mainExercises: Exercise[] = [];
  for (const ex of mainExercisesRaw) {
    if (!seen.has(ex.id)) {
      seen.add(ex.id);
      mainExercises.push(ex);
    }
  }
  if (mainExercises.length === 0) mainExercises.push(mainPool[0]);
  const main = mainExercises.map((e) => toSessionExercise(e, workSeconds, restSeconds, rounds));

  const cooldownPool = filterByDifficulty(POOLS.etirement, cap);
  const cooldownExercises = pickCyclic(cooldownPool, globalOffset, 2);
  cooldownExercises.push(EXERCISES.respiration_profonde);
  const cooldown = cooldownExercises.map((e) => toSessionExercise(e, 30, 10, 1));

  const focusLabels: Record<number, string> = {
    1: 'Cardio doux et activation',
    2: 'Renforcement et posture',
    3: 'Endurance et respiration',
  };

  const sessionBase = {
    id: `w${week}s${sessionNumber}`,
    week,
    sessionNumber,
    title: `Semaine ${week} · Séance ${sessionNumber}`,
    focus: focusLabels[sessionNumber] ?? GOAL_LABELS[profile.goal],
    warmup,
    main,
    cooldown,
  };

  return { ...sessionBase, estimatedMinutes: estimateMinutes(sessionBase) };
}

function weekTheme(week: number, isDeload: boolean): string {
  if (isDeload) return 'Semaine de consolidation — on ancre les bonnes habitudes';
  if (week === 1) return 'Semaine 1 — En douceur, on (re)découvre le mouvement';
  if (week <= 3) return `Semaine ${week} — On construit la régularité`;
  if (week <= 6) return `Semaine ${week} — On augmente progressivement l'intensité`;
  return `Semaine ${week} — On consolide les acquis`;
}

export function generateProgram(
  profile: UserProfile,
  fitnessLevel: FitnessLevel,
): FitnessProgram {
  const params = LEVEL_PARAMS[fitnessLevel];
  const weeks: ProgramWeek[] = [];

  let currentWork = params.baseWorkSeconds;
  let currentRounds = params.baseRounds;
  const workCap = params.baseWorkSeconds + 20;

  for (let week = 1; week <= TOTAL_WEEKS; week++) {
    const isDeload = DELOAD_WEEKS.includes(week);

    if (week > 1 && !isDeload && !DELOAD_WEEKS.includes(week - 1)) {
      currentWork = Math.min(workCap, currentWork + 3);
    }
    if (week > 1 && week % 2 === 1 && !isDeload) {
      currentRounds = Math.min(params.maxRounds, currentRounds + 1);
    }

    const restSeconds = Math.max(10, params.baseRestSeconds - Math.floor((week - 1) * 1.5));

    const sessions: WorkoutSession[] = [];
    for (let s = 1; s <= SESSIONS_PER_WEEK; s++) {
      sessions.push(
        buildSession(week, s, profile, params, currentWork, restSeconds, currentRounds),
      );
    }

    weeks.push({ week, theme: weekTheme(week, isDeload), sessions, isDeload });
  }

  return {
    generatedAt: new Date().toISOString(),
    goal: profile.goal,
    fitnessLevel,
    weeks,
  };
}

export { GOAL_LABELS };
