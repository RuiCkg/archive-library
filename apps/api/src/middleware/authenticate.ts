import type { NextFunction, Request, Response } from 'express';

import { getUserFromToken } from '../services/auth.service.js';
import { HttpError } from '../utils/httpError.js';

export async function authenticate(request: Request, _response: Response, next: NextFunction) {
  const authHeader = request.header('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    next(new HttpError(401, 'Authentication is required.'));
    return;
  }

  const user = await getUserFromToken(token);

  if (!user) {
    next(new HttpError(401, 'Authentication token is invalid or expired.'));
    return;
  }

  request.user = user;
  next();
}
