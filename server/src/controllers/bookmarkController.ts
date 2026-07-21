import { Request, Response, NextFunction } from 'express';
import { Bookmark } from '../models/Bookmark';
import { AppError } from '../middleware/errorHandler';

// POST /api/bookmarks
export const addBookmark = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { book, page, note } = req.body;

    // Check if already bookmarked
    const existing = await Bookmark.findOne({
      user: req.user?._id,
      book,
    });

    if (existing) {
      throw new AppError('Book is already bookmarked', 409);
    }

    const bookmark = await Bookmark.create({
      user: req.user?._id,
      book,
      page,
      note,
    });

    await bookmark.populate('book', 'title coverImage author slug');

    res.status(201).json({
      success: true,
      message: 'Book bookmarked successfully',
      data: { bookmark },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/bookmarks/:bookId
export const removeBookmark = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookmark = await Bookmark.findOneAndDelete({
      user: req.user?._id,
      book: req.params.bookId,
    });

    if (!bookmark) {
      throw new AppError('Bookmark not found', 404);
    }

    res.status(200).json({
      success: true,
      message: 'Bookmark removed successfully',
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookmarks
export const getBookmarks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookmarks = await Bookmark.find({ user: req.user?._id })
      .populate({
        path: 'book',
        select: 'title coverImage author slug averageRating language pages',
        populate: { path: 'category', select: 'name slug icon' },
      })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: { bookmarks },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookmarks/check/:bookId
export const checkBookmark = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookmark = await Bookmark.findOne({
      user: req.user?._id,
      book: req.params.bookId,
    });

    res.status(200).json({
      success: true,
      data: { isBookmarked: !!bookmark },
    });
  } catch (error) {
    next(error);
  }
};
