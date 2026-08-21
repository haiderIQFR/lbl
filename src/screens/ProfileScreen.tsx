import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { OptionSelector } from '../components/OptionSelector';
import { useApp } from '../context/AppContext';
import { colors, spacing, typography } from '../theme/theme';
import { bmiCategoryLabel, computeBodyMetrics, fitnessLevelLabel, computeFitnessLevel } from '../utils/metrics';
import { GOAL_LABELS } from '../utils/programGenerator';
import { Goal, Sex } from '../types';

const GOAL_OPTIONS: { value: Goal; label: string; icon: string }[] = (
  Object.keys(GOAL_LABELS) as Goal[]
).map((g) => ({
  value: g,
  label: GOAL_LABELS[g],
  icon: { perte_de_poids: '🔥', remise_en_forme: '⚡', endurance: '🏃', renforcement_musculaire: '💪', bien_etre: '🧘' }[g],
}));

const SEX_OPTIONS: { value: Sex; label: string; icon: string }[] = [
  { value: 'femme', label: 'Femme', icon: '♀️' },
  { value: 'homme', label: 'Homme', icon: '♂️' },
];

export function ProfileScreen() {
  const { profile, updateProfile, resetApp } = useApp();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [firstName, setFirstName] = useState(profile?.firstName ?? '');
  const [age, setAge] = useState(String(profile?.age ?? ''));
  const [sex, setSex] = useState<Sex | null>(profile?.sex ?? null);
  const [weight, setWeight] = useState(String(profile?.weightKg ?? ''));
  const [height, setHeight] = useState(String(profile?.heightCm ?? ''));
  const [goal, setGoal] = useState<Goal | null>(profile?.goal ?? null);

  if (!profile) return null;
  const metrics = computeBodyMetrics(profile);
  const level = computeFitnessLevel(profile, metrics);

  const startEditing = () => {
    setFirstName(profile.firstName);
    setAge(String(profile.age));
    setSex(profile.sex);
    setWeight(String(profile.weightKg));
    setHeight(String(profile.heightCm));
    setGoal(profile.goal);
    setEditing(true);
  };

  const handleSave = async () => {
    if (!sex || !goal) return;
    setSaving(true);
    await updateProfile({
      ...profile,
      firstName: firstName.trim() || profile.firstName,
      age: parseInt(age, 10) || profile.age,
      sex,
      weightKg: parseFloat(weight.replace(',', '.')) || profile.weightKg,
      heightCm: parseFloat(height.replace(',', '.')) || profile.heightCm,
      goal,
    });
    setSaving(false);
    setEditing(false);
  };

  const confirmReset = () => {
    Alert.alert(
      'Réinitialiser',
      'Cela supprimera votre profil, votre programme et votre historique. Continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Réinitialiser', style: 'destructive', onPress: () => resetApp() },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mon profil</Text>

        {!editing ? (
          <>
            <Card style={{ marginTop: spacing.lg }}>
              <Row label="Prénom" value={profile.firstName} />
              <Row label="Âge" value={`${profile.age} ans`} />
              <Row label="Sexe" value={profile.sex === 'homme' ? 'Homme' : 'Femme'} />
              <Row label="Poids" value={`${profile.weightKg} kg`} />
              <Row label="Taille" value={`${profile.heightCm} cm`} />
              <Row label="Objectif" value={GOAL_LABELS[profile.goal]} last />
            </Card>

            <Card style={{ marginTop: spacing.md }}>
              <Row label="IMC" value={`${metrics.bmi} (${bmiCategoryLabel(metrics.bmiCategory)})`} />
              <Row label="Métabolisme de base" value={`${metrics.bmr} kcal`} />
              <Row label="Dépense quotidienne estimée" value={`${metrics.tdee} kcal`} />
              <Row label="Niveau de reprise" value={fitnessLevelLabel(level)} last />
            </Card>

            <Text style={styles.disclaimer}>
              ⚠️ Ces estimations sont indicatives. Consultez un professionnel de santé avant de
              reprendre une activité physique, surtout en cas de problème de santé.
            </Text>

            <Button label="Modifier mon profil" variant="secondary" onPress={startEditing} style={{ marginTop: spacing.lg }} />
            <Button label="Réinitialiser l'application" variant="ghost" onPress={confirmReset} style={{ marginTop: spacing.sm }} />
          </>
        ) : (
          <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
            <Field label="Prénom" value={firstName} onChangeText={setFirstName} />
            <Field label="Âge" value={age} onChangeText={setAge} keyboardType="number-pad" />
            <Text style={styles.label}>Sexe</Text>
            <OptionSelector options={SEX_OPTIONS} value={sex} onChange={setSex} />
            <Field label="Poids (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
            <Field label="Taille (cm)" value={height} onChangeText={setHeight} keyboardType="decimal-pad" />
            <Text style={styles.label}>Objectif</Text>
            <OptionSelector options={GOAL_OPTIONS} value={goal} onChange={setGoal} />

            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
              <Button label="Annuler" variant="ghost" onPress={() => setEditing(false)} style={{ flex: 1 }} />
              <Button label="Enregistrer" onPress={handleSave} loading={saving} style={{ flex: 1 }} />
            </View>
            <Text style={styles.disclaimer}>
              Enregistrer régénérera votre programme en fonction des nouvelles informations.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View style={[rowStyles.row, !last && rowStyles.rowBorder]}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  keyboardType?: 'default' | 'number-pad' | 'decimal-pad';
}) {
  return (
    <View>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        style={styles.input}
        value={props.value}
        onChangeText={props.onChangeText}
        keyboardType={props.keyboardType ?? 'default'}
        placeholderTextColor={colors.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.h1, color: colors.text },
  label: { ...typography.bodyBold, color: colors.text },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: 16,
    marginTop: spacing.xs,
  },
  disclaimer: { ...typography.small, color: colors.textMuted, marginTop: spacing.md },
});

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { ...typography.body, color: colors.textMuted },
  value: { ...typography.bodyBold, color: colors.text },
});
