import mongoose from 'mongoose';

/**
 * Comment model. Data layer (Mongoose).
 *
 * A comment belongs to a post and an author. Soft delete mirrors Post: comments
 * are flagged (`isDeleted` / `deletedAt`), never physically removed — this is
 * also what the post-delete cascade sets across a post's comments.
 */
const commentSchema = new mongoose.Schema(
  {
    body: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    post: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
      index: true, // supports listing/counting comments by post
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Normalise JSON output: expose `id` instead of `_id`.
commentSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Comment', commentSchema);
