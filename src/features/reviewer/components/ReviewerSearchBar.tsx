import React from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface ReviewerSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  resultCount: number;
}

export function ReviewerSearchBar({
  value,
  onChangeText,
  resultCount,
}: ReviewerSearchBarProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <Ionicons name="search" size={18} color={colors.text.tertiary} />
        <TextInput
          style={styles.input}
          placeholder="Search reviewers by title or topic..."
          placeholderTextColor={colors.text.tertiary}
          value={value}
          onChangeText={onChangeText}
          returnKeyType="search"
          clearButtonMode="while-editing"
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>
      {value.length > 0 && (
        <AppText variant="caption" color={colors.text.tertiary} style={styles.resultCount}>
          {resultCount} {resultCount === 1 ? "result" : "results"} found
        </AppText>
      )}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    paddingBottom: SPACING.sm, // reduced padding since parent handles horizontal
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.gray[50],
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    paddingHorizontal: SPACING.lg,
    height: 50,
    gap: SPACING.sm,
  },
  searchIcon: {
    fontSize: 15,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text.primary,
    paddingVertical: 0,
  },
  resultCount: {
    marginTop: SPACING.sm,
    paddingLeft: SPACING.xs,
  },
});
