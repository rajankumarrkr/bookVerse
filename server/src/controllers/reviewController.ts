import { Request, Response, NextFunction } from 'express';
import { Review } from '../models/Review';
import { AppError } from '../middleware/errorHandler';

// POST /api/reviews
export const createReview = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { book, rating, comment } = req.body;

    // Check if already reviewed
    const existing = await Review.findOne({
      user: req.user?._id,
      book,
    });

    if (existing) {
      throw new AppError('You have already reviewed this book', 409);
    }

    const review = await Review.create({
      user: req.user?._id,
      book,
      rating,
      comment,
    });

    await review.populate('user', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: { review },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/reviews/book/:bookId
export const getBookReviews = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const reviews = await Review.find({ book: req.params.bookId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .lean();

    // Calculate rating distribution
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((review) => {
      distribution[review.rating as keyof typeof distribution]++;
    });

    res.status(200).json({
      success: true,
      data: {
        reviews,
        totalReviews: reviews.length,
        distribution,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/reviews/:id
export const updateReview = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new AppError('Review not found', 404);
    }

    if (review.user.toString() !== req.user?._id.toString()) {
      throw new AppError('You can only edit your own reviews', 403);
    }

    const updated = await Review.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('user', 'name avatar');

    res.status(200).json({
      success: true,
      message: 'Review updated successfully',
      data: { review: updated },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/reviews/:id
export const deleteReview = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      throw new AppError('Review not found', 404);
    }

    if (
      review.user.toString() !== req.user?._id.toString() &&
      req.user?.role !== 'admin'
    ) {
      throw new AppError('You can only delete your own reviews', 403);
    }

    await Review.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
