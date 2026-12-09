import "server-only";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/server/db/prisma";
export const { handlers, auth, signIn, signOut } = NextAuth({
 adapter: PrismaAdapter(db), providers: [Google], session: { strategy: "database" },
 pages: { signIn: "/signin" },
 callbacks: { session({session,user}) { return {...session,user:{...session.user,id:user.id}}; } },
});
