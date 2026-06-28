import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  View,
} from "react-native";
import { AppText } from "./AppText";
import { useAppStyles, useThemeColors, ThemeColors } from "../constants/colors";
interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  secureTextEntry?: boolean;
}

export function Input({
  label,
  error,
  secureTextEntry,
  style,
  ...props
}: InputProps) {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);

  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <View style={styles.container}>
      {label && <AppText style={styles.label}>{label}</AppText>}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.focused,
          !!error && styles.errorInput,
        ]}
      >
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.text.tertiary}
          secureTextEntry={secureTextEntry && !showPassword}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {secureTextEntry && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.toggleButton}
            activeOpacity={0.7}
          >
            <AppText style={styles.toggleText}>
              {showPassword ? "Hide" : "Show"}
            </AppText>
          </TouchableOpacity>
        )}
      </View>
      {error && <AppText style={styles.errorText}>{error}</AppText>}
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    width: "100%",
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text.secondary,
    marginBottom: 6,
  },
  inputContainer: {
    width: "100%",
    height: 50,
    backgroundColor: colors.gray[50],
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  focused: {
    borderColor: colors.primary,
    backgroundColor: colors.background,
  },
  errorInput: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    height: "100%",
    color: colors.text.primary,
    fontSize: 16,
    fontFamily: "Outfit-Regular",
  },
  toggleButton: {
    padding: 4,
  },
  toggleText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: "600",
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500",
  },
});
