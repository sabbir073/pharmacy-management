import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { query } from '@/db';
import type { User } from '@/types/database';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const result = await query<User>(
          'SELECT id, email, password_hash, full_name, role, is_active FROM users WHERE email = $1',
          [credentials.email as string]
        );
        const user = result.rows[0];
        if (!user || !user.is_active) return null;

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.password_hash
        );
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.full_name,
          role: user.role,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 24 * 60 * 60, // 24 hours
    updateAge: 60 * 60,   // refresh token every 1 hour
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async authorized({ auth, request }) {
      const isAuthenticated = !!auth?.user;
      const { pathname } = request.nextUrl;
      const publicRoutes = ['/login', '/signup', '/forgot-password'];
      const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

      // Allow public routes always
      if (isPublicRoute) return true;

      // Require auth for everything else
      return isAuthenticated;
    },
    async jwt({ token, user, trigger }) {
      // Initial sign in - attach user data to token
      if (user) {
        token.role = user.role;
        token.userId = user.id!;
      }

      // Refresh user data from DB periodically (on session update)
      if (trigger === 'update' && token.userId) {
        try {
          const result = await query<User>(
            'SELECT id, full_name, role, is_active FROM users WHERE id = $1',
            [token.userId as string]
          );
          const dbUser = result.rows[0];
          if (dbUser && dbUser.is_active) {
            token.name = dbUser.full_name;
            token.role = dbUser.role;
          } else if (dbUser && !dbUser.is_active) {
            // User deactivated - clear role to signal invalid session
            token.userId = '' as any;
            token.role = '' as any;
            return token;
          }
        } catch {
          // DB error - keep existing token data
        }
      }

      return token;
    },
    async session({ session, token }) {
      // Token was invalidated (empty) - return empty session
      if (!token.userId) {
        return { ...session, user: undefined } as any;
      }

      if (session.user) {
        session.user.role = token.role as 'admin' | 'pharmacist';
        session.user.id = token.userId as string;
        session.user.name = token.name as string;
      }
      return session;
    },
  },
});
