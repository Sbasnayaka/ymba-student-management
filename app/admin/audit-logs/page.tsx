"use client";

import { useState, useEffect, useCallback } from "react";
import { ShieldAlert } from "lucide-react";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    const res = await fetch(`/api/admin/audit-logs?page=${page}`);
    const json = await res.json();
    if (res.ok) {
      setLogs(json.data.data);
      setTotalPages(json.data.meta.totalPages);
    }
    setLoading(false);
  }, [page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert className="text-orange" size={32} />
        <h1 className="text-3xl font-bold text-foreground">System Audit Logs</h1>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-border text-muted text-sm">
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 font-medium">Actor</th>
              <th className="pb-3 font-medium">Action</th>
              <th className="pb-3 font-medium">Target</th>
              <th className="pb-3 font-medium">IP Address</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-muted">Loading...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-muted">No logs found.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="border-b border-border/50 last:border-0 hover:bg-background/50 text-sm">
                  <td className="py-4 text-muted">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="py-4">
                    {log.actor ? (
                      <span className="font-medium text-foreground">{log.actor.email}</span>
                    ) : (
                      <span className="text-muted italic">System / Anonymous</span>
                    )}
                  </td>
                  <td className="py-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                      log.action.includes('FAILED') ? 'bg-orange/20 text-orange' : 
                      log.action.includes('DELETED') ? 'bg-red-500/20 text-red-500' : 
                      'bg-lime/20 text-foreground'
                    }`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="py-4 text-muted">
                    {log.targetType || "-"}
                  </td>
                  <td className="py-4 text-muted font-mono text-xs">
                    {log.ipAddress || "Unknown"}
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