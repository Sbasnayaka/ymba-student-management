"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Plus, Trash2, Search } from "lucide-react";

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [search, setSearch] = useState(""); // We'll filter client-side for simplicity, or add query params later
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/enrollments?page=${page}`);
    const json = await res.json();
    if (res.ok) {
      setEnrollments(json.data.data);
      setTotalPages(json.data.meta.totalPages);
    }
    setLoading(false);
  }, [page]);

  useEffect(() => {
    fetchEnrollments();
  }, [fetchEnrollments]);

  const handleDelete = async (id: string) => {
    if (!confirm("Remove this student from the course?")) return;
    const res = await fetch(`/api/admin/enrollments/${id}`, { method: "DELETE" });
    if (res.ok) fetchEnrollments();
    else alert("Failed to remove enrollment.");
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-foreground">Enrollments</h1>
        <Link
          href="/admin/enrollments/new"
          className="flex items-center gap-2 bg-foreground text-background px-4 py-2 rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          <Plus size={18} /> Enroll Student
        </Link>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-muted text-sm">
              <th className="pb-3 font-medium">Student</th>
              <th className="pb-3 font-medium">Course</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Status</th>
              <th className="pb-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-muted">Loading...</td></tr>
            ) : enrollments.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-muted">No enrollments found.</td></tr>
            ) : (
              enrollments.map((e) => (
                <tr key={e.id} className="border-b border-border/50 last:border-0 hover:bg-background/50">
                  <td className="py-4">
                    <p className="font-medium text-foreground">{e.student.firstName} {e.student.lastName}</p>
                    <p className="text-xs text-muted">{e.student.studentNumber}</p>
                  </td>
                  <td className="py-4">
                    <p className="font-medium text-foreground">{e.course.code}</p>
                    <p className="text-xs text-muted">{e.course.title}</p>
                  </td>
                  <td className="py-4 text-muted text-sm">
                    {new Date(e.enrolledAt).toLocaleDateString()}
                  </td>
                  <td className="py-4">
                    <span className="px-2 py-1 bg-lime/20 text-foreground text-xs font-medium rounded-lg">
                      {e.status}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <button onClick={() => handleDelete(e.id)} className="p-2 text-orange hover:text-white hover:bg-orange bg-background rounded-lg border border-border transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        
        <div className="flex justify-between items-center mt-6 text-sm text-muted">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1 border border-border rounded-lg disabled:opacity-50">Previous</button>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1 border border-border rounded-lg disabled:opacity-50">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}