export const dynamic = "force-dynamic";
import { prisma } from "@/lib/prisma";
import { EnrollmentForm } from "@/components/admin/EnrollmentForm";

export default async function NewEnrollmentPage() {
  // Fetch options for the dropdowns
  const students = await prisma.student.findMany({
    select: { id: true, firstName: true, lastName: true, studentNumber: true },
    orderBy: { firstName: 'asc' }
  });
  
  const courses = await prisma.course.findMany({
    where: { isActive: true },
    select: { id: true, code: true, title: true },
    orderBy: { code: 'asc' }
  });

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Enroll Student</h1>
      <EnrollmentForm students={students} courses={courses} />
    </div>
  );
}