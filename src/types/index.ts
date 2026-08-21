export type Sex = 'homme' | 'femme';

export type Goal =
  | 'perte_de_poids'
  | 'remise_en_forme'
  | 'endurance'
  | 'renforcement_musculaire'
  | 'bien_etre';

export interface UserProfile {
  firstName: string;
  age: number;
  sex: Sex;
  weightKg: number;
  heightCm: number;
  goal: Goal;
  createdAt: string;
}

export type ExerciseCategory =
  | 'cardio_leger'
  | 'cardio_modere'
  | 'renforcement_haut'
  | 'renforcement_bas'
  | 'renforcement_complet'
  | 'mobilite'
  | 'etirement';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  description: string;
  instructions: string[];
  difficulty: 1 | 2 | 3;
  icon: string;
}

export interface SessionExercise {
  exercise: Exercise;
  workSeconds: number;
  restSeconds: number;
  rounds: number;
}

export interface WorkoutSession {
  id: string;
  week: number;
  sessionNumber: number;
  title: string;
  focus: string;
  warmup: SessionExercise[];
  main: SessionExercise[];
  cooldown: SessionExercise[];
  estimatedMinutes: number;
}

export interface ProgramWeek {
  week: number;
  theme: string;
  sessions: WorkoutSession[];
  isDeload: boolean;
}

export interface FitnessProgram {
  generatedAt: string;
  goal: Goal;
  fitnessLevel: FitnessLevel;
  weeks: ProgramWeek[];
}

export type FitnessLevel = 'debutant_prudent' | 'debutant' | 'debutant_actif';

export interface CompletedSession {
  sessionId: string;
  week: number;
  sessionNumber: number;
  completedAt: string;
  perceivedDifficulty?: 1 | 2 | 3 | 4 | 5;
}

export interface AppState {
  profile: UserProfile | null;
  program: FitnessProgram | null;
  history: CompletedSession[];
}

export interface BodyMetrics {
  bmi: number;
  bmiCategory: 'insuffisance' | 'normal' | 'surpoids' | 'obesite';
  bmr: number;
  tdee: number;
}
