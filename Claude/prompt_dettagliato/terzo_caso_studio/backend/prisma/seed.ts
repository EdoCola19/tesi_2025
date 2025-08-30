import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Seed admin user
  const hashedPassword = await bcrypt.hash('Password!123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Admin User',
    },
  });

  // Seed products
  const products = [
    { name: 'Laptop Dell XPS 13', sku: 'DELL-XPS-13', price: 1299.99, stock: 15 },
    { name: 'iPhone 15 Pro', sku: 'IPHONE-15-PRO', price: 999.99, stock: 25 },
    { name: 'Samsung Galaxy S24', sku: 'SAMSUNG-S24', price: 799.99, stock: 30 },
    { name: 'MacBook Pro 14"', sku: 'MBP-14-M3', price: 1999.99, stock: 8 },
    { name: 'iPad Air', sku: 'IPAD-AIR-5', price: 599.99, stock: 20 },
    { name: 'AirPods Pro', sku: 'AIRPODS-PRO-2', price: 249.99, stock: 50 },
    { name: 'Sony WH-1000XM5', sku: 'SONY-WH1000XM5', price: 399.99, stock: 12 },
    { name: 'Nintendo Switch OLED', sku: 'SWITCH-OLED', price: 349.99, stock: 18 },
    { name: 'PS5 Console', sku: 'PS5-CONSOLE', price: 499.99, stock: 5 },
    { name: 'Xbox Series X', sku: 'XBOX-SERIES-X', price: 499.99, stock: 7 },
    { name: 'Apple Watch Series 9', sku: 'WATCH-S9', price: 399.99, stock: 22 },
    { name: 'Google Pixel 8', sku: 'PIXEL-8', price: 699.99, stock: 16 },
    { name: 'Surface Pro 9', sku: 'SURFACE-PRO-9', price: 1099.99, stock: 10 },
    { name: 'Canon EOS R5', sku: 'CANON-R5', price: 3899.99, stock: 3 },
    { name: 'Sony Alpha A7 IV', sku: 'SONY-A7IV', price: 2499.99, stock: 6 },
    { name: 'DJI Mini 4 Pro', sku: 'DJI-MINI-4-PRO', price: 759.99, stock: 14 },
    { name: 'Tesla Model Y Accessories Kit', sku: 'TESLA-MY-KIT', price: 299.99, stock: 35 },
    { name: 'Dyson V15 Detect', sku: 'DYSON-V15', price: 749.99, stock: 9 },
    { name: 'KitchenAid Stand Mixer', sku: 'KA-MIXER-PRO', price: 449.99, stock: 13 },
    { name: 'Nespresso Vertuo', sku: 'NESPRESSO-VERTUO', price: 199.99, stock: 28 },
    { name: 'Ring Video Doorbell', sku: 'RING-DOORBELL-4', price: 199.99, stock: 19 },
    { name: 'Echo Dot (5th Gen)', sku: 'ECHO-DOT-5', price: 49.99, stock: 45 },
    { name: 'Fitbit Charge 6', sku: 'FITBIT-CHARGE-6', price: 159.99, stock: 31 },
    { name: 'Bose SoundLink Micro', sku: 'BOSE-MICRO', price: 99.99, stock: 24 },
    { name: 'Anker PowerCore 10000', sku: 'ANKER-PC-10K', price: 39.99, stock: 40 }
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: {},
      create: product,
    });
  }

  console.log('✅ Database seeded successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });