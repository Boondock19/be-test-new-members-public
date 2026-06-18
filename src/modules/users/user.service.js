/**
 * SERVICE layer. Business logic for User lives here.
 *
 */
class UserService {
  constructor(userRepository) {
    this.users = userRepository;
  }

  async create({ name, email }) {
    const existing = await this.users.findByEmail(email);
    if (existing) {
      const err = new Error('A user with that email already exists');
      err.statusCode = 409;
      throw err;
    }
    return this.users.create({ name, email });
  }

  async getById(id) {
    const user = await this.users.findById(id);
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }
    return user;
  }

  async list({ page = 1, limit = 20, sort = '-createdAt' }) {
    const skip = (page - 1) * limit;
    const { items, total } = await this.users.findMany({
      skip,
      limit,
      sort: parseSort(sort),
    });

    return {
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async update(id, data) {
    // If the email is changing, verify it does not collide with another user.
    if (data.email) {
      const existing = await this.users.findByEmail(data.email);
      if (existing && existing.id !== id) {
        const err = new Error('A user with that email already exists');
        err.statusCode = 409;
        throw err;
      }
    }
    const updated = await this.users.findByIdAndUpdate(id, data);
    if (!updated) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }
    return updated;
  }

  async remove(id) {
    const deleted = await this.users.findByIdAndDelete(id);
    if (!deleted) {
      const err = new Error('User not found');
      err.statusCode = 404;
      throw err;
    }
    return deleted;
  }
}

/**
 * Converts a sort string like "-createdAt" or "name" into the object
 * Mongoose expects: { createdAt: -1 } / { name: 1 }.
 */
function parseSort(sort) {
  if (sort.startsWith('-')) return { [sort.slice(1)]: -1 };
  return { [sort]: 1 };
}

export default UserService;
