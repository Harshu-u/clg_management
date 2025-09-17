import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Users, CheckCircle, XCircle } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEPARTMENTS } from "@/lib/constants";

interface AttendanceRecord {
  id: string;
  studentId: string;
  courseId: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  markedBy: string;
  createdAt: string;
  student: {
    id: string;
    studentId: string;
    user: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
  course: {
    id: string;
    courseCode: string;
    name: string;
  } | null;
}

interface AttendanceStats {
  courseId: string;
  courseName: string;
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
}

export default function Attendance() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");

  // Fetch attendance records
  const { data: attendanceRecords = [], isLoading } = useQuery<AttendanceRecord[]>({
    queryKey: ["/api/attendance", { 
      date: selectedDate,
      courseId: selectedCourse,
      studentId: selectedStudent
    }],
    retry: false,
  });

  // Fetch attendance statistics
  const { data: attendanceStats = [] } = useQuery<AttendanceStats[]>({
    queryKey: ["/api/attendance/stats"],
    retry: false,
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      present: { variant: "default" as const, icon: CheckCircle, color: "text-green-600" },
      absent: { variant: "destructive" as const, icon: XCircle, color: "text-red-600" },
      late: { variant: "secondary" as const, icon: CheckCircle, color: "text-yellow-600" }
    };
    
    const config = variants[status as keyof typeof variants] || variants.present;
    const Icon = config.icon;
    
    return (
      <Badge variant={config.variant} className="flex items-center space-x-1">
        <Icon className={`h-3 w-3 ${config.color}`} />
        <span className="capitalize">{status}</span>
      </Badge>
    );
  };

  const getAttendancePercentage = (present: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((present / total) * 100);
  };

  // Group attendance by course and date
  const groupedAttendance = attendanceRecords.reduce((acc, record) => {
    const key = `${record.course?.courseCode || 'Unknown'}-${record.date}`;
    if (!acc[key]) {
      acc[key] = {
        course: record.course,
        date: record.date,
        records: []
      };
    }
    acc[key].records.push(record);
    return acc;
  }, {} as Record<string, { course: any; date: string; records: AttendanceRecord[] }>);

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Attendance Tracking" />
        
        <div className="p-6" data-testid="attendance-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Attendance Tracking</h2>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Today's Classes</p>
                    <p className="text-2xl font-bold text-foreground">
                      {Object.keys(groupedAttendance).filter(key => 
                        groupedAttendance[key].date === selectedDate
                      ).length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Calendar className="text-blue-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Present Students</p>
                    <p className="text-2xl font-bold text-foreground">
                      {attendanceRecords.filter(r => r.status === 'present').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="text-green-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Absent Students</p>
                    <p className="text-2xl font-bold text-foreground">
                      {attendanceRecords.filter(r => r.status === 'absent').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <XCircle className="text-red-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Date</label>
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    data-testid="input-date-filter"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Course</label>
                  <select 
                    className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                    value={selectedCourse}
                    onChange={(e) => setSelectedCourse(e.target.value)}
                    data-testid="select-course-filter"
                  >
                    <option value="">All Courses</option>
                    {/* TODO: Populate with actual courses */}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Student</label>
                  <select 
                    className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    data-testid="select-student-filter"
                  >
                    <option value="">All Students</option>
                    {/* TODO: Populate with actual students */}
                  </select>
                </div>
                <div className="flex items-end">
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setSelectedCourse("");
                      setSelectedStudent("");
                    }}
                    className="w-full"
                    data-testid="button-clear-filters"
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Attendance Records */}
          <div className="grid gap-6">
            {/* Attendance Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Attendance Statistics by Course</CardTitle>
              </CardHeader>
              <CardContent>
                {attendanceStats.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No attendance statistics available</p>
                ) : (
                  <div className="grid gap-4">
                    {attendanceStats.map(stat => (
                      <div key={stat.courseId} className="flex items-center justify-between p-3 border border-border rounded-lg">
                        <div>
                          <p className="font-medium text-foreground">{stat.courseName}</p>
                          <p className="text-sm text-muted-foreground">
                            {stat.attendedClasses} of {stat.totalClasses} classes attended
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-foreground">{stat.percentage}%</p>
                          <Badge variant={stat.percentage >= 75 ? "default" : "destructive"}>
                            {stat.percentage >= 75 ? "Good" : "Low"}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Daily Attendance */}
            <Card>
              <CardHeader>
                <CardTitle>Attendance Records</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Loading attendance records...</p>
                  </div>
                ) : Object.keys(groupedAttendance).length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No attendance records found for the selected date.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(groupedAttendance).map(([key, group]) => (
                      <div key={key} className="border border-border rounded-lg p-4">
                        <div className="mb-4">
                          <h3 className="font-medium text-foreground">
                            {group.course?.courseCode} - {group.course?.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            Date: {new Date(group.date).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="grid gap-2">
                          {group.records.map(record => (
                            <div key={record.id} className="flex items-center justify-between p-2 hover:bg-muted rounded">
                              <div>
                                <span className="font-medium text-foreground">
                                  {record.student?.user?.firstName} {record.student?.user?.lastName}
                                </span>
                                <span className="text-sm text-muted-foreground ml-2">
                                  ({record.student?.studentId})
                                </span>
                              </div>
                              {getStatusBadge(record.status)}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
