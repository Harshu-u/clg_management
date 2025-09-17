import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DollarSign, CreditCard, AlertTriangle, CheckCircle } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import DataTable from "@/components/tables/data-table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DEPARTMENTS, YEARS, FEE_PAYMENT_STATUSES } from "@/lib/constants";

interface FeeStructure {
  id: string;
  departmentId: string;
  year: number;
  semester: number;
  tuitionFee: string;
  labFee: string;
  libraryFee: string;
  hostelFee: string;
  transportFee: string;
  miscFee: string;
  totalFee: string;
  academicYear: string;
  createdAt: string;
  department: {
    id: string;
    name: string;
    code: string;
  } | null;
}

interface FeePayment {
  id: string;
  studentId: string;
  feeStructureId: string;
  amountPaid: string;
  paymentDate: string;
  paymentMethod: string;
  transactionId: string;
  status: string;
  createdAt: string;
  student: {
    id: string;
    studentId: string;
    user: {
      firstName: string;
      lastName: string;
    } | null;
  } | null;
  feeStructure: {
    id: string;
    totalFee: string;
    academicYear: string;
    year: number;
    semester: number;
  } | null;
}

export default function Fees() {
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | undefined>();
  const [selectedStatus, setSelectedStatus] = useState("");

  // Fetch fee structures
  const { data: feeStructures = [], isLoading: structuresLoading } = useQuery<FeeStructure[]>({
    queryKey: ["/api/fee-structures", { 
      departmentId: selectedDepartment, 
      year: selectedYear 
    }],
    retry: false,
  });

  // Fetch fee payments
  const { data: feePayments = [], isLoading: paymentsLoading } = useQuery<FeePayment[]>({
    queryKey: ["/api/fee-payments", { status: selectedStatus }],
    retry: false,
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      paid: "default" as const,
      pending: "secondary" as const,
      overdue: "destructive" as const
    };
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "default"}>
        {status}
      </Badge>
    );
  };

  const formatCurrency = (amount: string | number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(typeof amount === 'string' ? parseFloat(amount) : amount);
  };

  const structureColumns = [
    {
      header: "Department",
      accessorKey: "department.name",
      cell: ({ row }: { row: { original: FeeStructure } }) => (
        <span className="text-foreground">{row.original.department?.name || "N/A"}</span>
      ),
    },
    {
      header: "Year & Semester",
      accessorKey: "year",
      cell: ({ row }: { row: { original: FeeStructure } }) => (
        <div>
          <span className="font-medium text-foreground">{row.original.year} Year</span>
          <p className="text-sm text-muted-foreground">Semester {row.original.semester}</p>
        </div>
      ),
    },
    {
      header: "Academic Year",
      accessorKey: "academicYear",
      cell: ({ row }: { row: { original: FeeStructure } }) => (
        <span className="text-foreground">{row.original.academicYear}</span>
      ),
    },
    {
      header: "Tuition Fee",
      accessorKey: "tuitionFee",
      cell: ({ row }: { row: { original: FeeStructure } }) => (
        <span className="font-medium text-foreground">
          {formatCurrency(row.original.tuitionFee || "0")}
        </span>
      ),
    },
    {
      header: "Lab Fee",
      accessorKey: "labFee",
      cell: ({ row }: { row: { original: FeeStructure } }) => (
        <span className="text-foreground">
          {formatCurrency(row.original.labFee || "0")}
        </span>
      ),
    },
    {
      header: "Total Fee",
      accessorKey: "totalFee",
      cell: ({ row }: { row: { original: FeeStructure } }) => (
        <span className="font-bold text-foreground">
          {formatCurrency(row.original.totalFee || "0")}
        </span>
      ),
    },
  ];

  const paymentColumns = [
    {
      header: "Student",
      accessorKey: "student.studentId",
      cell: ({ row }: { row: { original: FeePayment } }) => (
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
      header: "Academic Details",
      accessorKey: "feeStructure.year",
      cell: ({ row }: { row: { original: FeePayment } }) => (
        <div>
          <span className="text-foreground">
            {row.original.feeStructure?.year} Year, Sem {row.original.feeStructure?.semester}
          </span>
          <p className="text-sm text-muted-foreground">
            {row.original.feeStructure?.academicYear}
          </p>
        </div>
      ),
    },
    {
      header: "Amount",
      accessorKey: "amountPaid",
      cell: ({ row }: { row: { original: FeePayment } }) => (
        <div>
          <span className="font-medium text-foreground">
            {formatCurrency(row.original.amountPaid || "0")}
          </span>
          <p className="text-sm text-muted-foreground">
            of {formatCurrency(row.original.feeStructure?.totalFee || "0")}
          </p>
        </div>
      ),
    },
    {
      header: "Payment Date",
      accessorKey: "paymentDate",
      cell: ({ row }: { row: { original: FeePayment } }) => (
        <span className="text-foreground">
          {row.original.paymentDate 
            ? new Date(row.original.paymentDate).toLocaleDateString()
            : "N/A"
          }
        </span>
      ),
    },
    {
      header: "Method",
      accessorKey: "paymentMethod",
      cell: ({ row }: { row: { original: FeePayment } }) => (
        <Badge variant="outline">{row.original.paymentMethod || "N/A"}</Badge>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: FeePayment } }) => 
        getStatusBadge(row.original.status),
    },
  ];

  // Calculate statistics
  const totalRevenue = feePayments
    .filter(p => p.status === 'paid')
    .reduce((sum, payment) => sum + parseFloat(payment.amountPaid || "0"), 0);

  const pendingAmount = feePayments
    .filter(p => p.status === 'pending')
    .reduce((sum, payment) => sum + parseFloat(payment.feeStructure?.totalFee || "0"), 0);

  const overdueCount = feePayments.filter(p => p.status === 'overdue').length;

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Fee Management" />
        
        <div className="p-6" data-testid="fees-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Fee Management</h2>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Revenue</p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatCurrency(totalRevenue)}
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
                    <p className="text-muted-foreground text-sm font-medium">Pending Payments</p>
                    <p className="text-2xl font-bold text-foreground">
                      {formatCurrency(pendingAmount)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <CreditCard className="text-orange-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Overdue</p>
                    <p className="text-2xl font-bold text-foreground">{overdueCount}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="text-red-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Payments</p>
                    <p className="text-2xl font-bold text-foreground">{feePayments.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="text-blue-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="payments" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="payments">Fee Payments</TabsTrigger>
              <TabsTrigger value="structures">Fee Structures</TabsTrigger>
            </TabsList>
            
            <TabsContent value="payments" className="space-y-6">
              {/* Payment Filters */}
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
                      {FEE_PAYMENT_STATUSES.map((status) => (
                        <option key={status.value} value={status.value}>{status.label}</option>
                      ))}
                    </select>
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedStatus("")}
                      data-testid="button-clear-payment-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payments Table */}
              <DataTable
                columns={paymentColumns}
                data={feePayments}
                isLoading={paymentsLoading}
                emptyMessage="No fee payments found."
              />
            </TabsContent>
            
            <TabsContent value="structures" className="space-y-6">
              {/* Structure Filters */}
              <Card>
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
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => {
                        setSelectedDepartment("");
                        setSelectedYear(undefined);
                      }}
                      data-testid="button-clear-structure-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Structures Table */}
              <DataTable
                columns={structureColumns}
                data={feeStructures}
                isLoading={structuresLoading}
                emptyMessage="No fee structures found."
              />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
