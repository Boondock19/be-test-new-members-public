import mongoose from 'mongoose';

/**
 * Post model. Data layer (Mongoose).
 *
 * Only the document shape and schema-level rules live here. NO business logic.
 *
 * Soft delete: posts are never physically removed. `isDeleted` flips to true and
 * `deletedAt` records when. Every read path in the repository filters on
 * `isDeleted: false`, so deleted posts disappear from finds/lists/aggregations
 * without losing the row (and without orphaning their comments).
 */
const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 160,
    },
    body: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 10000,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, // supports `GET /posts?author=<id>`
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
    timestamps: true, // adds createdAt / updatedAt
    versionKey: false,
  }
);

// Normalise JSON output: expose `id` instead of `_id`.
postSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('Post', postSchema);
