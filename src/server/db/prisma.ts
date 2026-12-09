import "server-only";
import { PrismaClient } from "@prisma/client";
import { databaseUrl } from "./connection";
const globalDb = globalThis as unknown as { prisma?: PrismaClient; prismaUrl?: string };
const url = databaseUrl(process.env.DATABASE_URL);
export const db = globalDb.prisma && globalDb.prismaUrl === url
  ? globalDb.prisma : new PrismaClient({ datasourceUrl: url });
if (process.env.NODE_ENV !== "production") { globalDb.prisma = db; globalDb.prismaUrl = url; }
