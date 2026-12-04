import { PrismaClient, Role, UserStatus } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const name = process.env.OWNER_NAME;
  const mobile = process.env.OWNER_MOBILE;
  if (!name || !mobile)
    throw new Error("OWNER_NAME and OWNER_MOBILE are required");
  await prisma.user.upsert({
    where: { mobile },
    update: { name, role: Role.OWNER, status: UserStatus.ACTIVE },
    create: { name, mobile, role: Role.OWNER, status: UserStatus.ACTIVE },
  });
  console.log(`Seeded owner ${mobile}`);
}

main().finally(() => prisma.$disconnect());
