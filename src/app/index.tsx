import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useThemeColors, useAppStyles, ThemeColors } from "../constants/colors";
import { useAppStore } from "../store/app.store";

/**
 * Root entry screen — splash/loading screen that observes auth state
 * from the global store (set by _layout.tsx's onAuthStateChange listener)
 * and navigates to the appropriate route once auth is resolved.
 *
 * This screen does NOT independently call Supabase.
 * Auth initialization is handled exclusively in _layout.tsx.
 */
export default function RootEntryScreen() {
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);
  const router = useRouter();
  const user = useAppStore((state) => state.user);
  const isLoading = useAppStore((state) => state.isLoading);

  useEffect(() => {
    // Wait until the auth listener in _layout.tsx has resolved
    if (isLoading) return;

    // Small delay to allow the loading spinner to complete smoothly
    const timer = setTimeout(() => {
      if (user) {
        router.replace("/(tabs)");
      } else {
        router.replace("/(auth)/login");
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [user, isLoading, router]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoText}>RM</Text>
        </View>
        <Text style={styles.title}>ReviewMate AI</Text>
        <Text style={styles.subtitle}>Study Smarter, Retain Faster</Text>
        <ActivityIndicator
          size="small"
          color={colors.primary}
          style={styles.spinner}
        />
      </View>
    </View>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    alignItems: "center",
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
    marginBottom: 20,
  },
  logoText: {
    color: colors.text.inverse,
    fontSize: 32,
    fontWeight: "800",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text.primary,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: colors.text.secondary,
    fontWeight: "500",
    marginBottom: 40,
  },
  spinner: {
    transform: [{ scale: 1.2 }],
  },
});
