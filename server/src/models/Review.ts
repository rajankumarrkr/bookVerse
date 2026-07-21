import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  rating: number;
  comment?: string;
  helpfulVotes: number;
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<IReview>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    book: {
      type: Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      maxlength: [2000, 'Comment cannot exceed 2000 characters'],
    },
    helpfulVotes: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// One review per user per book
reviewSchema.index({ user: 1, book: 1 }, { unique: true });
reviewSchema.index({ book: 1, createdAt: -1 });

// Update book's average rating after save
reviewSchema.post('save', async function () {
  const Review = this.constructor as mongoose.Model<IReview>;
  const stats = await Review.aggregate([
    { $match: { book: this.book } },
    {
      $group: {
        _id: '$book',
        averageRating: { $avg: '$rating' },
        ratingCount: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await mongoose.model('Book').findByIdAndUpdate(this.book, {
      averageRating: Math.round(stats[0].averageRating * 10) / 10,
      ratingCount: stats[0].ratingCount,
    });
  }
});

// Update book's average rating after delete
reviewSchema.post('findOneAndDelete', async function (doc) {
  if (doc) {
    const Review = mongoose.model<IReview>('Review');
    const stats = await Review.aggregate([
      { $match: { book: doc.book } },
      {
        $group: {
          _id: '$book',
          averageRating: { $avg: '$rating' },
          ratingCount: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      await mongoose.model('Book').findByIdAndUpdate(doc.book, {
        averageRating: Math.round(stats[0].averageRating * 10) / 10,
        ratingCount: stats[0].ratingCount,
      });
    } else {
      await mongoose.model('Book').findByIdAndUpdate(doc.book, {
        averageRating: 0,
        ratingCount: 0,
      });
    }
  }
});

export const Review = mongoose.model<IReview>('Review', reviewSchema);
