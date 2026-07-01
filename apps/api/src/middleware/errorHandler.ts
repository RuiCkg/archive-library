import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof HttpError) {
    response.status(error.statusCode).json({
      message: error.message,
      details: error.details,
    });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      message: 'Request validation failed.',
      details: error.flatten(),
    });
    return;
  }

  if (env.NODE_ENV !== 'test') {
    console.error(error);
  }

  response.status(500).json({
    message: 'Something went wrong.',
  });
};
