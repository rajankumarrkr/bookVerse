import { Router } from 'express';
import {
  getBooks,
  getTrendingBooks,
  getRecentBooks,
  getPopularBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from '../controllers/bookController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createBookSchema, updateBookSchema } from '../validators/bookValidator';
import { searchLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public routes
router.get('/', getBooks);
router.get('/trending', getTrendingBooks);
router.get('/recent', getRecentBooks);
router.get('/popular', getPopularBooks);
router.get('/search', searchLimiter, getBooks); // Same handler, uses query params
router.get('/:id', getBookById);

// Protected routes
router.post('/', authenticate, authorize('publisher', 'admin'), validate(createBookSchema), createBook);
router.put('/:id', authenticate, authorize('publisher', 'admin'), validate(updateBookSchema), updateBook);
router.delete('/:id', authenticate, authorize('publisher', 'admin'), deleteBook);

export default router;
