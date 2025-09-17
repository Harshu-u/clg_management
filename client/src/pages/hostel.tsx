import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Building, Users, Bed, Bus } from "lucide-react";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import DataTable from "@/components/tables/data-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { HOSTEL_TYPES, ROOM_STATUSES } from "@/lib/constants";

interface Hostel {
  id: string;
  name: string;
  type: string;
  totalRooms: number;
  occupiedRooms: number;
  warden: string;
  contactNumber: string;
  address: string;
  createdAt: string;
}

interface HostelRoom {
  id: string;
  hostelId: string;
  roomNumber: string;
  capacity: number;
  occupiedBeds: number;
  rent: string;
  status: string;
  createdAt: string;
  hostel: {
    id: string;
    name: string;
    type: string;
  } | null;
}

interface HostelAllocation {
  id: string;
  studentId: string;
  roomId: string;
  allocationDate: string;
  checkoutDate: string | null;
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
  room: {
    id: string;
    roomNumber: string;
    hostel: {
      name: string;
    } | null;
  } | null;
}

interface TransportRoute {
  id: string;
  routeName: string;
  source: string;
  destination: string;
  distance: string;
  fare: string;
  driverName: string;
  driverContact: string;
  vehicleNumber: string;
  capacity: number;
  createdAt: string;
}

interface TransportAssignment {
  id: string;
  studentId: string;
  routeId: string;
  assignmentDate: string;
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
  route: {
    id: string;
    routeName: string;
    source: string;
    destination: string;
    fare: string;
  } | null;
}

