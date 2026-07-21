import { Router } from 'express';
import {
  getCategories,
  getCategoryBySlug,
  getCategoryBooks,
  createCategory,
  updateCategory,
} from '../controllers/categoryController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', getCategories);
router.get('/:slug', getCategoryBySlug);
router.get('/:slug/books', getCategoryBooks);

// Admin routes
router.post('/', authenticate, authorize('admin'), createCategory);
router.put('/:id', authenticate, authorize('admin'), updateCategory);

export default router;
