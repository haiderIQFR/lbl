import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '../theme/theme';

export interface Option<T extends string> {
  value: T;
  label: string;
  description?: string;
  icon?: string;
}

interface OptionSelectorProps<T extends string> {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
}

export function OptionSelector<T extends string>({ options, value, onChange }: OptionSelectorProps<T>) {
  return (
    <View style={styles.container}>
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={[styles.option, selected && styles.optionSelected]}
          >
            {opt.icon ? <Text style={styles.icon}>{opt.icon}</Text> : null}
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyBold, { color: selected ? colors.primary : colors.text }]}>
                {opt.label}
              </Text>
              {opt.description ? (
                <Text style={[typography.small, { color: colors.textMuted, marginTop: 2 }]}>
                  {opt.description}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceAlt,
  },
  icon: { fontSize: 22 },
});
