import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Upload, Search, Eye, Edit, Trash2 } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import DataTable from "@/components/tables/data-table";
import FacultyForm from "@/components/forms/faculty-form";
import CSVImport from "@/components/import/csv-import";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { FACULTY_CSV_HEADERS } from "@/lib/csv-utils";
import { DEPARTMENTS } from "@/lib/constants";
import type { FacultyWithRelations } from "@/types";

export default function Faculty() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<FacultyWithRelations | null>(null);
  const { toast } = useToast();

  // Fetch faculty
  const { data: faculty = [], isLoading } = useQuery<FacultyWithRelations[]>({
    queryKey: ["/api/faculty", { search: searchQuery, departmentId: selectedDepartment }],
    retry: false,
  });

  // Delete faculty mutation
  const deleteFacultyMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/faculty/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/faculty"] });
      toast({
        title: "Success",
        description: "Faculty member deleted successfully",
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
    if (confirm("Are you sure you want to delete this faculty member?")) {
      deleteFacultyMutation.mutate(id);
    }
  };

  const getStatusBadge = (status?: string) => {
    const variant = status === "active" ? "default" : 
                   status === "retired" ? "secondary" : "outline";
    return (
      <Badge variant={variant} className="capitalize">
        {status || "active"}
      </Badge>
    );
  };

  const columns = [
    {
      header: "Employee ID",
      accessorKey: "employeeId",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => (
        <span className="font-mono text-foreground">{row.original.employeeId}</span>
      ),
    },
    {
      header: "Name",
      accessorKey: "user.firstName",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => {
        const faculty = row.original;
        const initials = `${faculty.user?.firstName?.[0] || ""}${faculty.user?.lastName?.[0] || ""}`;
        return (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium text-sm">
              {initials}
            </div>
            <span className="font-medium text-foreground">
              {`${faculty.user?.firstName || ""} ${faculty.user?.lastName || ""}`.trim() || "N/A"}
            </span>
          </div>
        );
      },
    },
    {
      header: "Email",
      accessorKey: "user.email",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => (
        <span className="text-foreground">{row.original.user?.email || "N/A"}</span>
      ),
    },
    {
      header: "Department",
      accessorKey: "department.name",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => (
        <span className="text-foreground">{row.original.department?.name || "N/A"}</span>
      ),
    },
    {
      header: "Designation",
      accessorKey: "designation",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => (
        <span className="text-foreground">{row.original.designation || "N/A"}</span>
      ),
    },
    {
      header: "Experience",
      accessorKey: "experience",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => (
        <span className="text-foreground">
          {row.original.experience ? `${row.original.experience} years` : "N/A"}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => 
        getStatusBadge(row.original.status),
    },
    {
      header: "Actions",
      id: "actions",
      cell: ({ row }: { row: { original: FacultyWithRelations } }) => (
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" data-testid={`button-view-${row.original.id}`}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setEditingFaculty(row.original)}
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
        <Header title="Faculty Management" />
        
        <div className="p-6" data-testid="faculty-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Faculty Management</h2>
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
                data-testid="button-add-faculty"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Faculty
              </Button>
            </div>
          </div>
          
          {/* Search and Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search faculty..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-faculty"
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
                <Button 
                  variant="outline"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedDepartment("");
                  }}
                  data-testid="button-clear-filters"
                >
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Faculty Table */}
          <DataTable
            columns={columns}
            data={faculty}
            isLoading={isLoading}
            emptyMessage="No faculty members found. Add your first faculty member or import from CSV."
          />
        </div>
      </main>

      {/* Add Faculty Dialog */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Faculty</DialogTitle>
          </DialogHeader>
          <FacultyForm
            onSuccess={() => {
              setShowAddForm(false);
              queryClient.invalidateQueries({ queryKey: ["/api/faculty"] });
            }}
            onCancel={() => setShowAddForm(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Edit Faculty Dialog */}
      <Dialog open={!!editingFaculty} onOpenChange={() => setEditingFaculty(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Faculty</DialogTitle>
          </DialogHeader>
          {editingFaculty && (
            <FacultyForm
              faculty={editingFaculty}
              onSuccess={() => {
                setEditingFaculty(null);
                queryClient.invalidateQueries({ queryKey: ["/api/faculty"] });
              }}
              onCancel={() => setEditingFaculty(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Faculty from CSV</DialogTitle>
          </DialogHeader>
          <CSVImport
            expectedHeaders={FACULTY_CSV_HEADERS}
            endpoint="/api/faculty/bulk"
            onSuccess={() => {
              setShowImport(false);
              queryClient.invalidateQueries({ queryKey: ["/api/faculty"] });
            }}
            onCancel={() => setShowImport(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
