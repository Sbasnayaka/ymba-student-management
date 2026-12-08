export const dynamic = "force-dynamic";

import { prisma } from "@/lib/prisma";
import { getAccessToken } from "@/lib/auth/cookies";
import { verifyAccessToken } from "@/lib/auth/tokens";
import { redirect } from "next/navigation";
import { BookOpen } from "lucide-react";

export default async function MyCoursesPage() {
  const token = await getAccessToken();
  if (!token) redirect("/login");
  const payload = await verifyAccessToken(token);
  if (!payload || payload.role !== "STUDENT") redirect("/login");

  const enrollments = await prisma.enrollment.findMany({
    where: { student: { userId: payload.sub } },
    include: { course: true },
    orderBy: { enrolledAt: "desc" }
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-2">My Courses</h1>
      <p className="text-muted mb-8">View the courses you are enrolled in.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {enrollments.length === 0 ? (
          <div className="col-span-2 bg-card border border-border p-8 rounded-2xl text-center text-muted">
            You are not enrolled in any courses yet.
          </div>
        ) : (
          enrollments.map((e) => (
            <div key={e.id} className="bg-card border border-border p-6 rounded-2xl shadow-sm">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 bg-peach rounded-xl flex items-center justify-center text-foreground flex-shrink-0">
                  <BookOpen size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold text-orange mb-1">{e.course.code}</p>
                  <h3 className="text-lg font-bold text-foreground">{e.course.title}</h3>
                  <p className="text-sm text-muted mt-2">{e.course.description || "No description provided."}</p>
                  
                  <div className="flex gap-4 mt-4 text-xs font-medium text-muted">
                    <span className="bg-background px-3 py-1 rounded-lg border border-border">{e.course.credits} Credits</span>
                    <span className="bg-lime/20 text-foreground px-3 py-1 rounded-lg border border-lime/30">{e.status}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
