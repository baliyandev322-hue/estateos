const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const org = await prisma.organization.upsert({
    where: { slug: 'mayank-chaudhary-shivya-residency-meerut' },
    update: {
      name: 'Mayank Chaudhary (Shivya Residency)',
      phone: '8476010972',
      city: 'Meerut',
      state: 'Uttar Pradesh',
      description: 'Official developer & sales desk for Shivya Residency — MDA Approved & Section 143 Residential Plots near NH-58 Siwaya Toll Plaza / Modipuram-Daurala Toll, Meerut.',
      isVerified: true
    },
    create: {
      name: 'Mayank Chaudhary (Shivya Residency)',
      slug: 'mayank-chaudhary-shivya-residency-meerut',
      type: 'DEVELOPER',
      phone: '8476010972',
      city: 'Meerut',
      state: 'Uttar Pradesh',
      description: 'Official developer & sales desk for Shivya Residency — MDA Approved & Section 143 Residential Plots near NH-58 Siwaya Toll Plaza / Modipuram-Daurala Toll, Meerut.',
      isVerified: true
    }
  });

  const slug = 'shivya-residency-mda-approved-143-plots-nh58-siwaya-toll-meerut';
  const data = {
    title: 'Shivya Residency — MDA Approved & Section 143 Residential Plots Near NH-58 Siwaya Toll Plaza, Meerut',
    slug,
    description: `Shivya Residency is a premier gated residential township strategically located near NH-58, Siwaya Toll Plaza (Modipuram – Daurala Toll Corridor), Meerut. Offering both Section 143 converted residential plots and MDA Approved colony plots with immediate registry & possession.

Available Plot Sizes: 100, 115, 120, 125, 130, and 150 Gaj (900 to 1,350 Sq.Ft).

Transparent Pricing Tiers:
• Section 143 Plots: Starting at ₹47,000 per Gaj (₹47 Lakhs for 100 Gaj)
• MDA Approved Plots: ₹65,000 per Gaj (₹65 Lakhs for 100 Gaj)

Township Amenities & Infrastructure:
• Wide & Grand Blacktop Roads
• Grand Club House & Modern Gym
• Underground Lighting & Electrification
• Landscaped Beautiful Green Park & Kids Play Area
• Gated Colony with 24x7 Security & Safe Green Living

Ideal for both end-use family living and high-appreciation NH-58 corridor investment. Contact Mayank Chaudhary directly on 8476010972 via Call or WhatsApp for site visit and plot availability.`,
    price: 4700000,
    pricePerSqFt: 5222,
    carpetAreaSqFt: 900,
    propertyType: 'PLOT',
    listingType: 'SALE',
    status: 'AVAILABLE',
    address: 'Near NH-58, Siwaya Toll Plaza (Modipuram - Daurala Toll Corridor)',
    localityName: 'NH-58 Siwaya Toll, Modipuram',
    city: 'Meerut',
    state: 'Uttar Pradesh',
    pinCode: '250110',
    latitude: 29.0856,
    longitude: 77.7024,
    images: JSON.stringify([
      '/uploads/shivya-residency/shivya-residency-main.jpg',
      '/uploads/shivya-residency/shivya-residency-park.jpg',
      '/uploads/shivya-residency/shivya-residency-roads.jpg'
    ]),
    amenities: JSON.stringify([
      'MDA Approved Colony',
      'Section 143 Plots Available',
      'Wide Blacktop Roads',
      'Grand Club House',
      'Modern Gym',
      'Underground Lighting',
      'Beautiful Green Park',
      'Gated Security'
    ]),
    reraId: 'MDA-APPROVED-SHIVYA-2026',
    truthScore: 95,
    isVerified: true,
    isFeatured: true,
    isPromoted: true,
    orgId: org.id,
    userId: null
  };

  const property = await prisma.property.upsert({
    where: { slug },
    update: data,
    create: data
  });

  console.log('SUCCESS_PUBLISHED:', property.slug, '| PRICE:', property.price, '| ORG:', org.name, org.phone);
}

run()
  .catch((err) => { console.error(err); process.exit(1); })
  .finally(() => prisma.$disconnect());
