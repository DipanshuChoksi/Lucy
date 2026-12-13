import { Request, Response } from 'express';
import { notesService } from '../services/notes.service';
import { validateNoteId, validateRenameNoteInput } from '../validators/notes.validator';
import { sendSuccess } from '../utils/response.util';
import { asyncHandler } from '../utils/async-handler.util';
import { AppError } from '../errors/app-error';
import { HttpStatus } from '../constants/http-status';

export class NotesController {
  getNotesList = asyncHandler(async (req: Request, res: Response) => {
    const email = req.user?.email || (req.query.email as string);
    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const q = req.query.q as string | undefined;
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(Math.max(1, Number(req.query.limit) || 12), 100);
    const result = await notesService.getNotesList(email, q, page, limit);

    return sendSuccess(res, result);
  });

  getNoteContent = asyncHandler(async (req: Request, res: Response) => {
    const email = req.user?.email || (req.query.email as string);
    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const idValidation = validateNoteId(req.params.id);
    if (!idValidation.isValid || idValidation.id === undefined) {
      throw new AppError(idValidation.error || 'id is required', HttpStatus.BAD_REQUEST);
    }

    const content = await notesService.getNoteContent(email, idValidation.id);

    return sendSuccess(res, { content });
  });

  deleteNote = asyncHandler(async (req: Request, res: Response) => {
    const email = req.user?.email || (req.query.email as string);
    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const idValidation = validateNoteId(req.params.id);
    if (!idValidation.isValid || idValidation.id === undefined) {
      throw new AppError(idValidation.error || 'id is required', HttpStatus.BAD_REQUEST);
    }

    await notesService.deleteNote(email, idValidation.id);

    return sendSuccess(res, null, 'Note deleted successfully.');
  });

  renameNote = asyncHandler(async (req: Request, res: Response) => {
    const email = req.user?.email || (req.query.email as string);
    if (!email) {
      throw new AppError('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const idValidation = validateNoteId(req.params.id);
    if (!idValidation.isValid || idValidation.id === undefined) {
      throw new AppError(idValidation.error || 'id is required', HttpStatus.BAD_REQUEST);
    }

    const bodyValidation = validateRenameNoteInput(req.body);
    if (!bodyValidation.isValid || !bodyValidation.sanitizedFilename) {
      throw new AppError(bodyValidation.error || 'newFilename is required', HttpStatus.BAD_REQUEST);
    }

    const updatedFile = await notesService.renameNote(
      email,
      idValidation.id,
      bodyValidation.sanitizedFilename
    );

    return sendSuccess(res, { file: updatedFile }, 'Note renamed successfully.');
  });
}

export const notesController = new NotesController();
