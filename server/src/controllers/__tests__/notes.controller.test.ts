import { Request, Response, NextFunction } from 'express';
import { notesController } from '../notes.controller';
import { notesService } from '../../services/notes.service';
import { AppError } from '../../errors/app-error';

jest.mock('../../services/notes.service', () => ({
  notesService: {
    getNotesList: jest.fn(),
    getNoteContent: jest.fn(),
    deleteNote: jest.fn(),
    renameNote: jest.fn(),
  },
}));

describe('Notes Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(() => {
    mockReq = {
      query: {},
      params: {},
      body: {},
      user: undefined,
    };
    mockNext = jest.fn() as unknown as NextFunction;
    mockRes = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
    jest.clearAllMocks();
  });

  describe('getNotesList', () => {
    it('should return 401 if user/email is missing', async () => {
      await notesController.getNotesList(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 404 if user not found', async () => {
      mockReq.query = { email: 'test@test.com' };
      (notesService.getNotesList as jest.Mock).mockRejectedValue(new AppError('User not found.', 404));

      await notesController.getNotesList(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(404);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: false, error: 'User not found.' })
      );
    });

    it('should return notes if user is found', async () => {
      mockReq.query = { email: 'test@test.com' };
      const files = [{ id: 1, title: 'Note 1' }];
      (notesService.getNotesList as jest.Mock).mockResolvedValue(files);

      await notesController.getNotesList(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: { notes: files },
      });
    });
  });

  describe('getNoteContent', () => {
    it('should return 401 if email missing', async () => {
      mockReq.params = { id: '1' };
      await notesController.getNoteContent(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 400 if id is missing or invalid', async () => {
      mockReq.query = { email: 'test@test.com' };
      mockReq.params = { id: 'invalid' };
      await notesController.getNoteContent(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 if note not found', async () => {
      mockReq.query = { email: 'test@test.com' };
      mockReq.params = { id: '1' };
      (notesService.getNoteContent as jest.Mock).mockRejectedValue(new AppError('File not found.', 404));

      await notesController.getNoteContent(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should get note content successfully', async () => {
      mockReq.query = { email: 'test@test.com' };
      mockReq.params = { id: '1' };
      (notesService.getNoteContent as jest.Mock).mockResolvedValue('markdown content');

      await notesController.getNoteContent(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        data: { content: 'markdown content' },
      });
    });
  });

  describe('deleteNote', () => {
    it('should delete note successfully', async () => {
      mockReq.query = { email: 'test@test.com' };
      mockReq.params = { id: '1' };
      (notesService.deleteNote as jest.Mock).mockResolvedValue(undefined);

      await notesController.deleteNote(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Note deleted successfully.',
      });
    });
  });

  describe('renameNote', () => {
    it('should return 400 if newFilename is missing', async () => {
      mockReq.query = { email: 'test@test.com' };
      mockReq.params = { id: '1' };
      mockReq.body = {};

      await notesController.renameNote(mockReq as Request, mockRes as Response, mockNext);
      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should rename note successfully', async () => {
      mockReq.query = { email: 'test@test.com' };
      mockReq.params = { id: '1' };
      mockReq.body = { newFilename: 'renamed' };
      const updated = { id: 1, filename: 'renamed.md', title: 'renamed' };
      (notesService.renameNote as jest.Mock).mockResolvedValue(updated);

      await notesController.renameNote(mockReq as Request, mockRes as Response, mockNext);
      expect(notesService.renameNote).toHaveBeenCalledWith('test@test.com', 1, 'renamed.md');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Note renamed successfully.',
        data: { file: updated },
      });
    });
  });
});
