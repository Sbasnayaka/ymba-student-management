"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Plus, Edit, Trash2, Download } from "lucide-react";

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/students?page=${page}&search=${search}`);
    const json = await res.json();
    if (res.ok) {
      setStudents(json.data.data);
      setTotalPages(json.data.meta.totalPages);
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    // Debounce search slightly
    const timer = setTimeout(() => fetchStudents(), 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this student? This action cannot be undone.")) return;
    
    const res = await fetch(`/api/admin/students/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchStudents();
    } else {
      alert("Failed to delete student.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-foreground">Students</h1>
          <a
            href="/api/admin/students/export"
            download
            className="flex items-center gap-2 bg-card border border-border text-foreground px-4 py-2 rounded-xl font-medium hover:bg-background transition-colors"
          >
            <Download size={18} /> Export CSV
          </a>
          <Link
            href="/admin/students/new"
            className="flex items-center gap-2 bg-foreground text-background px-4 py-2 rounded-xl font-medium hover:opacity-90 transition-opacity"
          >
            <Plus size={18} /> Add Student
          </Link>
      </div>
      
      

      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
          <input
            type="text"
            placeholder="Search by name, email, or ID..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-lime/50"
          />
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-muted text-sm">
              <th className="pb-3 font-medium">Student</th>
              <th className="pb-3 font-medium">ID</th>
              <th className="pb-3 font-medium">Email</th>
              <th className="pb-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="py-8 text-center text-muted">Loading...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={4} className="py-8 text-center text-muted">No students found.</td></tr>
            ) : (
              students.map((s) => (
                <tr key={s.id} className="border-b border-border/50 last:border-0 hover:bg-background/50">
                  <td className="py-4 font-medium text-foreground">{s.firstName} {s.lastName}</td>
                  <td className="py-4 text-muted text-sm">{s.studentNumber}</td>
                  <td className="py-4 text-muted text-sm">{s.user.email}</td>
                  <td className="py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/students/${s.id}/edit`} className="p-2 text-muted hover:text-foreground bg-background rounded-lg border border-border">
                        <Edit size={16} />
                      </Link>
                      <button onClick={() => handleDelete(s.id)} className="p-2 text-orange hover:text-white hover:bg-orange bg-background rounded-lg border border-border transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        
        {/* Pagination */}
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