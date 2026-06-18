import { Router } from 'express';

/**
 * STUB — Posts module (TO BE IMPLEMENTED).
 *
 * Mirror the structure of the `users/` module:
 *   post.model.js  post.repository.js  post.service.js
 *   post.controller.js  post.validation.js  post.routes.js
 *
 * Then replace this file with the real router. The code below only exists so
 * the server starts and shows the endpoints as "not implemented".
 *
 * Requirements in README.md (challenges 1, 3, 4, 5, 6).
 */
const router = Router();

router.all('/{*path}', (req, res) => {
  res.status(501).json({
    error: { message: 'Posts: not implemented. Follow the users/ pattern.' },
  });
});

export default router;
