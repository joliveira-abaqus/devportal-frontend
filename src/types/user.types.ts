/** Representação pública de usuário retornada pela API (GET /users, auth e relações) */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
}

/** Alias de compatibilidade usado nos componentes existentes */
export type UserSummary = PublicUser;

export interface User extends PublicUser {
  createdAt?: string;
}
