import { CourseForm } from "@/components/admin/CourseForm";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = await prisma.course.findUnique({ where: { id } });
  if (!course) notFound();
  return <div><h1 className="text-3xl font-bold mb-6">Edit Course</h1><CourseForm initialData={course} isEdit={true} /></div>;
}