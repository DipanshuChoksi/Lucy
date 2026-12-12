export interface NoteMetadata {
  id: number;
  filename: string;
  storageType: 'GITHUB' | 'S3';
  status?: 'PROCESSING' | 'DONE' | 'FAILED';
  createdAt?: string;
}

export interface NoteStatusContent {
  status: 'PROCESSING' | 'FAILED' | string;
  title?: string;
}

export type NoteContent = NoteStatusContent | string | null;
