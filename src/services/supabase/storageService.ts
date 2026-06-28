// import { supabase } from "../../lib/supabase";

/**
 * Storage service interfacing with Supabase buckets for media/avatar upload and deletion.
 * Methods currently act as mock placeholders to keep temporary flows active.
 */
export const supabaseStorageService = {
  /**
   * Uploads an avatar image asset from the local device file system.
   * Returns the public URL of the uploaded image.
   */
  uploadAvatar: async (userId: string, fileUri: string): Promise<string | null> => {
    console.log(`[SUPABASE STORAGE] Simulated uploading avatar for user: ${userId} from uri: ${fileUri}`);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return `https://placeholder-storage.supabase.co/storage/v1/object/public/avatars/${userId}.jpg`;
  },

  /**
   * Deletes the user avatar image from the bucket.
   */
  deleteAvatar: async (userId: string): Promise<boolean> => {
    console.log(`[SUPABASE STORAGE] Simulated deleting avatar for user: ${userId}`);
    await new Promise((resolve) => setTimeout(resolve, 800));
    return true;
  },
};
