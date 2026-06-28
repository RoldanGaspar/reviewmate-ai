import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { ThemeProvider, DarkTheme, DefaultTheme } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from "react-native";
import { supabase } from "../lib/supabase";
import { initDB } from "../services/db.service";
import { useAppStore } from "../store/app.store";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Outfit_800ExtraBold,
} from "@expo-google-fonts/outfit";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const setUser = useAppStore((state) => state.setUser);
  const setLoading = useAppStore((state) => state.setLoading);
  const themePreference = useAppStore((state) => state.themePreference);
  const systemColorScheme = useColorScheme();
  
  const [fontsLoaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });
  
  const isDark = themePreference === "dark" || (themePreference === "system" && systemColorScheme === "dark");
  const [isDbLoaded, setIsDbLoaded] = useState(false);

  useEffect(() => {
    const setupDB = async () => {
      try {
        await initDB();
        await useAppStore.getState().loadLocalDatabase();
      } catch (err) {
        console.error("Failed to init SQLite:", err);
      } finally {
        setIsDbLoaded(true);
      }
    };
    setupDB();
  }, []);

  useEffect(() => {
    // Mark app as loading until the initial auth state is resolved
    setLoading(true);

    // Single source of truth for auth state.
    // onAuthStateChange fires immediately with INITIAL_SESSION on mount,
    // then again on sign-in, sign-out, and token refresh events.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email || "",
          name: session.user.user_metadata?.name || "User",
          createdAt: new Date(session.user.created_at),
        });
      } else {
        setUser(null);
      }

      // After the initial session check, mark loading as complete
      if (event === "INITIAL_SESSION") {
        setLoading(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [setUser, setLoading]);

  useEffect(() => {
    if (fontsLoaded && isDbLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, isDbLoaded]);

  if (!fontsLoaded || !isDbLoaded) {
    return null; // Or a minimal fallback view while splash screen is showing
  }

  return (
    <ThemeProvider value={isDark ? DarkTheme : DefaultTheme}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Stack
        screenOptions={{
          headerShown: false,
          animation: "default",
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
      </GestureHandlerRootView>
    </ThemeProvider>
  );
}
