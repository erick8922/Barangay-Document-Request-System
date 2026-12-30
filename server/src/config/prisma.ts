import { PrismaClient } from "@prisma/client";

// One shared database client for the whole application
export const prisma = new PrismaClient();