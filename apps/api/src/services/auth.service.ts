import bcrypt from 'bcrypt';
import jwt, { type SignOptions } from 'jsonwebtoken';

import { env } from '../config/env.js';
import { userRepository } from '../repositories/user.repository.js';
import type { AuthTokenPayload, PublicUser, UserRecord } from '../types/auth.types.js';
import { HttpError } from '../utils/httpError.js';

const passwordSaltRounds = 12;

function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function signToken(user: PublicUser) {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
  };
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
}

export async function registerUser(input: { name: string; email: string; password: string }) {
  const existingUser = await userRepository.findByEmail(input.email);

  if (existingUser) {
    throw new HttpError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(input.password, passwordSaltRounds);
  const user = toPublicUser(
    await userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    }),
  );

  return {
    user,
    token: signToken(user),
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const userRecord = await userRepository.findByEmail(input.email);

  if (!userRecord) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const passwordMatches = await bcrypt.compare(input.password, userRecord.passwordHash);

  if (!passwordMatches) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const user = toPublicUser(userRecord);

  return {
    user,
    token: signToken(user),
  };
}

export async function getUserFromToken(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;
    const user = await userRepository.findById(payload.sub);

    return user ? toPublicUser(user) : null;
  } catch {
    return null;
  }
}
