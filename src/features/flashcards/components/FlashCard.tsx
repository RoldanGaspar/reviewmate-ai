import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import * as Haptics from "expo-haptics";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface FlashCardProps {
  front: string;
  back: string;
  isFlipped: boolean;
  onFlip: () => void;
}

export function FlashCard({ front, back, isFlipped, onFlip }: FlashCardProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <TouchableOpacity
      style={[styles.card, isFlipped && styles.cardFlipped]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onFlip();
      }}
      activeOpacity={0.95}
    >
      {/* Corner label */}
      <View style={styles.sideTagContainer}>
        <View style={[styles.sideTag, isFlipped ? styles.sideTagBack : styles.sideTagFront]}>
          <AppText variant="caption" color={isFlipped ? colors.secondary : colors.primary} style={styles.sideTagText}>
            {isFlipped ? "💡 ANSWER" : "❓ QUESTION"}
          </AppText>
        </View>
      </View>

      {/* Card body */}
      <AppText
        variant={isFlipped ? "body" : "subheading"}
        align="center"
        color={isFlipped ? colors.text.primary : colors.text.primary}
        style={[styles.cardText, isFlipped && styles.cardTextBack]}
      >
        {isFlipped ? back : front}
      </AppText>

      {/* Tap hint */}
      <View style={styles.tapHint}>
        <AppText variant="caption" color={colors.text.tertiary}>
          Tap to {isFlipped ? "see question" : "reveal answer"}
        </AppText>
      </View>
    </TouchableOpacity>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  card: {
    width: "100%",
    minHeight: 280,
    backgroundColor: colors.background,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xxl,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 4,
  },
  cardFlipped: {
    borderColor: colors.secondary,
    backgroundColor: "rgba(139, 92, 246, 0.02)",
  },
  sideTagContainer: {
    position: "absolute",
    top: SPACING.lg,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  sideTag: {
    paddingVertical: 4,
    paddingHorizontal: SPACING.md,
    borderRadius: 20,
    borderWidth: 1,
  },
  sideTagFront: {
    backgroundColor: "rgba(59,130,246,0.06)",
    borderColor: "rgba(59,130,246,0.2)",
  },
  sideTagBack: {
    backgroundColor: "rgba(139,92,246,0.06)",
    borderColor: "rgba(139,92,246,0.2)",
  },
  sideTagText: {
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  cardText: {
    fontWeight: "600",
    lineHeight: 28,
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  cardTextBack: {
    fontWeight: "400",
    lineHeight: 24,
  },
  tapHint: {
    position: "absolute",
    bottom: SPACING.lg,
  },
});
