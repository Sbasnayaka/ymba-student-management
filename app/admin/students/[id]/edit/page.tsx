import { StudentForm } from "@/components/admin/StudentForm";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function EditStudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) notFound();
  return <div><h1 className="text-3xl font-bold mb-6">Edit Student</h1><StudentForm initialData={student} isEdit={true} /></div>;
}