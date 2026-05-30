const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const email = 'admin@lakhilraj.org';
  const user = await prisma.user.findUnique({ where: { email } });
  console.log(user);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
