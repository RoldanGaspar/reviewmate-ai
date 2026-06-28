import { useCallback, useState } from "react";
import { Note } from "../types";

export const useNotes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const createNote = useCallback(async (title: string, content: string) => {
    setLoading(true);
    try {
      // TODO: Implement note creation
      // Example:
      // const newNote = await api.createNote(title, content);
      // setNotes(prev => [newNote, ...prev]);
    } catch (error) {
      console.error("Failed to create note:", error);
      // TODO: Show error toast
    } finally {
      setLoading(false);
    }
  }, []);

  const getNotes = useCallback(async () => {
    setLoading(true);
    try {
      // TODO: Implement fetch notes
      // const fetchedNotes = await api.getNotes();
      // setNotes(fetchedNotes);
    } catch (error) {
      console.error("Failed to fetch notes:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  return { 
    notes, 
    loading, 
    createNote, 
    getNotes 
  };
};