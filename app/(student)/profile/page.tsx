"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { updateProfileSchema } from "@/lib/validations/studentProfile";

type FormData = z.infer<typeof updateProfileSchema>;

export default function ProfilePage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [studentData, setStudentData] = useState<any>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(updateProfileSchema),
  });

  useEffect(() => {
    fetch("/api/student/profile")
      .then(res => res.json())
      .then(json => {
        if (json.data) {
          setStudentData(json.data);
          reset({
            firstName: json.data.firstName,
            lastName: json.data.lastName,
            phone: json.data.phone || "",
            address: json.data.address || "",
          });
        }
        setLoading(false);
      });
  }, [reset]);

  const onSubmit = async (data: FormData) => {
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/student/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setSaving(false);
    if (res.ok) {
      setMessage({ type: "success", text: "Profile updated successfully." });
    } else {
      setMessage({ type: "error", text: "Failed to update profile." });
    }
  };

  if (loading) return <div className="text-muted">Loading profile...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-2">My Profile</h1>
      <p className="text-muted mb-8">Manage your personal information.</p>

      <div className="bg-card border border-border rounded-2xl p-8 max-w-2xl">
        <div className="mb-6">
          <p className="text-sm font-medium text-muted mb-1">Email Address</p>
          <p className="font-medium text-foreground">{studentData?.user?.email}</p>
        </div>
        <div className="mb-6">
          <p className="text-sm font-medium text-muted mb-1">Student Number</p>
          <p className="font-medium text-foreground">{studentData?.studentNumber}</p>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl text-sm ${message.type === "success" ? "bg-lime/20 text-foreground" : "bg-orange/10 text-orange"}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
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
          <div>
            <label className="block text-sm font-medium mb-2">Phone</label>
            <input {...register("phone")} className="w-full p-3 bg-background border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Address</label>
            <textarea {...register("address")} className="w-full p-3 bg-background border border-border rounded-xl h-24" />
          </div>
          <button type="submit" disabled={saving} className="bg-foreground text-background px-6 py-3 rounded-xl font-medium disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
}