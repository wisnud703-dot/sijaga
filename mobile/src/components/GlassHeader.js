import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../ui/theme';

export default function GlassHeader({ tag, title, subtitle, right }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {!!tag && <Text style={styles.tag}>{tag}</Text>}
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  tag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.softTeal,
    color: colors.primaryDark,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: 'hidden',
    marginBottom: 6,
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.ink, letterSpacing: -0.6 },
  subtitle: { fontSize: 13, color: colors.muted, marginTop: 3 },
});
