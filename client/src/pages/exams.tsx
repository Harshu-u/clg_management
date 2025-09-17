import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Calendar, Clock, FileText, GraduationCap } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import DataTable from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { EXAM_TYPES } from "@/lib/constants";

interface Examination {
  id: string;
  name: string;
  courseId: string;
  examType: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  maxMarks: number;
  academicYear: string;
  semester: number;
  createdAt: string;
  course: {
    id: string;
    courseCode: string;
    name: string;
    credits: number;
  } | null;
}

interface ExamResult {
  id: string;
  examinationId: string;
  studentId: string;
  marksObtained: string;
  grade: string;
  remarks: string;
  createdAt: string;
  examination: {
    id: string;
    name: string;
    maxMarks: number;
    course: {
      name: string;
      courseCode: string;
    } | null;
  } | null;
  student: {
    id: string;
    studentId: string;
    user: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
}

export default function Exams() {
  const [selectedExamType, setSelectedExamType] = useState("");
  const [selectedExamination, setSelectedExamination] = useState("");
  const [showAddExamForm, setShowAddExamForm] = useState(false);
  const [showAddResultForm, setShowAddResultForm] = useState(false);
  const { toast } = useToast();

  // Fetch examinations
  const { data: examinations = [], isLoading: examsLoading } = useQuery<Examination[]>({
    queryKey: ["/api/examinations", { examType: selectedExamType }],
    retry: false,
  });

  // Fetch exam results
  const { data: examResults = [], isLoading: resultsLoading } = useQuery<ExamResult[]>({
    queryKey: ["/api/exam-results", { examinationId: selectedExamination }],
    retry: false,
  });

  const formatTime = (time: string) => {
    if (!time) return "";
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDate = (date: string) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString();
  };

  const getExamTypeBadge = (examType: string) => {
    const variants = {
      midterm: "default" as const,
      final: "destructive" as const,
      quiz: "secondary" as const,
      assignment: "outline" as const
    };
    
    return (
      <Badge variant={variants[examType as keyof typeof variants] || "default"}>
        {examType}
      </Badge>
    );
  };

  const getGradeBadge = (grade: string) => {
    const gradeColors = {
      A: "default",
      B: "secondary", 
      C: "outline",
      D: "destructive",
      F: "destructive"
    };
    
    return (
      <Badge variant={gradeColors[grade as keyof typeof gradeColors] as any || "outline"}>
        {grade}
      </Badge>
    );
  };

  const examinationColumns = [
    {
      header: "Exam Name",
      accessorKey: "name",
      cell: ({ row }: { row: { original: Examination } }) => (
        <span className="font-medium text-foreground">{row.original.name}</span>
      ),
    },
    {
      header: "Course",
      accessorKey: "course.courseCode",
      cell: ({ row }: { row: { original: Examination } }) => (
        <div>
          <span className="font-mono text-foreground">{row.original.course?.courseCode}</span>
          <p className="text-sm text-muted-foreground">{row.original.course?.name}</p>
        </div>
      ),
    },
    {
      header: "Type",
      accessorKey: "examType",
      cell: ({ row }: { row: { original: Examination } }) => 
        getExamTypeBadge(row.original.examType),
    },
    {
      header: "Date & Time",
      accessorKey: "date",
      cell: ({ row }: { row: { original: Examination } }) => (
        <div>
          <div className="flex items-center space-x-1 text-sm">
            <Calendar className="h-4 w-4" />
            <span>{formatDate(row.original.date)}</span>
          </div>
          <div className="flex items-center space-x-1 text-sm text-muted-foreground">
            <Clock className="h-4 w-4" />
            <span>{formatTime(row.original.startTime)} - {formatTime(row.original.endTime)}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Room",
      accessorKey: "room",
      cell: ({ row }: { row: { original: Examination } }) => (
        <Badge variant="outline">{row.original.room}</Badge>
      ),
    },
    {
      header: "Max Marks",
      accessorKey: "maxMarks",
      cell: ({ row }: { row: { original: Examination } }) => (
        <span className="font-medium text-foreground">{row.original.maxMarks}</span>
      ),
    },
  ];

  const resultColumns = [
    {
      header: "Student",
      accessorKey: "student.studentId",
      cell: ({ row }: { row: { original: ExamResult } }) => (
        <div>
          <span className="font-medium text-foreground">
            {row.original.student?.user?.firstName} {row.original.student?.user?.lastName}
          </span>
          <p className="text-sm text-muted-foreground font-mono">
            {row.original.student?.studentId}
          </p>
        </div>
      ),
    },
    {
      header: "Examination",
      accessorKey: "examination.name",
      cell: ({ row }: { row: { original: ExamResult } }) => (
        <div>
          <span className="font-medium text-foreground">{row.original.examination?.name}</span>
          <p className="text-sm text-muted-foreground">
            {row.original.examination?.course?.courseCode} - {row.original.examination?.course?.name}
          </p>
        </div>
      ),
    },
    {
      header: "Marks",
      accessorKey: "marksObtained",
      cell: ({ row }: { row: { original: ExamResult } }) => (
        <span className="font-medium text-foreground">
          {row.original.marksObtained} / {row.original.examination?.maxMarks}
        </span>
      ),
    },
    {
      header: "Grade",
      accessorKey: "grade",
      cell: ({ row }: { row: { original: ExamResult } }) => 
        getGradeBadge(row.original.grade),
    },
    {
      header: "Percentage",
      id: "percentage",
      cell: ({ row }: { row: { original: ExamResult } }) => {
        const marks = parseFloat(row.original.marksObtained || "0");
        const maxMarks = row.original.examination?.maxMarks || 1;
        const percentage = Math.round((marks / maxMarks) * 100);
        return <span className="text-foreground">{percentage}%</span>;
      },
    },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Examination Management" />
        
        <div className="p-6" data-testid="exams-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Examination Management</h2>
            <div className="flex space-x-3">
              <Button 
                variant="outline"
                onClick={() => setShowAddResultForm(true)}
                data-testid="button-add-result"
              >
                <FileText className="mr-2 h-4 w-4" />
                Add Result
              </Button>
              <Button 
                onClick={() => setShowAddExamForm(true)}
                data-testid="button-add-exam"
              >
                <Plus className="mr-2 h-4 w-4" />
                Schedule Exam
              </Button>
            </div>
          </div>

          <Tabs defaultValue="examinations" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="examinations">Examinations</TabsTrigger>
              <TabsTrigger value="results">Results</TabsTrigger>
            </TabsList>
            
            <TabsContent value="examinations" className="space-y-6">
              {/* Examination Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select 
                      className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                      value={selectedExamType}
                      onChange={(e) => setSelectedExamType(e.target.value)}
                      data-testid="select-exam-type-filter"
                    >
                      <option value="">All Exam Types</option>
                      {EXAM_TYPES.map((type) => (
                        <option key={type.value} value={type.value}>{type.label}</option>
                      ))}
                    </select>
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedExamType("")}
                      data-testid="button-clear-exam-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Examinations Table */}
              <DataTable
                columns={examinationColumns}
                data={examinations}
                isLoading={examsLoading}
                emptyMessage="No examinations scheduled. Schedule your first exam."
              />
            </TabsContent>
            
            <TabsContent value="results" className="space-y-6">
              {/* Results Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select 
                      className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                      value={selectedExamination}
                      onChange={(e) => setSelectedExamination(e.target.value)}
                      data-testid="select-examination-filter"
                    >
                      <option value="">All Examinations</option>
                      {examinations.map((exam) => (
                        <option key={exam.id} value={exam.id}>
                          {exam.name} - {exam.course?.courseCode}
                        </option>
                      ))}
                    </select>
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedExamination("")}
                      data-testid="button-clear-result-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Results Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="stat-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Total Results</p>
                        <p className="text-2xl font-bold text-foreground">{examResults.length}</p>
                      </div>
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="text-blue-600 text-xl" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="stat-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Grade A</p>
                        <p className="text-2xl font-bold text-foreground">
                          {examResults.filter(r => r.grade === 'A').length}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <GraduationCap className="text-green-600 text-xl" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="stat-card">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm font-medium">Average</p>
                        <p className="text-2xl font-bold text-foreground">
                          {examResults.length > 0 
                            ? Math.round(examResults.reduce((acc, r) => acc + parseFloat(r.marksObtained || "0"), 0) / examResults.length)
                            : 0
                          }%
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
                        <p className="text-muted-foreground text-sm font-medium">Pass Rate</p>
                        <p className="text-2xl font-bold text-foreground">
                          {examResults.length > 0 
                            ? Math.round((examResults.filter(r => r.grade !== 'F').length / examResults.length) * 100)
                            : 0
                          }%
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <GraduationCap className="text-orange-600 text-xl" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Results Table */}
              <DataTable
                columns={resultColumns}
                data={examResults}
                isLoading={resultsLoading}
                emptyMessage="No exam results found. Add results for scheduled examinations."
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Add Examination Dialog - TODO: Implement form */}
      <Dialog open={showAddExamForm} onOpenChange={setShowAddExamForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Examination</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Examination form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddExamForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Result Dialog - TODO: Implement form */}
      <Dialog open={showAddResultForm} onOpenChange={setShowAddResultForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Exam Result</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Result form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddResultForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
