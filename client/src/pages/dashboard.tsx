import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import StatCard from "@/components/dashboard/stat-card";
import AttendanceChart from "@/components/dashboard/attendance-chart";
import EnrollmentChart from "@/components/dashboard/enrollment-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Users, BookOpen, TrendingUp } from "lucide-react";
import type { DashboardStats } from "@/types";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Dashboard" />
        
        <div className="p-6" data-testid="dashboard-content">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard
              title="Total Students"
              value={stats?.totalStudents ?? 0}
              change="+12% from last month"
              icon={GraduationCap}
              iconColor="text-blue-600"
              iconBg="bg-blue-100"
              isLoading={statsLoading}
              testId="stat-total-students"
            />
            
            <StatCard
              title="Faculty Members"
              value={stats?.totalFaculty ?? 0}
              change="+3% from last month"
              icon={Users}
              iconColor="text-green-600"
              iconBg="bg-green-100"
              isLoading={statsLoading}
              testId="stat-total-faculty"
            />
            
            <StatCard
              title="Active Courses"
              value={stats?.activeCourses ?? 0}
              change="8 new this semester"
              icon={BookOpen}
              iconColor="text-purple-600"
              iconBg="bg-purple-100"
              isLoading={statsLoading}
              testId="stat-active-courses"
            />
            
            <StatCard
              title="Today's Attendance"
              value={`${stats?.todayAttendance ?? 0}%`}
              change="+2.3% from yesterday"
              icon={TrendingUp}
              iconColor="text-orange-600"
              iconBg="bg-orange-100"
              isLoading={statsLoading}
              testId="stat-today-attendance"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <AttendanceChart />
            <EnrollmentChart />
          </div>

          {/* Recent Activities and Upcoming Events */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-recent-activities">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-foreground">Recent Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <GraduationCap className="text-blue-600 text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">New student registered</p>
                      <p className="text-xs text-muted-foreground">Computer Science Department</p>
                    </div>
                    <span className="text-xs text-muted-foreground">2 hours ago</span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <BookOpen className="text-green-600 text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Course updated</p>
                      <p className="text-xs text-muted-foreground">Data Structures - Syllabus revised</p>
                    </div>
                    <span className="text-xs text-muted-foreground">4 hours ago</span>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                      <Users className="text-orange-600 text-sm" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Exam scheduled</p>
                      <p className="text-xs text-muted-foreground">Database Systems - Final Exam</p>
                    </div>
                    <span className="text-xs text-muted-foreground">6 hours ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card data-testid="card-upcoming-events">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-foreground">Upcoming Events</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 bg-muted rounded-lg flex flex-col items-center justify-center text-xs">
                      <span className="font-bold text-foreground">15</span>
                      <span className="text-muted-foreground">Dec</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Final Examinations Begin</p>
                      <p className="text-xs text-muted-foreground">All departments - Winter semester</p>
                      <Badge variant="secondary" className="mt-1 text-xs">3 days remaining</Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 bg-muted rounded-lg flex flex-col items-center justify-center text-xs">
                      <span className="font-bold text-foreground">20</span>
                      <span className="text-muted-foreground">Dec</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Faculty Meeting</p>
                      <p className="text-xs text-muted-foreground">Conference Room A - 2:00 PM</p>
                      <Badge variant="secondary" className="mt-1 text-xs">8 days remaining</Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-12 h-12 bg-muted rounded-lg flex flex-col items-center justify-center text-xs">
                      <span className="font-bold text-foreground">25</span>
                      <span className="text-muted-foreground">Dec</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Winter Break Begins</p>
                      <p className="text-xs text-muted-foreground">Campus closes for holidays</p>
                      <Badge variant="secondary" className="mt-1 text-xs">13 days remaining</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
