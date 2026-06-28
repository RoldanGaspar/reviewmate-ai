import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface QuizPreviewQuestion {
  id: string;
  question: string;
  options: string[];
}

interface QuizPreviewStripProps {
  questions: QuizPreviewQuestion[];
  totalCount: number;
  onStartQuiz: () => void;
}

export function QuizPreviewStrip({
  questions,
  totalCount,
  onStartQuiz,
}: QuizPreviewStripProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const preview = questions.slice(0, 2);

  return (
    <View style={styles.container}>
      {preview.map((q, index) => (
        <View key={q.id} style={styles.questionRow}>
          <View style={styles.questionHeader}>
            <View style={styles.numberBadge}>
              <AppText variant="caption" color={colors.text.inverse} style={styles.numberText}>
                Q{index + 1}
              </AppText>
            </View>
            <AppText
              variant="label"
              style={styles.questionText}
              numberOfLines={2}
            >
              {q.question}
            </AppText>
          </View>
          <View style={styles.optionsRow}>
            {q.options.slice(0, 2).map((opt, i) => (
              <View key={i} style={styles.optionPill}>
                <AppText variant="caption" color={colors.text.secondary} numberOfLines={2}>
                  {String.fromCharCode(65 + i)}. {opt}
                </AppText>
              </View>
            ))}
            {q.options.length > 2 && (
              <View style={styles.optionPill}>
                <AppText variant="caption" color={colors.text.tertiary}>
                  +{q.options.length - 2} more
                </AppText>
              </View>
            )}
          </View>
        </View>
      ))}

      {totalCount > 2 && (
        <AppText variant="caption" color={colors.text.tertiary} style={styles.moreText}>
          +{totalCount - 2} more questions
        </AppText>
      )}

      <TouchableOpacity style={styles.quizBtn} onPress={onStartQuiz} activeOpacity={0.8}>
        <AppText variant="label" color={colors.text.inverse} style={styles.quizBtnText}>
          🎯 Start Full Quiz — {totalCount} Questions
        </AppText>
      </TouchableOpacity>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  questionRow: {
    backgroundColor: colors.gray[50],
    borderRadius: 10,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  questionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
  },
  numberBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.success,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  numberText: {
    fontWeight: "700",
  },
  questionText: {
    flex: 1,
    fontWeight: "600",
    color: colors.text.primary,
    lineHeight: 20,
  },
  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    paddingLeft: 36,
    paddingRight: SPACING.xs,
  },
  optionPill: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: SPACING.sm,
    maxWidth: "100%",
    flexShrink: 1,
  },
  moreText: {
    textAlign: "center",
  },
  quizBtn: {
    backgroundColor: colors.success,
    borderRadius: 12,
    paddingVertical: SPACING.md,
    alignItems: "center",
    marginTop: SPACING.xs,
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  quizBtnText: {
    fontWeight: "700",
  },
});
