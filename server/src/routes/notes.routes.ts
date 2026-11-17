import { Router } from 'express';
import { notesController } from '../controllers/notes.controller';
import { doubleCsrfProtection } from '../middlewares/csrf.middleware';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticateToken);

// Endpoint to list notes. Using a GET request.
router.get('/notes', doubleCsrfProtection, notesController.getNotesList);

// Endpoint to fetch specific note content. Using a GET request.
router.get('/notes/:id', doubleCsrfProtection, notesController.getNoteContent);

// Endpoint to delete a specific note. Using a DELETE request.
router.delete('/notes/:id', doubleCsrfProtection, notesController.deleteNote);

// Endpoint to rename a specific note. Using a PUT request.
router.put('/notes/:id', doubleCsrfProtection, notesController.renameNote);

export default router;
