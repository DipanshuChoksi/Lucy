import { useState, useEffect, useCallback } from "react";
import { apiFetch } from "@/src/lib/api";
import { NoteMetadata } from "../types";

const MAX_NOTES_PER_PAGE = "12";

export function useNotes({
  initialSearch = "",
  notesPerPage = MAX_NOTES_PER_PAGE,
}: { initialSearch?: string; notesPerPage?: string } = {}) {
  const [notes, setNotes] = useState<NoteMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalNotes, setTotalNotes] = useState(0);
  const [searchQuery, setSearchQuery] = useState(initialSearch);

  const fetchNotes = useCallback(
    async (query: string, targetPage = 1, append = false) => {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: notesPerPage,
        });
        if (query) {
          params.set("q", query);
        }

        const payload = await apiFetch(`/api/notes?${params.toString()}`);
        const notesList: NoteMetadata[] = payload?.notes || [];
        const pagination = payload?.pagination;

        setNotes((prev) => {
          if (!append) return notesList;
          return [...prev, ...notesList];
        });
        setPage(pagination?.page ?? targetPage);
        setHasMore(Boolean(pagination?.hasMore));
        setTotalNotes(pagination?.total ?? notesList.length);
      } catch (error) {
        console.error("Failed to load notes", error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchNotes(searchQuery, 1, false);
    }, 300); // 300ms debounce

    return () => clearTimeout(timeoutId);
  }, [searchQuery, fetchNotes]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    fetchNotes(searchQuery, page + 1, true);
  }, [loading, loadingMore, hasMore, fetchNotes, searchQuery, page]);

  const deleteNote = async (id: number): Promise<boolean> => {
    setLoading(true);
    try {
      await apiFetch(`/api/notes/${id}`, {
        method: "DELETE",
      });
      setNotes((prev) => prev.filter((n) => n.id !== id));
      return true;
    } catch (error) {
      console.error("Error deleting note:", error);
      alert(error instanceof Error ? error.message : "Error deleting note");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const renameNote = async (
    id: number,
    currentFilename: string,
  ): Promise<boolean> => {
    const currentName = currentFilename.replace(/\.md$/, "");
    const newName = window.prompt("Enter new note name:", currentName);

    if (!newName || newName === currentName) return false;

    setLoading(true);
    try {
      const data = await apiFetch(`/api/notes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newFilename: newName }),
      });
      const updatedFile = data?.file;
      if (updatedFile) {
        setNotes((prev) =>
          prev.map((n) =>
            n.id === id ? { ...n, filename: updatedFile.filename } : n,
          ),
        );
      }
      return true;
    } catch (error) {
      console.error("Error renaming note:", error);
      alert(error instanceof Error ? error.message : "Error renaming note");
      return false;
    } finally {
      setLoading(false);
    }
  };

  const createNote = async (
    title: string,
    storageProvider: "GITHUB" | "S3" = "GITHUB"
  ): Promise<NoteMetadata | null> => {
    try {
      setLoading(true);
      const res = await apiFetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, storageProvider }),
      });

      const createdFile = res?.file;
      if (createdFile) {
        setNotes((prev) => [createdFile, ...prev]);
        setTotalNotes((prev) => prev + 1);
        return createdFile;
      }
      return null;
    } catch (error) {
      console.error("Error creating note:", error);
      alert(error instanceof Error ? error.message : "Error creating note");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    notes,
    loading,
    loadingMore,
    hasMore,
    totalNotes,
    searchQuery,
    setSearchQuery,
    loadMore,
    createNote,
    deleteNote,
    renameNote,
    refetch: () => fetchNotes(searchQuery, 1, false),
  };
}
