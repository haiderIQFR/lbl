import { BodyMetrics, FitnessLevel, UserProfile } from '../types';

export function computeBodyMetrics(profile: UserProfile): BodyMetrics {
  const heightM = profile.heightCm / 100;
  const bmi = profile.weightKg / (heightM * heightM);

  let bmiCategory: BodyMetrics['bmiCategory'];
  if (bmi < 18.5) bmiCategory = 'insuffisance';
  else if (bmi < 25) bmiCategory = 'normal';
  else if (bmi < 30) bmiCategory = 'surpoids';
  else bmiCategory = 'obesite';

  // Formule de Mifflin-St Jeor
  const bmrBase = 10 * profile.weightKg + 6.25 * profile.heightCm - 5 * profile.age;
  const bmr = profile.sex === 'homme' ? bmrBase + 5 : bmrBase - 161;

  // Sédentaire au départ (facteur d'activité 1.2)
  const tdee = bmr * 1.2;

  return { bmi: Math.round(bmi * 10) / 10, bmiCategory, bmr: Math.round(bmr), tdee: Math.round(tdee) };
}

export function computeFitnessLevel(profile: UserProfile, metrics: BodyMetrics): FitnessLevel {
  let score = 2; // 0 = prudent, 1 = debutant, 2 = debutant_actif (au départ, plutôt confiant)

  if (metrics.bmiCategory === 'obesite') score -= 2;
  else if (metrics.bmiCategory === 'surpoids') score -= 1;
  else if (metrics.bmiCategory === 'insuffisance') score -= 1;

  if (profile.age >= 65) score -= 2;
  else if (profile.age >= 50) score -= 1;
  else if (profile.age <= 25) score += 0;

  if (score <= -1) return 'debutant_prudent';
  if (score === 0 || score === 1) return 'debutant';
  return 'debutant_actif';
}

export function bmiCategoryLabel(category: BodyMetrics['bmiCategory']): string {
  switch (category) {
    case 'insuffisance':
      return 'Insuffisance pondérale';
    case 'normal':
      return 'Corpulence normale';
    case 'surpoids':
      return 'Surpoids';
    case 'obesite':
      return 'Obésité';
  }
}

export function fitnessLevelLabel(level: FitnessLevel): string {
  switch (level) {
    case 'debutant_prudent':
      return 'Reprise très progressive';
    case 'debutant':
      return 'Reprise progressive';
    case 'debutant_actif':
      return 'Reprise dynamique';
  }
}
