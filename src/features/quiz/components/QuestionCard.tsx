import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "../../../components/Card";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface AnswerOption {
  text: string;
  index: number;
}

type OptionState = "default" | "selected" | "correct" | "incorrect";

interface QuestionCardProps {
  questionNumber: number;
  questionText: string;
  options: string[];
  selectedOption: number | null;
  isSubmitted: boolean;
  correctAnswer: number;
  explanation?: string;
  onSelectOption: (idx: number) => void;
}

function getOptionState(
  idx: number,
  selectedOption: number | null,
  isSubmitted: boolean,
  correctAnswer: number
): OptionState {
  if (!isSubmitted) {
    return selectedOption === idx ? "selected" : "default";
  }
  if (idx === correctAnswer) return "correct";
  if (idx === selectedOption) return "incorrect";
  return "default";
}

const getOptionStyles = (state: OptionState, colors: ThemeColors) => {
  const OPTION_STYLES: Record<OptionState, { border: string; bg: string; textColor: string; badgeBg: string; badgeText: string }> = {
    default: {
      border: colors.border,
      bg: colors.background,
      textColor: colors.text.primary,
      badgeBg: colors.gray[100],
      badgeText: colors.text.secondary,
    },
    selected: {
      border: colors.primary,
      bg: `${colors.primary}15`,
      textColor: colors.primary,
      badgeBg: colors.primary,
      badgeText: colors.text.inverse,
    },
    correct: {
      border: colors.success,
      bg: `${colors.success}15`,
      textColor: colors.success,
      badgeBg: colors.success,
      badgeText: colors.text.inverse,
    },
    incorrect: {
      border: colors.error,
      bg: `${colors.error}15`,
      textColor: colors.error,
      badgeBg: colors.error,
      badgeText: colors.text.inverse,
    },
  };
  return OPTION_STYLES[state];
};

export function QuestionCard({
  questionNumber,
  questionText,
  options,
  selectedOption,
  isSubmitted,
  correctAnswer,
  explanation,
  onSelectOption,
}: QuestionCardProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <View style={styles.container}>
      {/* Question */}
      <Card style={styles.questionCard} padding={SPACING.lg}>
        <View style={styles.questionHeader}>
          <View style={styles.questionBadge}>
            <AppText variant="caption" color={colors.text.inverse} style={styles.questionBadgeText}>
              Q{questionNumber}
            </AppText>
          </View>
        </View>
        <AppText variant="subheading" style={styles.questionText}>
          {questionText}
        </AppText>
      </Card>

      {/* Options */}
      <View style={styles.optionsList}>
        {options.map((option, idx) => {
          const state = getOptionState(idx, selectedOption, isSubmitted, correctAnswer);
          const s = getOptionStyles(state, colors);

          return (
            <TouchableOpacity
              key={idx}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onSelectOption(idx);
              }}
              style={[styles.optionRow, { borderColor: s.border, backgroundColor: s.bg }]}
              activeOpacity={0.8}
              disabled={isSubmitted}
            >
              <View style={[styles.optionBadge, { backgroundColor: s.badgeBg }]}>
                <AppText variant="caption" style={[styles.optionBadgeText, { color: s.badgeText }]}>
                  {String.fromCharCode(65 + idx)}
                </AppText>
              </View>
              <AppText
                variant="body"
                style={[styles.optionText, { color: s.textColor }]}
              >
                {option}
              </AppText>
              {isSubmitted && idx === correctAnswer && (
                <AppText style={styles.checkMark}>✓</AppText>
              )}
              {isSubmitted && idx === selectedOption && idx !== correctAnswer && (
                <AppText style={styles.crossMark}>✗</AppText>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Explanation */}
      {isSubmitted && (
        <Card
          style={[
            styles.explanationCard,
            { borderColor: selectedOption === correctAnswer ? "rgba(16,185,129,0.25)" : "rgba(239,68,68,0.25)" },
          ]}
          padding={SPACING.lg}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons 
              name={selectedOption === correctAnswer ? "checkmark-circle" : "close-circle"} 
              size={18} 
              color={selectedOption === correctAnswer ? colors.success : colors.error} 
              style={{ marginRight: 6 }} 
            />
            <AppText
              variant="label"
              color={selectedOption === correctAnswer ? colors.success : colors.error}
              style={styles.explanationHeader}
            >
              {selectedOption === correctAnswer ? "Correct!" : "Incorrect"}
            </AppText>
          </View>
          <AppText variant="body" color={colors.text.secondary} style={styles.explanationBody}>
            {explanation ||
              (selectedOption === correctAnswer
                ? "Well done! You correctly identified the answer."
                : `The correct answer is: "${options[correctAnswer]}". Review this concept in the AI Summary.`)}
          </AppText>
        </Card>
      )}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  questionCard: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  questionHeader: {
    marginBottom: SPACING.sm,
  },
  questionBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primary,
    borderRadius: 20,
    paddingVertical: 3,
    paddingHorizontal: SPACING.md,
  },
  questionBadgeText: {
    fontWeight: "700",
  },
  questionText: {
    fontWeight: "700",
    color: colors.text.primary,
    lineHeight: 26,
  },
  optionsList: {
    gap: SPACING.sm,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
  },
  optionBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  optionBadgeText: {
    fontWeight: "700",
  },
  optionText: {
    flex: 1,
    fontWeight: "500",
    lineHeight: 20,
  },
  checkMark: {
    fontSize: 16,
    color: colors.success,
    fontWeight: "800",
  },
  crossMark: {
    fontSize: 16,
    color: colors.error,
    fontWeight: "800",
  },
  explanationCard: {
    backgroundColor: "#FAFAFA",
    borderWidth: 1,
    gap: SPACING.xs,
  },
  explanationHeader: {
    fontWeight: "700",
  },
  explanationBody: {
    lineHeight: 20,
  },
});
