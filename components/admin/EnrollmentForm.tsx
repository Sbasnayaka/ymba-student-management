"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z.object({
  studentId: z.string().uuid("Please select a student"),
  courseId: z.string().uuid("Please select a course"),
});

type FormData = z.infer<typeof formSchema>;

export function EnrollmentForm({ students, courses }: { students: any[]; courses: any[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);

    const res = await fetch("/api/admin/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error?.message || "Something went wrong");
      return;
    }

    router.push("/admin/enrollments");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-card border border-border rounded-2xl p-8 max-w-2xl">
      {error && <div className="mb-6 p-4 bg-orange/10 text-orange rounded-xl text-sm">{error}</div>}

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Select Student</label>
        <select {...register("studentId")} className="w-full p-3 bg-background border border-border rounded-xl text-foreground">
          <option value="">-- Choose a student --</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.firstName} {s.lastName} ({s.studentNumber})
            </option>
          ))}
        </select>
        {errors.studentId && <p className="text-orange text-xs mt-1">{errors.studentId.message}</p>}
      </div>

      <div className="mb-8">
        <label className="block text-sm font-medium mb-2">Select Course</label>
        <select {...register("courseId")} className="w-full p-3 bg-background border border-border rounded-xl text-foreground">
          <option value="">-- Choose a course --</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.title}
            </option>
          ))}
        </select>
        {errors.courseId && <p className="text-orange text-xs mt-1">{errors.courseId.message}</p>}
      </div>

      <div className="flex gap-4">
        <button type="submit" disabled={loading} className="bg-foreground text-background px-6 py-3 rounded-xl font-medium disabled:opacity-50">
          {loading ? "Enrolling..." : "Enroll Student"}
        </button>
        <button type="button" onClick={() => router.back()} className="px-6 py-3 rounded-xl border border-border font-medium">Cancel</button>
      </div>
    </form>
  );
}