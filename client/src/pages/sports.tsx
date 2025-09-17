import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Trophy, Package, User, Calendar } from "lucide-react";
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
import { SPORTS_CATEGORIES, SPORTS_EQUIPMENT_CONDITIONS } from "@/lib/constants";

interface SportsEquipment {
  id: string;
  name: string;
  category: string;
  totalQuantity: number;
  availableQuantity: number;
  condition: string;
  location: string;
  purchaseDate: string;
  cost: string;
  createdAt: string;
}

interface SportsEquipmentIssue {
  id: string;
  equipmentId: string;
  studentId: string;
  issueDate: string;
  expectedReturnDate: string;
  actualReturnDate: string | null;
  quantity: number;
  condition: string;
  status: string;
  createdAt: string;
  equipment: {
    id: string;
    name: string;
    category: string;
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

export default function Sports() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showAddEquipmentForm, setShowAddEquipmentForm] = useState(false);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<SportsEquipment | null>(null);
  const { toast } = useToast();

  // Fetch sports equipment
  const { data: equipment = [], isLoading: equipmentLoading } = useQuery<SportsEquipment[]>({
    queryKey: ["/api/sports-equipment", { search: searchQuery, category: selectedCategory }],
    retry: false,
  });

  // Fetch equipment issues
  const { data: equipmentIssues = [], isLoading: issuesLoading } = useQuery<SportsEquipmentIssue[]>({
    queryKey: ["/api/sports-equipment-issues", { status: selectedStatus }],
    retry: false,
  });

  // Delete equipment mutation
  const deleteEquipmentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/sports-equipment/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sports-equipment"] });
      toast({
        title: "Success",
        description: "Equipment deleted successfully",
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

  const handleDeleteEquipment = (id: string) => {
    if (confirm("Are you sure you want to delete this equipment?")) {
      deleteEquipmentMutation.mutate(id);
    }
  };

  const getConditionBadge = (condition: string) => {
    const variants = {
      excellent: "default" as const,
      good: "secondary" as const,
      fair: "outline" as const,
      poor: "destructive" as const
    };
    
    return (
      <Badge variant={variants[condition as keyof typeof variants] || "default"}>
        {condition}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      issued: "secondary" as const,
      returned: "default" as const,
      lost: "destructive" as const
    };
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status}
      </Badge>
    );
  };

