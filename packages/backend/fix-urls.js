const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const certificates = await prisma.certificate.findMany({
    where: {
      verificationUrl: {
        contains: 'localhost:3000'
      }
    }
  });

  console.log(`Found ${certificates.length} certificates with localhost in URL.`);

  for (const cert of certificates) {
    const newUrl = cert.verificationUrl.replace('http://localhost:3000', 'https://lakhilrajwelfarefoundation.com');
    await prisma.certificate.update({
      where: { id: cert.id },
      data: { verificationUrl: newUrl }
    });
    console.log(`Updated ${cert.certificateId} -> ${newUrl}`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
