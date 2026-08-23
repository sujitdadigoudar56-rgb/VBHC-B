// Prisma 7 no longer auto-runs seeds (see .agents/skills/prisma-upgrade-v7) — run explicitly:
//   npx prisma db seed
import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, type Prisma } from '../generated/prisma/client';
import { UserRole } from '../generated/prisma/enums';

const BCRYPT_SALT_ROUNDS = 12;

async function main() {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL as string,
  });
  const prisma = new PrismaClient({ adapter });

  const email = (
    process.env.SEED_SUPER_ADMIN_EMAIL ?? 'admin@vbhc.com'
  ).toLowerCase();
  const password = process.env.SEED_SUPER_ADMIN_PASSWORD;

  if (!password) {
    console.warn(
      '[seed] SEED_SUPER_ADMIN_PASSWORD is not set — using a dev-only default password. ' +
        'Set it in .env for anything beyond local development.',
    );
  }

  const passwordHash = await bcrypt.hash(
    password ?? 'ChangeMe123!',
    BCRYPT_SALT_ROUNDS,
  );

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
  await seedProjects(prisma);
  await seedVirtualExperiences(prisma);
  await seedTestimonials(prisma);
  await seedFinancialReports(prisma);
  await seedShareInfo(prisma);
  await seedSiteContent(prisma);

  await prisma.$disconnect();
}

// Matches the testimonial card in Figma node 1:1896 (NRI Corner). Also flags a
// few projects as NRI-popular so the "Projects Popular with NRI Buyers"
// carousel on that page has real data behind it.
async function seedTestimonials(prisma: PrismaClient) {
  const existingCount = await prisma.testimonial.count();
  if (existingCount > 0) {
    console.log(
      `[seed] ${existingCount} testimonial(s) already exist — skipping.`,
    );
    return;
  }

  await prisma.testimonial.createMany({
    data: [
      {
        clientName: 'Rajesh Kumar',
        clientLocation: 'Based in Dubai, UAE · Owner since 2021',
        quote:
          "Investing in VBHC from Dubai was completely painless. Their team managed the legal paperwork, guided me through the POA process, and provided transparent milestone reports. I've received timely handovers and solid rent appreciation.",
        rating: 5,
        isNriTestimonial: true,
        isFeatured: true,
      },
      {
        clientName: 'Meera Iyer',
        clientLocation: 'Based in Singapore · Owner since 2022',
        quote:
          'Virtual walkthroughs and monthly construction updates meant I never felt out of the loop despite being nine hours away. Possession happened exactly on the promised date.',
        rating: 5,
        isNriTestimonial: true,
      },
      {
        clientName: 'Arun Menon',
        clientLocation: 'Based in London, UK · Owner since 2023',
        quote:
          'The NRI desk handled forex guidance and documentation end to end. Pricing was exactly what was quoted on day one — no surprises at any milestone.',
        rating: 5,
        isNriTestimonial: true,
      },
    ],
  });
  console.log('[seed] Created 3 NRI testimonials.');

  const nriPopularSlugs = [
    'vbhc-serene-terraces',
    'vbhc-spring-orchards',
    'vbhc-oakwood-estates',
    'vbhc-palmhaven',
  ];
  const { count } = await prisma.project.updateMany({
    where: { slug: { in: nriPopularSlugs } },
    data: { isNriPopular: true },
  });
  console.log(`[seed] Flagged ${count} projects as NRI-popular.`);
}

// Matches the category cards in Figma node 1:1277 (Experience page carousel).
async function seedVirtualExperiences(prisma: PrismaClient) {
  const existingCount = await prisma.virtualExperience.count();
  if (existingCount > 0) {
    console.log(
      `[seed] ${existingCount} virtual experience(s) already exist — skipping.`,
    );
    return;
  }

  const experiences = [
    {
      title: 'Virtual Site Tours',
      description: 'Explore projects from anywhere',
      experienceType: 'SITE_TOUR',
      thumbnailUrl: '/images/experience-site-tours.png',
    },
    {
      title: 'Model Apartment Walkthrough',
      description: 'Step inside designed homes',
      experienceType: 'WALKTHROUGH',
      thumbnailUrl: '/images/experience-model-walkthrough.png',
    },
    {
      title: 'Neighbourhood Guide',
      description: 'Discover the lifestyle around communities',
      experienceType: 'NEIGHBOURHOOD',
      thumbnailUrl: '/images/experience-neighbourhood.png',
    },
    {
      title: 'Construction Progress',
      description: 'Watch your future home take shape',
      experienceType: 'CONSTRUCTION',
      thumbnailUrl: '/images/experience-construction.png',
    },
  ];

  await prisma.virtualExperience.createMany({ data: experiences });
  console.log(`[seed] Created ${experiences.length} virtual experiences.`);
}

