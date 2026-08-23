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

  await seedCompanyStats(prisma);
  await seedTeamMembers(prisma);

  await prisma.$disconnect();
}

// Matches the copy in Figma node 1:523 ("Our Founders") and 1:544
// ("Leadership Perspectives" carousel) on the About Us page.
async function seedTeamMembers(prisma: PrismaClient) {
  const existingCount = await prisma.teamMember.count();
  if (existingCount > 0) {
    console.log(`[seed] ${existingCount} team member(s) already exist — skipping.`);
    return;
  }

  const members = [
    {
      fullName: 'Jaithirth Rao',
      designation: 'Chairman & Managing Director',
      roleType: 'FOUNDER',
      bio: 'An alumnus of IIM Ahmedabad and University of Chicago, Jaithirth Rao brings over three decades of global financial and corporate leadership to VBHC. His pioneering vision governs our corporate mandate.',
      photoUrl: '/images/founder-jaithirth-rao.png',
      quote:
        'At VBHC, we operate not just as developers, but as engineers of community. A home is a foundational asset; its structural integrity, timeline delivery, and design clarity represent our social contract with our customers.',
      isFounder: true,
      isBoardMember: true,
      displayOrder: 0,
    },
    {
      fullName: 'P. Vasudevan',
      designation: 'Co-Founder & Executive Director',
      roleType: 'FOUNDER',
      bio: 'A seasoned construction and development expert, P. Vasudevan brings deep operational expertise to VBHC with over three decades of experience in project execution.',
      photoUrl: '/images/founder-p-vasudevan.png',
      isFounder: true,
      isBoardMember: true,
      displayOrder: 1,
    },
  ];

  await prisma.teamMember.createMany({ data: members });
  console.log(`[seed] Created ${members.length} team members.`);
}

// Matches the copy in Figma node 1:388 ("The VBHC Footprint" statistics section).
async function seedCompanyStats(prisma: PrismaClient) {
  const existingCount = await prisma.companyStat.count();
  if (existingCount > 0) {
    console.log(`[seed] ${existingCount} company stat(s) already exist — skipping.`);
    return;
  }

  const stats: Array<{ label: string; value: string; displayOrder: number }> = [
    { label: 'Years of Construction Excellence', value: '15+', displayOrder: 0 },
    { label: 'Homes Successfully Delivered', value: '7,500+', displayOrder: 1 },
    { label: 'Major Real Estate Projects', value: '15+', displayOrder: 2 },
    { label: 'Metro Cities Nationwide', value: '4', displayOrder: 3 },
    { label: 'Customer Satisfaction Index', value: '98%', displayOrder: 4 },
  ];

  await prisma.companyStat.createMany({ data: stats });
  console.log(`[seed] Created ${stats.length} company stats.`);
}

main().catch((error: unknown) => {
  console.error('[seed] Failed:', error);
  process.exit(1);
});
