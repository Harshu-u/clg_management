import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Upload, Search, Eye, Edit, Trash2 } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import DataTable from "@/components/tables/data-table";
import CourseForm from "@/components/forms/course-form";
import CSVImport from "@/components/import/csv-import";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { COURSE_CSV_HEADERS } from "@/lib/csv-utils";
import { DEPARTMENTS, YEARS, SEMESTERS } from "@/lib/constants";
import type { CourseWithRelations } from "@/types";

export default function Courses() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | undefined>();
  const [selectedSemester, setSelectedSemester] = useState<number | undefined>();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseWithRelations | null>(null);
  const { toast } = useToast();

  // Fetch courses
  const { data: courses = [], isLoading } = useQuery<CourseWithRelations[]>({
    queryKey: ["/api/courses", { 
      search: searchQuery, 
      departmentId: selectedDepartment, 
      year: selectedYear,
      semester: selectedSemester 
    }],
    retry: false,
  });

  // Delete course mutation
  const deleteCourseMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      toast({
        title: "Success",
        description: "Course deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this course?")) {
      deleteCourseMutation.mutate(id);
    }
  };

  const getStatusBadge = (isActive?: boolean) => {
    return (
      <Badge variant={isActive !== false ? "default" : "secondary"}>
        {isActive !== false ? "Active" : "Inactive"}
      </Badge>
    );
  };

  const columns = [
    {
      header: "Course Code",
      accessorKey: "courseCode",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => (
        <span className="font-mono text-foreground">{row.original.courseCode}</span>
      ),
    },
    {
      header: "Course Name",
      accessorKey: "name",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => (
        <span className="font-medium text-foreground">{row.original.name}</span>
      ),
    },
    {
      header: "Department",
      accessorKey: "department.name",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => (
        <span className="text-foreground">{row.original.department?.name || "N/A"}</span>
      ),
    },
    {
      header: "Credits",
      accessorKey: "credits",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => (
        <span className="text-foreground">{row.original.credits}</span>
      ),
    },
    {
      header: "Year",
      accessorKey: "year",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => (
        <span className="text-foreground">{row.original.year} Year</span>
      ),
    },
    {
      header: "Semester",
      accessorKey: "semester",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => (
        <span className="text-foreground">Semester {row.original.semester}</span>
      ),
    },
    {
      header: "Status",
      accessorKey: "isActive",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => 
        getStatusBadge(row.original.isActive),
    },
    {
      header: "Actions",
      id: "actions",
      cell: ({ row }: { row: { original: CourseWithRelations } }) => (
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" data-testid={`button-view-${row.original.id}`}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setEditingCourse(row.original)}
            data-testid={`button-edit-${row.original.id}`}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => handleDelete(row.original.id)}
            data-testid={`button-delete-${row.original.id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Course Management" />
        
        <div className="p-6" data-testid="courses-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Course Management</h2>
            <div className="flex space-x-3">
              <Button 
                variant="outline"
                onClick={() => setShowImport(true)}
                data-testid="button-bulk-import"
              >
                <Upload className="mr-2 h-4 w-4" />
                Bulk Import
              </Button>
              <Button 
                onClick={() => setShowAddForm(true)}
                data-testid="button-add-course"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Course
              </Button>
            </div>
          </div>
          
          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search courses..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-courses"
                  />
                </div>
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
                    setSearchQuery("");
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
          
          {/* Courses Table */}
          <DataTable
            columns={columns}
            data={courses}
            isLoading={isLoading}
            emptyMessage="No courses found. Add your first course or import from CSV."
          />
        </div>
      </main>

      {/* Add Course Dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Course</DialogTitle>
          </DialogHeader>
          <CourseForm
            onSuccess={() => {
              setShowAddForm(false);
              queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
            }}
            onCancel={() => setShowAddForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Course Dialog */}
      <Dialog open={!!editingCourse} onOpenChange={() => setEditingCourse(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Course</DialogTitle>
          </DialogHeader>
          {editingCourse && (
            <CourseForm
              course={editingCourse}
              onSuccess={() => {
                setEditingCourse(null);
                queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
              }}
              onCancel={() => setEditingCourse(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Courses from CSV</DialogTitle>
          </DialogHeader>
          <CSVImport
            expectedHeaders={COURSE_CSV_HEADERS}
            endpoint="/api/courses/bulk"
            onSuccess={() => {
              setShowImport(false);
              queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
            }}
            onCancel={() => setShowImport(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
