import type { Request, Response } from 'express';

import { loginSchema, registerSchema } from '../schemas/auth.schemas.js';
import { getUserFromToken, loginUser, registerUser } from '../services/auth.service.js';
import { HttpError } from '../utils/httpError.js';

function serializeUser(user: { id: string; name: string; email: string; createdAt: Date }) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function register(request: Request, response: Response) {
  const parsedBody = registerSchema.safeParse(request.body);

  if (!parsedBody.success) {
    throw new HttpError(400, 'Registration details are invalid.', parsedBody.error.flatten());
  }

  const result = await registerUser(parsedBody.data);

  response.status(201).json({
    data: {
      user: serializeUser(result.user),
      token: result.token,
    },
  });
}

export async function login(request: Request, response: Response) {
  const parsedBody = loginSchema.safeParse(request.body);

  if (!parsedBody.success) {
    throw new HttpError(400, 'Login details are invalid.', parsedBody.error.flatten());
  }

  const result = await loginUser(parsedBody.data);

  response.status(200).json({
    data: {
      user: serializeUser(result.user),
      token: result.token,
    },
  });
}

export async function getCurrentUser(request: Request, response: Response) {
  const authHeader = request.header('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    throw new HttpError(401, 'Authentication is required.');
  }

  const user = await getUserFromToken(token);

  if (!user) {
    throw new HttpError(401, 'Authentication token is invalid or expired.');
  }

  response.status(200).json({
    data: {
      user: serializeUser(user),
    },
  });
}
