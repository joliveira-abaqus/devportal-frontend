import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

/** Garante que callbackUrl seja um caminho relativo seguro (evita open redirect) */
function buildSafeCallbackUrl(pathname: string, search: string): string {
  const fullPath = `${pathname}${search}`;
  if (fullPath.startsWith('/') && !fullPath.startsWith('//')) {
    return fullPath;
  }
  return '/dashboard';
}

/**
 * Protege rotas privadas validando o token JWT do NextAuth.
 * Rotas públicas (`/login`, `/register`) não redirecionam automaticamente para `/dashboard`
 * para evitar loop quando apenas o cookie httpOnly da API expira.
 */
export async function middleware(request: NextRequest): Promise<NextResponse> {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token || typeof token.id !== 'string' || token.id.length === 0) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set(
      'callbackUrl',
      buildSafeCallbackUrl(request.nextUrl.pathname, request.nextUrl.search),
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/requests/:path*'],
};
