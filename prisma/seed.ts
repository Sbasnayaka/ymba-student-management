// prisma/seed.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client";
import bcrypt from "bcryptjs";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Starting seeding...');

  const passwordHash = await bcrypt.hash('Password123!', 12);
  const studentPasswordHash = await bcrypt.hash('Student123!', 12);

  // 1. Create Admin
  const admin = await prisma.user.upsert({
    where: { email: 'admin@ymba.test' },
    update: {},
    create: {
      email: 'admin@ymba.test',
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });
  console.log(`Admin created/verified: ${admin.email}`);

  // 2. Create Students (with User records)
  const student1 = await prisma.user.upsert({
    where: { email: 'student1@ymba.test' },
    update: {},
    create: {
      email: 'student1@ymba.test',
      passwordHash: studentPasswordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
      student: {
        create: {
          studentNumber: 'YMBA-2026-001',
          firstName: 'Alice',
          lastName: 'Smith',
          phone: '+1234567890',
          address: '123 Campus Drive',
        },
      },
    },
  });
  console.log(`Student created/verified: ${student1.email}`);

  const student2 = await prisma.user.upsert({
    where: { email: 'student2@ymba.test' },
    update: {},
    create: {
      email: 'student2@ymba.test',
      passwordHash: studentPasswordHash,
      role: 'STUDENT',
      status: 'ACTIVE',
      student: {
        create: {
          studentNumber: 'YMBA-2026-002',
          firstName: 'Bob',
          lastName: 'Jones',
          phone: '+0987654321',
        },
      },
    },
  });
  console.log(`Student created/verified: ${student2.email}`);

  // 3. Create Courses
  const courses = [
    { code: 'CS101', title: 'Intro to Computer Science', credits: 4, capacity: 50 },
    { code: 'MATH101', title: 'Calculus I', credits: 3, capacity: 40 },
    { code: 'ENG101', title: 'English Composition', credits: 3, capacity: 30 },
  ];

  for (const courseData of courses) {
    const course = await prisma.course.upsert({
      where: { code: courseData.code },
      update: {},
      create: courseData,
    });
    console.log(`Course created/verified: ${course.code}`);
  }

  // 4. Create Enrollments (Student 1 -> CS101, MATH101; Student 2 -> CS101)
  // Fetch IDs first
  const s1 = await prisma.student.findUnique({ where: { userId: student1.id } });
  const s2 = await prisma.student.findUnique({ where: { userId: student2.id } });
  const c1 = await prisma.course.findUnique({ where: { code: 'CS101' } });
  const c2 = await prisma.course.findUnique({ where: { code: 'MATH101' } });

  if (s1 && s2 && c1 && c2) {
    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId: s1.id, courseId: c1.id } },
      update: {},
      create: { studentId: s1.id, courseId: c1.id },
    });
    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId: s1.id, courseId: c2.id } },
      update: {},
      create: { studentId: s1.id, courseId: c2.id },
    });
    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId: s2.id, courseId: c1.id } },
      update: {},
      create: { studentId: s2.id, courseId: c1.id },
    });
    console.log('Enrollments created/verified.');
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });