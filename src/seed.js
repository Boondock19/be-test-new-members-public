import User from './modules/users/user.model.js';

/**
 * Inserts example users if the collection is empty and returns the list.
 *
 * Important: with `mongodb-memory-server` the database lives INSIDE the Node
 * process, so we seed on server startup (see index.js), not from a separate
 * process. The printed _id values serve as auth "tokens":
 *   Authorization: Bearer <userId>
 */
async function seedUsers() {
  const count = await User.countDocuments();
  if (count > 0) {
    return User.find();
  }

  const users = await User.create([
    { name: 'Ada Lovelace', email: 'ada@example.com' },
    { name: 'Alan Turing', email: 'alan@example.com' },
    { name: 'Grace Hopper', email: 'grace@example.com' },
  ]);

  return users;
}

export { seedUsers };
