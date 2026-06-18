import User from '../modules/users/user.model.js';

/**
 * SIMPLIFIED authentication for the exercise.
 *
 * In a real app you would validate a signed JWT (jsonwebtoken), check its
 * expiration, and extract the `sub`. Here, to skip crypto overhead, the
 * "token" is directly the user's _id:
 *
 *   Authorization: Bearer <userId>
 *
 * The middleware resolves that user and attaches it to `req.user`. Routes that
 * require identity (create/edit/delete) must go through here. The logic for
 * "this user owns the resource" does NOT belong here: that is authorization
 * and is handled in the service layer (see challenges in the README).
 */
async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      const err = new Error('Missing Authorization header: Bearer <userId>');
      err.statusCode = 401;
      throw err;
    }

    let user = null;
    // If the token is not a valid ObjectId, findById would throw a CastError —
    // treat it as 401 instead of 500.
    if (token.match(/^[0-9a-fA-F]{24}$/)) {
      user = await User.findById(token);
    }

    if (!user) {
      const err = new Error('Invalid token: user not found');
      err.statusCode = 401;
      throw err;
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export { authenticate };