export default function Hostel() {
  const [selectedHostel, setSelectedHostel] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [showAddHostelForm, setShowAddHostelForm] = useState(false);
  const [showAddRoomForm, setShowAddRoomForm] = useState(false);
  const [showAddRouteForm, setShowAddRouteForm] = useState(false);
  const [showAllocateRoomForm, setShowAllocateRoomForm] = useState(false);
  const [showAssignTransportForm, setShowAssignTransportForm] = useState(false);
  const { toast } = useToast();

  // Fetch hostels
  const { data: hostels = [], isLoading: hostelsLoading } = useQuery<Hostel[]>({
    queryKey: ["/api/hostels"],
    retry: false,
  });

  // Fetch hostel rooms
  const { data: hostelRooms = [], isLoading: roomsLoading } = useQuery<HostelRoom[]>({
    queryKey: ["/api/hostel-rooms", { hostelId: selectedHostel }],
    retry: false,
  });

  // Fetch hostel allocations
  const { data: hostelAllocations = [], isLoading: allocationsLoading } = useQuery<HostelAllocation[]>({
    queryKey: ["/api/hostel-allocations", { status: selectedStatus }],
    retry: false,
  });

  // Fetch transport routes
  const { data: transportRoutes = [], isLoading: routesLoading } = useQuery<TransportRoute[]>({
    queryKey: ["/api/transport-routes"],
    retry: false,
  });

  // Fetch transport assignments
  const { data: transportAssignments = [], isLoading: assignmentsLoading } = useQuery<TransportAssignment[]>({
    queryKey: ["/api/transport-assignments"],
    retry: false,
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      available: "default" as const,
      occupied: "secondary" as const,
      maintenance: "destructive" as const,
      active: "default" as const,
      checkout: "outline" as const,
      inactive: "outline" as const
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

  const hostelColumns = [
    {
      header: "Hostel Name",
      accessorKey: "name",
      cell: ({ row }: { row: { original: Hostel } }) => (
        <span className="font-medium text-foreground">{row.original.name}</span>
      ),
    },
    {
      header: "Type",
      accessorKey: "type",
      cell: ({ row }: { row: { original: Hostel } }) => (
        <Badge variant="outline" className="capitalize">{row.original.type}</Badge>
      ),
    },
    {
      header: "Occupancy",
      accessorKey: "totalRooms",
      cell: ({ row }: { row: { original: Hostel } }) => (
        <div>
          <span className="font-medium text-foreground">
            {row.original.occupiedRooms || 0} / {row.original.totalRooms || 0}
          </span>
          <p className="text-sm text-muted-foreground">
            {Math.round(((row.original.occupiedRooms || 0) / (row.original.totalRooms || 1)) * 100)}% occupied
          </p>
        </div>
      ),
    },
    {
      header: "Warden",
      accessorKey: "warden",
      cell: ({ row }: { row: { original: Hostel } }) => (
        <div>
          <span className="text-foreground">{row.original.warden || "N/A"}</span>
          <p className="text-sm text-muted-foreground">{row.original.contactNumber}</p>
        </div>
      ),
    },
  ];

  const roomColumns = [
    {
      header: "Room Number",
      accessorKey: "roomNumber",
      cell: ({ row }: { row: { original: HostelRoom } }) => (
        <span className="font-mono font-medium text-foreground">{row.original.roomNumber}</span>
      ),
    },
    {
      header: "Hostel",
      accessorKey: "hostel.name",
      cell: ({ row }: { row: { original: HostelRoom } }) => (
        <div>
          <span className="text-foreground">{row.original.hostel?.name}</span>
          <p className="text-sm text-muted-foreground capitalize">{row.original.hostel?.type}</p>
        </div>
      ),
    },
    {
      header: "Occupancy",
      accessorKey: "capacity",
      cell: ({ row }: { row: { original: HostelRoom } }) => (
        <span className="text-foreground">
          {row.original.occupiedBeds || 0} / {row.original.capacity || 1}
        </span>
      ),
    },
    {
      header: "Rent",
      accessorKey: "rent",
      cell: ({ row }: { row: { original: HostelRoom } }) => (
        <span className="font-medium text-foreground">
          {formatCurrency(row.original.rent || "0")}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: HostelRoom } }) => 
        getStatusBadge(row.original.status),
    },
  ];

  const allocationColumns = [
    {
      header: "Student",
      accessorKey: "student.studentId",
      cell: ({ row }: { row: { original: HostelAllocation } }) => (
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
      header: "Room Details",
      accessorKey: "room.roomNumber",
      cell: ({ row }: { row: { original: HostelAllocation } }) => (
        <div>
          <span className="font-medium text-foreground">
            Room {row.original.room?.roomNumber}
          </span>
          <p className="text-sm text-muted-foreground">
            {row.original.room?.hostel?.name}
          </p>
        </div>
      ),
    },
    {
      header: "Allocation Date",
      accessorKey: "allocationDate",
      cell: ({ row }: { row: { original: HostelAllocation } }) => (
        <span className="text-foreground">
          {new Date(row.original.allocationDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: "Checkout Date",
      accessorKey: "checkoutDate",
      cell: ({ row }: { row: { original: HostelAllocation } }) => (
        <span className="text-foreground">
          {row.original.checkoutDate 
            ? new Date(row.original.checkoutDate).toLocaleDateString()
            : "-"
          }
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: HostelAllocation } }) => 
        getStatusBadge(row.original.status),
    },
  ];

  const routeColumns = [
    {
      header: "Route Name",
      accessorKey: "routeName",
      cell: ({ row }: { row: { original: TransportRoute } }) => (
        <span className="font-medium text-foreground">{row.original.routeName}</span>
      ),
    },
    {
      header: "Route",
      accessorKey: "source",
      cell: ({ row }: { row: { original: TransportRoute } }) => (
        <div>
          <span className="text-foreground">{row.original.source}</span>
          <span className="text-muted-foreground mx-2">→</span>
          <span className="text-foreground">{row.original.destination}</span>
        </div>
      ),
    },
    {
      header: "Distance",
      accessorKey: "distance",
      cell: ({ row }: { row: { original: TransportRoute } }) => (
        <span className="text-foreground">{row.original.distance} km</span>
      ),
    },
    {
      header: "Fare",
      accessorKey: "fare",
      cell: ({ row }: { row: { original: TransportRoute } }) => (
        <span className="font-medium text-foreground">
          {formatCurrency(row.original.fare || "0")}
        </span>
      ),
    },
    {
      header: "Vehicle",
      accessorKey: "vehicleNumber",
      cell: ({ row }: { row: { original: TransportRoute } }) => (
        <div>
          <span className="font-mono text-foreground">{row.original.vehicleNumber}</span>
          <p className="text-sm text-muted-foreground">
            Capacity: {row.original.capacity}
          </p>
        </div>
      ),
    },
    {
      header: "Driver",
      accessorKey: "driverName",
      cell: ({ row }: { row: { original: TransportRoute } }) => (
        <div>
          <span className="text-foreground">{row.original.driverName}</span>
          <p className="text-sm text-muted-foreground">{row.original.driverContact}</p>
        </div>
      ),
    },
  ];

  const assignmentColumns = [
    {
      header: "Student",
      accessorKey: "student.studentId",
      cell: ({ row }: { row: { original: TransportAssignment } }) => (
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
      header: "Route",
      accessorKey: "route.routeName",
      cell: ({ row }: { row: { original: TransportAssignment } }) => (
        <div>
          <span className="font-medium text-foreground">{row.original.route?.routeName}</span>
          <p className="text-sm text-muted-foreground">
            {row.original.route?.source} → {row.original.route?.destination}
          </p>
        </div>
      ),
    },
    {
      header: "Fare",
      accessorKey: "route.fare",
      cell: ({ row }: { row: { original: TransportAssignment } }) => (
        <span className="font-medium text-foreground">
          {formatCurrency(row.original.route?.fare || "0")}
        </span>
      ),
    },
    {
      header: "Assignment Date",
      accessorKey: "assignmentDate",
      cell: ({ row }: { row: { original: TransportAssignment } }) => (
        <span className="text-foreground">
          {new Date(row.original.assignmentDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      header: "Status",
      accessorKey: "status",
      cell: ({ row }: { row: { original: TransportAssignment } }) => 
        getStatusBadge(row.original.status),
    },
  ];

  return (
    <div className="min-h-screen flex bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header title="Hostel & Transport Management" />
        
        <div className="p-6" data-testid="hostel-content">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Hostel & Transport Management</h2>
            <div className="flex space-x-3">
              <Button 
                variant="outline"
                onClick={() => setShowAddRouteForm(true)}
                data-testid="button-add-route"
              >
                <Bus className="mr-2 h-4 w-4" />
                Add Route
              </Button>
              <Button 
                variant="outline"
                onClick={() => setShowAddRoomForm(true)}
                data-testid="button-add-room"
              >
                <Bed className="mr-2 h-4 w-4" />
                Add Room
              </Button>
              <Button 
                onClick={() => setShowAddHostelForm(true)}
                data-testid="button-add-hostel"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Hostel
              </Button>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Hostels</p>
                    <p className="text-2xl font-bold text-foreground">{hostels.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Building className="text-blue-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Total Rooms</p>
                    <p className="text-2xl font-bold text-foreground">{hostelRooms.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Bed className="text-green-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Occupied Rooms</p>
                    <p className="text-2xl font-bold text-foreground">
                      {hostelRooms.filter(room => room.occupiedBeds > 0).length}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Users className="text-orange-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">Transport Routes</p>
                    <p className="text-2xl font-bold text-foreground">{transportRoutes.length}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Bus className="text-purple-600 text-xl" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="hostels" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="hostels">Hostels</TabsTrigger>
              <TabsTrigger value="rooms">Rooms</TabsTrigger>
              <TabsTrigger value="allocations">Allocations</TabsTrigger>
              <TabsTrigger value="transport">Transport</TabsTrigger>
            </TabsList>
            
            <TabsContent value="hostels" className="space-y-6">
              <DataTable
                columns={hostelColumns}
                data={hostels}
                isLoading={hostelsLoading}
                emptyMessage="No hostels found. Add your first hostel."
              />
            </TabsContent>
            
            <TabsContent value="rooms" className="space-y-6">
              {/* Room Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <select 
                      className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                      value={selectedHostel}
                      onChange={(e) => setSelectedHostel(e.target.value)}
                      data-testid="select-hostel-filter"
                    >
                      <option value="">All Hostels</option>
                      {hostels.map((hostel) => (
                        <option key={hostel.id} value={hostel.id}>{hostel.name}</option>
                      ))}
                    </select>
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedHostel("")}
                      data-testid="button-clear-room-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <DataTable
                columns={roomColumns}
                data={hostelRooms}
                isLoading={roomsLoading}
                emptyMessage="No rooms found."
              />
            </TabsContent>
            
            <TabsContent value="allocations" className="space-y-6">
              {/* Allocation Filters */}
              <Card>
                <CardContent className="p-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <select 
                      className="px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring bg-input"
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      data-testid="select-status-filter"
                    >
                      <option value="">All Status</option>
                      <option value="active">Active</option>
                      <option value="checkout">Checkout</option>
                    </select>
                    <div></div>
                    <Button 
                      variant="outline"
                      onClick={() => setShowAllocateRoomForm(true)}
                      data-testid="button-allocate-room"
                    >
                      <Bed className="mr-2 h-4 w-4" />
                      Allocate Room
                    </Button>
                    <Button 
                      variant="outline"
                      onClick={() => setSelectedStatus("")}
                      data-testid="button-clear-allocation-filters"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <DataTable
                columns={allocationColumns}
                data={hostelAllocations}
                isLoading={allocationsLoading}
                emptyMessage="No room allocations found."
              />
            </TabsContent>
            
            <TabsContent value="transport" className="space-y-6">
              <Tabs defaultValue="routes" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="routes">Routes</TabsTrigger>
                  <TabsTrigger value="assignments">Assignments</TabsTrigger>
                </TabsList>
                
                <TabsContent value="routes" className="space-y-6">
                  <DataTable
                    columns={routeColumns}
                    data={transportRoutes}
                    isLoading={routesLoading}
                    emptyMessage="No transport routes found."
                  />
                </TabsContent>
                
                <TabsContent value="assignments" className="space-y-6">
                  <div className="flex justify-end mb-4">
                    <Button 
                      variant="outline"
                      onClick={() => setShowAssignTransportForm(true)}
                      data-testid="button-assign-transport"
                    >
                      <Bus className="mr-2 h-4 w-4" />
                      Assign Transport
                    </Button>
                  </div>
                  
                  <DataTable
                    columns={assignmentColumns}
                    data={transportAssignments}
                    isLoading={assignmentsLoading}
                    emptyMessage="No transport assignments found."
                  />
                </TabsContent>
              </Tabs>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Add Hostel Dialog - TODO: Implement form */}
      <Dialog open={showAddHostelForm} onOpenChange={setShowAddHostelForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Hostel</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Hostel form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddHostelForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Room Dialog - TODO: Implement form */}
      <Dialog open={showAddRoomForm} onOpenChange={setShowAddRoomForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Room</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Room form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddRoomForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Route Dialog - TODO: Implement form */}
      <Dialog open={showAddRouteForm} onOpenChange={setShowAddRouteForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Transport Route</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Route form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAddRouteForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Allocate Room Dialog - TODO: Implement form */}
      <Dialog open={showAllocateRoomForm} onOpenChange={setShowAllocateRoomForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Allocate Room</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Room allocation form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAllocateRoomForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Assign Transport Dialog - TODO: Implement form */}
      <Dialog open={showAssignTransportForm} onOpenChange={setShowAssignTransportForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Transport</DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <p className="text-muted-foreground">Transport assignment form will be implemented here.</p>
            <div className="flex justify-end space-x-3 mt-4">
              <Button variant="outline" onClick={() => setShowAssignTransportForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
