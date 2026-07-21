import mongoose, { Schema, Document } from 'mongoose';

export interface IBook extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description: string;
  author: string;
  publisher?: string;
  isbn?: string;
  coverImage: string;
  fileUrl: string;
  fileType: 'pdf' | 'epub';
  fileSize: number;
  pages?: number;
  language: string;
  edition?: string;
  version?: string;
  category: mongoose.Types.ObjectId;
  tags: string[];
  course?: string;
  semester?: number;
  branch?: string;
  exam?: string;
  isPremium: boolean;
  isFree: boolean;
  isApproved: boolean;
  uploadedBy: mongoose.Types.ObjectId;
  downloadCount: number;
  viewCount: number;
  averageRating: number;
  ratingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const bookSchema = new Schema<IBook>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [300, 'Title cannot exceed 300 characters'],
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
    },
    publisher: {
      type: String,
      trim: true,
    },
    isbn: {
      type: String,
      trim: true,
    },
    coverImage: {
      type: String,
      default: '',
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    fileType: {
      type: String,
      enum: ['pdf', 'epub'],
      default: 'pdf',
    },
    fileSize: {
      type: Number,
      default: 0,
    },
    pages: {
      type: Number,
    },
    language: {
      type: String,
      default: 'English',
      trim: true,
    },
    edition: {
      type: String,
      trim: true,
    },
    version: {
      type: String,
      trim: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    course: {
      type: String,
      trim: true,
    },
    semester: {
      type: Number,
      min: 1,
      max: 12,
    },
    branch: {
      type: String,
      trim: true,
    },
    exam: {
      type: String,
      trim: true,
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    isFree: {
      type: Boolean,
      default: true,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    ratingCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Full-text search index
bookSchema.index(
  { title: 'text', author: 'text', description: 'text', tags: 'text' },
  { 
    weights: { title: 10, author: 5, tags: 3, description: 1 },
    language_override: 'dummy'
  }
);

// Query indexes
bookSchema.index({ category: 1 });
bookSchema.index({ course: 1, semester: 1 });
bookSchema.index({ exam: 1 });
bookSchema.index({ language: 1 });
bookSchema.index({ isApproved: 1, createdAt: -1 });
bookSchema.index({ isApproved: 1, downloadCount: -1 });
bookSchema.index({ isApproved: 1, viewCount: -1 });
bookSchema.index({ uploadedBy: 1 });

export const Book = mongoose.model<IBook>('Book', bookSchema);
