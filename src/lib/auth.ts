import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { apiUrl } from "./env";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      // Q2(b)1: calls POST /api/v1/auth/login of the exam API
      async authorize(credentials) {
        if (!credentials?.username || !credentials.password) return null;
        try {
          const res = await fetch(apiUrl("/auth/login"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username: credentials.username, password: credentials.password }),
            cache: "no-store",
          });
          if (!res.ok) return null;
          const data = await res.json();
          const u = data.user;
          if (!data.accessToken || !u) return null;
          return {
            id: String(u.id ?? u.username ?? credentials.username),
            name: u.name ?? u.username ?? credentials.username,
            role: u.role,
            accessToken: data.accessToken,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    // role + API token live inside the encrypted JWT cookie (server side only)
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.accessToken = user.accessToken;
      }
      return token;
    },
    // only the role is exposed to the browser session; the API token is not
    async session({ session, token }) {
      session.user.id = token.sub ?? "";
      session.user.role = token.role;
      return session;
    },
  },
};
