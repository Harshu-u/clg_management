import {
  users,
  departments,
  students,
  faculty,
  courses,
  courseAssignments,
  timetable,
  attendance,
  examinations,
  examResults,
  books,
  bookIssues,
  feeStructure,
  feePayments,
  hostels,
  hostelRooms,
  hostelAllocations,
  transportRoutes,
  transportAssignments,
  sportsEquipment,
  sportsEquipmentIssues,
  type User,
  type UpsertUser,
  type Department,
  type Student,
  type Faculty,
  type Course,
  type CourseAssignment,
  type Timetable,
  type Attendance,
  type Examination,
  type ExamResult,
  type Book,
  type BookIssue,
  type FeeStructure,
  type FeePayment,
  type Hostel,
  type HostelRoom,
  type HostelAllocation,
  type TransportRoute,
  type TransportAssignment,
  type SportsEquipment,
  type SportsEquipmentIssue,
  type InsertDepartment,
  type InsertStudent,
  type InsertFaculty,
  type InsertCourse,
  type InsertCourseAssignment,
  type InsertTimetable,
  type InsertAttendance,
  type InsertExamination,
  type InsertExamResult,
  type InsertBook,
  type InsertBookIssue,
  type InsertFeeStructure,
  type InsertFeePayment,
  type InsertHostel,
  type InsertHostelRoom,
  type InsertHostelAllocation,
  type InsertTransportRoute,
  type InsertTransportAssignment,
  type InsertSportsEquipment,
  type InsertSportsEquipmentIssue,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, or, desc, sql, ilike, inArray } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Dashboard statistics
  getDashboardStats(): Promise<{
    totalStudents: number;
    totalFaculty: number;
    activeCourses: number;
    todayAttendance: number;
  }>;

  // Department operations
  getDepartments(): Promise<Department[]>;
  getDepartment(id: string): Promise<Department | undefined>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department>;
  deleteDepartment(id: string): Promise<void>;

  // Student operations
  getStudents(filters?: { search?: string; departmentId?: string; year?: number }): Promise<(Student & { user: User | null; department: Department | null })[]>;
  getStudent(id: string): Promise<(Student & { user: User | null; department: Department | null }) | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student>;
  deleteStudent(id: string): Promise<void>;
  bulkCreateStudents(students: InsertStudent[]): Promise<Student[]>;

  // Faculty operations
  getFaculty(filters?: { search?: string; departmentId?: string }): Promise<(Faculty & { user: User | null; department: Department | null })[]>;
  getFacultyMember(id: string): Promise<(Faculty & { user: User | null; department: Department | null }) | undefined>;
  createFaculty(faculty: InsertFaculty): Promise<Faculty>;
  updateFaculty(id: string, faculty: Partial<InsertFaculty>): Promise<Faculty>;
  deleteFaculty(id: string): Promise<void>;
  bulkCreateFaculty(faculty: InsertFaculty[]): Promise<Faculty[]>;

  // Course operations
  getCourses(filters?: { search?: string; departmentId?: string; year?: number; semester?: number }): Promise<(Course & { department: Department | null })[]>;
  getCourse(id: string): Promise<(Course & { department: Department | null }) | undefined>;
  createCourse(course: InsertCourse): Promise<Course>;
  updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course>;
  deleteCourse(id: string): Promise<void>;
  bulkCreateCourses(courses: InsertCourse[]): Promise<Course[]>;

  // Course assignment operations
  getCourseAssignments(facultyId?: string): Promise<(CourseAssignment & { faculty: Faculty | null; course: Course | null })[]>;
  createCourseAssignment(assignment: InsertCourseAssignment): Promise<CourseAssignment>;
  deleteCourseAssignment(id: string): Promise<void>;

  // Timetable operations
  getTimetable(filters?: { departmentId?: string; year?: number; semester?: number }): Promise<(Timetable & { course: Course | null; faculty: Faculty | null })[]>;
  createTimetableEntry(entry: InsertTimetable): Promise<Timetable>;
  updateTimetableEntry(id: string, entry: Partial<InsertTimetable>): Promise<Timetable>;
  deleteTimetableEntry(id: string): Promise<void>;

  // Attendance operations
  getAttendance(filters?: { studentId?: string; courseId?: string; date?: string }): Promise<(Attendance & { student: Student | null; course: Course | null })[]>;
  markAttendance(attendance: InsertAttendance[]): Promise<Attendance[]>;
  getAttendanceStats(studentId?: string): Promise<{ courseId: string; courseName: string; totalClasses: number; attendedClasses: number; percentage: number }[]>;

  // Examination operations
  getExaminations(filters?: { courseId?: string; examType?: string }): Promise<(Examination & { course: Course | null })[]>;
  getExamination(id: string): Promise<(Examination & { course: Course | null }) | undefined>;
  createExamination(examination: InsertExamination): Promise<Examination>;
  updateExamination(id: string, examination: Partial<InsertExamination>): Promise<Examination>;
  deleteExamination(id: string): Promise<void>;

  // Exam results operations
  getExamResults(filters?: { examinationId?: string; studentId?: string }): Promise<(ExamResult & { examination: Examination | null; student: Student | null })[]>;
  createExamResult(result: InsertExamResult): Promise<ExamResult>;
  updateExamResult(id: string, result: Partial<InsertExamResult>): Promise<ExamResult>;

  // Library operations
  getBooks(filters?: { search?: string; category?: string }): Promise<Book[]>;
  getBook(id: string): Promise<Book | undefined>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: string, book: Partial<InsertBook>): Promise<Book>;
  deleteBook(id: string): Promise<void>;
  bulkCreateBooks(books: InsertBook[]): Promise<Book[]>;

  // Book issue operations
  getBookIssues(filters?: { studentId?: string; status?: string }): Promise<(BookIssue & { book: Book | null; student: Student | null })[]>;
  issueBook(issue: InsertBookIssue): Promise<BookIssue>;
  returnBook(issueId: string, returnDate: string, fine?: number): Promise<BookIssue>;

  // Fee operations
  getFeeStructures(filters?: { departmentId?: string; year?: number }): Promise<(FeeStructure & { department: Department | null })[]>;
  createFeeStructure(feeStructure: InsertFeeStructure): Promise<FeeStructure>;
  updateFeeStructure(id: string, feeStructure: Partial<InsertFeeStructure>): Promise<FeeStructure>;

  getFeePayments(filters?: { studentId?: string; status?: string }): Promise<(FeePayment & { student: Student | null; feeStructure: FeeStructure | null })[]>;
  createFeePayment(payment: InsertFeePayment): Promise<FeePayment>;
  updateFeePayment(id: string, payment: Partial<InsertFeePayment>): Promise<FeePayment>;

  // Hostel operations
  getHostels(): Promise<Hostel[]>;
  getHostelRooms(hostelId?: string): Promise<(HostelRoom & { hostel: Hostel | null })[]>;
  createHostel(hostel: InsertHostel): Promise<Hostel>;
  createHostelRoom(room: InsertHostelRoom): Promise<HostelRoom>;
  
  getHostelAllocations(filters?: { studentId?: string; status?: string }): Promise<(HostelAllocation & { student: Student | null; room: HostelRoom | null })[]>;
  allocateHostelRoom(allocation: InsertHostelAllocation): Promise<HostelAllocation>;
  deallocateHostelRoom(allocationId: string, checkoutDate: string): Promise<HostelAllocation>;

  // Transport operations
  getTransportRoutes(): Promise<TransportRoute[]>;
  createTransportRoute(route: InsertTransportRoute): Promise<TransportRoute>;
  updateTransportRoute(id: string, route: Partial<InsertTransportRoute>): Promise<TransportRoute>;

  getTransportAssignments(filters?: { studentId?: string; routeId?: string }): Promise<(TransportAssignment & { student: Student | null; route: TransportRoute | null })[]>;
  assignTransport(assignment: InsertTransportAssignment): Promise<TransportAssignment>;
  unassignTransport(assignmentId: string): Promise<void>;

  // Sports operations
  getSportsEquipment(filters?: { search?: string; category?: string }): Promise<SportsEquipment[]>;
  createSportsEquipment(equipment: InsertSportsEquipment): Promise<SportsEquipment>;
  updateSportsEquipment(id: string, equipment: Partial<InsertSportsEquipment>): Promise<SportsEquipment>;

  getSportsEquipmentIssues(filters?: { studentId?: string; status?: string }): Promise<(SportsEquipmentIssue & { equipment: SportsEquipment | null; student: Student | null })[]>;
  issueSportsEquipment(issue: InsertSportsEquipmentIssue): Promise<SportsEquipmentIssue>;
  returnSportsEquipment(issueId: string, returnDate: string, condition: string): Promise<SportsEquipmentIssue>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Dashboard statistics
  async getDashboardStats() {
    const [totalStudentsResult] = await db.select({ count: sql<number>`count(*)` }).from(students);
    const [totalFacultyResult] = await db.select({ count: sql<number>`count(*)` }).from(faculty);
    const [activeCoursesResult] = await db.select({ count: sql<number>`count(*)` }).from(courses).where(eq(courses.isActive, true));
    
    // Calculate today's attendance percentage
    const today = new Date().toISOString().split('T')[0];
    const [attendanceResult] = await db.select({
      present: sql<number>`count(case when status = 'present' then 1 end)`,
      total: sql<number>`count(*)`
    }).from(attendance).where(eq(attendance.date, today));

    const todayAttendance = attendanceResult?.total > 0 
      ? Math.round((attendanceResult.present / attendanceResult.total) * 100) 
      : 0;

    return {
      totalStudents: totalStudentsResult.count,
      totalFaculty: totalFacultyResult.count,
      activeCourses: activeCoursesResult.count,
      todayAttendance,
    };
  }

  // Department operations
  async getDepartments(): Promise<Department[]> {
    return await db.select().from(departments).orderBy(departments.name);
  }

  async getDepartment(id: string): Promise<Department | undefined> {
    const [department] = await db.select().from(departments).where(eq(departments.id, id));
    return department;
  }

  async createDepartment(department: InsertDepartment): Promise<Department> {
    const [newDepartment] = await db.insert(departments).values(department).returning();
    return newDepartment;
  }

  async updateDepartment(id: string, department: Partial<InsertDepartment>): Promise<Department> {
    const [updated] = await db.update(departments).set(department).where(eq(departments.id, id)).returning();
    return updated;
  }

  async deleteDepartment(id: string): Promise<void> {
    await db.delete(departments).where(eq(departments.id, id));
  }

  // Student operations
  async getStudents(filters?: { search?: string; departmentId?: string; year?: number }) {
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          sql`${users.firstName} || ' ' || ${users.lastName} ILIKE ${`%${filters.search}%`}`,
          ilike(students.studentId, `%${filters.search}%`)
        )
      );
    }

    if (filters?.departmentId) {
      conditions.push(eq(students.departmentId, filters.departmentId));
    }

    if (filters?.year) {
      conditions.push(eq(students.year, filters.year));
    }

    let query = db.select()
      .from(students)
      .leftJoin(users, eq(students.userId, users.id))
      .leftJoin(departments, eq(students.departmentId, departments.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(students.createdAt));
    
    return rows.map(({ students: s, users: u, departments: d }) => ({
      ...s,
      user: u || null,
      department: d || null,
    }));
  }

  async getStudent(id: string) {
    const rows = await db.select()
      .from(students)
      .leftJoin(users, eq(students.userId, users.id))
      .leftJoin(departments, eq(students.departmentId, departments.id))
      .where(eq(students.id, id));
    
    const [row] = rows;
    if (!row) return undefined;
    
    return {
      ...row.students,
      user: row.users || null,
      department: row.departments || null,
    };
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const [newStudent] = await db.insert(students).values(student).returning();
    return newStudent;
  }

  async updateStudent(id: string, student: Partial<InsertStudent>): Promise<Student> {
    const [updated] = await db.update(students).set(student).where(eq(students.id, id)).returning();
    return updated;
  }

  async deleteStudent(id: string): Promise<void> {
    await db.delete(students).where(eq(students.id, id));
  }

  async bulkCreateStudents(studentsData: InsertStudent[]): Promise<Student[]> {
    return await db.insert(students).values(studentsData).returning();
  }

  // Faculty operations
  async getFaculty(filters?: { search?: string; departmentId?: string }) {
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          sql`${users.firstName} || ' ' || ${users.lastName} ILIKE ${`%${filters.search}%`}`,
          ilike(faculty.employeeId, `%${filters.search}%`)
        )
      );
    }

    if (filters?.departmentId) {
      conditions.push(eq(faculty.departmentId, filters.departmentId));
    }

    let query = db.select()
      .from(faculty)
      .leftJoin(users, eq(faculty.userId, users.id))
      .leftJoin(departments, eq(faculty.departmentId, departments.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(faculty.createdAt));
    
    return rows.map(({ faculty: f, users: u, departments: d }) => ({
      ...f,
      user: u || null,
      department: d || null,
    }));
  }

  async getFacultyMember(id: string) {
    const rows = await db.select()
      .from(faculty)
      .leftJoin(users, eq(faculty.userId, users.id))
      .leftJoin(departments, eq(faculty.departmentId, departments.id))
      .where(eq(faculty.id, id));
    
    const [row] = rows;
    if (!row) return undefined;
    
    return {
      ...row.faculty,
      user: row.users || null,
      department: row.departments || null,
    };
  }

  async createFaculty(facultyData: InsertFaculty): Promise<Faculty> {
    const [newFaculty] = await db.insert(faculty).values(facultyData).returning();
    return newFaculty;
  }

  async updateFaculty(id: string, facultyData: Partial<InsertFaculty>): Promise<Faculty> {
    const [updated] = await db.update(faculty).set(facultyData).where(eq(faculty.id, id)).returning();
    return updated;
  }

  async deleteFaculty(id: string): Promise<void> {
    await db.delete(faculty).where(eq(faculty.id, id));
  }

  async bulkCreateFaculty(facultyData: InsertFaculty[]): Promise<Faculty[]> {
    return await db.insert(faculty).values(facultyData).returning();
  }

  // Course operations
  async getCourses(filters?: { search?: string; departmentId?: string; year?: number; semester?: number }) {
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        sql`${courses.name} ILIKE ${`%${filters.search}%`} OR ${courses.courseCode} ILIKE ${`%${filters.search}%`}`
      );
    }

    if (filters?.departmentId) {
      conditions.push(eq(courses.departmentId, filters.departmentId));
    }

    if (filters?.year) {
      conditions.push(eq(courses.year, filters.year));
    }

    if (filters?.semester) {
      conditions.push(eq(courses.semester, filters.semester));
    }

    let query = db.select()
      .from(courses)
      .leftJoin(departments, eq(courses.departmentId, departments.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(courses.name);
    
    return rows.map(({ courses: c, departments: d }) => ({
      ...c,
      department: d || null,
    }));
  }

  async getCourse(id: string) {
    const rows = await db.select()
      .from(courses)
      .leftJoin(departments, eq(courses.departmentId, departments.id))
      .where(eq(courses.id, id));
    
    const [row] = rows;
    if (!row) return undefined;
    
    return {
      ...row.courses,
      department: row.departments || null,
    };
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  async updateCourse(id: string, course: Partial<InsertCourse>): Promise<Course> {
    const [updated] = await db.update(courses).set(course).where(eq(courses.id, id)).returning();
    return updated;
  }

  async deleteCourse(id: string): Promise<void> {
    await db.delete(courses).where(eq(courses.id, id));
  }

  async bulkCreateCourses(coursesData: InsertCourse[]): Promise<Course[]> {
    return await db.insert(courses).values(coursesData).returning();
  }

  // Course assignment operations
  async getCourseAssignments(facultyId?: string) {
    const conditions = [];
    
    if (facultyId) {
      conditions.push(eq(courseAssignments.facultyId, facultyId));
    }

    let query = db.select()
      .from(courseAssignments)
      .leftJoin(faculty, eq(courseAssignments.facultyId, faculty.id))
      .leftJoin(users, eq(faculty.userId, users.id))
      .leftJoin(courses, eq(courseAssignments.courseId, courses.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(courseAssignments.createdAt));
    
    return rows.map(({ course_assignments: ca, faculty: f, users: u, courses: c }) => ({
      ...ca,
      faculty: f ? { ...f, user: u } : null,
      course: c || null,
    }));
  }

  async createCourseAssignment(assignment: InsertCourseAssignment): Promise<CourseAssignment> {
    const [newAssignment] = await db.insert(courseAssignments).values(assignment).returning();
    return newAssignment;
  }

  async deleteCourseAssignment(id: string): Promise<void> {
    await db.delete(courseAssignments).where(eq(courseAssignments.id, id));
  }

  // Timetable operations
  async getTimetable(filters?: { departmentId?: string; year?: number; semester?: number }) {
    const conditions = [];
    
    if (filters?.departmentId) {
      conditions.push(eq(courses.departmentId, filters.departmentId));
    }

    if (filters?.year) {
      conditions.push(eq(courses.year, filters.year));
    }

    if (filters?.semester) {
      conditions.push(eq(courses.semester, filters.semester));
    }

    let query = db.select()
      .from(timetable)
      .leftJoin(courses, eq(timetable.courseId, courses.id))
      .leftJoin(faculty, eq(timetable.facultyId, faculty.id))
      .leftJoin(users, eq(faculty.userId, users.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(timetable.dayOfWeek, timetable.startTime);
    
    return rows.map(({ timetable: t, courses: c, faculty: f, users: u }) => ({
      ...t,
      course: c || null,
      faculty: f ? { ...f, user: u } : null,
    }));
  }

  async createTimetableEntry(entry: InsertTimetable): Promise<Timetable> {
    const [newEntry] = await db.insert(timetable).values(entry).returning();
    return newEntry;
  }

  async updateTimetableEntry(id: string, entry: Partial<InsertTimetable>): Promise<Timetable> {
    const [updated] = await db.update(timetable).set(entry).where(eq(timetable.id, id)).returning();
    return updated;
  }

  async deleteTimetableEntry(id: string): Promise<void> {
    await db.delete(timetable).where(eq(timetable.id, id));
  }

  // Attendance operations
  async getAttendance(filters?: { studentId?: string; courseId?: string; date?: string }) {
    const conditions = [];
    
    if (filters?.studentId) {
      conditions.push(eq(attendance.studentId, filters.studentId));
    }

    if (filters?.courseId) {
      conditions.push(eq(attendance.courseId, filters.courseId));
    }

    if (filters?.date) {
      conditions.push(eq(attendance.date, filters.date));
    }

    let query = db.select()
      .from(attendance)
      .leftJoin(students, eq(attendance.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id))
      .leftJoin(courses, eq(attendance.courseId, courses.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(attendance.date), attendance.courseId);
    
    return rows.map(({ attendance: a, students: s, users: u, courses: c }) => ({
      ...a,
      student: s ? { ...s, user: u } : null,
      course: c || null,
    }));
  }

  async markAttendance(attendanceData: InsertAttendance[]): Promise<Attendance[]> {
    return await db.insert(attendance).values(attendanceData).returning();
  }

  async getAttendanceStats(studentId?: string) {
    let query = db.select({
      courseId: courses.id,
      courseName: courses.name,
      totalClasses: sql<number>`count(*)`,
      attendedClasses: sql<number>`count(case when ${attendance.status} = 'present' then 1 end)`,
    }).from(attendance)
      .leftJoin(courses, eq(attendance.courseId, courses.id))
      .groupBy(courses.id, courses.name);

    if (studentId) {
      query = query.where(eq(attendance.studentId, studentId));
    }

    const results = await query;
    
    return results.map(result => ({
      courseId: result.courseId || '',
      courseName: result.courseName || '',
      totalClasses: result.totalClasses,
      attendedClasses: result.attendedClasses,
      percentage: result.totalClasses > 0 ? Math.round((result.attendedClasses / result.totalClasses) * 100) : 0
    }));
  }

  // Examination operations
  async getExaminations(filters?: { courseId?: string; examType?: string }) {
    const conditions = [];
    
    if (filters?.courseId) {
      conditions.push(eq(examinations.courseId, filters.courseId));
    }

    if (filters?.examType) {
      conditions.push(eq(examinations.examType, filters.examType));
    }

    let query = db.select()
      .from(examinations)
      .leftJoin(courses, eq(examinations.courseId, courses.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(examinations.date, examinations.startTime);
    
    return rows.map(({ examinations: e, courses: c }) => ({
      ...e,
      course: c || null,
    }));
  }

  async getExamination(id: string) {
    const rows = await db.select()
      .from(examinations)
      .leftJoin(courses, eq(examinations.courseId, courses.id))
      .where(eq(examinations.id, id));
    
    const [row] = rows;
    if (!row) return undefined;
    
    return {
      ...row.examinations,
      course: row.courses || null,
    };
  }

  async createExamination(examination: InsertExamination): Promise<Examination> {
    const [newExamination] = await db.insert(examinations).values(examination).returning();
    return newExamination;
  }

  async updateExamination(id: string, examination: Partial<InsertExamination>): Promise<Examination> {
    const [updated] = await db.update(examinations).set(examination).where(eq(examinations.id, id)).returning();
    return updated;
  }

  async deleteExamination(id: string): Promise<void> {
    await db.delete(examinations).where(eq(examinations.id, id));
  }

  // Exam results operations
  async getExamResults(filters?: { examinationId?: string; studentId?: string }) {
    const conditions = [];
    
    if (filters?.examinationId) {
      conditions.push(eq(examResults.examinationId, filters.examinationId));
    }

    if (filters?.studentId) {
      conditions.push(eq(examResults.studentId, filters.studentId));
    }

    let query = db.select()
      .from(examResults)
      .leftJoin(examinations, eq(examResults.examinationId, examinations.id))
      .leftJoin(courses, eq(examinations.courseId, courses.id))
      .leftJoin(students, eq(examResults.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(examResults.createdAt));
    
    return rows.map(({ exam_results: er, examinations: e, courses: c, students: s, users: u }) => ({
      ...er,
      examination: e ? { ...e, course: c } : null,
      student: s ? { ...s, user: u } : null,
    }));
  }

  async createExamResult(result: InsertExamResult): Promise<ExamResult> {
    const [newResult] = await db.insert(examResults).values(result).returning();
    return newResult;
  }

  async updateExamResult(id: string, result: Partial<InsertExamResult>): Promise<ExamResult> {
    const [updated] = await db.update(examResults).set(result).where(eq(examResults.id, id)).returning();
    return updated;
  }

  // Library operations
  async getBooks(filters?: { search?: string; category?: string }): Promise<Book[]> {
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        sql`${books.title} ILIKE ${`%${filters.search}%`} OR ${books.author} ILIKE ${`%${filters.search}%`} OR ${books.isbn} ILIKE ${`%${filters.search}%`}`
      );
    }

    if (filters?.category) {
      conditions.push(eq(books.category, filters.category));
    }

    let query = db.select().from(books);

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.orderBy(books.title);
  }

  async getBook(id: string): Promise<Book | undefined> {
    const [book] = await db.select().from(books).where(eq(books.id, id));
    return book;
  }

  async createBook(book: InsertBook): Promise<Book> {
    const [newBook] = await db.insert(books).values(book).returning();
    return newBook;
  }

  async updateBook(id: string, book: Partial<InsertBook>): Promise<Book> {
    const [updated] = await db.update(books).set(book).where(eq(books.id, id)).returning();
    return updated;
  }

  async deleteBook(id: string): Promise<void> {
    await db.delete(books).where(eq(books.id, id));
  }

  async bulkCreateBooks(booksData: InsertBook[]): Promise<Book[]> {
    return await db.insert(books).values(booksData).returning();
  }

  // Book issue operations
  async getBookIssues(filters?: { studentId?: string; status?: string }) {
    const conditions = [];
    
    if (filters?.studentId) {
      conditions.push(eq(bookIssues.studentId, filters.studentId));
    }

    if (filters?.status) {
      conditions.push(eq(bookIssues.status, filters.status));
    }

    let query = db.select()
      .from(bookIssues)
      .leftJoin(books, eq(bookIssues.bookId, books.id))
      .leftJoin(students, eq(bookIssues.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(bookIssues.issueDate));
    
    return rows.map(({ book_issues: bi, books: b, students: s, users: u }) => ({
      ...bi,
      book: b || null,
      student: s ? { ...s, user: u } : null,
    }));
  }

  async issueBook(issue: InsertBookIssue): Promise<BookIssue> {
    const [newIssue] = await db.insert(bookIssues).values(issue).returning();
    
    // Update available copies
    await db.update(books)
      .set({ availableCopies: sql`${books.availableCopies} - 1` })
      .where(eq(books.id, issue.bookId));
    
    return newIssue;
  }

  async returnBook(issueId: string, returnDate: string, fine?: number): Promise<BookIssue> {
    const [updated] = await db.update(bookIssues)
      .set({ 
        returnDate, 
        status: 'returned', 
        fine: fine ? fine.toString() : '0' 
      })
      .where(eq(bookIssues.id, issueId))
      .returning();
    
    // Update available copies
    const [issue] = await db.select().from(bookIssues).where(eq(bookIssues.id, issueId));
    if (issue) {
      await db.update(books)
        .set({ availableCopies: sql`${books.availableCopies} + 1` })
        .where(eq(books.id, issue.bookId));
    }
    
    return updated;
  }

  // Fee operations
  async getFeeStructures(filters?: { departmentId?: string; year?: number }) {
    const conditions = [];
    
    if (filters?.departmentId) {
      conditions.push(eq(feeStructure.departmentId, filters.departmentId));
    }

    if (filters?.year) {
      conditions.push(eq(feeStructure.year, filters.year));
    }

    let query = db.select()
      .from(feeStructure)
      .leftJoin(departments, eq(feeStructure.departmentId, departments.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(feeStructure.year, feeStructure.semester);
    
    return rows.map(({ fee_structure: fs, departments: d }) => ({
      ...fs,
      department: d || null,
    }));
  }

  async createFeeStructure(feeStructureData: InsertFeeStructure): Promise<FeeStructure> {
    const [newFeeStructure] = await db.insert(feeStructure).values(feeStructureData).returning();
    return newFeeStructure;
  }

  async updateFeeStructure(id: string, feeStructureData: Partial<InsertFeeStructure>): Promise<FeeStructure> {
    const [updated] = await db.update(feeStructure).set(feeStructureData).where(eq(feeStructure.id, id)).returning();
    return updated;
  }

  async getFeePayments(filters?: { studentId?: string; status?: string }) {
    const conditions = [];
    
    if (filters?.studentId) {
      conditions.push(eq(feePayments.studentId, filters.studentId));
    }

    if (filters?.status) {
      conditions.push(eq(feePayments.status, filters.status));
    }

    let query = db.select()
      .from(feePayments)
      .leftJoin(students, eq(feePayments.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id))
      .leftJoin(feeStructure, eq(feePayments.feeStructureId, feeStructure.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(feePayments.paymentDate));
    
    return rows.map(({ fee_payments: fp, students: s, users: u, fee_structure: fs }) => ({
      ...fp,
      student: s ? { ...s, user: u } : null,
      feeStructure: fs || null,
    }));
  }

  async createFeePayment(payment: InsertFeePayment): Promise<FeePayment> {
    const [newPayment] = await db.insert(feePayments).values(payment).returning();
    return newPayment;
  }

  async updateFeePayment(id: string, payment: Partial<InsertFeePayment>): Promise<FeePayment> {
    const [updated] = await db.update(feePayments).set(payment).where(eq(feePayments.id, id)).returning();
    return updated;
  }

  // Hostel operations
  async getHostels(): Promise<Hostel[]> {
    return await db.select().from(hostels).orderBy(hostels.name);
  }

  async getHostelRooms(hostelId?: string) {
    const conditions = [];
    
    if (hostelId) {
      conditions.push(eq(hostelRooms.hostelId, hostelId));
    }

    let query = db.select()
      .from(hostelRooms)
      .leftJoin(hostels, eq(hostelRooms.hostelId, hostels.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(hostelRooms.roomNumber);
    
    return rows.map(({ hostel_rooms: hr, hostels: h }) => ({
      ...hr,
      hostel: h || null,
    }));
  }

  async createHostel(hostel: InsertHostel): Promise<Hostel> {
    const [newHostel] = await db.insert(hostels).values(hostel).returning();
    return newHostel;
  }

  async createHostelRoom(room: InsertHostelRoom): Promise<HostelRoom> {
    const [newRoom] = await db.insert(hostelRooms).values(room).returning();
    return newRoom;
  }

  async getHostelAllocations(filters?: { studentId?: string; status?: string }) {
    const conditions = [];
    
    if (filters?.studentId) {
      conditions.push(eq(hostelAllocations.studentId, filters.studentId));
    }

    if (filters?.status) {
      conditions.push(eq(hostelAllocations.status, filters.status));
    }

    let query = db.select()
      .from(hostelAllocations)
      .leftJoin(students, eq(hostelAllocations.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id))
      .leftJoin(hostelRooms, eq(hostelAllocations.roomId, hostelRooms.id))
      .leftJoin(hostels, eq(hostelRooms.hostelId, hostels.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(hostelAllocations.allocationDate));
    
    return rows.map(({ hostel_allocations: ha, students: s, users: u, hostel_rooms: hr, hostels: h }) => ({
      ...ha,
      student: s ? { ...s, user: u } : null,
      room: hr ? { ...hr, hostel: h } : null,
    }));
  }

  async allocateHostelRoom(allocation: InsertHostelAllocation): Promise<HostelAllocation> {
    const [newAllocation] = await db.insert(hostelAllocations).values(allocation).returning();
    
    // Update occupied beds
    await db.update(hostelRooms)
      .set({ occupiedBeds: sql`${hostelRooms.occupiedBeds} + 1` })
      .where(eq(hostelRooms.id, allocation.roomId));
    
    return newAllocation;
  }

  async deallocateHostelRoom(allocationId: string, checkoutDate: string): Promise<HostelAllocation> {
    const [updated] = await db.update(hostelAllocations)
      .set({ checkoutDate, status: 'checkout' })
      .where(eq(hostelAllocations.id, allocationId))
      .returning();
    
    // Update occupied beds
    const [allocation] = await db.select().from(hostelAllocations).where(eq(hostelAllocations.id, allocationId));
    if (allocation) {
      await db.update(hostelRooms)
        .set({ occupiedBeds: sql`${hostelRooms.occupiedBeds} - 1` })
        .where(eq(hostelRooms.id, allocation.roomId));
    }
    
    return updated;
  }

  // Transport operations
  async getTransportRoutes(): Promise<TransportRoute[]> {
    return await db.select().from(transportRoutes).orderBy(transportRoutes.routeName);
  }

  async createTransportRoute(route: InsertTransportRoute): Promise<TransportRoute> {
    const [newRoute] = await db.insert(transportRoutes).values(route).returning();
    return newRoute;
  }

  async updateTransportRoute(id: string, route: Partial<InsertTransportRoute>): Promise<TransportRoute> {
    const [updated] = await db.update(transportRoutes).set(route).where(eq(transportRoutes.id, id)).returning();
    return updated;
  }

  async getTransportAssignments(filters?: { studentId?: string; routeId?: string }) {
    const conditions = [];
    
    if (filters?.studentId) {
      conditions.push(eq(transportAssignments.studentId, filters.studentId));
    }

    if (filters?.routeId) {
      conditions.push(eq(transportAssignments.routeId, filters.routeId));
    }

    let query = db.select()
      .from(transportAssignments)
      .leftJoin(students, eq(transportAssignments.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id))
      .leftJoin(transportRoutes, eq(transportAssignments.routeId, transportRoutes.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(transportAssignments.assignmentDate));
    
    return rows.map(({ transport_assignments: ta, students: s, users: u, transport_routes: tr }) => ({
      ...ta,
      student: s ? { ...s, user: u } : null,
      route: tr || null,
    }));
  }

  async assignTransport(assignment: InsertTransportAssignment): Promise<TransportAssignment> {
    const [newAssignment] = await db.insert(transportAssignments).values(assignment).returning();
    return newAssignment;
  }

  async unassignTransport(assignmentId: string): Promise<void> {
    await db.update(transportAssignments)
      .set({ status: 'inactive' })
      .where(eq(transportAssignments.id, assignmentId));
  }

  // Sports operations
  async getSportsEquipment(filters?: { search?: string; category?: string }): Promise<SportsEquipment[]> {
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(ilike(sportsEquipment.name, `%${filters.search}%`));
    }

    if (filters?.category) {
      conditions.push(eq(sportsEquipment.category, filters.category));
    }

    let query = db.select().from(sportsEquipment);

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query.orderBy(sportsEquipment.name);
  }

  async createSportsEquipment(equipment: InsertSportsEquipment): Promise<SportsEquipment> {
    const [newEquipment] = await db.insert(sportsEquipment).values(equipment).returning();
    return newEquipment;
  }

  async updateSportsEquipment(id: string, equipment: Partial<InsertSportsEquipment>): Promise<SportsEquipment> {
    const [updated] = await db.update(sportsEquipment).set(equipment).where(eq(sportsEquipment.id, id)).returning();
    return updated;
  }

  async getSportsEquipmentIssues(filters?: { studentId?: string; status?: string }) {
    const conditions = [];
    
    if (filters?.studentId) {
      conditions.push(eq(sportsEquipmentIssues.studentId, filters.studentId));
    }

    if (filters?.status) {
      conditions.push(eq(sportsEquipmentIssues.status, filters.status));
    }

    let query = db.select()
      .from(sportsEquipmentIssues)
      .leftJoin(sportsEquipment, eq(sportsEquipmentIssues.equipmentId, sportsEquipment.id))
      .leftJoin(students, eq(sportsEquipmentIssues.studentId, students.id))
      .leftJoin(users, eq(students.userId, users.id));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const rows = await query.orderBy(desc(sportsEquipmentIssues.issueDate));
    
    return rows.map(({ sports_equipment_issues: sei, sports_equipment: se, students: s, users: u }) => ({
      ...sei,
      equipment: se || null,
      student: s ? { ...s, user: u } : null,
    }));
  }

  async issueSportsEquipment(issue: InsertSportsEquipmentIssue): Promise<SportsEquipmentIssue> {
    const [newIssue] = await db.insert(sportsEquipmentIssues).values(issue).returning();
    
    // Update available quantity
    await db.update(sportsEquipment)
      .set({ availableQuantity: sql`${sportsEquipment.availableQuantity} - ${issue.quantity || 1}` })
      .where(eq(sportsEquipment.id, issue.equipmentId));
    
    return newIssue;
  }

  async returnSportsEquipment(issueId: string, returnDate: string, condition: string): Promise<SportsEquipmentIssue> {
    const [updated] = await db.update(sportsEquipmentIssues)
      .set({ 
        actualReturnDate: returnDate, 
        status: 'returned',
        condition 
      })
      .where(eq(sportsEquipmentIssues.id, issueId))
      .returning();
    
    // Update available quantity
    const [issue] = await db.select().from(sportsEquipmentIssues).where(eq(sportsEquipmentIssues.id, issueId));
    if (issue) {
      await db.update(sportsEquipment)
        .set({ availableQuantity: sql`${sportsEquipment.availableQuantity} + ${issue.quantity || 1}` })
        .where(eq(sportsEquipment.id, issue.equipmentId));
    }
    
    return updated;
  }
}

export const storage = new DatabaseStorage();
