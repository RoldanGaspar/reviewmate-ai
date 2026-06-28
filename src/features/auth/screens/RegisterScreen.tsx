import React, { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { SPACING } from "../../../constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../constants/colors";
import { Button } from "../../../components/Button";
import { Input } from "../../../components/Input";
import { AppText } from "../../../components/AppText";
import { ScreenContainer } from "../../../components/ScreenContainer";
import { AuthHeader, AuthFormContainer } from "../components";
import { authValidation } from "../services/validation";
import { useAuthStore } from "../store";

export function RegisterScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const { register } = useAuthStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Field validation and API errors
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const handleRegister = async () => {
    // 1. Perform form schema validation
    const { errors: validationErrors, isValid } = authValidation.validateRegister({
      name,
      email,
      password,
      confirmPassword,
    });

    if (!isValid) {
      setErrors(validationErrors);
      setApiError(null);
      return;
    }

    // 2. Clear errors and start mock request
    setErrors({});
    setApiError(null);
    setLoading(true);

    try {
      // 3. Dispatch to store-encapsulated register
      await register(name.trim(), email.trim(), password);

      // 4. Direct routing to Tabs dashboard
      router.replace("/(tabs)");
    } catch (err: any) {
      setApiError(err?.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable safe keyboardAvoiding>
      <AuthHeader
        title="Create Account"
        subtitle="Join ReviewMate AI & Study Smarter"
      />

      <AuthFormContainer errorMessage={apiError}>
        <AppText variant="subheading" style={styles.formTitle}>
          Get Started
        </AppText>
        <AppText variant="caption" color={colors.text.secondary} style={styles.formSubtitle}>
          Create a free account to automatically build study guides
        </AppText>

        <Input
          label="Full Name"
          placeholder="John Doe"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errors.name) setErrors({ ...errors, name: undefined });
            if (apiError) setApiError(null);
          }}
          error={errors.name}
          autoCapitalize="words"
          editable={!loading}
        />

        <Input
          label="Email Address"
          placeholder="name@example.com"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (errors.email) setErrors({ ...errors, email: undefined });
            if (apiError) setApiError(null);
          }}
          error={errors.email}
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />

        <Input
          label="Password"
          placeholder="••••••••"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (errors.password) setErrors({ ...errors, password: undefined });
            if (apiError) setApiError(null);
          }}
          error={errors.password}
          secureTextEntry
          autoCapitalize="none"
          editable={!loading}
        />

        <Input
          label="Confirm Password"
          placeholder="••••••••"
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (errors.confirmPassword)
              setErrors({ ...errors, confirmPassword: undefined });
            if (apiError) setApiError(null);
          }}
          error={errors.confirmPassword}
          secureTextEntry
          autoCapitalize="none"
          editable={!loading}
        />

        <View style={styles.btnWrapper}>
          <Button
            label="Create Free Account"
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            fullWidth
          />
        </View>

        <View style={styles.footerRow}>
          <AppText variant="label" color={colors.text.secondary}>
            Already have an account?{" "}
          </AppText>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/login")}
            activeOpacity={0.7}
            disabled={loading}
          >
            <AppText variant="label" color={colors.primary} style={styles.footerLink}>
              Login
            </AppText>
          </TouchableOpacity>
        </View>
      </AuthFormContainer>
    </ScreenContainer>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  formTitle: {
    fontWeight: "700",
    color: colors.text.primary,
    marginBottom: SPACING.xs,
  },
  formSubtitle: {
    marginBottom: SPACING.xxl,
  },
  btnWrapper: {
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: SPACING.xs,
  },
  footerLink: {
    fontWeight: "700",
  },
});
