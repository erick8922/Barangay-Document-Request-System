import { prisma } from "../config/prisma.js";

export async function isDatabaseConnected(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error: unknown) {
    console.error("Database connection failed:", error);
    return false;
  }
}