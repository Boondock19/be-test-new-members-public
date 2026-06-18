import { Router } from 'express';

import userRoutes from '../modules/users/user.routes.js';
import postRoutes from '../modules/posts/post.routes.js';
import commentRoutes from '../modules/comments/comment.routes.js';

/**
 * Route aggregator. Mounts each module under its prefix.
 * Imported once from server.js.
 */
const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.use('/users', userRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);

export default router;
