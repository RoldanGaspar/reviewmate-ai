import React from "react";
import { View, StyleSheet, ScrollView, Alert, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAppStore } from "../../../src/store/app.store";
import { AppText, ScreenContainer, SettingsRow, Button } from "../../../src/components";
import { SPACING } from "../../../src/constants";
import { useThemeColors, useAppStyles, ThemeColors } from "../../../src/constants/colors";
import { supabaseAuthService } from "../../../src/services/supabase/authService";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, stats, reset, themePreference, setThemePreference } = useAppStore();
  const colors = useThemeColors();
  const styles = useAppStyles(themeStyles);

  const handleResetData = () => {
    Alert.alert(
      "Reset App Data?",
      "This will permanently delete all your generated reviewers, flashcards, quizzes, and study statistics. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Reset Everything", 
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            reset();
            Alert.alert("Success", "All local app data has been cleared.");
          }
        }
      ]
    );
  };

  const handleAbout = () => {
    Alert.alert(
      "About ReviewMate",
      "ReviewMate is an AI-powered study companion designed to generate flashcards and quizzes from your notes.\n\nVersion: 3.5.0\nMade with ❤️"
    );
  };

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out of your account?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            await supabaseAuthService.signOut();
            await AsyncStorage.clear();
            reset();
            router.replace("/(auth)/login" as any);
          } catch (error: any) {
            Alert.alert("Error", error?.message || "Failed to log out.");
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer contentContainerStyle={{ paddingHorizontal: 0, paddingVertical: 0 }} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header / Avatar Section */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Ionicons name="person" size={40} color={colors.primary} />
          </View>
          <AppText variant="subtitle" style={styles.name}>
            {user?.name || "Student"}
          </AppText>
          <AppText variant="body" color={colors.text.secondary}>
            {user?.email || "student@university.edu"}
          </AppText>
        </View>

        {/* Global Stats Overview */}
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <AppText variant="subtitle" color={colors.primary}>
              {stats?.studyStreak || 0}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary}>
              Day Streak
            </AppText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <AppText variant="subtitle" color={colors.success}>
              {stats?.totalCardsStudied || 0}
            </AppText>
            <AppText variant="caption" color={colors.text.secondary}>
              Cards Mastered
            </AppText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <AppText variant="subtitle" color={colors.warning}>
              {Math.round(stats?.averageQuizAccuracy || 0)}%
            </AppText>
            <AppText variant="caption" color={colors.text.secondary}>
              Avg Score
            </AppText>
          </View>
        </View>

        {/* Settings Sections */}
        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>
            Preferences
          </AppText>
          <View style={styles.card}>
            <SettingsRow
              iconName="moon"
              title="Appearance"
              subtitle={themePreference === 'system' ? 'System Default' : themePreference === 'dark' ? 'Dark Mode' : 'Light Mode'}
              iconColor={colors.secondary}
              onPress={() => {
                Alert.alert("Appearance", "Choose your preferred theme", [
                  { text: "System Default", onPress: () => setThemePreference('system') },
                  { text: "Light Mode", onPress: () => setThemePreference('light') },
                  { text: "Dark Mode", onPress: () => setThemePreference('dark') },
                ], { cancelable: true });
              }}
            />
            <SettingsRow
              iconName="notifications"
              title="Notifications"
              subtitle="Daily Reminders"
              iconColor={colors.warning}
            />
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="label" style={styles.sectionTitle}>
            Account
          </AppText>
          <View style={styles.card}>
            <SettingsRow
              iconName="cloud-download"
              title="Export Data"
              subtitle="Save your notes as JSON"
              iconColor={colors.success}
              onPress={() => Alert.alert("Coming Soon", "Data export will be available in the next update.")}
            />
            <SettingsRow
              iconName="information-circle"
              title="About ReviewMate"
              subtitle="Version 3.5.0"
              iconColor={colors.text.tertiary}
              onPress={handleAbout}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.card}>
            <SettingsRow
              iconName="log-out"
              title="Log Out"
              iconColor={colors.error}
              onPress={handleLogout}
            />
            <SettingsRow
              iconName="trash"
              title="Reset All App Data"
              destructive
              onPress={handleResetData}
            />
          </View>
        </View>

        <View style={styles.footer}>
          <AppText variant="caption" color={colors.text.tertiary}>
            ReviewMate AI Intelligence Engine v3.5
          </AppText>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const themeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
  },
  header: {
    alignItems: "center",
    paddingTop: Platform.OS === "ios" ? 40 : 60,
    paddingBottom: SPACING.lg,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: `${colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  name: {
    marginBottom: 4,
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: colors.background,
    paddingVertical: SPACING.md,
    marginTop: SPACING.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  statBox: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.border,
    height: "100%",
  },
  section: {
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  sectionTitle: {
    marginBottom: SPACING.sm,
    color: colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: {
    alignItems: "center",
    marginTop: SPACING.xxl,
    marginBottom: SPACING.xxl,
  },
});

