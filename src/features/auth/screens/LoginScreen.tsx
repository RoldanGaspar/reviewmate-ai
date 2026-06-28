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

export function LoginScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const { login } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Validation and API error states
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const handleLogin = async () => {
    // 1. Run lightweight schema validation
    const { errors: validationErrors, isValid } = authValidation.validateLogin({
      email,
      password,
    });

    if (!isValid) {
      setErrors(validationErrors);
      setApiError(null);
      return;
    }

    // 2. Clear previous errors and initiate loader
    setErrors({});
    setApiError(null);
    setLoading(true);

    try {
      // 3. Dispatch to store-encapsulated login
      await login(email.trim(), password);

      // 4. Redirect to main authenticated layout
      router.replace("/(tabs)");
    } catch (err: any) {
      // Catch mock API errors (e.g. if email is fail@example.com)
      setApiError(err?.message || "An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable safe keyboardAvoiding>
      <AuthHeader
        title="ReviewMate AI"
        subtitle="Study Smarter, Retain Faster"
      />

      <AuthFormContainer errorMessage={apiError}>
        <AppText variant="subheading" style={styles.formTitle}>
          Welcome Back
        </AppText>
        <AppText variant="caption" color={colors.text.secondary} style={styles.formSubtitle}>
          Sign in to access your custom AI study reviewers
        </AppText>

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

        <TouchableOpacity style={styles.forgotContainer} activeOpacity={0.7}>
          <AppText variant="caption" color={colors.primary} style={styles.forgotText}>
            Forgot Password?
          </AppText>
        </TouchableOpacity>

        <View style={styles.btnWrapper}>
          <Button
            label="Login Account"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
            fullWidth
          />
        </View>

        <View style={styles.footerRow}>
          <AppText variant="label" color={colors.text.secondary}>
            Don't have an account?{" "}
          </AppText>
          <TouchableOpacity
            onPress={() => router.push("/(auth)/register")}
            activeOpacity={0.7}
            disabled={loading}
          >
            <AppText variant="label" color={colors.primary} style={styles.footerLink}>
              Register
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
  forgotContainer: {
    alignSelf: "flex-end",
    marginBottom: SPACING.xl,
  },
  forgotText: {
    fontWeight: "600",
  },
  btnWrapper: {
    marginTop: SPACING.xs,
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
