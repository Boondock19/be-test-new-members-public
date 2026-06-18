import { z } from 'zod';

/**
 * User validation schemas (zod).
 *
 */

const objectId = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Must be a valid ObjectId');

const createUser = {
  body: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email(),
  }),
};

const getUser = {
  params: z.object({ id: objectId }),
};

const updateUser = {
  params: z.object({ id: objectId }),
  body: z
    .object({
      name: z.string().trim().min(2).max(80).optional(),
      email: z.string().trim().toLowerCase().email().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'You must send at least one field to update',
    }),
};

const deleteUser = {
  params: z.object({ id: objectId }),
};

const listUsers = {

  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sort: z.enum(['createdAt', '-createdAt', 'name', '-name']).default('-createdAt'),
  }),
};

export { createUser, getUser, updateUser, deleteUser, listUsers, objectId };
