import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '@/src/lib/api';
import { NoteMetadata } from '../types';

export function useNotes(initialSearch = '') {
  const [notes, setNotes] = useState<NoteMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  const fetchNotes = useCallback(async (query: string) => {
    setLoading(true);
    try {
      const url = `/api/notes${query ? `?q=${encodeURIComponent(query)}` : ''}`;
      const response = await apiFetch(url);
      if (response.ok) {
        const resData = await response.json();
        const notesList = resData?.data?.notes || resData?.notes || [];
        setNotes(notesList);
      }
    } catch (error) {
      console.error('Failed to load notes', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchNotes(searchQuery);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [searchQuery, fetchNotes]);

  const deleteNote = async (id: number): Promise<boolean> => {
    setLoading(true);
    try {
      const response = await apiFetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== id));
        return true;
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.error || 'Failed to delete note');
        return false;
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Error deleting note');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const renameNote = async (id: number, currentFilename: string): Promise<boolean> => {
    const currentName = currentFilename.replace(/\.md$/, '');
    const newName = window.prompt('Enter new note name:', currentName);

    if (!newName || newName === currentName) return false;

    setLoading(true);
    try {
      const response = await apiFetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newFilename: newName }),
      });
      if (response.ok) {
        const resData = await response.json();
        const updatedFile = resData?.data?.file || resData?.file;
        if (updatedFile) {
          setNotes((prev) =>
            prev.map((n) => (n.id === id ? { ...n, filename: updatedFile.filename } : n))
          );
        }
        return true;
      } else {
        const data = await response.json().catch(() => ({}));
        alert(data.error || 'Failed to rename note');
        return false;
      }
    } catch (error) {
      console.error('Error renaming note:', error);
      alert('Error renaming note');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    notes,
    loading,
    searchQuery,
    setSearchQuery,
    deleteNote,
    renameNote,
    refetch: () => fetchNotes(searchQuery),
  };
}

