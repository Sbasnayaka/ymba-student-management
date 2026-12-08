"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, Plus, Edit, Trash2, Users, Download } from "lucide-react";

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/courses?page=${page}&search=${search}`);
    const json = await res.json();
    if (res.ok) {
      setCourses(json.data.data);
      setTotalPages(json.data.meta.totalPages);
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchCourses(), 300);
    return () => clearTimeout(timer);
  }, [fetchCourses]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this course? All related enrolments will also be removed.")) return;
    
    const res = await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchCourses();
    } else {
      alert("Failed to delete course.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-foreground">Courses</h1>
        <a
            href="/api/admin/students/export"
            download
            className="flex items-center gap-2 bg-card border border-border text-foreground px-4 py-2 rounded-xl font-medium hover:bg-background transition-colors"
          >
            <Download size={18} /> Export CSV
          </a>
        <Link
          href="/admin/courses/new"
          className="flex items-center gap-2 bg-foreground text-background px-4 py-2 rounded-xl font-medium hover:opacity-90 transition-opacity"
        >
          <Plus size={18} /> Add Course
        </Link>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={20} />
          <input
            type="text"
            placeholder="Search by code or title..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-lime/50"
          />
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-muted text-sm">
              <th className="pb-3 font-medium">Code</th>
              <th className="pb-3 font-medium">Title</th>
              <th className="pb-3 font-medium">Credits</th>
              <th className="pb-3 font-medium">Enrolled</th>
              <th className="pb-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-muted">Loading...</td></tr>
            ) : courses.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-muted">No courses found.</td></tr>
            ) : (
              courses.map((c) => (
                <tr key={c.id} className="border-b border-border/50 last:border-0 hover:bg-background/50">
                  <td className="py-4 font-medium text-foreground">{c.code}</td>
                  <td className="py-4 text-foreground">{c.title}</td>
                  <td className="py-4 text-muted text-sm">{c.credits}</td>
                  <td className="py-4 text-muted text-sm flex items-center gap-1">
                    <Users size={14} /> {c._count.enrollments} / {c.capacity}
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/courses/${c.id}/edit`} className="p-2 text-muted hover:text-foreground bg-background rounded-lg border border-border">
                        <Edit size={16} />
                      </Link>
                      <button onClick={() => handleDelete(c.id)} className="p-2 text-orange hover:text-white hover:bg-orange bg-background rounded-lg border border-border transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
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