// Matches the three carousels in Figma node 1:941 / 1:1009 / 1:1089 (Projects page).
// Property types come from the footer's "Residences" nav (Apartments, Villas,
// Plotted Estates) across every page.
async function seedProjects(prisma: PrismaClient) {
  const existingCount = await prisma.project.count();
  if (existingCount > 0) {
    console.log(`[seed] ${existingCount} project(s) already exist — skipping.`);
    return;
  }

  const propertyTypeSeeds = [
    {
      name: 'Apartments',
      slug: 'apartments',
      description: 'Multi-storey apartment residences.',
    },
    {
      name: 'Villas',
      slug: 'villas',
      description: 'Independent and row-house villas.',
    },
    {
      name: 'Plotted Estates',
      slug: 'plotted-estates',
      description: 'Serviced plotted developments.',
    },
  ];
  await prisma.propertyType.createMany({ data: propertyTypeSeeds });
  const propertyTypes = await prisma.propertyType.findMany();
  const typeBySlug = new Map(propertyTypes.map((t) => [t.slug, t.id]));
  console.log(`[seed] Created ${propertyTypeSeeds.length} property types.`);

  const projectSeeds: Array<{
    project: Prisma.ProjectCreateInput;
    links: Array<{ slug: string; bhkConfig?: string; priceRange?: string }>;
  }> = [
    // Completed (Past Portfolio)
    {
      project: {
        name: 'VBHC Palmhaven',
        slug: 'vbhc-palmhaven',
        location: 'Off Mysore Road, Bangalore',
        city: 'Bangalore',
        status: 'COMPLETED',
        unitsCompleted: 420,
        totalUnits: 420,
        deliveryDate: new Date('2021-12-01'),
        heroImageUrl: '/images/project-palmhaven.png',
        isPublished: true,
      },
      links: [{ slug: 'apartments', bhkConfig: '2 & 3 BHK Apartments' }],
    },
    {
      project: {
        name: 'VBHC Ridgeview',
        slug: 'vbhc-ridgeview',
        location: 'Chandapura, Bangalore',
        city: 'Bangalore',
        status: 'COMPLETED',
        unitsCompleted: 290,
        totalUnits: 290,
        deliveryDate: new Date('2022-12-01'),
        heroImageUrl: '/images/project-ridgeview.png',
        isPublished: true,
      },
      links: [{ slug: 'apartments', bhkConfig: '2 & 3 BHK Apartments' }],
    },
    {
      project: {
        name: 'VBHC Green Meadows',
        slug: 'vbhc-green-meadows',
        location: 'Electronic City, Bangalore',
        city: 'Bangalore',
        status: 'COMPLETED',
        unitsCompleted: 150,
        totalUnits: 150,
        deliveryDate: new Date('2023-12-01'),
        heroImageUrl: '/images/project-green-meadows.png',
        isPublished: true,
      },
      links: [{ slug: 'villas', bhkConfig: '3 & 4 BHK Villas' }],
    },
    // Ongoing (Present Portfolio)
    {
      project: {
        name: 'VBHC Serene Terraces',
        slug: 'vbhc-serene-terraces',
        location: 'Whitefield, Bangalore',
        city: 'Bangalore',
        status: 'ONGOING',
        totalUnits: 360,
        expectedCompletion: new Date('2026-06-01'),
        heroImageUrl: '/images/project-serene-terraces.png',
        isPublished: true,
      },
      links: [
        {
          slug: 'apartments',
          bhkConfig: '2 & 3 BHK Apartments',
          priceRange: '₹62L - ₹95L',
        },
      ],
    },
    {
      project: {
        name: 'VBHC Spring Orchards',
        slug: 'vbhc-spring-orchards',
        location: 'Electronic City Phase II, Bangalore',
        city: 'Bangalore',
        status: 'ONGOING',
        totalUnits: 480,
        expectedCompletion: new Date('2026-11-01'),
        heroImageUrl: '/images/project-spring-orchards.png',
        isPublished: true,
      },
      links: [
        {
          slug: 'apartments',
          bhkConfig: 'Smart Studios & 2 BHK',
          priceRange: '₹38L - ₹72L',
        },
      ],
    },
    {
      project: {
        name: 'VBHC Oakwood Estates',
        slug: 'vbhc-oakwood-estates',
        location: 'North Bangalore Corridor',
        city: 'Bangalore',
        status: 'ONGOING',
        totalUnits: 120,
        expectedCompletion: new Date('2027-06-01'),
        heroImageUrl: '/images/project-oakwood-estates.png',
        isPublished: true,
      },
      links: [
        {
          slug: 'villas',
          bhkConfig: 'Exclusive Row Houses',
          priceRange: '₹1.4Cr - ₹2.1Cr',
        },
      ],
    },
    // Upcoming (Future Portfolio)
    {
      project: {
        name: 'VBHC Horizon Heights',
        slug: 'vbhc-horizon-heights',
        location: 'Srinivaspura, Bangalore',
        city: 'Bangalore',
        description:
          'A visionary sky-apartment residential development conceptualized for high-density, smart urban planning and exceptional shared parks.',
        status: 'UPCOMING',
        expectedCompletion: new Date('2026-07-01'),
        heroImageUrl: '/images/project-horizon-heights.png',
        isPublished: true,
      },
      links: [{ slug: 'apartments' }],
    },
    {
      project: {
        name: 'VBHC Pine Meadows',
        slug: 'vbhc-pine-meadows',
        location: 'Devanahalli, Bangalore',
        city: 'Bangalore',
        description:
          'An expansive plotted estate project introducing advanced sustainable community water grids and eco-friendly landscaping.',
        status: 'UPCOMING',
        expectedCompletion: new Date('2026-10-01'),
        heroImageUrl: '/images/project-pine-meadows.png',
        isPublished: true,
      },
      links: [{ slug: 'plotted-estates' }],
    },
    {
      project: {
        name: 'VBHC Crestview Manor',
        slug: 'vbhc-crestview-manor',
        location: 'Sarjapur Road, Bangalore',
        city: 'Bangalore',
        description:
          'A collection of contemporary low-rise homes integrating green rooftop design and advanced building thermal efficiency.',
        status: 'UPCOMING',
        expectedCompletion: new Date('2027-01-01'),
        heroImageUrl: '/images/project-crestview-manor.png',
        isPublished: true,
      },
      links: [{ slug: 'villas' }],
    },
  ];

  for (const { project, links } of projectSeeds) {
    const created = await prisma.project.create({ data: project });
    for (const link of links) {
      const propertyTypeId = typeBySlug.get(link.slug);
      if (!propertyTypeId) continue;
      await prisma.projectPropertyType.create({
        data: {
          projectId: created.id,
          propertyTypeId,
          bhkConfig: link.bhkConfig,
          priceRange: link.priceRange,
        },
      });
    }
  }
  console.log(
    `[seed] Created ${projectSeeds.length} projects with property-type links.`,
  );
}

