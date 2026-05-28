const { PrismaClient } = require('@prisma/client');
(async () => {
  const p = new PrismaClient();
  try {
    const cols = await p.$queryRawUnsafe("SELECT column_name, is_nullable, column_default FROM information_schema.columns WHERE table_name='Certificate' ORDER BY ordinal_position;");
    console.log(cols);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await p.$disconnect();
  }
})();
