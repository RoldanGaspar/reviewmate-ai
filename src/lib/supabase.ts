import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Database } from "../types/database.types";
import { Platform } from "react-native";

// Memory storage fallback for server-side rendering
const memoryStorage = new Map<string, string>();

const memoryStorageAdapter = {
  getItem: (key: string) => {
    return Promise.resolve(memoryStorage.get(key) ?? null);
  },
  setItem: (key: string, value: string) => {
    memoryStorage.set(key, value);
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    memoryStorage.delete(key);
    return Promise.resolve();
  },
};

// Web localStorage adapter (only when window is defined)
const webStorageAdapter = {
  getItem: (key: string) => {
    if (typeof window !== "undefined") {
      return Promise.resolve(localStorage.getItem(key));
    }
    return Promise.resolve(null);
  },
  setItem: (key: string, value: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, value);
    }
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(key);
    }
    return Promise.resolve();
  },
};

// Native AsyncStorage adapter
const nativeStorageAdapter = {
  getItem: (key: string) => {
    return AsyncStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    return AsyncStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    return AsyncStorage.removeItem(key);
  },
};

// Platform-safe storage adapter
const platformSafeStorageAdapter = (() => {
  // On native platforms (Android/iOS), use AsyncStorage
  if (Platform.OS === "android" || Platform.OS === "ios") {
    return nativeStorageAdapter;
  }
  
  // On web, use localStorage if window is defined, otherwise use memory storage
  if (Platform.OS === "web") {
    if (typeof window !== "undefined") {
      return webStorageAdapter;
    }
    // Server-side rendering on web
    return memoryStorageAdapter;
  }
  
  // Fallback for any other scenario (server render, etc.)
  return memoryStorageAdapter;
})();

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing required environment variables: EXPO_PUBLIC_SUPABASE_URL and/or EXPO_PUBLIC_SUPABASE_ANON_KEY. " +
    "Copy .env.example to .env and fill in your Supabase project credentials."
  );
}

/**
 * Supabase client instance configured for Expo client-side execution.
 * Leverages platform-safe storage adapter for session persistence:
 * - Native (Android/iOS): AsyncStorage
 * - Web browser: localStorage (when window is defined)
 * - Server render: Memory storage fallback (no-op)
 * Session object can exceed SecureStore 2048 byte limit, so we use full storage.
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: platformSafeStorageAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
