
import "dotenv/config";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import prisma from "../config/db";

async function main() {
  const email = "fincore-treasury@system.local";

  let treasury = await prisma.user.findUnique({
    where: { email },
    include: { wallets: true },
  });

  if (!treasury) {
    const passwordHash = await bcrypt.hash(
      randomBytes(32).toString("hex"),
      10
    );

    treasury = await prisma.user.create({
      data: {
        fullName: "FinCore Platform Treasury",
        email,
        passwordHash,
        role: "PLATFORM_ADMIN",
        wallets: {
          create: {
            currency: "INR",
            availableBalance: 1000000,
            status: "ACTIVE",
          },
        },
      },
      include: { wallets: true },
    });
  }

  const wallet = treasury.wallets.find(
    (item) => item.currency === "INR"
  );

  if (!wallet) {
    throw new Error("Treasury INR wallet not found");
  }

  console.log("Treasury initialized successfully");
  console.log("Treasury Wallet ID:", wallet.id);
  console.log("Available Balance:", wallet.availableBalance.toString());
}

main()
  .catch((error) => {
    console.error("Treasury seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
