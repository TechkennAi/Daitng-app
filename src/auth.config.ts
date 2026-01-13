import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/schemas/LoginSchema";

export default {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        try {
          // Validate credentials
          const validatedFields = loginSchema.safeParse(credentials);
          
          if (!validatedFields.success) {
            throw new Error('InvalidCredentials');
          }

          const { email, password } = validatedFields.data;

          // Find user
          const user = await prisma.user.findUnique({
            where: { email }
          });

          if (!user) {
            throw new Error('UserNotFound');
          }

          if (!user.password) {
            throw new Error('InvalidCredentials');
          }

          // Verify password
          const isValidPassword = await bcrypt.compare(password, user.password);

          if (!isValidPassword) {
            throw new Error('InvalidCredentials');
          }

          // Note: JWT strategy doesn't use database sessions

          // Return user object (without password)
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            image: user.image,
          };
        } catch (error) {
          console.error("Auth error:", error);
          // Re-throw the error so it can be caught by the frontend
          throw error;
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user }) {
      // JWT strategy doesn't require session management
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
