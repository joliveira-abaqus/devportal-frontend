import type { PublicUser } from './user.types';

export interface AuthPayload {
  userId: string;
  email: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type LoginPayload = LoginInput;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export type RegisterPayload = RegisterInput;

export interface AuthResult {
  user: PublicUser;
  token: string;
}

export interface LogoutResponse {
  message: string;
}
