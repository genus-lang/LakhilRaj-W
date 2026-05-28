import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding products and admin user...');

  // Create or ensure admin user exists. Use environment variables if provided,
  // otherwise fall back to a default that should be changed after first run.
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@lakhilraj.org';
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'ChangeMe123!';

  const existingAdmin = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL } });
  if (!existingAdmin) {
    const hashed = await bcrypt.hash(ADMIN_PASSWORD, 12);
    const admin = await prisma.user.create({
      data: {
        name: 'Administrator',
        email: ADMIN_EMAIL,
        password: hashed,
        role: 'ADMIN',
        emailVerified: true,
      },
      select: { id: true, email: true, role: true },
    });
    console.log(`  ✅ Created admin: ${admin.email} (role=${admin.role})`);
    console.log('  ⚠️  IMPORTANT: Change the seeded admin password immediately in production.');
  } else {
    console.log(`  ⏭️  Admin already exists: ${existingAdmin.email}`);
  }

  const products = [
    {
      name: 'Natural Jute Tote Bag',
      description:
        'Handcrafted natural jute tote bag, perfect for everyday use. Eco-friendly and durable, made by local artisans supporting rural livelihoods.',
      price: 450,
      mrp: 650,
      category: 'bags',
      stock: 45,
      badge: 'Handmade',
      images: [
        'https://images.unsplash.com/photo-1758487424832-a53ae6cdefdb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxuYXR1cmFsJTIwaGFuZG1hZGUlMjBwcm9kdWN0cyUyMGNyYWZ0JTIwZGlzcGxheXxlbnwxfHx8fDE3NzA1ODY0ODl8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      variants: { Size: ['Small', 'Medium', 'Large'], Color: ['Natural', 'Brown', 'Black'] },
    },
    {
      name: 'Eco-Friendly Canvas Bag',
      description:
        'Sustainable canvas bag designed for the conscious shopper. Made from 100% organic cotton by skilled artisans.',
      price: 380,
      mrp: 550,
      category: 'bags',
      stock: 32,
      badge: 'Eco-Friendly',
      images: [
        'https://images.unsplash.com/photo-1576192350050-d9e08ee1f122?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kbWFkZSUyMHRvdGUlMjBiYWclMjBlY28lMjBmcmllbmRseXxlbnwxfHx8fDE3NzA1ODY0ODd8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      variants: { Size: ['Small', 'Medium', 'Large'] },
    },
    {
      name: 'Artisan Leather Pouch',
      description:
        'Hand-stitched genuine leather pouch crafted by master artisans. Perfect for storing accessories, stationery, or as a clutch.',
      price: 550,
      mrp: 750,
      category: 'accessories',
      stock: 18,
      badge: 'Handmade',
      images: [
        'https://images.unsplash.com/photo-1722963296065-d5f164b46d8c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kbWFkZSUyMGxlYXRoZXIlMjBiYWclMjBhcnRpc2FuJTIwY3JhZnR8ZW58MXx8fHwxNzcwNTg2NDg4fDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      variants: { Size: ['Small', 'Medium'], Color: ['Brown', 'Tan', 'Black'] },
    },
    {
      name: 'Handwoven Cotton Scarf',
      description:
        "Lightweight and breathable handwoven cotton scarf. Each piece is unique, reflecting the artisan's individual style and technique.",
      price: 380,
      mrp: 500,
      category: 'fashion',
      stock: 56,
      badge: 'Handwoven',
      images: [
        'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kd292ZW4lMjBzY2FyZiUyMGFydGlzYW58ZW58MXx8fHwxNzM5MTcxMDkxfDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      variants: { Color: ['Blue', 'Red', 'Green', 'Yellow', 'White'] },
    },
    {
      name: 'Bamboo Kitchen Set',
      description:
        'Complete bamboo kitchen utensil set including spoons, spatulas, and tongs. Sustainable alternative to plastic kitchen tools.',
      price: 680,
      mrp: 900,
      category: 'home',
      stock: 28,
      badge: 'Sustainable',
      images: [
        'https://images.unsplash.com/photo-1556909212-d5b604d0c90d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiYW1ib28lMjBraXRjaGVuJTIwdXRlbnNpbHN8ZW58MXx8fHwxNzM5MTcxMDkxfDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      variants: { Set: ['Basic (5 pcs)', 'Complete (10 pcs)'] },
    },
    {
      name: 'Handcrafted Clay Pots',
      description:
        'Traditional terracotta clay pots handcrafted by local potters. Perfect for plants, cooking, or home decor.',
      price: 320,
      mrp: 450,
      category: 'home',
      stock: 40,
      badge: 'Traditional',
      images: [
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbGF5JTIwcG90JTIwaGFuZGNyYWZ0ZWR8ZW58MXx8fHwxNzM5MTcxMDkxfDA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      variants: { Size: ['Small', 'Medium', 'Large', 'Extra Large'] },
    },
  ];

  let created = 0;
  for (const p of products) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    if (!existing) {
      await prisma.product.create({ data: p });
      console.log(`  ✅ Created: ${p.name}`);
      created++;
    } else {
      console.log(`  ⏭️  Skipped (exists): ${p.name}`);
    }
  }

  console.log(`\n✅ Seeding complete. Created ${created} products.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
