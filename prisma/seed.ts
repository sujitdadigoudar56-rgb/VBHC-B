// Prisma 7 no longer auto-runs seeds (see .agents/skills/prisma-upgrade-v7) — run explicitly:
//   npx prisma db seed
import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { UserRole } from '../generated/prisma/enums';

const BCRYPT_SALT_ROUNDS = 12;

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL as string });
  const prisma = new PrismaClient({ adapter });

  const email = (process.env.SEED_SUPER_ADMIN_EMAIL ?? 'admin@vbhc.com').toLowerCase();
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD;

  if (!password) {
    console.warn(
      '[seed] SEED_SUPER_ADMIN_PASSWORD is not set — using a dev-only default password. ' +
        'Set it in .env for anything beyond local development.',
    );
  }

  const passwordHash = await bcrypt.hash(password ?? 'ChangeMe123!', BCRYPT_SALT_ROUNDS);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`[seed] SUPER_ADMIN "${email}" already exists — skipping.`);
  } else {
    await prisma.user.create({
      data: {
        fullName: 'VBHC Super Admin',
        email,
        passwordHash,
        role: UserRole.SUPER_ADMIN,
      },
    });
    console.log(`[seed] Created SUPER_ADMIN "${email}".`);
  }

  await prisma.$disconnect();
}

main().catch((error: unknown) => {
  console.error('[seed] Failed:', error);
  process.exit(1);
});
