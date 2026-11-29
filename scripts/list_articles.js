const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const articles = await prisma.article.findMany({
    select: {
      id: true,
      slug: true,
      title: true,
      category: true,
      readTimeMinutes: true,
      content: true,
    },
    orderBy: { publishedAt: 'desc' }
  });

  console.log(`Found ${articles.length} articles:`);
  for (const a of articles) {
    console.log(`- [${a.category}] "${a.title}" (slug: ${a.slug}, length: ${a.content ? a.content.length : 0} chars)`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
