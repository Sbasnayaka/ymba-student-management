"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Users, BookOpen, GraduationCap, LogOut, Sun, Moon, ShieldAlert } from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";


const navItems = [
  { name: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Students", href: "/admin/students", icon: Users },
  { name: "Courses", href: "/admin/courses", icon: BookOpen },
  { name: "Enrollments", href: "/admin/enrollments", icon: GraduationCap },
  { name: "Audit Logs", href: "/admin/audit-logs", icon: ShieldAlert },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="w-64 bg-sidebar border-r border-border h-screen flex flex-col fixed left-0 top-0 transition-colors duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="h-10 w-10 bg-lime rounded-xl flex items-center justify-center text-[#111110]">
            <GraduationCap size={24} />
        </div>
        <span className="font-bold text-lg text-foreground">YMBA Admin</span>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-sm font-medium",
                isActive
                  ? "bg-lime text-[#111110] dark:text-[#151613]"
                    : "text-muted hover:bg-card hover:text-foreground"
              )}
            >
              <item.icon
                size={20}
                  className={isActive ? "text-[#111110] dark:text-[#151613]" : ""}/>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-2">
        <button
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-muted hover:bg-card hover:text-foreground transition-all"
        >
          {resolvedTheme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          Toggle Theme
        </button>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium text-orange hover:bg-orange/10 transition-all"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>
    </aside>
  );
}