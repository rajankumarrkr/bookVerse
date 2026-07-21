import { Request, Response, NextFunction } from 'express';
import { ReadingHistory } from '../models/ReadingHistory';
import { AppError } from '../middleware/errorHandler';

// POST /api/history
export const updateReadingProgress = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { book, lastPage, totalPages, readingTime } = req.body;

    const progress = Math.min(100, Math.round((lastPage / totalPages) * 100));
    const isCompleted = progress >= 100;

    const history = await ReadingHistory.findOneAndUpdate(
      { user: req.user?._id, book },
      {
        $set: {
          lastPage,
          totalPages,
          progress,
          isCompleted,
          lastReadAt: new Date(),
        },
        $inc: { totalReadingTime: readingTime || 0 },
      },
      { upsert: true, new: true, runValidators: true }
    ).populate('book', 'title coverImage author slug');

    res.status(200).json({
      success: true,
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/history
export const getReadingHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const history = await ReadingHistory.find({ user: req.user?._id })
      .populate({
        path: 'book',
        select: 'title coverImage author slug averageRating language pages category',
        populate: { path: 'category', select: 'name slug icon' },
      })
      .sort({ lastReadAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/history/continue
export const getContinueReading = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 5;

    const history = await ReadingHistory.find({
      user: req.user?._id,
      isCompleted: false,
      progress: { $gt: 0 },
    })
      .populate('book', 'title coverImage author slug pages')
      .sort({ lastReadAt: -1 })
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: { history },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/history/stats
export const getReadingStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?._id;

    const [stats] = await ReadingHistory.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalBooksRead: { $sum: { $cond: ['$isCompleted', 1, 0] } },
          totalBooksInProgress: { $sum: { $cond: ['$isCompleted', 0, 1] } },
          totalReadingTime: { $sum: '$totalReadingTime' },
          totalPagesRead: { $sum: '$lastPage' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        stats: stats || {
          totalBooksRead: 0,
          totalBooksInProgress: 0,
          totalReadingTime: 0,
          totalPagesRead: 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
