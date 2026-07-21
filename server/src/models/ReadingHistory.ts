import mongoose, { Schema, Document } from 'mongoose';

export interface IReadingHistory extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  lastPage: number;
  totalPages: number;
  progress: number;
  totalReadingTime: number;
  lastReadAt: Date;
  isCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const readingHistorySchema = new Schema<IReadingHistory>(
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
    lastPage: {
      type: Number,
      default: 1,
      min: 1,
    },
    totalPages: {
      type: Number,
      default: 1,
      min: 1,
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    totalReadingTime: {
      type: Number,
      default: 0,
    },
    lastReadAt: {
      type: Date,
      default: Date.now,
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// One history entry per user per book
readingHistorySchema.index({ user: 1, book: 1 }, { unique: true });
readingHistorySchema.index({ user: 1, lastReadAt: -1 });
readingHistorySchema.index({ user: 1, isCompleted: 1 });

export const ReadingHistory = mongoose.model<IReadingHistory>(
  'ReadingHistory',
  readingHistorySchema
);
