import { Router } from 'express';
import {
  addBookmark,
  removeBookmark,
  getBookmarks,
  checkBookmark,
} from '../controllers/bookmarkController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createBookmarkSchema } from '../validators/commonValidator';

const router = Router();

// All bookmark routes require authentication
router.use(authenticate);

router.get('/', getBookmarks);
router.post('/', validate(createBookmarkSchema), addBookmark);
router.get('/check/:bookId', checkBookmark);
router.delete('/:bookId', removeBookmark);

export default router;
