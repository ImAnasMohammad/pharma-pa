import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { UserRepository } from "@/repositories/user.repository";
import { NextAuthOptions } from "next-auth";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    CredentialsProvider({
      id: "credentials",
      name: "Staff Login",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials");
        }

        const user = await UserRepository.findByEmail(credentials.email);
        if (!user || !user.password_hash) {
          throw new Error("User not found or password not set");
        }

        const isValid = await bcrypt.compare(credentials.password, user.password_hash);
        if (!isValid) {
          throw new Error("Invalid password");
        }

        if (!user.is_active) {
          throw new Error("Account is suspended");
        }

        return { 
          id: user.id.toString(), 
          name: user.name, 
          email: user.email, 
          role: user.role_name || 'Employee',
          permissions: user.permissions || [],
          branchId: user.branch_id || null
        } as any;
      }
    }),
    CredentialsProvider({
      id: "otp",
      name: "OTP Login",
      credentials: {
        phone: { label: "Phone Number", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      async authorize(credentials) {
         // OTP implementation remains a placeholder or uses existing logic
         return null; 
      }
    }),
  ],
  callbacks: {
    async signIn({ user, account }: { user: any, account: any }) {
      if (account.provider === "google") {
        try {
          let dbUser = await UserRepository.findByEmail(user.email);
          
          if (!dbUser) {
            const userId = await UserRepository.create({
              name: user.name,
              email: user.email,
              google_id: user.id,
              role_name: 'Customer'
            });
            user.id = userId.toString();
            user.role = 'Customer';
            user.permissions = [];
          } else {
            if (!dbUser.google_id) {
              await UserRepository.updateGoogleId(dbUser.id, user.id);
            }
            user.id = dbUser.id.toString();
            user.role = dbUser.role_name;
            user.branchId = dbUser.branch_id;
            user.permissions = dbUser.permissions;
          }

          if (!dbUser.is_active) {
            return false;
          }

          return true;
        } catch (error) {
          console.error("Error during Google sign-in persistence:", error);
          return false;
        }
      }
      return true;
    },
    async jwt({ token, user }: { token: any, user: any }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || 'Customer';
        token.branchId = (user as any).branchId || null;
        token.permissions = (user as any).permissions || [];
      }
      return token;
    },
    async session({ session, token }: { session: any, token: any }) {
      if (token) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).branchId = token.branchId;
        (session.user as any).permissions = token.permissions;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
