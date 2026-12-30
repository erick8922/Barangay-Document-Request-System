import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const documentTypes: string[] = [
  "Barangay Clearance",
  "Certificate of Residency",
  "Certificate of Indigency",
  "Certificate of Good Moral Character",
  "Business Clearance",
];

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
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());