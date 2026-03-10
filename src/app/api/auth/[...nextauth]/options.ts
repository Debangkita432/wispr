// src/app/api/auth/[...nextauth]/options.ts
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/user";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      id: "credentials",
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        await dbConnect();

        const identifier = String(credentials?.identifier ?? "");
        const password = String(credentials?.password ?? "");
        if (!identifier || !password) throw new Error("Missing credentials");

        // Note: include password if it's select:false in schema
        const userDoc: any = await UserModel.findOne({
          $or: [{ email: identifier }, { username: identifier }, { userName: identifier }],
        })
          .select("+password userName username isVerified isAcceptingMessage isAcceptingMessages email name image")
          .lean();

        if (!userDoc) throw new Error("No user found");
        if (!userDoc.isVerified) throw new Error("Please verify your account");

        const ok = await bcrypt.compare(password, String(userDoc.password));
        if (!ok) throw new Error("Incorrect password");

        // Normalize to primitives and NextAuth fields
        const normalized = {
          id: String(userDoc._id),
          email: userDoc.email != null ? String(userDoc.email) : null,
          name:
            userDoc.name != null
              ? String(userDoc.name)
              : userDoc.userName != null
              ? String(userDoc.userName)
              : null,
          username:
            userDoc.username != null
              ? String(userDoc.username)
              : userDoc.userName != null
              ? String(userDoc.userName)
              : null,
          isVerified: Boolean(userDoc.isVerified),
          isAcceptingMessages: Boolean(
            userDoc.isAcceptingMessages ?? userDoc.isAcceptingMessage
          ),
          image: userDoc.image != null ? String(userDoc.image) : null,
        };

        return normalized as any; // NextAuth will take this as the signed-in user
      },
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = (user as any).id as string;
        token.username = (user as any).username as string | undefined;
        token.isVerified = (user as any).isVerified as boolean | undefined;
        token.isAcceptingMessages = (user as any)
          .isAcceptingMessages as boolean | undefined;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.username = token.username as string | undefined;
        session.user.isVerified = token.isVerified as boolean | undefined;
        session.user.isAcceptingMessages =
          token.isAcceptingMessages as boolean | undefined;
      }
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/sign-in" },
};
