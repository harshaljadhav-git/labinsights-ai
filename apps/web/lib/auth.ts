// apps/web/lib/auth.ts
// Full NextAuth v5 configuration — runs server-side only (Node runtime).
// Uses PrismaAdapter, Google OAuth, Credentials (Argon2), JWT strategy with role.

import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import type { Role } from "@labinsight/types";
import authConfig from "./auth.config";

const isDemoMode = process.env.DEMO_MODE === "true";

// Dynamic import — argon2 uses native bindings, keep it lazy
async function verifyPassword(hash: string, password: string) {
  const argon2 = await import("argon2");
  return argon2.verify(hash, password);
}

// Build the NextAuth config dynamically depending on demo mode
async function buildConfig() {
  // In demo mode, skip Prisma entirely
  let adapter: any = undefined;
  let prismaClient: any = undefined;

  if (!isDemoMode) {
    const { PrismaAdapter } = await import("@auth/prisma-adapter");
    const { prisma } = await import("@/lib/prisma");
    adapter = PrismaAdapter(prisma);
    prismaClient = prisma;
  }

  return { adapter, prismaClient };
}

// ─── Providers ────────────────────────────────────────────────────────────────
function getProviders(prismaClient: any) {
  const providers: any[] = [];

  // Google OAuth — only if credentials are present
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    const Google = require("next-auth/providers/google").default;
    providers.push(
      Google({
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        allowDangerousEmailAccountLinking: true,
        profile(profile: any) {
          return {
            id: profile.sub,
            name: profile.name,
            email: profile.email,
            image: profile.picture,
            role: "PATIENT" as Role,
          };
        },
      })
    );
  }

  // Email / Password
  providers.push(
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string;
        const password = credentials?.password as string;

        if (!email || !password) return null;

        // Demo mode — accept demo credentials without DB
        if (isDemoMode) {
          if (email === "demo@labinsight.ai" && password === "Demo@1234") {
            return {
              id: "demo-user-id",
              name: "Demo Patient",
              email: "demo@labinsight.ai",
              image: null,
              role: "PATIENT" as Role,
            };
          }
          if (email === "admin@labinsight.ai" && password === "Admin@1234") {
            return {
              id: "demo-admin-id",
              name: "Demo Admin",
              email: "admin@labinsight.ai",
              image: null,
              role: "SUPER_ADMIN" as Role,
            };
          }
          return null;
        }

        // Look up user in database
        if (!prismaClient) return null;
        const user = await prismaClient.user.findUnique({
          where: { email: email.toLowerCase() },
        });

        if (!user || !user.passwordHash) return null;

        // Verify password with Argon2
        const isValid = await verifyPassword(user.passwordHash, password);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role as Role,
        };
      },
    })
  );

  return providers;
}

// ─── Initialize NextAuth ──────────────────────────────────────────────────────
// For demo mode we use a synchronous config without Prisma adapter
const nextAuthResult = isDemoMode
  ? NextAuth({
      ...authConfig,
      session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
      secret: process.env.NEXTAUTH_SECRET,
      debug: process.env.NODE_ENV === "development",
      providers: getProviders(null),
      callbacks: {
        ...authConfig.callbacks,
        async jwt({ token, user, trigger, session }) {
          if (user) {
            token.id = user.id;
            token.role = (user as { role?: Role }).role ?? ("PATIENT" as Role);
          }
          if (trigger === "update" && session) {
            if (session.name) token.name = session.name;
            if (session.image) token.picture = session.image;
          }
          return token;
        },
        async session({ session, token }) {
          if (session.user) {
            session.user.id = token.id as string;
            (session.user as { role: Role }).role = token.role as Role;
          }
          return session;
        },
      },
    })
  : // Production mode — with Prisma (lazy initialized)
    (() => {
      // We can't use top-level await, so we import synchronously
      // and rely on prisma generate having been run
      const { PrismaAdapter } = require("@auth/prisma-adapter");
      const { prisma } = require("@/lib/prisma");

      return NextAuth({
        ...authConfig,
        adapter: PrismaAdapter(prisma),
        session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
        secret: process.env.NEXTAUTH_SECRET,
        debug: process.env.NODE_ENV === "development",
        providers: getProviders(prisma),
        callbacks: {
          ...authConfig.callbacks,
          async jwt({ token, user, trigger, session }) {
            if (user) {
              token.id = user.id;
              token.role = (user as { role?: Role }).role ?? ("PATIENT" as Role);
            }
            if (trigger === "update" && session) {
              if (session.name) token.name = session.name;
              if (session.image) token.picture = session.image;
            }
            return token;
          },
          async session({ session, token }) {
            if (session.user) {
              session.user.id = token.id as string;
              (session.user as { role: Role }).role = token.role as Role;
            }
            return session;
          },
        },
        events: {
          async createUser({ user }) {
            if (user.id) {
              await prisma.user.update({
                where: { id: user.id },
                data: { role: "PATIENT" },
              });
            }
          },
        },
      });
    })();

export const { handlers, auth, signIn, signOut } = nextAuthResult;

// ── Type Augmentations ─────────────────────────────────────────────────────
declare module "next-auth" {
  interface User {
    role?: Role;
  }
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string | null;
      role: Role;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    role?: Role;
  }
}
