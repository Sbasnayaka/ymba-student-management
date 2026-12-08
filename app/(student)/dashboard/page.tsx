export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { getAccessToken } from "@/lib/auth/cookies";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { redirect } from "next/navigation";
import { MemoryMatch } from "@/components/game/MemoryMatch";
import { BookOpen, GraduationCap } from "lucide-react";

export default async function StudentDashboard() {
  const token = await getAccessToken();
  if (!token) redirect("/login");
  const payload = await verifyAccessToken(token);
  if (!payload || payload.role !== "STUDENT") redirect("/login");

  const student = await prisma.student.findUnique({
    where: { userId: payload.sub },
    include: {
      enrollments: {
        include: { course: true },
        take: 3,
        orderBy: { enrolledAt: "desc" }
      },
      _count: { select: { enrollments: true } }
    }
  });

  if (!student) redirect("/login");

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Hi {student.firstName} ðŸ‘‹</h1>
        <p className="text-muted mt-1">Welcome back to your learning dashboard.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (Stats + Courses) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Stat Card */}
          <div className="bg-lime p-8 rounded-3xl flex items-center justify-between shadow-sm">
            <div>
              <p className="text-[#111110]/80 font-medium mb-1">Enrolled Courses</p>
              <p className="text-5xl font-bold text-[#111110]">{student._count.enrollments}</p>
            </div>
            <div className="h-20 w-20 bg-[#111110]/10 rounded-full flex items-center justify-center">
            <GraduationCap size={40} className="text-[#111110]" />
            </div>
          </div>

          {/* Recent Courses */}
          <div>
            <h2 className="text-xl font-bold text-foreground mb-4">Recent Courses</h2>
            <div className="space-y-4">
              {student.enrollments.length === 0 ? (
                <div className="bg-card border border-border p-6 rounded-2xl text-muted text-sm">
                  You are not enrolled in any courses yet.
                </div>
              ) : (
                student.enrollments.map((e) => (
                  <div key={e.id} className="bg-card border border-border p-4 rounded-2xl flex items-center gap-4">
                    <div className="h-12 w-12 bg-peach rounded-xl flex items-center justify-center text-foreground flex-shrink-0">
                      <BookOpen size={24} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-orange">{e.course.code}</p>
                      <p className="font-medium text-foreground">{e.course.title}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Right Column (Game) */}
        <div className="lg:col-span-1">
          <MemoryMatch />
        </div>
      </div>
    </div>
  );
}
