import { Router } from 'express';

import UserRepository from './user.repository.js';
import UserService from './user.service.js';
import UserController from './user.controller.js';
import * as schemas from './user.validation.js';

import { validate } from '../../middlewares/validate.js';
import { authenticate } from '../../middlewares/auth.js';

/**
 * Composition root for the module: layers are wired here.
 *   repository -> service -> controller
 *
 * Each request flows through:
 *   [auth?] -> validate -> controller -> service -> repository -> model
 */
const repository = new UserRepository();
const service = new UserService(repository);
const controller = new UserController(service);

const router = Router();

router.get('/', validate(schemas.listUsers), controller.list);

router.get('/:id', validate(schemas.getUser), controller.getById);

router.post('/', validate(schemas.createUser), controller.create);

// Mutations that require identity -> authenticate.
router.patch(
  '/:id',
  authenticate,
  validate(schemas.updateUser),
  controller.update
);

router.delete(
  '/:id',
  authenticate,
  validate(schemas.deleteUser),
  controller.remove
);

export default router;
