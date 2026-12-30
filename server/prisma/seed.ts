import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const documentTypes: string[] = [
  "Barangay Clearance",
  "Certificate of Residency",
  "Certificate of Indigency",
  "Certificate of Good Moral Character",
  "Business Clearance",
];

async function seedAdmin(): Promise<void> {
  const username = process.env.SEED_ADMIN_USERNAME;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!username || !password || password.length < 8) {
    throw new Error("Set SEED_ADMIN_USERNAME and SEED_ADMIN_PASSWORD (8+ characters) in .env");
  }

  await prisma.user.upsert({
    where: { username },
    update: {},
    create: {
      username,
      passwordHash: await bcrypt.hash(password, 10),
      fullName: "System Administrator",
      role: "ADMIN",
    },
  });

  console.log(`Admin account ready: ${username}`);
}

async function main(): Promise<void> {
  for (const name of documentTypes) {
    // upsert = insert only if it does not exist yet, so it is safe to run twice
    await prisma.documentType.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log(`Seeded ${documentTypes.length} document types`);
  await seedAdmin();
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());