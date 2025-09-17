import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";
import {
  GraduationCap,
  Users,
  BookOpen,
  Calendar,
  CheckCircle,
  ClipboardCheck,
  Library,
  DollarSign,
  Building,
  Trophy,
  BarChart3,
  LogOut
} from "lucide-react";

const navigationItems = [
  { href: "/", label: "Dashboard", icon: BarChart3 },
  { href: "/students", label: "Students", icon: GraduationCap },
  { href: "/faculty", label: "Faculty", icon: Users },
  { href: "/courses", label: "Courses", icon: BookOpen },
  { href: "/timetable", label: "Timetable", icon: Calendar },
  { href: "/attendance", label: "Attendance", icon: CheckCircle },
  { href: "/exams", label: "Examinations", icon: ClipboardCheck },
  { href: "/library", label: "Library", icon: Library },
  { href: "/fees", label: "Fee Management", icon: DollarSign },
  { href: "/hostel", label: "Hostel & Transport", icon: Building },
  { href: "/sports", label: "Sports", icon: Trophy },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <aside className="w-64 bg-card border-r border-border" data-testid="sidebar">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
            CMS
          </div>
          <div>
            <h1 className="font-bold text-foreground">College Management</h1>
            <p className="text-sm text-muted-foreground capitalize">{user?.role || 'User'}</p>
          </div>
        </div>
      </div>
      
      <nav className="p-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.href;
            
            return (
              <li key={item.href}>
                <Link href={item.href}>
                  <a
                    className={cn(
                      "flex items-center space-x-3 px-3 py-2 rounded-md text-foreground hover:bg-muted transition-colors",
                      isActive && "sidebar-active"
                    )}
                    data-testid={`nav-${item.href === "/" ? "dashboard" : item.href.slice(1)}`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="absolute bottom-4 left-4 right-4">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-md text-foreground hover:bg-muted transition-colors"
          data-testid="button-logout"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
