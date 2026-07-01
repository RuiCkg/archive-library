export type UserRecord = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicUser = Omit<UserRecord, 'passwordHash' | 'updatedAt'>;

export type AuthTokenPayload = {
  sub: string;
  email: string;
};
