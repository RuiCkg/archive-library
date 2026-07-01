import type { Request } from 'express';

import type { PublicUser } from '../types/auth.types.js';
import { HttpError } from './httpError.js';

export function requireUser(request: Request): PublicUser {
  if (!request.user) {
    throw new HttpError(401, 'Authentication is required.');
  }

  return request.user;
}
