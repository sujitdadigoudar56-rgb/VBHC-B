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
  await seedPressReleases(prisma);
  await seedLatestUpdates(prisma);

  await prisma.$disconnect();
}

// Matches the press cards in Figma node 1:719 (Homes page, Press-Releases-Row).
async function seedPressReleases(prisma: PrismaClient) {
  const existingCount = await prisma.pressRelease.count();
  if (existingCount > 0) {
    console.log(`[seed] ${existingCount} press release(s) already exist — skipping.`);
    return;
  }

  const releases = [
    {
      title: 'VBHC Unveils New Tower in North Bangalore Portfolio',
      slug: 'vbhc-unveils-new-tower-north-bangalore',
      content:
        'A significant milestone in our sustainable urban development strategy, expanding access to exceptional residential homes in high-growth submarkets.',
      imageUrl: '/images/press-1.png',
      category: 'Corporate',
      publishedDate: new Date('2025-10-24'),
      isFeatured: true,
    },
    {
      title: 'National Construction Excellence Award Conferred on VBHC',
      slug: 'national-construction-excellence-award',
      content:
        'Our commitment to strict corporate governance and structural excellence has been honored at the annual national infrastructure conference.',
      imageUrl: '/images/press-2.png',
      category: 'Awards',
      publishedDate: new Date('2025-09-12'),
    },
    {
      title: 'Jaithirth Rao Addresses Housing Summit on Urban Planning',
      slug: 'jaithirth-rao-addresses-housing-summit',
      content:
        "A visionary blueprint detailing modern architectural frameworks that support robust residential infrastructure for India's future generations.",
      imageUrl: '/images/press-3.png',
      category: 'Leadership',
      publishedDate: new Date('2025-08-05'),
    },
    {
      title: 'New Sustainability Benchmarks Announced for FY26',
      slug: 'new-sustainability-benchmarks-fy26',
      content:
        'Enhanced reporting and operational targets to support long-term environmental stewardship across all project sites.',
      imageUrl: '/images/press-4.png',
      category: 'Sustainability',
      publishedDate: new Date('2025-07-22'),
    },
  ];

  await prisma.pressRelease.createMany({ data: releases });
  console.log(`[seed] Created ${releases.length} press releases.`);
}

// Matches the update cards in Figma node 1:770 (Homes page, Latest-Updates-Row).
async function seedLatestUpdates(prisma: PrismaClient) {
  const existingCount = await prisma.latestUpdate.count();
  if (existingCount > 0) {
    console.log(`[seed] ${existingCount} latest update(s) already exist — skipping.`);
    return;
  }

  const updates = [
    {
      title: 'Construction Milestone Met: Electronic City Phase III Ready',
      slug: 'electronic-city-phase-iii-ready',
      content: 'Structural completion achieved ahead of the published delivery schedule.',
      imageUrl: '/images/update-1.png',
      category: 'Construction',
      publishedDate: new Date('2025-10-18'),
    },
    {
      title: 'Sustainability Review: Smart Water Systems Installed',
      slug: 'smart-water-systems-installed',
      content: 'Rainwater harvesting and greywater recycling now live across active sites.',
      imageUrl: '/images/update-2.png',
      category: 'Sustainability',
      publishedDate: new Date('2025-09-30'),
    },
    {
      title: 'Annual Homeowners Conclave Details Published Online',
      slug: 'annual-homeowners-conclave-details',
      content: 'Registration and agenda for the yearly residents conclave are now available.',
      imageUrl: '/images/update-3.png',
      category: 'Community',
      publishedDate: new Date('2025-07-15'),
    },
    {
      title: 'Community Infrastructure Development in North Bangalore',
      slug: 'community-infrastructure-north-bangalore',
      content: 'Shared amenities and connectivity works progressing across the northern corridor.',
      imageUrl: '/images/update-4.png',
      category: 'Community',
      publishedDate: new Date('2025-06-02'),
    },
  ];

  await prisma.latestUpdate.createMany({ data: updates });
  console.log(`[seed] Created ${updates.length} latest updates.`);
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
