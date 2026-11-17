import { Request, Response } from 'express';
import { notesService } from '../services/notes.service';
import { validateNoteId, validateRenameNoteInput } from '../validators/notes.validator';
import { sendSuccess, sendError } from '../utils/response.util';
import { AppError } from '../errors/app-error';

export class NotesController {
  async getNotesList(req: Request, res: Response) {
    try {
      const email = req.user?.email || (req.query.email as string);
      if (!email) {
        return sendError(res, 'Unauthorized', 401);
      }

      const q = req.query.q as string | undefined;
      const notes = await notesService.getNotesList(email, q);

      return sendSuccess(res, { notes });
    } catch (error: any) {
      if (error instanceof AppError) {
        return sendError(res, error.message, error.statusCode);
      }
      console.error('Error in NotesController.getNotesList:', error);
      return sendError(res, error.message || 'An error occurred while fetching notes.', 500);
    }
  }

  async getNoteContent(req: Request, res: Response) {
    try {
      const email = req.user?.email || (req.query.email as string);
      if (!email) {
        return sendError(res, 'Unauthorized', 401);
      }

      const idValidation = validateNoteId(req.params.id);
      if (!idValidation.isValid || idValidation.id === undefined) {
        return sendError(res, idValidation.error || 'id is required', 400);
      }

      const content = await notesService.getNoteContent(email, idValidation.id);

      return sendSuccess(res, { content });
    } catch (error: any) {
      if (error instanceof AppError) {
        return sendError(res, error.message, error.statusCode);
      }
      console.error('Error in NotesController.getNoteContent:', error);
      return sendError(res, error.message || 'An error occurred while fetching note content.', 500);
    }
  }

  async deleteNote(req: Request, res: Response) {
    try {
      const email = req.user?.email || (req.query.email as string);
      if (!email) {
        return sendError(res, 'Unauthorized', 401);
      }

      const idValidation = validateNoteId(req.params.id);
      if (!idValidation.isValid || idValidation.id === undefined) {
        return sendError(res, idValidation.error || 'id is required', 400);
      }

      await notesService.deleteNote(email, idValidation.id);

      return sendSuccess(res, null, 'Note deleted successfully.');
    } catch (error: any) {
      if (error instanceof AppError) {
        return sendError(res, error.message, error.statusCode);
      }
      console.error('Error in NotesController.deleteNote:', error);
      return sendError(res, error.message || 'An error occurred while deleting note.', 500);
    }
  }

  async renameNote(req: Request, res: Response) {
    try {
      const email = req.user?.email || (req.query.email as string);
      if (!email) {
        return sendError(res, 'Unauthorized', 401);
      }

      const idValidation = validateNoteId(req.params.id);
      if (!idValidation.isValid || idValidation.id === undefined) {
        return sendError(res, idValidation.error || 'id is required', 400);
      }

      const bodyValidation = validateRenameNoteInput(req.body);
      if (!bodyValidation.isValid || !bodyValidation.sanitizedFilename) {
        return sendError(res, bodyValidation.error || 'newFilename is required', 400);
      }

      const updatedFile = await notesService.renameNote(
        email,
        idValidation.id,
        bodyValidation.sanitizedFilename
      );

      return sendSuccess(res, { file: updatedFile }, 'Note renamed successfully.');
    } catch (error: any) {
      if (error instanceof AppError) {
        return sendError(res, error.message, error.statusCode);
      }
      console.error('Error in NotesController.renameNote:', error);
      return sendError(res, error.message || 'An error occurred while renaming note.', 500);
    }
  }
}

export const notesController = new NotesController();
