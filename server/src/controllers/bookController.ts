import { Request, Response, NextFunction } from 'express';
import { Book } from '../models/Book';
import { AppError } from '../middleware/errorHandler';
import { getPagination, paginationResponse } from '../utils/pagination';
import { createUniqueSlug } from '../utils/slugify';

// GET /api/books
export const getBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const {
      category,
      course,
      semester,
      branch,
      exam,
      language,
      isFree,
      sort,
      search,
    } = req.query;

    // Build filter
    const filter: any = { isApproved: true };

    if (category) filter.category = category;
    if (course) filter.course = course;
    if (semester) filter.semester = parseInt(semester as string, 10);
    if (branch) filter.branch = branch;
    if (exam) filter.exam = exam;
    if (language) filter.language = language;
    if (isFree === 'true') filter.isFree = true;
    if (isFree === 'false') filter.isFree = false;

    // Text search
    if (search) {
      filter.$text = { $search: search as string };
    }

    // Count total
    const totalDocs = await Book.countDocuments(filter);
    const pagination = getPagination(req.query as any, totalDocs);

    // Build sort
    let sortQuery: any = { createdAt: -1 };
    switch (sort) {
      case 'oldest':
        sortQuery = { createdAt: 1 };
        break;
      case 'rating':
        sortQuery = { averageRating: -1, ratingCount: -1 };
        break;
      case 'downloads':
        sortQuery = { downloadCount: -1 };
        break;
      case 'views':
        sortQuery = { viewCount: -1 };
        break;
      case 'title':
        sortQuery = { title: 1 };
        break;
      default:
        sortQuery = { createdAt: -1 };
    }

    // If text search, add relevance score
    if (search) {
      sortQuery = { score: { $meta: 'textScore' }, ...sortQuery };
    }

    const books = await Book.find(
      filter,
      search ? { score: { $meta: 'textScore' } } : {}
    )
      .populate('category', 'name slug icon')
      .populate('uploadedBy', 'name avatar')
      .sort(sortQuery)
      .skip(pagination.skip)
      .limit(pagination.limit)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        books,
        pagination: paginationResponse(pagination),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/books/trending
export const getTrendingBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 10;

    // Trending = most viewed in last 7 days (or just by viewCount for MVP)
    const books = await Book.find({ isApproved: true })
      .populate('category', 'name slug icon')
      .sort({ viewCount: -1, downloadCount: -1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: { books },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/books/recent
export const getRecentBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 10;

    const books = await Book.find({ isApproved: true })
      .populate('category', 'name slug icon')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: { books },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/books/popular
export const getPopularBooks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 10;

    const books = await Book.find({ isApproved: true })
      .populate('category', 'name slug icon')
      .sort({ downloadCount: -1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: { books },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/books/:id
export const getBookById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const book = await Book.findById(req.params.id)
      .populate('category', 'name slug icon')
      .populate('uploadedBy', 'name avatar');

    if (!book) {
      throw new AppError('Book not found', 404);
    }

    // Increment view count
    book.viewCount += 1;
    await book.save({ validateBeforeSave: false });

    // Get related books (same category, exclude current)
    const relatedBooks = await Book.find({
      category: book.category,
      _id: { $ne: book._id },
      isApproved: true,
    })
      .sort({ averageRating: -1 })
      .limit(6)
      .lean();

    res.status(200).json({
      success: true,
      data: {
        book,
        relatedBooks,
      },
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/books
export const createBook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const slug = await createUniqueSlug(req.body.title, Book);

    const book = await Book.create({
      ...req.body,
      slug,
      uploadedBy: req.user?._id,
      isApproved: req.user?.role === 'admin', // Auto-approve admin uploads
    });

    await book.populate('category', 'name slug icon');

    res.status(201).json({
      success: true,
      message: req.user?.role === 'admin'
        ? 'Book published successfully'
        : 'Book submitted for review',
      data: { book },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/books/:id
export const updateBook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      throw new AppError('Book not found', 404);
    }

    // Check ownership or admin
    if (
      book.uploadedBy.toString() !== req.user?._id.toString() &&
      req.user?.role !== 'admin'
    ) {
      throw new AppError('You do not have permission to edit this book', 403);
    }

    // If title changed, generate new slug
    if (req.body.title && req.body.title !== book.title) {
      req.body.slug = await createUniqueSlug(req.body.title, Book, book._id.toString());
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('category', 'name slug icon')
      .populate('uploadedBy', 'name avatar');

    res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: { book: updatedBook },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/books/:id
export const deleteBook = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      throw new AppError('Book not found', 404);
    }

    // Check ownership or admin
    if (
      book.uploadedBy.toString() !== req.user?._id.toString() &&
      req.user?.role !== 'admin'
    ) {
      throw new AppError('You do not have permission to delete this book', 403);
    }

    await Book.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Book deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
