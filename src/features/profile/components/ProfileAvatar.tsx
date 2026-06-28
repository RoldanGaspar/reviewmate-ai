import React from "react";
import { StyleSheet, View } from "react-native";
import { AppText } from "../../../components/AppText";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";

interface ProfileAvatarProps {
  name: string;
  email: string;
  joinedAt?: Date;
}

function getInitials(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function ProfileAvatar({ name, email, joinedAt }: ProfileAvatarProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const initials = getInitials(name || "Scholar");

  return (
    <View style={styles.container}>
      {/* Avatar circle */}
      <View style={styles.avatarCircle}>
        <AppText variant="subtitle" color={colors.text.inverse} style={styles.initials}>
          {initials}
        </AppText>
      </View>

      <AppText variant="subtitle" align="center" style={styles.name}>
        {name || "Scholar"}
      </AppText>
      <AppText variant="body" color={colors.text.secondary} align="center">
        {email || "scholar@reviewmate.ai"}
      </AppText>

      {joinedAt && (
        <View style={styles.joinedBadge}>
          <AppText variant="caption" color={colors.text.tertiary}>
            Member since{" "}
            {joinedAt.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </AppText>
        </View>
      )}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    alignItems: "center",
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  avatarCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  initials: {
    fontWeight: "800",
    letterSpacing: 1,
  },
  name: {
    fontWeight: "800",
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  joinedBadge: {
    marginTop: SPACING.md,
    backgroundColor: colors.gray[100],
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: SPACING.md,
  },
});
