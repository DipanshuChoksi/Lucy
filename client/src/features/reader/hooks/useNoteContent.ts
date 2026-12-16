import { useState, useEffect } from 'react';
import { apiFetch } from '@/src/lib/api';
import { NoteContent } from '../types';

export function useNoteContent(id: string | string[] | undefined) {
  const [noteContent, setNoteContent] = useState<NoteContent>(null);
  const [noteTitle, setNoteTitle] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!id) return;

    const fetchContent = async () => {
      setLoading(true);
      setError('');
      let fileData: { status?: string; title?: string; content?: NoteContent; errorMessage?: string } | null = null;
      try {
        const data = await apiFetch(`/api/notes/${id}`);
        fileData = data?.file;
        if (fileData?.title || data?.title) {
          setNoteTitle(fileData?.title || data?.title);
        }
        let parsed = fileData ? (fileData.status !== 'DONE' ? { status: fileData.status, title: fileData.title } : fileData.content) : data?.content;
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
        setError(fileData?.errorMessage || 'An error occurred while loading the note.');
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [id]);

  return { noteContent, noteTitle, loading, error };
}

