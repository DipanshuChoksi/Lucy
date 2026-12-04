export interface NoteMetadata {
  id: number;
  filename: string;
  storageType: 'GITHUB' | 'S3';
  status?: 'PROCESSING' | 'DONE' | 'FAILED';
  createdAt?: string;
}

export interface StructuredSection {
  title: string;
  content: string;
}

export interface StructuredNoteContent {
  title?: string;
  'executive-summary'?: StructuredSection;
  'detailed-notes'?: StructuredSection;
  'key-engineering-insights'?: StructuredSection;
  'actionable-takeaways'?: StructuredSection;
  [key: string]: any;
}

export interface NoteStatusContent {
  status: 'PROCESSING' | 'FAILED' | string;
  title?: string;
}

export type NoteContent = StructuredNoteContent | NoteStatusContent | string | null;
