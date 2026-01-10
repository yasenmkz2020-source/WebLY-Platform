// import { PrismaClient } from "@prisma/client";

// declare global {
//   var prisma: PrismaClient | undefined;
// }

// export const db = globalThis.prisma || new PrismaClient();

// if (process.env.NODE_ENV !== "production") globalThis.prisma = db;

// FALLBACK: To prevent crash "Failed to load external module @prisma/client"
// We export a dummy object so imports don't fail, but usage will fail if strict.
export const db = {
    funnelTemplate: {
        findMany: async () => { throw new Error("Prisma Client Not Initialized found. Please use Supabase Client."); },
        create: async () => { throw new Error("Prisma Client Not Initialized. Please use Supabase Client."); },
        deleteMany: async () => { throw new Error("Prisma Client Not Initialized. Please use Supabase Client."); }
    }
} as any;
