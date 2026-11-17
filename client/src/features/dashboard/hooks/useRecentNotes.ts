import { useState, useEffect } from 'react';
import { apiFetch } from '@/src/lib/api';
import { NoteMetadata } from '@/src/features/reader/types';

export function useRecentNotes(limit = 3) {
  const [recentNotes, setRecentNotes] = useState<NoteMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentNotes = async () => {
      try {
        const response = await apiFetch('/api/notes');
        if (response.ok) {
          const resData = await response.json();
          const notesList = resData?.data?.notes || resData?.notes || [];
          setRecentNotes(notesList.slice(0, limit));
        }
      } catch (error) {
        console.error('Failed to load recent notes', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentNotes();
  }, [limit]);

  return { recentNotes, loading };
}

