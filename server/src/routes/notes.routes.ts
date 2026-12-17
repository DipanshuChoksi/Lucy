import { Router } from 'express';
import { notesController } from '../controllers/notes.controller';
import { doubleCsrfProtection } from '../middlewares/csrf.middleware';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

// Endpoint to create a new empty note. Using a POST request.
router.post('/', doubleCsrfProtection, notesController.createNote);

// Endpoint to list notes. Using a GET request.
router.get('/', doubleCsrfProtection, notesController.getNotesList);

// Endpoint to fetch specific note content. Using a GET request.
router.get('/:id', doubleCsrfProtection, notesController.getNoteContent);

// Endpoint to delete a specific note. Using a DELETE request.
router.delete('/:id', doubleCsrfProtection, notesController.deleteNote);

// Endpoint to rename a specific note. Using a PUT request.
router.put('/:id', doubleCsrfProtection, notesController.renameNote);

// Endpoint to update note content. Using a PATCH request.
router.patch('/:id/content', doubleCsrfProtection, notesController.updateNoteContent);

// Endpoint to retry a failed note. Using a POST request.
router.post('/:id/retry', doubleCsrfProtection, notesController.retryNote);

export default router;
