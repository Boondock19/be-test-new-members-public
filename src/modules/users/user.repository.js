import User from './user.model.js';

/**
 * REPOSITORY layer. The single point that talks to Mongoose for User.
 *
 * Encapsulates data access
 */
class UserRepository {
  create(data) {
    return User.create(data);
  }

  findById(id) {
    return User.findById(id);
  }

  findByEmail(email) {
    return User.findOne({ email });
  }

  /**
   * Paginated list. Returns items and total to build pagination metadata
   * in the layer above.
   */
  async findMany({ skip = 0, limit = 20, sort = { createdAt: -1 } } = {}) {
    const [items, total] = await Promise.all([
      User.find().sort(sort).skip(skip).limit(limit),
      User.countDocuments(),
    ]);
    return { items, total };
  }

  findByIdAndUpdate(id, data) {
    return User.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  findByIdAndDelete(id) {
    return User.findByIdAndDelete(id);
  }
}

export default UserRepository;
