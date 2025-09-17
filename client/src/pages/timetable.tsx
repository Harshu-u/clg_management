import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Calendar, Clock } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { DEPARTMENTS, YEARS, SEMESTERS, DAYS_OF_WEEK } from "@/lib/constants";

interface TimetableEntry {
  id: string;
  courseId: string;
  facultyId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string;
  academicYear: string;
  semester: number;
  createdAt: string;
  course: {
    id: string;
    courseCode: string;
    name: string;
    year: number;
    semester: number;
    departmentId: string;
  } | null;
  faculty: {
    id: string;
    employeeId: string;
    user: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
}

export default function Timetable() {
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | undefined>();
  const [selectedSemester, setSelectedSemester] = useState<number | undefined>();
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();

  // Fetch timetable
  const { data: timetable = [], isLoading } = useQuery<TimetableEntry[]>({
    queryKey: ["/api/timetable", { 
      departmentId: selectedDepartment, 
      year: selectedYear,
      semester: selectedSemester 
    }],
    retry: false,
  });

  const getDayName = (dayOfWeek: number) => {
    const day = DAYS_OF_WEEK.find(d => d.value === dayOfWeek);
    return day?.label || `Day ${dayOfWeek}`;
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const groupTimetableByDay = (entries: TimetableEntry[]) => {
    const grouped: { [key: number]: TimetableEntry[] } = {};
    
    entries.forEach(entry => {
      if (!grouped[entry.dayOfWeek]) {
        grouped[entry.dayOfWeek] = [];
      }
      grouped[entry.dayOfWeek].push(entry);
    });

    // Sort entries within each day by start time
    Object.keys(grouped).forEach(day => {
      grouped[parseInt(day)].sort((a, b) => a.startTime.localeCompare(b.startTime));
    });

    return grouped;
  };

  const groupedTimetable = groupTimetableByDay(timetable);

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Timetable Management" />
        
        <div className="p-6" data-testid="timetable-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Timetable Management</h2>
            <Button 
              onClick={() => setShowAddForm(true)}
              data-testid="button-add-timetable"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Schedule
            </Button>
          </div>
          
          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <select 
                  className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  data-testid="select-department-filter"
                >
                  <option value="">All Departments</option>
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
                <select 
                  className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                  value={selectedYear || ""}
                  onChange={(e) => setSelectedYear(e.target.value ? parseInt(e.target.value) : undefined)}
                  data-testid="select-year-filter"
                >
                  <option value="">All Years</option>
                  {YEARS.map((year) => (
                    <option key={year.value} value={year.value}>{year.label}</option>
                  ))}
                </select>
                <select 
                  className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                  value={selectedSemester || ""}
                  onChange={(e) => setSelectedSemester(e.target.value ? parseInt(e.target.value) : undefined)}
                  data-testid="select-semester-filter"
                >
                  <option value="">All Semesters</option>
                  {SEMESTERS.map((semester) => (
                    <option key={semester.value} value={semester.value}>{semester.label}</option>
                  ))}
                </select>
                <Button 
                  variant="outline"
                  onClick={() => {
                    setSelectedDepartment("");
                    setSelectedYear(undefined);
                    setSelectedSemester(undefined);
                  }}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Timetable View */}
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                <p className="mt-4 text-muted-foreground">Loading timetable...</p>
              </CardContent>
            </Card>
          ) : Object.keys(groupedTimetable).length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No timetable entries found. Add your first schedule entry.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6">
              {DAYS_OF_WEEK.map(day => {
                const dayEntries = groupedTimetable[day.value] || [];
                
                return (
                  <Card key={day.value} data-testid={`timetable-day-${day.value}`}>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Calendar className="h-5 w-5" />
                        <span>{day.label}</span>
                        <Badge variant="secondary">{dayEntries.length} classes</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {dayEntries.length === 0 ? (
                        <p className="text-muted-foreground text-center py-4">No classes scheduled</p>
                      ) : (
                        <div className="grid gap-3">
                          {dayEntries.map(entry => (
                            <div 
                              key={entry.id}
                              className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted transition-colors"
                              data-testid={`timetable-entry-${entry.id}`}
                            >
                              <div className="flex-1">
                                <div className="flex items-center space-x-4">
                                  <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                                    <Clock className="h-4 w-4" />
                                    <span>{formatTime(entry.startTime)} - {formatTime(entry.endTime)}</span>
                                  </div>
                                  <Badge variant="outline">{entry.room}</Badge>
                                </div>
                                <div className="mt-1">
                                  <span className="font-medium text-foreground">
                                    {entry.course?.courseCode} - {entry.course?.name}
                                  </span>
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  Faculty: {entry.faculty?.user?.firstName} {entry.faculty?.user?.lastName}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Add Timetable Dialog - TODO: Implement form */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Timetable Entry</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Timetable form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
