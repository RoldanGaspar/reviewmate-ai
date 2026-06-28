import { supabase } from "../../lib/supabase";
import { Note } from "../../types";
import { Database } from "../../types/database.types";

type NoteRow = Database["public"]["Tables"]["notes"]["Row"];

function mapRowToNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

export const noteDbService = {
  /**
   * Fetches all notes for a specific user.
   */
  getNotes: async (userId: string): Promise<Note[]> => {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (error) throw error;
    return data.map(mapRowToNote);
  },

  /**
   * Creates a new note.
   */
  createNote: async (userId: string, title: string, content: string): Promise<Note> => {
    const { data, error } = await supabase
      .from("notes")
      .insert({
        user_id: userId,
        title,
        content,
      })
      .select()
      .single();

    if (error) throw error;
    return mapRowToNote(data);
  },

  /**
   * Updates an existing note.
   */
  updateNote: async (noteId: string, title: string, content: string): Promise<Note> => {
    const { data, error } = await supabase
      .from("notes")
      .update({
        title,
        content,
        updated_at: new Date().toISOString(),
      })
      .eq("id", noteId)
      .select()
      .single();

    if (error) throw error;
    return mapRowToNote(data);
  },

  /**
   * Deletes a note.
   */
  deleteNote: async (noteId: string): Promise<void> => {
    const { error } = await supabase.from("notes").delete().eq("id", noteId);
    if (error) throw error;
  },
};
