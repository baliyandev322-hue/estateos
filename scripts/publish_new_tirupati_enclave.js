const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const org = await prisma.organization.findUnique({
    where: { slug: 'mayank-chaudhary-shivya-residency-meerut' }
  });

  if (!org) {
    throw new Error('Organization mayank-chaudhary-shivya-residency-meerut not found');
  }

  const slug = 'new-tirupati-enclave-residential-plots-daurala-outer-ring-road-meerut';
  const data = {
    title: 'New Tirupati Enclave — Residential Plots Near Daurala Outer Ring Road, Meerut',
    slug,
    description: `New Tirupati Enclave is a gated residential plotted township located right near the Daurala Outer Ring Road, Meerut. Priced attractively at ₹32,000 per Gaj (₹32 Lakhs for a 100 Gaj / 900 Sq.Ft plot), the colony features completed CC concrete roads, grand entrance gate, LED street lighting, perimeter boundary wall, and active residential construction.

Key Highlights:
• Rate: ₹32,000 per Gaj (₹3,556/Sq.Ft)
• Prime Connectivity: Near Daurala Outer Ring Road & NH-58 Corridor, Meerut
• Infrastructure Ready: Wide CC Concrete Roads, Tricolour LED Street Light Poles, & Grand Entrance Arch
• Plot Demarcation: Brick-marked boundaries ready for immediate possession & home construction
• Ideal for budget-friendly family living and high-growth Outer Ring Road investment.`,
    price: 3200000,
    pricePerSqFt: 3556,
    carpetAreaSqFt: 900,
    propertyType: 'PLOT',
    listingType: 'SALE',
    status: 'AVAILABLE',
    address: 'Near Daurala Outer Ring Road, NH-58 Corridor',
    localityName: 'Daurala Outer Ring Road',
    city: 'Meerut',
    state: 'Uttar Pradesh',
    pinCode: '250221',
    latitude: 29.1180,
    longitude: 77.6940,
    images: JSON.stringify([
      '/uploads/new-tirupati-enclave/gate-main.jpg',
      '/uploads/new-tirupati-enclave/night-lights.jpg',
      '/uploads/new-tirupati-enclave/road-aerial.jpg',
      '/uploads/new-tirupati-enclave/plots-construction.jpg',
      '/uploads/new-tirupati-enclave/plots-demarcation.jpg',
      '/uploads/new-tirupati-enclave/gate-aerial.jpg'
    ]),
    amenities: JSON.stringify([
      'Grand Entrance Gate',
      'CC Concrete Roads',
      'LED Street Lighting',
      'Gated Boundary Wall',
      'Demarcated Plots',
      'Outer Ring Road Access',
      'Immediate Construction Ready'
    ]),
    reraId: 'MEERUT-RING-ROAD-2026',
    truthScore: 91,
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

  console.log('SUCCESS_PUBLISHED:', property.slug, '| PRICE:', property.price, '| ORG:', org.name);
}

run()
  .catch((err) => { console.error(err); process.exit(1); })
  .finally(() => prisma.$disconnect());