// Matches the press cards in Figma node 1:719 (Homes page, Press-Releases-Row).
async function seedPressReleases(prisma: PrismaClient) {
  const existingCount = await prisma.pressRelease.count();
  if (existingCount > 0) {
    console.log(
      `[seed] ${existingCount} press release(s) already exist — skipping.`,
    );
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
    console.log(
      `[seed] ${existingCount} latest update(s) already exist — skipping.`,
    );
    return;
  }

  const updates = [
    {
      title: 'Construction Milestone Met: Electronic City Phase III Ready',
      slug: 'electronic-city-phase-iii-ready',
      content:
        'Structural completion achieved ahead of the published delivery schedule.',
      imageUrl: '/images/update-1.png',
      category: 'Construction',
      publishedDate: new Date('2025-10-18'),
    },
    {
      title: 'Sustainability Review: Smart Water Systems Installed',
      slug: 'smart-water-systems-installed',
      content:
        'Rainwater harvesting and greywater recycling now live across active sites.',
      imageUrl: '/images/update-2.png',
      category: 'Sustainability',
      publishedDate: new Date('2025-09-30'),
    },
    {
      title: 'Annual Homeowners Conclave Details Published Online',
      slug: 'annual-homeowners-conclave-details',
      content:
        'Registration and agenda for the yearly residents conclave are now available.',
      imageUrl: '/images/update-3.png',
      category: 'Community',
      publishedDate: new Date('2025-07-15'),
    },
    {
      title: 'Community Infrastructure Development in North Bangalore',
      slug: 'community-infrastructure-north-bangalore',
      content:
        'Shared amenities and connectivity works progressing across the northern corridor.',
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
    // Non-founder directors from the Investors page board carousel
    // (Figma node 1:2133). Jaithirth Rao appears there too — he is already
    // seeded above with isBoardMember, so the board section picks him up
    // without a duplicate row.
    {
      fullName: 'S. N. Subrahmanyan',
      designation: 'Non-Executive Director',
      roleType: 'BOARD',
      bio: 'With extensive infrastructure execution expertise, S.N. Subrahmanyan drives operational standards, ensuring our design parameters align with heavy structural safety.',
      photoUrl: '/images/director-sn-subrahmanyan.png',
      isFounder: false,
      isBoardMember: true,
      displayOrder: 2,
    },
    {
      fullName: 'Sridhar Srinivasan',
      designation: 'Independent Director',
      roleType: 'BOARD',
      bio: 'Guiding the company on corporate audit processes, Sridhar ensures compliance, absolute transparency, and shareholder value creation are prioritised.',
      photoUrl: '/images/director-sridhar-srinivasan.png',
      isFounder: false,
      isBoardMember: true,
      displayOrder: 3,
    },
  ];

  // Per-member rather than an all-or-nothing count check: the board directors
  // were added after the founders had already been seeded, so a blanket
  // "table is non-empty, skip" would silently never insert them.
  const existing = await prisma.teamMember.findMany({
    select: { fullName: true },
  });
  const existingNames = new Set(existing.map((member) => member.fullName));
  const missing = members.filter(
    (member) => !existingNames.has(member.fullName),
  );

  if (missing.length === 0) {
    console.log(
      `[seed] All ${members.length} team members already exist — skipping.`,
    );
    return;
  }

  await prisma.teamMember.createMany({ data: missing });
  console.log(`[seed] Created ${missing.length} team member(s).`);
}

// Matches the "Financial Reports & Disclosures" grid in Figma node 1:2060.
// file_url points at the public site placeholder used in the design; real PDFs
// land here once the Media pipeline (Section 7) is wired up.
async function seedFinancialReports(prisma: PrismaClient) {
  const existingCount = await prisma.financialReport.count();
  if (existingCount > 0) {
    console.log(
      `[seed] ${existingCount} financial report(s) already exist — skipping.`,
    );
    return;
  }

  const publishedDate = new Date(Date.UTC(2025, 9, 1));
  const reports: Array<Prisma.FinancialReportCreateManyInput> = [
    {
      title: 'Annual Report 2024-25',
      reportType: 'ANNUAL_REPORT',
      fiscalYear: '2024-25',
      fileUrl: 'https://vbhc.com',
      publishedDate,
    },
    {
      title: 'Quarterly Results Q2 FY25',
      reportType: 'QUARTERLY_RESULT',
      fiscalYear: '2024-25',
      quarter: 'Q2',
      fileUrl: 'https://vbhc.com',
      publishedDate,
    },
    {
      title: 'Investor Presentation',
      reportType: 'INVESTOR_PRESENTATION',
      fiscalYear: '2024-25',
      fileUrl: 'https://vbhc.com',
      publishedDate,
    },
    {
      title: 'Corporate Governance Report',
      reportType: 'GOVERNANCE',
      fiscalYear: '2024-25',
      fileUrl: 'https://vbhc.com',
      publishedDate,
    },
    {
      title: 'Shareholding Pattern',
      reportType: 'SHAREHOLDING_PATTERN',
      fiscalYear: '2024-25',
      fileUrl: 'https://vbhc.com',
      publishedDate,
    },
    {
      title: 'Board of Directors',
      reportType: 'GOVERNANCE',
      fiscalYear: '2024-25',
      fileUrl: 'https://vbhc.com',
      publishedDate,
    },
  ];

  await prisma.financialReport.createMany({ data: reports });
  console.log(`[seed] Created ${reports.length} financial reports.`);
}

// Matches the "Share Information" panel in Figma node 1:2174. Single row by
// design — see IShareInfoRepository.
async function seedShareInfo(prisma: PrismaClient) {
  const existingCount = await prisma.shareInfo.count();
  if (existingCount > 0) {
    console.log('[seed] Share info already exists — skipping.');
    return;
  }

  await prisma.shareInfo.create({
    data: {
      title: 'Share Information',
      bseCode: '540000',
      nseCode: 'VBHC',
      isin: 'INE123H01018',
      registrarName: 'KFin Technologies Limited',
      registrarContact:
        'Karvy Selenium Tower B, Plot 31-32, Gachibowli, Financial District, Nanakramguda, Hyderabad 500032',
    },
  });
  console.log('[seed] Created share info.');
}

// Matches the copy in Figma node 1:388 ("The VBHC Footprint" statistics section).
async function seedCompanyStats(prisma: PrismaClient) {
  const existingCount = await prisma.companyStat.count();
  if (existingCount > 0) {
    console.log(
      `[seed] ${existingCount} company stat(s) already exist — skipping.`,
    );
    return;
  }

  const stats: Array<{ label: string; value: string; displayOrder: number }> = [
    {
      label: 'Years of Construction Excellence',
      value: '15+',
      displayOrder: 0,
    },
    { label: 'Homes Successfully Delivered', value: '7,500+', displayOrder: 1 },
    { label: 'Major Real Estate Projects', value: '15+', displayOrder: 2 },
    { label: 'Metro Cities Nationwide', value: '4', displayOrder: 3 },
    { label: 'Customer Satisfaction Index', value: '98%', displayOrder: 4 },
  ];

  await prisma.companyStat.createMany({ data: stats });
  console.log(`[seed] Created ${stats.length} company stats.`);
}

/**
 * The fixed marketing copy that used to be hardcoded in the frontend
 * components. Seeded here so a fresh database renders the Figma design exactly,
 * while content ops can edit any of it without a deploy.
 */
async function seedSiteContent(prisma: PrismaClient) {
  const existingCount = await prisma.siteContentBlock.count();
  if (existingCount > 0) {
    console.log(
      `[seed] ${existingCount} site content block(s) already exist - skipping.`,
    );
    return;
  }

  type BlockSeed = Omit<
    Prisma.SiteContentBlockCreateManyInput,
    'sectionKey' | 'displayOrder'
  >;

  const sections: Record<string, BlockSeed[]> = {
    // NRI Corner (Figma node 1:1755)
    'nri.benefits': [
      {
        title: 'RERA Compliant Projects',
        description:
          'Every housing community is strictly registered and delivered in absolute alignment with RERA standards for full regulatory confidence.',
      },
      {
        title: 'End-to-End NRI Support',
        description:
          'From virtual tours and regular construction milestones to legal workflows, our dedicated NRI desk handles everything seamlessly.',
      },
      {
        title: 'Transparent Pricing',
        description:
          'No hidden charges, honest quotes, and clear payment milestones mapped out precisely from day one of your property cycle.',
      },
      {
        title: 'Power of Attorney Assistance',
        description:
          'Secure digital management and processing of legally vetted Power of Attorney frameworks to execute your transaction hassle-free.',
      },
    ],
    'nri.process-steps': [
      {
        title: 'Initial Consultation',
        description:
          'Connect with our specialist NRI desk to align on your investment goals.',
      },
      {
        title: 'Property Selection',
        description:
          'Choose from our curated portfolio of legally cleared properties.',
      },
      {
        title: 'Documentation',
        description:
          'Hassle-free paperwork, digitised approvals, and simple POA processing.',
      },
      {
        title: 'Payment',
        description:
          'Flexible, structured payment plans with direct global forex guidance.',
      },
      {
        title: 'Handover',
        description:
          'Seamless virtual possession, document delivery, and property management.',
      },
    ],
    'nri.countries': [
      { title: 'United Arab Emirates' },
      { title: 'United States' },
      { title: 'United Kingdom' },
      { title: 'Singapore' },
      { title: 'Australia' },
      { title: 'Canada' },
      { title: 'Qatar' },
      { title: 'Saudi Arabia' },
      { title: 'Other' },
    ],
    'nri.contact-times': [
      { title: 'Morning (Local Time)' },
      { title: 'Afternoon (Local Time)' },
      { title: 'Evening (Local Time)' },
    ],
    // Private Consultation - Trust-Validation-Row (Figma node 1:1481)
    'private-consultation.trust-badges': [
      {
        iconUrl: '/icons/check-circle.svg',
        title: 'RERA Registered',
        description: 'Completely verified compliant plans',
      },
      {
        iconUrl: '/icons/award.svg',
        title: 'ISO 9001 Certified',
        description: 'Standardized quality workflows',
      },
      {
        iconUrl: '/icons/shield-check.svg',
        title: '15+ Years of Trust',
        description: 'Enduring structures across India',
      },
    ],
    // About Us - Contact-Strip-Section (Figma node 1:576)
    'about.contact-cards': [
      {
        iconUrl: '/icons/building-2.svg',
        title: 'Business Enquiry',
        description:
          'Seeking investment opportunities, institutional partnerships, or corporate bulk assets? Reach our executive desk.',
        linkLabel: 'Connect With Desk',
        linkUrl: '/private-consultation',
      },
      {
        iconUrl: '/icons/phone.svg',
        title: 'Customer Support',
        description:
          'Existing homeowners seeking assistance regarding documentation, possession timelines, or home care.',
        linkLabel: 'Open Support Desk',
        linkUrl: '/private-consultation',
      },
      {
        iconUrl: '/icons/megaphone.svg',
        title: 'Media & Careers',
        description:
          'Explore open positions within our engineering and corporate teams, or direct public relations inquiries.',
        linkLabel: 'View Opportunities',
        linkUrl: '/private-consultation',
      },
    ],
    // Investors (Figma node 1:2026)
    'investors.highlights': [
      {
        title: 'Strong Track Record',
        description:
          '15+ years of consistent execution. Over 7,500 homes successfully delivered on-schedule nationwide with verified customer delight indices.',
        imageUrl: '/images/investor-highlight-track-record.png',
      },
      {
        title: 'Asset-Light Model',
        description:
          'Efficient capital utilisation through structured Joint Venture partnerships, securing optimal land access without balance sheet weight.',
        imageUrl: '/images/investor-highlight-asset-light.png',
      },
      {
        title: 'Growing Demand',
        description:
          'Our core portfolio addresses the fastest growing segment of Indian real estate: high-integrity affordable and mid-segment housing.',
        imageUrl: '/images/investor-highlight-growing-demand.png',
      },
    ],
    'investors.contact-details': [
      {
        title: 'Compliance Officer',
        description: 'Company Secretary & Compliance Officer',
      },
      {
        title: 'Email & Phone Desk',
        description: 'ir@vbhc.com \u00b7 +91 80 4567 8901',
      },
      {
        title: 'Registered Office',
        description:
          'VBHC Value Homes Private Limited, 123 Harmony Heights, Phase 1, Road 4, Bengaluru, KA 560001',
      },
    ],
    // Homes - Social-Media-Section (Figma node 1:802)
    'homes.social-posts': [
      {
        imageUrl: '/images/social-1.png',
        description:
          'A vibrant playground structure at our integrated township, designed for safe family play.',
      },
      {
        imageUrl: '/images/social-2.png',
        description:
          'High-integrity concrete testing in our structural laboratory. Absolute transparency at every phase.',
      },
      {
        imageUrl: '/images/social-3.png',
        description:
          'Lush green walking track framing our upcoming plotted estate development project.',
      },
      {
        imageUrl: '/images/social-4.png',
        description:
          'A warm, sunlit living room display showing our clean architectural floor plan execution.',
      },
    ],
    'homes.social-platforms': [
      {
        title: 'Instagram',
        iconUrl: '/icons/platform-instagram.svg',
        linkUrl: '#',
      },
      {
        title: 'Facebook',
        iconUrl: '/icons/platform-facebook.svg',
        linkUrl: '#',
      },
      {
        title: 'LinkedIn',
        iconUrl: '/icons/platform-linkedin.svg',
        linkUrl: '#',
      },
      {
        title: 'Twitter',
        iconUrl: '/icons/platform-twitter.svg',
        linkUrl: '#',
      },
      {
        title: 'Newsroom',
        iconUrl: '/icons/platform-megaphone.svg',
        linkUrl: '#',
      },
    ],
  };

  const data: Prisma.SiteContentBlockCreateManyInput[] = Object.entries(
    sections,
  ).flatMap(([sectionKey, items]) =>
    items.map((item, index) => ({ ...item, sectionKey, displayOrder: index })),
  );

  await prisma.siteContentBlock.createMany({ data });
  console.log(
    `[seed] Created ${data.length} site content blocks across ${Object.keys(sections).length} sections.`,
  );
}

main().catch((error: unknown) => {
  console.error('[seed] Failed:', error);
  process.exit(1);
});
