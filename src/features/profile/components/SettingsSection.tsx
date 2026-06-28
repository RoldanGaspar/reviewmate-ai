import React from "react";
import { StyleSheet, Switch, TouchableOpacity, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

// ─── SettingsRow ──────────────────────────────────────────────────────────────

interface SettingsRowProps {
  emoji: string;
  label: string;
  value?: string;
  isToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (val: boolean) => void;
  onPress?: () => void;
  isDestructive?: boolean;
  showChevron?: boolean;
  isLast?: boolean;
}

export function SettingsRow({
  emoji,
  label,
  value,
  isToggle = false,
  toggleValue = false,
  onToggle,
  onPress,
  isDestructive = false,
  showChevron = true,
  isLast = false,
}: SettingsRowProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const labelColor = isDestructive ? colors.error : colors.text.primary;

  if (isToggle) {
    return (
      <View style={[styles.row, !isLast && styles.rowBorder]}>
        <View style={styles.rowLeft}>
          <AppText style={styles.rowEmoji}>{emoji}</AppText>
          <AppText variant="label" style={[styles.rowLabel, { color: labelColor }]}>
            {label}
          </AppText>
        </View>
        <Switch
          value={toggleValue}
          onValueChange={onToggle}
          trackColor={{ false: colors.gray[300], true: colors.primary }}
          thumbColor="#FFFFFF"
        />
      </View>
    );
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.row, !isLast && styles.rowBorder]}
      activeOpacity={0.7}
    >
      <View style={styles.rowLeft}>
        <AppText style={styles.rowEmoji}>{emoji}</AppText>
        <AppText variant="label" style={[styles.rowLabel, { color: labelColor }]}>
          {label}
        </AppText>
      </View>
      <View style={styles.rowRight}>
        {value && (
          <AppText variant="caption" color={colors.text.tertiary} style={styles.rowValue}>
            {value}
          </AppText>
        )}
        {showChevron && (
          <AppText color={colors.text.tertiary} style={styles.chevron}>›</AppText>
        )}
      </View>
    </TouchableOpacity>
  );
}

// ─── SettingsSection ─────────────────────────────────────────────────────────

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  return (
    <View style={styles.section}>
      <AppText variant="caption" color={colors.text.tertiary} style={styles.sectionTitle}>
        {title.toUpperCase()}
      </AppText>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  // SettingsRow
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: SPACING.lg,
    paddingHorizontal: SPACING.lg,
    minHeight: 52,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    flex: 1,
  },
  rowEmoji: {
    fontSize: 18,
    width: 24,
    textAlign: "center",
  },
  rowLabel: {
    fontWeight: "600",
    color: colors.text.primary,
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  rowValue: {
    fontWeight: "500",
  },
  chevron: {
    fontSize: 20,
    fontWeight: "400",
    lineHeight: 22,
  },

  // SettingsSection
  section: {
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontWeight: "700",
    letterSpacing: 0.6,
    marginBottom: SPACING.sm,
    paddingLeft: SPACING.xs,
  },
  sectionCard: {
    backgroundColor: colors.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
});
