import React from "react";
import { ScrollView, StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface FilterChipsProps {
  subjects: string[];
  selectedSubject: string | null;
  onSelectSubject: (subject: string | null) => void;
}

export function FilterChips({ subjects, selectedSubject, onSelectSubject }: FilterChipsProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);

  if (subjects.length === 0) return null;

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <TouchableOpacity
          style={[styles.chip, selectedSubject === null && styles.chipActive]}
          onPress={() => onSelectSubject(null)}
          activeOpacity={0.7}
        >
          <AppText
            variant="label"
            style={[styles.chipText, selectedSubject === null && styles.chipTextActive]}
          >
            All
          </AppText>
        </TouchableOpacity>

        {subjects.map((subject) => {
          const isActive = selectedSubject === subject;
          return (
            <TouchableOpacity
              key={subject}
              style={[styles.chip, isActive && styles.chipActive]}
              onPress={() => onSelectSubject(subject)}
              activeOpacity={0.7}
            >
              <AppText
                variant="label"
                style={[styles.chipText, isActive && styles.chipTextActive]}
              >
                {subject}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    marginBottom: SPACING.md,
  },
  scrollContent: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.sm,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    color: colors.text.secondary,
    fontWeight: "600",
  },
  chipTextActive: {
    color: colors.text.inverse,
  },
});
