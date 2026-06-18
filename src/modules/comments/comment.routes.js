import { Router } from 'express';

/**
 * STUB — Comments module (TO BE IMPLEMENTED).
 *
 * Mirror the structure of the `users/` module. Replace this file with the
 * real router. Requirements in README.md (challenges 2, 3, 4).
 *
 * Design note: a comment belongs to a post and an author. Decide whether
 * these routes live at /comments, /posts/:postId/comments, or both.
 */
const router = Router();

router.all('/{*path}', (req, res) => {
  res.status(501).json({
    error: { message: 'Comments: not implemented. Follow the users/ pattern.' },
  });
});

export default router;