  const getAvailabilityBadge = (total: number, available: number) => {
    if (available > 0) {
      return <Badge variant="default">Available ({available})</Badge>;
    }
    return <Badge variant="destructive">Out of Stock</Badge>;
  };

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(typeof amount === 'string' ? parseFloat(amount) : amount);
  };

  const equipmentColumns = [
    {
      header: "Equipment Name",
      accessorKey: "name",
      cell: ({ row }: { row: { original: SportsEquipment } }) => (
        <span className="font-medium text-foreground">{row.original.name}</span>
      ),
    },
    {
      header: "Category",
      accessorKey: "category",
      cell: ({ row }: { row: { original: SportsEquipment } }) => (
        <Badge variant="outline">{row.original.category || "General"}</Badge>
      ),
    },
    {
      header: "Availability",
      id: "availability",
      cell: ({ row }: { row: { original: SportsEquipment } }) => 
        getAvailabilityBadge(row.original.totalQuantity, row.original.availableQuantity),
    },
    {
      header: "Condition",
      accessorKey: "condition",
      cell: ({ row }: { row: { original: SportsEquipment } }) => 
        getConditionBadge(row.original.condition),
    },
    {
      header: "Location",
      accessorKey: "location",
      cell: ({ row }: { row: { original: SportsEquipment } }) => (
        <span className="text-foreground">{row.original.location || "N/A"}</span>
      ),
    },
    {
      header: "Cost",
      accessorKey: "cost",
      cell: ({ row }: { row: { original: SportsEquipment } }) => (
        <span className="font-medium text-foreground">
          {formatCurrency(row.original.cost || "0")}
        </span>
      ),
    },
    {
      header: "Actions",
      id: "actions",
      cell: ({ row }: { row: { original: SportsEquipment } }) => (
        <div className="flex space-x-2">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setEditingEquipment(row.original)}
            data-testid={`button-edit-${row.original.id}`}
          >
            Edit
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => handleDeleteEquipment(row.original.id)}
            className="text-destructive"
            data-testid={`button-delete-${row.original.id}`}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const issueColumns = [
    {
      header: "Student",
      accessorKey: "student.studentId",
      cell: ({ row }: { row: { original: SportsEquipmentIssue } }) => (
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
      header: "Equipment",
      accessorKey: "equipment.name",
      cell: ({ row }: { row: { original: SportsEquipmentIssue } }) => (
        <div>
          <span className="font-medium text-foreground">{row.original.equipment?.name}</span>
          <p className="text-sm text-muted-foreground">{row.original.equipment?.category}</p>
        </div>
      ),
    },
    {
      header: "Quantity",
      accessorKey: "quantity",
      cell: ({ row }: { row: { original: SportsEquipmentIssue } }) => (
        <span className="font-medium text-foreground">{row.original.quantity}</span>
      ),
    },
    {
      header: "Issue Date",
      accessorKey: "issueDate",
      cell: ({ row }: { row: { original: SportsEquipmentIssue } }) => (
        <span className="text-foreground">
          {new Date(row.original.issueDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: "Expected Return",
      accessorKey: "expectedReturnDate",
      cell: ({ row }: { row: { original: SportsEquipmentIssue } }) => (
        <span className="text-foreground">
          {row.original.expectedReturnDate 
            ? new Date(row.original.expectedReturnDate).toLocaleDateString()
            : "N/A"
          }
        </span>
      ),
    },
    {
      header: "Actual Return",
      accessorKey: "actualReturnDate",
      cell: ({ row }: { row: { original: SportsEquipmentIssue } }) => (
        <span className="text-foreground">
          {row.original.actualReturnDate 
            ? new Date(row.original.actualReturnDate).toLocaleDateString()
            : "-"
          }
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: SportsEquipmentIssue } }) => 
        getStatusBadge(row.original.status),
    },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Sports Gear Management" />
        
        <div className="p-6" data-testid="sports-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Sports Gear Management</h2>
            <div className="flex space-x-3">
              <Button 
                variant="outline"
                onClick={() => setShowIssueForm(true)}
                data-testid="button-issue-equipment"
              >
                <User className="mr-2 h-4 w-4" />
                Issue Equipment
              </Button>
              <Button 
                onClick={() => setShowAddEquipmentForm(true)}
                data-testid="button-add-equipment"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Equipment
              </Button>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Equipment</p>
                    <p className="text-2xl font-bold text-foreground">{equipment.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Package className="text-blue-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Available Items</p>
                    <p className="text-2xl font-bold text-foreground">
                      {equipment.reduce((sum, item) => sum + (item.availableQuantity || 0), 0)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Trophy className="text-green-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Currently Issued</p>
                    <p className="text-2xl font-bold text-foreground">
                      {equipmentIssues.filter(issue => issue.status === 'issued').length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <User className="text-orange-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Value</p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatCurrency(equipment.reduce((sum, item) => 
                        sum + (parseFloat(item.cost || "0") * (item.totalQuantity || 1)), 0))}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Package className="text-purple-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="equipment" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="equipment">Equipment</TabsTrigger>
              <TabsTrigger value="issues">Issues & Returns</TabsTrigger>
            </TabsList>
            
            <TabsContent value="equipment" className="space-y-6">
              {/* Equipment Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                      <Input
                        placeholder="Search equipment..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        data-testid="input-search-equipment"
                      />
                    </div>
                    <select 
                      className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      data-testid="select-category-filter"
                    >
                      <option value="">All Categories</option>
                      {SPORTS_CATEGORIES.map((category) => (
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

              {/* Equipment Table */}
              <DataTable
                columns={equipmentColumns}
                data={equipment}
                isLoading={equipmentLoading}
                emptyMessage="No sports equipment found. Add your first equipment item."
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
                      <option value="issued">Issued</option>
                      <option value="returned">Returned</option>
                      <option value="lost">Lost</option>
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
                data={equipmentIssues}
                isLoading={issuesLoading}
                emptyMessage="No equipment issues found."
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Add Equipment Dialog - TODO: Implement form */}
      <Dialog open={showAddEquipmentForm} onOpenChange={setShowAddEquipmentForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Equipment</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Equipment form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddEquipmentForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Equipment Dialog - TODO: Implement form */}
      <Dialog open={!!editingEquipment} onOpenChange={() => setEditingEquipment(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Equipment</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Equipment edit form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setEditingEquipment(null)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Issue Equipment Dialog - TODO: Implement form */}
      <Dialog open={showIssueForm} onOpenChange={setShowIssueForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Issue Equipment</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Equipment issue form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowIssueForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
