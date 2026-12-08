"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z.object({
  code: z.string().min(1, "Required"),
  title: z.string().min(1, "Required"),
  description: z.string().optional(),
  credits: z.coerce.number().min(1, "Min 1 credit"),
  capacity: z.coerce.number().min(1, "Min 1 capacity"),
  isActive: z.boolean().default(true),
});

type FormInput = z.input<typeof formSchema>;
type FormData = z.output<typeof formSchema>;

export function CourseForm({ initialData, isEdit = false }: { initialData?: any; isEdit?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
  register,
  handleSubmit,
  formState: { errors },
} = useForm<FormInput, any, FormData>({
  resolver: zodResolver(formSchema),
  defaultValues: isEdit
  ? initialData
  : {
      code: "",
      title: "",
      description: "",
      credits: undefined,
      capacity: undefined,
      isActive: true,
    },
});


  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);

    const url = isEdit ? `/api/admin/courses/${initialData.id}` : "/api/admin/courses";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error?.message || "Something went wrong");
      return;
    }

    router.push("/admin/courses");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-card border border-border rounded-2xl p-8 max-w-2xl">
      {error && <div className="mb-6 p-4 bg-orange/10 text-orange rounded-xl text-sm">{error}</div>}

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium mb-2">Course Code</label>
          <input {...register("code")} placeholder="e.g. CS101" className="w-full p-3 bg-background border border-border rounded-xl uppercase" />
          {errors.code && <p className="text-orange text-xs mt-1">{errors.code.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Title</label>
          <input {...register("title")} placeholder="e.g. Intro to Computer Science" className="w-full p-3 bg-background border border-border rounded-xl" />
          {errors.title && <p className="text-orange text-xs mt-1">{errors.title.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium mb-2">Credits</label>
          <input {...register("credits")} type="number" className="w-full p-3 bg-background border border-border rounded-xl" />
          {errors.credits && <p className="text-orange text-xs mt-1">{errors.credits.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Capacity</label>
          <input {...register("capacity")} type="number" className="w-full p-3 bg-background border border-border rounded-xl" />
          {errors.capacity && <p className="text-orange text-xs mt-1">{errors.capacity.message}</p>}
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea {...register("description")} className="w-full p-3 bg-background border border-border rounded-xl h-24" />
      </div>

      <div className="mb-8 flex items-center gap-3">
        <input type="checkbox" id="isActive" {...register("isActive")} className="h-5 w-5 rounded border-border text-lime focus:ring-lime bg-background" />
        <label htmlFor="isActive" className="text-sm font-medium">Course is active</label>
      </div>

      <div className="flex gap-4">
        <button type="submit" disabled={loading} className="bg-foreground text-background px-6 py-3 rounded-xl font-medium disabled:opacity-50">
          {loading ? "Saving..." : isEdit ? "Update Course" : "Create Course"}
        </button>
        <button type="button" onClick={() => router.back()} className="px-6 py-3 rounded-xl border border-border font-medium">Cancel</button>
      </div>
    </form>
  );
}