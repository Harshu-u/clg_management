export interface DashboardStats {
  totalStudents: number;
  totalFaculty: number;
  activeCourses: number;
  todayAttendance: number;
}

export interface StudentWithRelations {
  id: string;
  userId?: string;
  studentId: string;
  departmentId?: string;
  year: number;
  semester: number;
  enrollmentDate?: string;
  phone?: string;
  address?: string;
  guardianName?: string;
  guardianPhone?: string;
  status?: 'active' | 'inactive' | 'graduated' | 'dropped';
  createdAt?: Date;
  user?: {
    id: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
    role: string;
    createdAt?: Date;
    updatedAt?: Date;
  };
  department?: {
    id: string;
    name: string;
    code: string;
    headOfDepartment?: string;
    description?: string;
    createdAt?: Date;
  };
}

export interface FacultyWithRelations {
  id: string;
  userId?: string;
  employeeId: string;
  departmentId?: string;
  designation?: string;
  qualification?: string;
  experience?: number;
  phone?: string;
  address?: string;
  joiningDate?: string;
  salary?: string;
  status?: 'active' | 'inactive' | 'retired';
  createdAt?: Date;
  user?: {
    id: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
    role: string;
    createdAt?: Date;
    updatedAt?: Date;
  };
  department?: {
    id: string;
    name: string;
    code: string;
    headOfDepartment?: string;
    description?: string;
    createdAt?: Date;
  };
}

export interface CourseWithRelations {
  id: string;
  courseCode: string;
  name: string;
  description?: string;
  credits: number;
  departmentId?: string;
  semester: number;
  year: number;
  isActive?: boolean;
  createdAt?: Date;
  department?: {
    id: string;
    name: string;
    code: string;
    headOfDepartment?: string;
    description?: string;
    createdAt?: Date;
  };
}

export interface BookWithRelations {
  id: string;
  isbn?: string;
  title: string;
  author?: string;
  publisher?: string;
  category?: string;
  totalCopies?: number;
  availableCopies?: number;
  location?: string;
  publicationYear?: number;
  createdAt?: Date;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string;
    tension?: number;
  }[];
}
