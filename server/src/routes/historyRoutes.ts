import { Router } from 'express';
import {
  updateReadingProgress,
  getReadingHistory,
  getContinueReading,
  getReadingStats,
} from '../controllers/historyController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateHistorySchema } from '../validators/commonValidator';

const router = Router();

// All history routes require authentication
router.use(authenticate);

router.get('/', getReadingHistory);
router.get('/continue', getContinueReading);
router.get('/stats', getReadingStats);
router.post('/', validate(updateHistorySchema), updateReadingProgress);

export default router;
