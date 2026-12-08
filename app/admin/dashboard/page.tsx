export const dynamic = "force-dynamic";

import { Users, BookOpen, GraduationCap } from "lucide-react";
import { prisma } from "@/lib/prisma";

// Server Component: Fetch directly from DB (faster than API)
async function getStats() {
  const [totalStudents, totalCourses, totalEnrollments] = await Promise.all([
    prisma.student.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
  ]);
  return { totalStudents, totalCourses, totalEnrollments };
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  const cards = [
    { title: "Total Students", value: stats.totalStudents, icon: Users, color: "bg-lime" },
    { title: "Total Courses", value: stats.totalCourses, icon: BookOpen, color: "bg-peach" },
    { title: "Total Enrollments", value: stats.totalEnrollments, icon: GraduationCap, color: "bg-orange" },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-2">Dashboard</h1>
      <p className="text-muted mb-8">Welcome to the admin panel overview.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((card, idx) => (
          <div key={idx} className="bg-card border border-border p-6 rounded-3xl shadow-sm flex items-center gap-6">
            <div className={`h-16 w-16 ${card.color} rounded-2xl flex items-center justify-center text-[#111110] dark:text-[#F8F8F2]`}>
              <card.icon size={32}  className={card.title === "Total Students" ? "text-[#111110]" : undefined}/>
            </div>
            <div>
              <p className="text-sm font-medium text-muted">{card.title}</p>
              <p className="text-3xl font-bold text-foreground">{card.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
