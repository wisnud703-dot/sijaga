import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients } from '../ui/theme';

export default function ChipSelector({ options, value, onChange, multiple = false }) {
  const isSelected = (optVal) =>
    multiple ? Array.isArray(value) && value.includes(optVal) : value === optVal;

  const toggle = (optVal) => {
    if (!multiple) {
      onChange(optVal);
      return;
    }
    const arr = Array.isArray(value) ? [...value] : [];
    const idx = arr.indexOf(optVal);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(optVal);
    onChange(arr);
  };

  return (
    <View style={styles.wrap}>
      {options.map((item) => {
        const optVal = typeof item === 'string' ? item : item.value;
        const optLabel = typeof item === 'string' ? item : item.label;
        const active = isSelected(optVal);

        return (
          <TouchableOpacity key={optVal} activeOpacity={0.8} onPress={() => toggle(optVal)}>
            {active ? (
              <LinearGradient
                colors={gradients.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.chipActive}
              >
                <Text style={styles.textActive}>{optLabel}</Text>
              </LinearGradient>
            ) : (
              <View style={styles.chip}>
                <Text style={styles.text}>{optLabel}</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.82)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 99,
  },
  text: { fontSize: 12, fontWeight: '600', color: colors.muted },
  textActive: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
});
