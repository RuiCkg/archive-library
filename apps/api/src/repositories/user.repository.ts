import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { randomUUID } from 'node:crypto';

import type { UserRecord } from '../types/auth.types.js';

export type CreateUserInput = {
  name: string;
  email: string;
  passwordHash: string;
};

export interface UserRepository {
  create(input: CreateUserInput): Promise<UserRecord>;
  findByEmail(email: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
}

export class FileUserRepository implements UserRepository {
  private readonly filePath = join(process.cwd(), '.data', 'users.json');

  async create(input: CreateUserInput): Promise<UserRecord> {
    const users = await this.readUsers();
    const now = new Date();
    const user: UserRecord = {
      id: randomUUID(),
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: input.passwordHash,
      createdAt: now,
      updatedAt: now,
    };

    users.push(user);
    await this.writeUsers(users);

    return user;
  }

  async findByEmail(email: string): Promise<UserRecord | null> {
    const normalizedEmail = email.toLowerCase();
    const users = await this.readUsers();

    return users.find((user) => user.email.toLowerCase() === normalizedEmail) ?? null;
  }

  async findById(id: string): Promise<UserRecord | null> {
    const users = await this.readUsers();

    return users.find((user) => user.id === id) ?? null;
  }

  private async readUsers(): Promise<UserRecord[]> {
    try {
      const rawUsers = await readFile(this.filePath, 'utf8');
      const users = JSON.parse(rawUsers) as Array<
        Omit<UserRecord, 'createdAt' | 'updatedAt'> & {
          createdAt: string;
          updatedAt: string;
        }
      >;

      return users.map((user) => ({
        ...user,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt),
      }));
    } catch {
      return [];
    }
  }

  private async writeUsers(users: UserRecord[]) {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(users, null, 2));
  }
}

export const userRepository = new FileUserRepository();
