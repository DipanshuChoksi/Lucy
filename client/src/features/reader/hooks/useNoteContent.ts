import { useState, useEffect } from 'react';
import { apiFetch } from '@/src/lib/api';
import { NoteContent } from '../types';

export function useNoteContent(id: string | string[] | undefined) {
  const [noteContent, setNoteContent] = useState<NoteContent>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!id) return;

    const fetchContent = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiFetch(`/api/notes/${id}`);
        let parsed = data?.content;
        if (typeof parsed === 'string') {
          try {
            parsed = JSON.parse(parsed);
          } catch (e) {
            // Raw markdown string, keep as is
          }
        }
        setNoteContent(parsed);
      } catch (err) {
        console.error('Failed to load note content', err);
        setError('An error occurred while loading the note.');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [id]);

  return { noteContent, loading, error };
}

