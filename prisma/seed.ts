import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const company = await prisma.company.upsert({
    where: { id: 'seed-company' },
    update: {},
    create: {
      id: 'seed-company',
      name: 'Sample Events Co.',
      industry: 'Hospitality',
      city: 'New York',
      phone: '+1 555 123 4567',
    },
  });

  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@shiftsphere.com' },
    update: {},
    create: {
      email: 'admin@shiftsphere.com',
      passwordHash: adminPassword,
      role: Role.ADMIN,
      isActive: true,
    },
  });

  const companyPassword = await bcrypt.hash('company123', 10);
  await prisma.user.upsert({
    where: { email: 'company@demo.com' },
    update: {},
    create: {
      email: 'company@demo.com',
      passwordHash: companyPassword,
      role: Role.COMPANY,
      companyId: company.id,
      isActive: true,
    },
  });

  console.log('Seed completed');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
