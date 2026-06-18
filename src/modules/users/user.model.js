import mongoose from 'mongoose';

/**
 * User model. Data layer (Mongoose).
 *
 */
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true, // creates a unique index -> 11000 error on duplicate
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true, // adds createdAt / updatedAt
    versionKey: false,
  }
);

// Normalise JSON output: expose `id` instead of `_id`.
userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
