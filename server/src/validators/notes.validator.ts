export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

export function validateNoteId(idParam: any): { isValid: boolean; id?: number; error?: string } {
  const parsedId = parseInt(idParam as string, 10);
  if (isNaN(parsedId) || parsedId <= 0) {
    return { isValid: false, error: 'id must be a valid positive integer' };
  }
  return { isValid: true, id: parsedId };
}

export function validateRenameNoteInput(body: any): ValidationResult & { sanitizedFilename?: string } {
  const { newFilename } = body || {};
  if (!newFilename || typeof newFilename !== 'string' || !newFilename.trim()) {
    return { isValid: false, error: 'newFilename is required' };
  }

  const trimmed = newFilename.trim();
  const sanitized = trimmed.endsWith('.md') ? trimmed : `${trimmed}.md`;

  return { isValid: true, sanitizedFilename: sanitized };
}

