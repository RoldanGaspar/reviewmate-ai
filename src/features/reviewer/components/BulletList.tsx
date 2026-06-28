import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface BulletListProps {
  items: string[];
  bulletColor?: string;
}

export function BulletList({ items, bulletColor = colors.primary }: BulletListProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  if (items.length === 0) {
    return (
      <AppText variant="body" color={colors.text.secondary}>
        No items generated yet.
      </AppText>
    );
  }

  // Parses text wrapped in **bold** and turns it into styled text nodes
  const renderItemText = (rawText: string) => {
    const cleanText = rawText.replace(/^[-*•✨]\s*/, "").trim();
    const parts = cleanText.split(/\*\*([^*]+)\*\*/g);

    return parts.map((part, index) => {
      const isBold = index % 2 === 1;
      return (
        <AppText
          key={index}
          style={isBold ? styles.boldSpan : undefined}
        >
          {part}
        </AppText>
      );
    });
  };

  return (
    <View style={styles.container}>
      {items.map((item, index) => (
        <View key={index} style={styles.row}>
          <View style={[styles.bullet, { backgroundColor: bulletColor }]} />
          <AppText variant="body" color={colors.text.primary} style={styles.text}>
            {renderItemText(item)}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
    marginRight: SPACING.sm,
    flexShrink: 0,
  },
  text: {
    flex: 1,
    lineHeight: 22,
  },
  boldSpan: {
    fontWeight: "700",
  },
});
