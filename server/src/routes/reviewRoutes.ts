import { Router } from 'express';
import {
  createReview,
  getBookReviews,
  updateReview,
  deleteReview,
} from '../controllers/reviewController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createReviewSchema, updateReviewSchema } from '../validators/commonValidator';

const router = Router();

// Public
router.get('/book/:bookId', getBookReviews);

// Protected
router.post('/', authenticate, validate(createReviewSchema), createReview);
router.put('/:id', authenticate, validate(updateReviewSchema), updateReview);
router.delete('/:id', authenticate, deleteReview);

export default router;
