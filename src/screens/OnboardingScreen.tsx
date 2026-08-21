import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { OptionSelector } from '../components/OptionSelector';
import { ProgressBar } from '../components/ProgressBar';
import { useApp } from '../context/AppContext';
import { colors, spacing, typography } from '../theme/theme';
import { Goal, Sex, UserProfile } from '../types';

const STEPS = ['prenom', 'age_sexe', 'mensurations', 'objectif'] as const;
type Step = (typeof STEPS)[number];

const GOAL_OPTIONS: { value: Goal; label: string; description: string; icon: string }[] = [
  {
    value: 'perte_de_poids',
    label: 'Perdre du poids',
    description: 'Brûler des calories progressivement',
    icon: '🔥',
  },
  {
    value: 'remise_en_forme',
    label: 'Me remettre en forme',
    description: 'Retrouver énergie et tonus au quotidien',
    icon: '⚡',
  },
  {
    value: 'endurance',
    label: "Améliorer mon endurance",
    description: 'Tenir plus longtemps sans essoufflement',
    icon: '🏃',
  },
  {
    value: 'renforcement_musculaire',
    label: 'Me muscler',
    description: 'Renforcer bras, jambes et gainage',
    icon: '💪',
  },
  {
    value: 'bien_etre',
    label: 'Bien-être et souplesse',
    description: 'Bouger en douceur, réduire le stress',
    icon: '🧘',
  },
];

const SEX_OPTIONS: { value: Sex; label: string; icon: string }[] = [
  { value: 'femme', label: 'Femme', icon: '♀️' },
  { value: 'homme', label: 'Homme', icon: '♂️' },
];

export function OnboardingScreen() {
  const { createProfileAndProgram } = useApp();
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [age, setAge] = useState('');
  const [sex, setSex] = useState<Sex | null>(null);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [goal, setGoal] = useState<Goal | null>(null);

  const step: Step = STEPS[stepIndex];

  const canGoNext = (): boolean => {
    switch (step) {
      case 'prenom':
        return firstName.trim().length > 0;
      case 'age_sexe': {
        const ageNum = parseInt(age, 10);
        return !!sex && ageNum >= 14 && ageNum <= 100;
      }
      case 'mensurations': {
        const w = parseFloat(weight.replace(',', '.'));
        const h = parseFloat(height.replace(',', '.'));
        return w >= 30 && w <= 300 && h >= 100 && h <= 250;
      }
      case 'objectif':
        return !!goal;
    }
  };

  const handleNext = async () => {
    if (stepIndex < STEPS.length - 1) {
      setStepIndex(stepIndex + 1);
      return;
    }
    if (!sex || !goal) return;
    setSubmitting(true);
    const profile: UserProfile = {
      firstName: firstName.trim(),
      age: parseInt(age, 10),
      sex,
      weightKg: parseFloat(weight.replace(',', '.')),
      heightCm: parseFloat(height.replace(',', '.')),
      goal,
      createdAt: new Date().toISOString(),
    };
    await createProfileAndProgram(profile);
    setSubmitting(false);
  };

  const handleBack = () => {
    if (stepIndex > 0) setStepIndex(stepIndex - 1);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.header}>
          <Text style={styles.brand}>ReSport</Text>
          <ProgressBar progress={(stepIndex + 1) / STEPS.length} />
        </View>

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {step === 'prenom' && (
            <View style={styles.stepBlock}>
              <Text style={styles.title}>Bienvenue !</Text>
              <Text style={styles.subtitle}>
                On va créer un programme de reprise du sport rien que pour vous. Comment vous
                appelez-vous ?
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Votre prénom"
                placeholderTextColor={colors.textMuted}
                value={firstName}
                onChangeText={setFirstName}
                autoFocus
              />
            </View>
          )}

          {step === 'age_sexe' && (
            <View style={styles.stepBlock}>
              <Text style={styles.title}>Parlez-nous de vous</Text>
              <Text style={styles.subtitle}>
                L'âge et le sexe permettent d'adapter l'intensité du programme.
              </Text>
              <Text style={styles.label}>Âge</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex : 42"
                placeholderTextColor={colors.textMuted}
                value={age}
                onChangeText={setAge}
                keyboardType="number-pad"
                maxLength={3}
              />
              <Text style={styles.label}>Sexe</Text>
              <OptionSelector options={SEX_OPTIONS} value={sex} onChange={setSex} />
            </View>
          )}

          {step === 'mensurations' && (
            <View style={styles.stepBlock}>
              <Text style={styles.title}>Vos mensurations</Text>
              <Text style={styles.subtitle}>
                Utilisées uniquement pour calculer votre IMC et vos besoins caloriques estimés.
              </Text>
              <Text style={styles.label}>Poids (kg)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex : 75"
                placeholderTextColor={colors.textMuted}
                value={weight}
                onChangeText={setWeight}
                keyboardType="decimal-pad"
              />
              <Text style={styles.label}>Taille (cm)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex : 170"
                placeholderTextColor={colors.textMuted}
                value={height}
                onChangeText={setHeight}
                keyboardType="decimal-pad"
              />
            </View>
          )}

          {step === 'objectif' && (
            <View style={styles.stepBlock}>
              <Text style={styles.title}>Quel est votre objectif ?</Text>
              <Text style={styles.subtitle}>
                Le programme adaptera les exercices et les séances en fonction de votre choix.
              </Text>
              <OptionSelector options={GOAL_OPTIONS} value={goal} onChange={setGoal} />
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {stepIndex > 0 && (
            <Button label="Retour" variant="ghost" onPress={handleBack} style={{ flex: 1 }} />
          )}
          <Button
            label={stepIndex === STEPS.length - 1 ? 'Créer mon programme' : 'Continuer'}
            onPress={handleNext}
            disabled={!canGoNext()}
            loading={submitting}
            style={{ flex: 2 }}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.md },
  brand: { ...typography.h2, color: colors.primary },
  content: { padding: spacing.lg, flexGrow: 1, justifyContent: 'center' },
  stepBlock: { gap: spacing.md },
  title: { ...typography.h1, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted, marginBottom: spacing.sm },
  label: { ...typography.bodyBold, color: colors.text, marginTop: spacing.sm },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: 16,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.lg,
  },
});
