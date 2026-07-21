import { z } from 'zod';

export const createBookSchema = z.object({
  title: z
    .string()
    .min(1, 'Title is required')
    .max(300, 'Title cannot exceed 300 characters')
    .trim(),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(5000, 'Description cannot exceed 5000 characters')
    .trim(),
  author: z.string().min(1, 'Author is required').trim(),
  publisher: z.string().trim().optional(),
  isbn: z.string().trim().optional(),
  fileUrl: z.string().url('Invalid file URL'),
  fileType: z.enum(['pdf', 'epub']).default('pdf'),
  fileSize: z.number().min(0).default(0),
  pages: z.number().min(1).optional(),
  language: z.string().trim().default('English'),
  edition: z.string().trim().optional(),
  version: z.string().trim().optional(),
  category: z.string().min(1, 'Category is required'),
  tags: z.array(z.string().trim()).default([]),
  course: z.string().trim().optional(),
  semester: z.number().min(1).max(12).optional(),
  branch: z.string().trim().optional(),
  exam: z.string().trim().optional(),
  isPremium: z.boolean().default(false),
  isFree: z.boolean().default(true),
  coverImage: z.string().optional(),
});

export const updateBookSchema = createBookSchema.partial();

export const bookQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  category: z.string().optional(),
  course: z.string().optional(),
  semester: z.string().optional(),
  branch: z.string().optional(),
  exam: z.string().optional(),
  language: z.string().optional(),
  isFree: z.string().optional(),
  sort: z.enum(['newest', 'oldest', 'rating', 'downloads', 'views', 'title']).optional(),
  search: z.string().optional(),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
export type BookQuery = z.infer<typeof bookQuerySchema>;
