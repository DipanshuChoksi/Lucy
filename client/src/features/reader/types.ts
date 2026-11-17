export interface NoteMetadata {
  id: number;
  filename: string;
  storageType: 'GITHUB' | 'S3';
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

export type NoteContent = StructuredNoteContent | string | null;
