"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const formSchema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().min(1, "Required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  password: z.string().min(8, "Min 8 characters").optional().or(z.literal("")),
  phone: z.string().optional(),
  address: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export function StudentForm({ initialData, isEdit = false }: { initialData?: any; isEdit?: boolean }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {},
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);

    // Clean up empty strings for optional fields
    if (isEdit) { delete data.email; delete data.password; }

    const url = isEdit ? `/api/admin/students/${initialData.id}` : "/api/admin/students";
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

    router.push("/admin/students");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-card border border-border rounded-2xl p-8 max-w-2xl">
      {error && <div className="mb-6 p-4 bg-orange/10 text-orange rounded-xl text-sm">{error}</div>}

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium mb-2">First Name</label>
          <input {...register("firstName")} className="w-full p-3 bg-background border border-border rounded-xl" />
          {errors.firstName && <p className="text-orange text-xs mt-1">{errors.firstName.message}</p>}
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Last Name</label>
          <input {...register("lastName")} className="w-full p-3 bg-background border border-border rounded-xl" />
          {errors.lastName && <p className="text-orange text-xs mt-1">{errors.lastName.message}</p>}
        </div>
      </div>

      {!isEdit && (
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input {...register("email")} type="email" className="w-full p-3 bg-background border border-border rounded-xl" />
            {errors.email && <p className="text-orange text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Temporary Password</label>
            <input {...register("password")} type="password" className="w-full p-3 bg-background border border-border rounded-xl" />
            {errors.password && <p className="text-orange text-xs mt-1">{errors.password.message}</p>}
          </div>
        </div>
      )}

      <div className="mb-6">
        <label className="block text-sm font-medium mb-2">Phone</label>
        <input {...register("phone")} className="w-full p-3 bg-background border border-border rounded-xl" />
      </div>

      <div className="mb-8">
        <label className="block text-sm font-medium mb-2">Address</label>
        <textarea {...register("address")} className="w-full p-3 bg-background border border-border rounded-xl h-24" />
      </div>

      <div className="flex gap-4">
        <button type="submit" disabled={loading} className="bg-foreground text-background px-6 py-3 rounded-xl font-medium disabled:opacity-50">
          {loading ? "Saving..." : isEdit ? "Update Student" : "Create Student"}
        </button>
        <button type="button" onClick={() => router.back()} className="px-6 py-3 rounded-xl border border-border font-medium">Cancel</button>
      </div>
    </form>
  );
}