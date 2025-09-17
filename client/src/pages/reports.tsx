import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Download, FileText, TrendingUp, Users, Calendar } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Chart, registerables } from "chart.js";
import { exportToCSV } from "@/lib/csv-utils";
import { DEPARTMENTS, YEARS, ACADEMIC_YEARS } from "@/lib/constants";
import type { DashboardStats, StudentWithRelations, FacultyWithRelations } from "@/types";

Chart.register(...registerables);

interface AttendanceReport {
  courseId: string;
  courseName: string;
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
}

export default function Reports() {
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedAcademicYear, setSelectedAcademicYear] = useState("");
  const attendanceChartRef = useRef<HTMLCanvasElement>(null);
  const departmentChartRef = useRef<HTMLCanvasElement>(null);
  const gradeChartRef = useRef<HTMLCanvasElement>(null);
  const attendanceChartInstance = useRef<Chart | null>(null);
  const departmentChartInstance = useRef<Chart | null>(null);
  const gradeChartInstance = useRef<Chart | null>(null);

  // Fetch dashboard statistics
  const { data: dashboardStats } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  // Fetch students for reports
  const { data: students = [] } = useQuery<StudentWithRelations[]>({
    queryKey: ["/api/students", { 
      departmentId: selectedDepartment,
      year: selectedYear ? parseInt(selectedYear) : undefined
    }],
    retry: false,
  });

  // Fetch faculty for reports
  const { data: faculty = [] } = useQuery<FacultyWithRelations[]>({
    queryKey: ["/api/faculty", { departmentId: selectedDepartment }],
    retry: false,
  });

  // Fetch attendance statistics
  const { data: attendanceStats = [] } = useQuery<AttendanceReport[]>({
    queryKey: ["/api/attendance/stats"],
    retry: false,
  });

  // Initialize charts
  useEffect(() => {
    // Attendance trends chart
    if (attendanceChartRef.current && attendanceStats.length > 0) {
      const ctx = attendanceChartRef.current.getContext("2d");
      
      if (ctx) {
        if (attendanceChartInstance.current) {
          attendanceChartInstance.current.destroy();
        }

        attendanceChartInstance.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: attendanceStats.slice(0, 10).map(stat => stat.courseName.slice(0, 20)),
            datasets: [
              {
                label: "Attendance %",
                data: attendanceStats.slice(0, 10).map(stat => stat.percentage),
                backgroundColor: "hsl(210, 100%, 50%)",
                borderColor: "hsl(210, 100%, 45%)",
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                max: 100,
                ticks: {
                  callback: function(value) {
                    return value + '%';
                  }
                }
              },
            },
          },
        });
      }
    }

    // Department distribution chart
    if (departmentChartRef.current && students.length > 0) {
      const ctx = departmentChartRef.current.getContext("2d");
      
      if (ctx) {
        if (departmentChartInstance.current) {
          departmentChartInstance.current.destroy();
        }

        const departmentCounts = students.reduce((acc, student) => {
          const dept = student.department?.name || "Unknown";
          acc[dept] = (acc[dept] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        departmentChartInstance.current = new Chart(ctx, {
          type: "doughnut",
          data: {
            labels: Object.keys(departmentCounts),
            datasets: [
              {
                data: Object.values(departmentCounts),
                backgroundColor: [
                  "hsl(210, 100%, 50%)",
                  "hsl(186, 100%, 38%)",
                  "hsl(36, 100%, 50%)",
                  "hsl(142, 76%, 36%)",
                  "hsl(350, 89%, 60%)",
                  "hsl(260, 100%, 50%)",
                  "hsl(30, 100%, 50%)",
                ],
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                position: "bottom",
              },
            },
          },
        });
      }
    }

    // Grade distribution chart (mock data for demonstration)
    if (gradeChartRef.current) {
      const ctx = gradeChartRef.current.getContext("2d");
      
      if (ctx) {
        if (gradeChartInstance.current) {
          gradeChartInstance.current.destroy();
        }

        gradeChartInstance.current = new Chart(ctx, {
          type: "bar",
          data: {
            labels: ["A", "B", "C", "D", "F"],
            datasets: [
              {
                label: "Number of Students",
                data: [45, 68, 32, 12, 5], // Mock data
                backgroundColor: [
                  "hsl(142, 76%, 36%)",
                  "hsl(36, 100%, 50%)",
                  "hsl(210, 100%, 50%)",
                  "hsl(30, 100%, 50%)",
                  "hsl(350, 89%, 60%)",
                ],
                borderWidth: 1,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: {
                display: false,
              },
            },
            scales: {
              y: {
                beginAtZero: true,
              },
            },
          },
        });
      }
    }

    return () => {
      if (attendanceChartInstance.current) {
        attendanceChartInstance.current.destroy();
      }
      if (departmentChartInstance.current) {
        departmentChartInstance.current.destroy();
      }
      if (gradeChartInstance.current) {
        gradeChartInstance.current.destroy();
      }
    };
  }, [attendanceStats, students]);

  const exportStudentReport = () => {
    const reportData = students.map(student => ({
      studentId: student.studentId,
      firstName: student.user?.firstName || "",
      lastName: student.user?.lastName || "",
      email: student.user?.email || "",
      department: student.department?.name || "",
      year: student.year,
      semester: student.semester,
      status: student.status || "active",
      phone: student.phone || "",
      enrollmentDate: student.enrollmentDate || "",
    }));

    exportToCSV(reportData, `students-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const exportFacultyReport = () => {
    const reportData = faculty.map(member => ({
      employeeId: member.employeeId,
      firstName: member.user?.firstName || "",
      lastName: member.user?.lastName || "",
      email: member.user?.email || "",
      department: member.department?.name || "",
      designation: member.designation || "",
      experience: member.experience || 0,
      phone: member.phone || "",
      joiningDate: member.joiningDate || "",
      status: member.status || "active",
    }));

    exportToCSV(reportData, `faculty-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const exportAttendanceReport = () => {
    const reportData = attendanceStats.map(stat => ({
      courseName: stat.courseName,
      totalClasses: stat.totalClasses,
      attendedClasses: stat.attendedClasses,
      attendancePercentage: stat.percentage,
      status: stat.percentage >= 75 ? "Good" : "Poor"
    }));

    exportToCSV(reportData, `attendance-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Report Generation" />
        
        <div className="p-6" data-testid="reports-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Report Generation</h2>
            <div className="flex space-x-3">
              <Button 
                variant="outline"
                onClick={exportAttendanceReport}
                data-testid="button-export-attendance"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Attendance
              </Button>
              <Button 
                variant="outline"
                onClick={exportFacultyReport}
                data-testid="button-export-faculty"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Faculty
              </Button>
              <Button 
                onClick={exportStudentReport}
                data-testid="button-export-students"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Students
              </Button>
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                  <SelectTrigger data-testid="select-department-filter">
                    <SelectValue placeholder="All Departments" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Departments</SelectItem>
                    {DEPARTMENTS.map((dept) => (
                      <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger data-testid="select-year-filter">
                    <SelectValue placeholder="All Years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Years</SelectItem>
                    {YEARS.map((year) => (
                      <SelectItem key={year.value} value={year.value.toString()}>{year.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedAcademicYear} onValueChange={setSelectedAcademicYear}>
                  <SelectTrigger data-testid="select-academic-year-filter">
                    <SelectValue placeholder="All Academic Years" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Academic Years</SelectItem>
                    {ACADEMIC_YEARS.map((year) => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Button 
                  variant="outline"
                  onClick={() => {
                    setSelectedDepartment("");
                    setSelectedYear("");
                    setSelectedAcademicYear("");
                  }}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Students</p>
                    <p className="text-2xl font-bold text-foreground">
                      {dashboardStats?.totalStudents || students.length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="text-blue-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Faculty</p>
                    <p className="text-2xl font-bold text-foreground">
                      {dashboardStats?.totalFaculty || faculty.length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Users className="text-green-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Active Courses</p>
                    <p className="text-2xl font-bold text-foreground">
                      {dashboardStats?.activeCourses || 0}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FileText className="text-purple-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Avg. Attendance</p>
                    <p className="text-2xl font-bold text-foreground">
                      {attendanceStats.length > 0 
                        ? Math.round(attendanceStats.reduce((sum, stat) => sum + stat.percentage, 0) / attendanceStats.length)
                        : 0
                      }%
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="text-orange-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="analytics" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="attendance">Attendance Reports</TabsTrigger>
              <TabsTrigger value="academic">Academic Reports</TabsTrigger>
            </TabsList>
            
            <TabsContent value="analytics" className="space-y-6">
              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card data-testid="attendance-trends-chart">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5" />
                      <span>Attendance by Course</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <canvas ref={attendanceChartRef} />
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="department-distribution-chart">
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="h-5 w-5" />
                      <span>Students by Department</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <canvas ref={departmentChartRef} />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card data-testid="grade-distribution-chart">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Grade Distribution</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <canvas ref={gradeChartRef} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="attendance" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Attendance Summary by Course</CardTitle>
                </CardHeader>
                <CardContent>
                  {attendanceStats.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No attendance data available</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {attendanceStats.map((stat, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                          <div>
                            <p className="font-medium text-foreground">{stat.courseName}</p>
                            <p className="text-sm text-muted-foreground">
                              {stat.attendedClasses} of {stat.totalClasses} classes attended
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold text-foreground">{stat.percentage}%</p>
                            <Badge variant={stat.percentage >= 75 ? "default" : "destructive"}>
                              {stat.percentage >= 75 ? "Good" : "Poor"}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="academic" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Student Report Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle>Student Report Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Total Students</span>
                        <span className="font-medium text-foreground">{students.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Active Students</span>
                        <span className="font-medium text-foreground">
                          {students.filter(s => s.status === 'active' || !s.status).length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Graduated</span>
                        <span className="font-medium text-foreground">
                          {students.filter(s => s.status === 'graduated').length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">On Leave</span>
                        <span className="font-medium text-foreground">
                          {students.filter(s => s.status === 'inactive').length}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Faculty Report Summary */}
                <Card>
                  <CardHeader>
                    <CardTitle>Faculty Report Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Total Faculty</span>
                        <span className="font-medium text-foreground">{faculty.length}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Active Faculty</span>
                        <span className="font-medium text-foreground">
                          {faculty.filter(f => f.status === 'active' || !f.status).length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Retired</span>
                        <span className="font-medium text-foreground">
                          {faculty.filter(f => f.status === 'retired').length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Avg. Experience</span>
                        <span className="font-medium text-foreground">
                          {faculty.length > 0 
                            ? Math.round(faculty.reduce((sum, f) => sum + (f.experience || 0), 0) / faculty.length)
                            : 0
                          } years
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
