import { ZodError } from 'zod';

/**
 * Zod-based validation middleware.
 *
 * Accepts an object with optional schemas for each part of the request:
 *   validate({ body, params, query })
 *
 * If validation passes, it REPLACES req.body/params/query with the parsed
 * version (with coerced types and applied defaults). If it fails, responds
 * with 400 and a consistent list of errors.
 */
function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.params) Object.assign(req.params, schemas.params.parse(req.params));
      if (schemas.query) Object.assign(req.query, schemas.query.parse(req.query));
      if (schemas.body) req.body = schemas.body.parse(req.body);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        }));
        const error = new Error('Validation error');
        error.statusCode = 400;
        error.details = details;
        return next(error);
      }
      next(err);
    }
  };
}

export { validate };
