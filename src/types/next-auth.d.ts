import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: string;
      branchId?: number | null;
      permissions: string[];
    } & DefaultSession["user"];
  }

  interface User {
    role: string;
    branchId?: number | null;
    permissions: string[];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    branchId?: number | null;
    permissions: string[];
  }
}
