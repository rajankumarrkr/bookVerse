import mongoose, { Schema, Document } from 'mongoose';

export interface IDownload extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  book: mongoose.Types.ObjectId;
  createdAt: Date;
}

const downloadSchema = new Schema<IDownload>(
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
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

downloadSchema.index({ user: 1, createdAt: -1 });
downloadSchema.index({ book: 1 });

export const Download = mongoose.model<IDownload>('Download', downloadSchema);
