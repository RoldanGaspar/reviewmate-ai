import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { AppText } from "./AppText";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
import { TYPOGRAPHY } from "../constants/typography";
interface ButtonProps {
  label: string;
  onPress: () => void;
  icon?: React.ReactNode;
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  fullWidth?: boolean;
  loading?: boolean;
}

export function Button({
  label,
  icon,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  fullWidth = false,
  loading = false,
}: ButtonProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);

  const getBackgroundColor = (): string => {
    if (disabled || loading) return colors.gray[300];
    switch (variant) {
      case "secondary":
        return colors.secondary;
      case "danger":
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const containerStyle: ViewStyle[] = [
    styles.button,
    { backgroundColor: getBackgroundColor() },
    ...(fullWidth ? [styles.fullWidth] : []),
  ];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={containerStyle}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.text.inverse} />
      ) : (
        <>
          {icon}
          <AppText style={styles.text}>{label}</AppText>
        </>
      )}
    </TouchableOpacity>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  button: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidth: {
    width: "100%",
  },
  text: {
    color: colors.text.inverse,
    fontFamily: TYPOGRAPHY.fontFamily.semibold,
    fontSize: 16,
  },
});
