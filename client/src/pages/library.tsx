import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Upload, Search, BookOpen, Eye, Edit, Trash2 } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import DataTable from "@/components/tables/data-table";
import CSVImport from "@/components/import/csv-import";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { BOOK_CSV_HEADERS } from "@/lib/csv-utils";
import { BOOK_CATEGORIES, BOOK_ISSUE_STATUSES } from "@/lib/constants";
import type { BookWithRelations } from "@/types";

interface BookIssue {
  id: string;
  bookId: string;
  studentId: string;
  issueDate: string;
  dueDate: string;
  returnDate: string | null;
  fine: string;
  status: string;
  createdAt: string;
  book: {
    id: string;
    title: string;
    author: string;
    isbn: string;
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

export default function Library() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showAddBookForm, setShowAddBookForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [editingBook, setEditingBook] = useState<BookWithRelations | null>(null);
  const { toast } = useToast();

  // Fetch books
  const { data: books = [], isLoading: booksLoading } = useQuery<BookWithRelations[]>({
    queryKey: ["/api/books", { search: searchQuery, category: selectedCategory }],
    retry: false,
  });

  // Fetch book issues
  const { data: bookIssues = [], isLoading: issuesLoading } = useQuery<BookIssue[]>({
    queryKey: ["/api/book-issues", { status: selectedStatus }],
    retry: false,
  });

  // Delete book mutation
  const deleteBookMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/books/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      toast({
        title: "Success",
        description: "Book deleted successfully",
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

  const handleDeleteBook = (id: string) => {
    if (confirm("Are you sure you want to delete this book?")) {
      deleteBookMutation.mutate(id);
    }
  };

  const getAvailabilityBadge = (totalCopies: number, availableCopies: number) => {
    if (availableCopies > 0) {
      return <Badge variant="default">Available ({availableCopies})</Badge>;
    }
    return <Badge variant="destructive">Out of Stock</Badge>;
  };

  const getIssueBadge = (status: string) => {
    const variants = {
      issued: "default" as const,
      returned: "secondary" as const,
      overdue: "destructive" as const
    };
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status}
      </Badge>
    );
  };

  const bookColumns = [
    {
      header: "ISBN",
      accessorKey: "isbn",
      cell: ({ row }: { row: { original: BookWithRelations } }) => (
        <span className="font-mono text-foreground">{row.original.isbn || "N/A"}</span>
      ),
    },
    {
      header: "Title",
      accessorKey: "title",
      cell: ({ row }: { row: { original: BookWithRelations } }) => (
        <div>
          <span className="font-medium text-foreground">{row.original.title}</span>
          <p className="text-sm text-muted-foreground">{row.original.author}</p>
        </div>
      ),
    },
    {
      header: "Publisher",
      accessorKey: "publisher",
      cell: ({ row }: { row: { original: BookWithRelations } }) => (
        <span className="text-foreground">{row.original.publisher || "N/A"}</span>
      ),
    },
    {
      header: "Category",
      accessorKey: "category",
      cell: ({ row }: { row: { original: BookWithRelations } }) => (
        <Badge variant="outline">{row.original.category || "General"}</Badge>
      ),
    },
    {
      header: "Location",
      accessorKey: "location",
      cell: ({ row }: { row: { original: BookWithRelations } }) => (
        <span className="text-foreground">{row.original.location || "N/A"}</span>
      ),
    },
    {
      header: "Availability",
      id: "availability",
      cell: ({ row }: { row: { original: BookWithRelations } }) => 
        getAvailabilityBadge(row.original.totalCopies || 0, row.original.availableCopies || 0),
    },
    {
      header: "Actions",
      id: "actions",
      cell: ({ row }: { row: { original: BookWithRelations } }) => (
        <div className="flex space-x-2">
          <Button variant="ghost" size="sm" data-testid={`button-view-${row.original.id}`}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setEditingBook(row.original)}
            data-testid={`button-edit-${row.original.id}`}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => handleDeleteBook(row.original.id)}
            data-testid={`button-delete-${row.original.id}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
    },
  ];

  const issueColumns = [
    {
      header: "Student",
      accessorKey: "student.studentId",
      cell: ({ row }: { row: { original: BookIssue } }) => (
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
      header: "Book",
      accessorKey: "book.title",
      cell: ({ row }: { row: { original: BookIssue } }) => (
        <div>
          <span className="font-medium text-foreground">{row.original.book?.title}</span>
          <p className="text-sm text-muted-foreground">{row.original.book?.author}</p>
        </div>
      ),
    },
    {
      header: "Issue Date",
      accessorKey: "issueDate",
      cell: ({ row }: { row: { original: BookIssue } }) => (
        <span className="text-foreground">{new Date(row.original.issueDate).toLocaleDateString()}</span>
      ),
    },
    {
      header: "Due Date",
      accessorKey: "dueDate",
      cell: ({ row }: { row: { original: BookIssue } }) => (
        <span className="text-foreground">{new Date(row.original.dueDate).toLocaleDateString()}</span>
      ),
    },
    {
      header: "Return Date",
      accessorKey: "returnDate",
      cell: ({ row }: { row: { original: BookIssue } }) => (
        <span className="text-foreground">
          {row.original.returnDate 
            ? new Date(row.original.returnDate).toLocaleDateString()
            : "-"
          }
        </span>
      ),
    },
    {
      header: "Fine",
      accessorKey: "fine",
      cell: ({ row }: { row: { original: BookIssue } }) => (
        <span className="text-foreground">
          ${parseFloat(row.original.fine || "0").toFixed(2)}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: BookIssue } }) => 
        getIssueBadge(row.original.status),
    },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Library Management" />
        
        <div className="p-6" data-testid="library-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Library Management</h2>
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
                variant="outline"
                onClick={() => setShowIssueForm(true)}
                data-testid="button-issue-book"
              >
                <BookOpen className="mr-2 h-4 w-4" />
                Issue Book
              </Button>
              <Button 
                onClick={() => setShowAddBookForm(true)}
                data-testid="button-add-book"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Book
              </Button>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Books</p>
                    <p className="text-2xl font-bold text-foreground">{books.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="text-blue-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Available</p>
                    <p className="text-2xl font-bold text-foreground">
                      {books.reduce((sum, book) => sum + (book.availableCopies || 0), 0)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="text-green-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Issued Books</p>
                    <p className="text-2xl font-bold text-foreground">
                      {bookIssues.filter(issue => issue.status === 'issued').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="text-orange-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Overdue</p>
                    <p className="text-2xl font-bold text-foreground">
                      {bookIssues.filter(issue => issue.status === 'overdue').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="text-red-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="books" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="books">Books</TabsTrigger>
              <TabsTrigger value="issues">Book Issues</TabsTrigger>
            </TabsList>
            
            <TabsContent value="books" className="space-y-6">
              {/* Book Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input
                        placeholder="Search books..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                        data-testid="input-search-books"
                      />
                    </div>
                    <select 
                      className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      data-testid="select-category-filter"
                    >
                      <option value="">All Categories</option>
                      {BOOK_CATEGORIES.map((category) => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("");
                      }}
                      data-testid="button-clear-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Books Table */}
              <DataTable
                columns={bookColumns}
                data={books}
                isLoading={booksLoading}
                emptyMessage="No books found. Add your first book or import from CSV."
              />
            </TabsContent>
            
            <TabsContent value="issues" className="space-y-6">
              {/* Issue Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select 
                      className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      data-testid="select-status-filter"
                    >
                      <option value="">All Status</option>
                      {BOOK_ISSUE_STATUSES.map((status) => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </select>
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedStatus("")}
                      data-testid="button-clear-issue-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Issues Table */}
              <DataTable
                columns={issueColumns}
                data={bookIssues}
                isLoading={issuesLoading}
                emptyMessage="No book issues found."
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Add Book Dialog - TODO: Implement form */}
      <Dialog open={showAddBookForm} onOpenChange={setShowAddBookForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Book</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Book form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddBookForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Issue Book Dialog - TODO: Implement form */}
      <Dialog open={showIssueForm} onOpenChange={setShowIssueForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Issue Book</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Book issue form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowIssueForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* CSV Import Dialog */}
      <Dialog open={showImport} onOpenChange={setShowImport}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Books from CSV</DialogTitle>
          </DialogHeader>
          <CSVImport
            expectedHeaders={BOOK_CSV_HEADERS}
            endpoint="/api/books/bulk"
            onSuccess={() => {
              setShowImport(false);
              queryClient.invalidateQueries({ queryKey: ["/api/books"] });
            }}
            onCancel={() => setShowImport(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
