import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Upload, Search, Eye, Edit, Trash2 } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import DataTable from "@/components/tables/data-table";
import StudentForm from "@/components/forms/student-form";
import CSVImport from "@/components/import/csv-import";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { STUDENT_CSV_HEADERS } from "@/lib/csv-utils";
import { DEPARTMENTS, YEARS } from "@/lib/constants";
import type { StudentWithRelations } from "@/types";

export default function Students() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | undefined>();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentWithRelations | null>(null);
  const { toast } = useToast();

  // Fetch students
  const { data: students = [], isLoading } = useQuery<StudentWithRelations[]>({
    queryKey: ["/api/students", { search: searchQuery, departmentId: selectedDepartment, year: selectedYear }],
    retry: false,
  });

  // Delete student mutation
  const deleteStudentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/students/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: "Student deleted successfully",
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
    if (confirm("Are you sure you want to delete this student?")) {
      deleteStudentMutation.mutate(id);
    }
  };

  const getStatusBadge = (status?: string) => {
    const variant = status === "active" ? "default" : 
                   status === "graduated" ? "secondary" : 
                   status === "inactive" ? "outline" : "destructive";
    return (
      <Badge variant={variant} className="capitalize">
        {status || "active"}
      </Badge>
    );
  };

  const columns = [
    {
      header: "Student ID",
      accessorKey: "studentId",
      cell: ({ row }: { row: { original: StudentWithRelations } }) => (
        <span className="font-mono text-foreground">{row.original.studentId}</span>
      ),
    },
    {
      header: "Name",
      accessorKey: "user.firstName",
      cell: ({ row }: { row: { original: StudentWithRelations } }) => {
        const student = row.original;
        const initials = `${student.user?.firstName?.[0] || ""}${student.user?.lastName?.[0] || ""}`;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium text-sm">
              {initials}
            </div>
            <span className="font-medium text-foreground">
              {`${student.user?.firstName || ""} ${student.user?.lastName || ""}`.trim() || "N/A"}
            </span>
          </div>
        );
      },
    },
    {
      header: "Email",
      accessorKey: "user.email",
      cell: ({ row }: { row: { original: StudentWithRelations } }) => (
        <span className="text-foreground">{row.original.user?.email || "N/A"}</span>
      ),
    },
    {
      header: "Department",
      accessorKey: "department.name",
      cell: ({ row }: { row: { original: StudentWithRelations } }) => (
        <span className="text-foreground">{row.original.department?.name || "N/A"}</span>
      ),
    },
    {
      header: "Year",
      accessorKey: "year",
      cell: ({ row }: { row: { original: StudentWithRelations } }) => (
        <span className="text-foreground">{row.original.year} Year</span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: StudentWithRelations } }) => 
        getStatusBadge(row.original.status),
    },
    {
      header: "Actions",
      id: "actions",
      cell: ({ row }: { row: { original: StudentWithRelations } }) => (
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" data-testid={`button-view-${row.original.id}`}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setEditingStudent(row.original)}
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
        <Header title="Student Management" />
        
        <div className="p-6" data-testid="students-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Student Management</h2>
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
                data-testid="button-add-student"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Student
              </Button>
            </div>
          </div>
          
          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search students..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-students"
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
                <Button 
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedDepartment("");
                    setSelectedYear(undefined);
                  }}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Students Table */}
          <DataTable
            columns={columns}
            data={students}
            isLoading={isLoading}
            emptyMessage="No students found. Add your first student or import from CSV."
          />
        </div>
      </main>

      {/* Add Student Dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
          </DialogHeader>
          <StudentForm
            onSuccess={() => {
              setShowAddForm(false);
              queryClient.invalidateQueries({ queryKey: ["/api/students"] });
            }}
            onCancel={() => setShowAddForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Student Dialog */}
      <Dialog open={!!editingStudent} onOpenChange={() => setEditingStudent(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
          </DialogHeader>
          {editingStudent && (
            <StudentForm
              student={editingStudent}
              onSuccess={() => {
                setEditingStudent(null);
                queryClient.invalidateQueries({ queryKey: ["/api/students"] });
              }}
              onCancel={() => setEditingStudent(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Students from CSV</DialogTitle>
          </DialogHeader>
          <CSVImport
            expectedHeaders={STUDENT_CSV_HEADERS}
            endpoint="/api/students/bulk"
            onSuccess={() => {
              setShowImport(false);
              queryClient.invalidateQueries({ queryKey: ["/api/students"] });
            }}
            onCancel={() => setShowImport(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
