import express from 'express';

import routes from './routes/index.js';

/**
 * Builds the Express app and returns the instance WITHOUT calling listen().
 *
 * Separating construction from startup allows tests to import the app
 * and use it with supertest without opening a real port.
 */
function createApp() {
  const app = express();

  app.use(express.json());

  // Minimal logger (in a real app you'd use morgan/pino).
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      // eslint-disable-next-line no-console
      console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
    });
    next();
  });

  app.use('/api', routes);

  return app;
}

export { createApp };
