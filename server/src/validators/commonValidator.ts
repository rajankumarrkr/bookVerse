import { z } from 'zod';

export const createReviewSchema = z.object({
  book: z.string().min(1, 'Book ID is required'),
  rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  comment: z.string().max(2000, 'Comment cannot exceed 2000 characters').optional(),
});

export const updateReviewSchema = z.object({
  rating: z.number().min(1).max(5).optional(),
  comment: z.string().max(2000).optional(),
});

export const createBookmarkSchema = z.object({
  book: z.string().min(1, 'Book ID is required'),
  page: z.number().min(1).optional(),
  note: z.string().max(500, 'Note cannot exceed 500 characters').optional(),
});

export const updateHistorySchema = z.object({
  book: z.string().min(1, 'Book ID is required'),
  lastPage: z.number().min(1),
  totalPages: z.number().min(1),
  readingTime: z.number().min(0).default(0),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
export type CreateBookmarkInput = z.infer<typeof createBookmarkSchema>;
export type UpdateHistoryInput = z.infer<typeof updateHistorySchema>;
