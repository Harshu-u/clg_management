import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
  date,
  time,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ['admin', 'faculty', 'student'] }).notNull().default('student'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Departments
export const departments = pgTable("departments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  headOfDepartment: varchar("head_of_department"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Students
export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  studentId: varchar("student_id", { length: 20 }).notNull().unique(),
  departmentId: varchar("department_id").references(() => departments.id),
  year: integer("year").notNull(),
  semester: integer("semester").notNull(),
  enrollmentDate: date("enrollment_date"),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  guardianName: varchar("guardian_name", { length: 100 }),
  guardianPhone: varchar("guardian_phone", { length: 20 }),
  status: varchar("status", { enum: ['active', 'inactive', 'graduated', 'dropped'] }).default('active'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Faculty
export const faculty = pgTable("faculty", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  employeeId: varchar("employee_id", { length: 20 }).notNull().unique(),
  departmentId: varchar("department_id").references(() => departments.id),
  designation: varchar("designation", { length: 50 }),
  qualification: varchar("qualification", { length: 200 }),
  experience: integer("experience"),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  joiningDate: date("joining_date"),
  salary: decimal("salary", { precision: 10, scale: 2 }),
  status: varchar("status", { enum: ['active', 'inactive', 'retired'] }).default('active'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Courses
export const courses = pgTable("courses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseCode: varchar("course_code", { length: 20 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  credits: integer("credits").notNull(),
  departmentId: varchar("department_id").references(() => departments.id),
  semester: integer("semester").notNull(),
  year: integer("year").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Course Assignments (Faculty to Courses)
export const courseAssignments = pgTable("course_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  facultyId: varchar("faculty_id").references(() => faculty.id),
  courseId: varchar("course_id").references(() => courses.id),
  academicYear: varchar("academic_year", { length: 10 }),
  semester: integer("semester"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Timetable
export const timetable = pgTable("timetable", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  courseId: varchar("course_id").references(() => courses.id),
  facultyId: varchar("faculty_id").references(() => faculty.id),
  dayOfWeek: integer("day_of_week"), // 1=Monday, 7=Sunday
  startTime: time("start_time"),
  endTime: time("end_time"),
  room: varchar("room", { length: 20 }),
  academicYear: varchar("academic_year", { length: 10 }),
  semester: integer("semester"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Attendance
export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id),
  courseId: varchar("course_id").references(() => courses.id),
  date: date("date").notNull(),
  status: varchar("status", { enum: ['present', 'absent', 'late'] }).notNull(),
  markedBy: varchar("marked_by").references(() => faculty.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// Examinations
export const examinations = pgTable("examinations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  courseId: varchar("course_id").references(() => courses.id),
  examType: varchar("exam_type", { enum: ['midterm', 'final', 'quiz', 'assignment'] }),
  date: date("date"),
  startTime: time("start_time"),
  endTime: time("end_time"),
  room: varchar("room", { length: 20 }),
  maxMarks: integer("max_marks"),
  academicYear: varchar("academic_year", { length: 10 }),
  semester: integer("semester"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Exam Results
export const examResults = pgTable("exam_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  examinationId: varchar("examination_id").references(() => examinations.id),
  studentId: varchar("student_id").references(() => students.id),
  marksObtained: decimal("marks_obtained", { precision: 5, scale: 2 }),
  grade: varchar("grade", { length: 5 }),
  remarks: text("remarks"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Library Books
export const books = pgTable("books", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  isbn: varchar("isbn", { length: 20 }).unique(),
  title: varchar("title", { length: 200 }).notNull(),
  author: varchar("author", { length: 100 }),
  publisher: varchar("publisher", { length: 100 }),
  category: varchar("category", { length: 50 }),
  totalCopies: integer("total_copies").default(1),
  availableCopies: integer("available_copies").default(1),
  location: varchar("location", { length: 50 }),
  publicationYear: integer("publication_year"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Book Issues
export const bookIssues = pgTable("book_issues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookId: varchar("book_id").references(() => books.id),
  studentId: varchar("student_id").references(() => students.id),
  issueDate: date("issue_date").notNull(),
  dueDate: date("due_date").notNull(),
  returnDate: date("return_date"),
  fine: decimal("fine", { precision: 8, scale: 2 }).default('0'),
  status: varchar("status", { enum: ['issued', 'returned', 'overdue'] }).default('issued'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Structure
export const feeStructure = pgTable("fee_structure", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  departmentId: varchar("department_id").references(() => departments.id),
  year: integer("year").notNull(),
  semester: integer("semester").notNull(),
  tuitionFee: decimal("tuition_fee", { precision: 10, scale: 2 }),
  labFee: decimal("lab_fee", { precision: 10, scale: 2 }),
  libraryFee: decimal("library_fee", { precision: 10, scale: 2 }),
  hostelFee: decimal("hostel_fee", { precision: 10, scale: 2 }),
  transportFee: decimal("transport_fee", { precision: 10, scale: 2 }),
  miscFee: decimal("misc_fee", { precision: 10, scale: 2 }),
  totalFee: decimal("total_fee", { precision: 10, scale: 2 }),
  academicYear: varchar("academic_year", { length: 10 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Fee Payments
export const feePayments = pgTable("fee_payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id),
  feeStructureId: varchar("fee_structure_id").references(() => feeStructure.id),
  amountPaid: decimal("amount_paid", { precision: 10, scale: 2 }),
  paymentDate: date("payment_date"),
  paymentMethod: varchar("payment_method", { length: 50 }),
  transactionId: varchar("transaction_id", { length: 100 }),
  status: varchar("status", { enum: ['paid', 'pending', 'overdue'] }).default('pending'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Hostel
export const hostels = pgTable("hostels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  type: varchar("type", { enum: ['boys', 'girls'] }).notNull(),
  totalRooms: integer("total_rooms"),
  occupiedRooms: integer("occupied_rooms").default(0),
  warden: varchar("warden", { length: 100 }),
  contactNumber: varchar("contact_number", { length: 20 }),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Hostel Rooms
export const hostelRooms = pgTable("hostel_rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  hostelId: varchar("hostel_id").references(() => hostels.id),
  roomNumber: varchar("room_number", { length: 10 }).notNull(),
  capacity: integer("capacity").default(1),
  occupiedBeds: integer("occupied_beds").default(0),
  rent: decimal("rent", { precision: 8, scale: 2 }),
  status: varchar("status", { enum: ['available', 'occupied', 'maintenance'] }).default('available'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Hostel Allocations
export const hostelAllocations = pgTable("hostel_allocations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id),
  roomId: varchar("room_id").references(() => hostelRooms.id),
  allocationDate: date("allocation_date"),
  checkoutDate: date("checkout_date"),
  status: varchar("status", { enum: ['active', 'checkout'] }).default('active'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Transport Routes
export const transportRoutes = pgTable("transport_routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  routeName: varchar("route_name", { length: 100 }).notNull(),
  source: varchar("source", { length: 100 }),
  destination: varchar("destination", { length: 100 }),
  distance: decimal("distance", { precision: 5, scale: 2 }),
  fare: decimal("fare", { precision: 8, scale: 2 }),
  driverName: varchar("driver_name", { length: 100 }),
  driverContact: varchar("driver_contact", { length: 20 }),
  vehicleNumber: varchar("vehicle_number", { length: 20 }),
  capacity: integer("capacity"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Transport Assignments
export const transportAssignments = pgTable("transport_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").references(() => students.id),
  routeId: varchar("route_id").references(() => transportRoutes.id),
  assignmentDate: date("assignment_date"),
  status: varchar("status", { enum: ['active', 'inactive'] }).default('active'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sports Equipment
export const sportsEquipment = pgTable("sports_equipment", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }),
  totalQuantity: integer("total_quantity").default(1),
  availableQuantity: integer("available_quantity").default(1),
  condition: varchar("condition", { enum: ['excellent', 'good', 'fair', 'poor'] }).default('good'),
  location: varchar("location", { length: 50 }),
  purchaseDate: date("purchase_date"),
  cost: decimal("cost", { precision: 8, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

// Sports Equipment Issues
export const sportsEquipmentIssues = pgTable("sports_equipment_issues", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  equipmentId: varchar("equipment_id").references(() => sportsEquipment.id),
  studentId: varchar("student_id").references(() => students.id),
  issueDate: date("issue_date").notNull(),
  expectedReturnDate: date("expected_return_date"),
  actualReturnDate: date("actual_return_date"),
  quantity: integer("quantity").default(1),
  condition: varchar("condition", { enum: ['excellent', 'good', 'fair', 'poor'] }),
  status: varchar("status", { enum: ['issued', 'returned', 'lost'] }).default('issued'),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  student: one(students, { fields: [users.id], references: [students.userId] }),
  faculty: one(faculty, { fields: [users.id], references: [faculty.userId] }),
}));

export const departmentsRelations = relations(departments, ({ many }) => ({
  students: many(students),
  faculty: many(faculty),
  courses: many(courses),
  feeStructures: many(feeStructure),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  user: one(users, { fields: [students.userId], references: [users.id] }),
  department: one(departments, { fields: [students.departmentId], references: [departments.id] }),
  attendance: many(attendance),
  examResults: many(examResults),
  bookIssues: many(bookIssues),
  feePayments: many(feePayments),
  hostelAllocations: many(hostelAllocations),
  transportAssignments: many(transportAssignments),
  sportsEquipmentIssues: many(sportsEquipmentIssues),
}));

export const facultyRelations = relations(faculty, ({ one, many }) => ({
  user: one(users, { fields: [faculty.userId], references: [users.id] }),
  department: one(departments, { fields: [faculty.departmentId], references: [departments.id] }),
  courseAssignments: many(courseAssignments),
  timetable: many(timetable),
  attendanceMarked: many(attendance),
}));

export const coursesRelations = relations(courses, ({ one, many }) => ({
  department: one(departments, { fields: [courses.departmentId], references: [departments.id] }),
  courseAssignments: many(courseAssignments),
  timetable: many(timetable),
  attendance: many(attendance),
  examinations: many(examinations),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true, createdAt: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true, createdAt: true });
export const insertFacultySchema = createInsertSchema(faculty).omit({ id: true, createdAt: true });
export const insertCourseSchema = createInsertSchema(courses).omit({ id: true, createdAt: true });
export const insertCourseAssignmentSchema = createInsertSchema(courseAssignments).omit({ id: true, createdAt: true });
export const insertTimetableSchema = createInsertSchema(timetable).omit({ id: true, createdAt: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true, createdAt: true });
export const insertExaminationSchema = createInsertSchema(examinations).omit({ id: true, createdAt: true });
export const insertExamResultSchema = createInsertSchema(examResults).omit({ id: true, createdAt: true });
export const insertBookSchema = createInsertSchema(books).omit({ id: true, createdAt: true });
export const insertBookIssueSchema = createInsertSchema(bookIssues).omit({ id: true, createdAt: true });
export const insertFeeStructureSchema = createInsertSchema(feeStructure).omit({ id: true, createdAt: true });
export const insertFeePaymentSchema = createInsertSchema(feePayments).omit({ id: true, createdAt: true });
export const insertHostelSchema = createInsertSchema(hostels).omit({ id: true, createdAt: true });
export const insertHostelRoomSchema = createInsertSchema(hostelRooms).omit({ id: true, createdAt: true });
export const insertHostelAllocationSchema = createInsertSchema(hostelAllocations).omit({ id: true, createdAt: true });
export const insertTransportRouteSchema = createInsertSchema(transportRoutes).omit({ id: true, createdAt: true });
export const insertTransportAssignmentSchema = createInsertSchema(transportAssignments).omit({ id: true, createdAt: true });
export const insertSportsEquipmentSchema = createInsertSchema(sportsEquipment).omit({ id: true, createdAt: true });
export const insertSportsEquipmentIssueSchema = createInsertSchema(sportsEquipmentIssues).omit({ id: true, createdAt: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertFaculty = z.infer<typeof insertFacultySchema>;
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type InsertCourseAssignment = z.infer<typeof insertCourseAssignmentSchema>;
export type InsertTimetable = z.infer<typeof insertTimetableSchema>;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type InsertExamination = z.infer<typeof insertExaminationSchema>;
export type InsertExamResult = z.infer<typeof insertExamResultSchema>;
export type InsertBook = z.infer<typeof insertBookSchema>;
export type InsertBookIssue = z.infer<typeof insertBookIssueSchema>;
export type InsertFeeStructure = z.infer<typeof insertFeeStructureSchema>;
export type InsertFeePayment = z.infer<typeof insertFeePaymentSchema>;
export type InsertHostel = z.infer<typeof insertHostelSchema>;
export type InsertHostelRoom = z.infer<typeof insertHostelRoomSchema>;
export type InsertHostelAllocation = z.infer<typeof insertHostelAllocationSchema>;
export type InsertTransportRoute = z.infer<typeof insertTransportRouteSchema>;
export type InsertTransportAssignment = z.infer<typeof insertTransportAssignmentSchema>;
export type InsertSportsEquipment = z.infer<typeof insertSportsEquipmentSchema>;
export type InsertSportsEquipmentIssue = z.infer<typeof insertSportsEquipmentIssueSchema>;

export type Department = typeof departments.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Faculty = typeof faculty.$inferSelect;
export type Course = typeof courses.$inferSelect;
export type CourseAssignment = typeof courseAssignments.$inferSelect;
export type Timetable = typeof timetable.$inferSelect;
export type Attendance = typeof attendance.$inferSelect;
export type Examination = typeof examinations.$inferSelect;
export type ExamResult = typeof examResults.$inferSelect;
export type Book = typeof books.$inferSelect;
export type BookIssue = typeof bookIssues.$inferSelect;
export type FeeStructure = typeof feeStructure.$inferSelect;
export type FeePayment = typeof feePayments.$inferSelect;
export type Hostel = typeof hostels.$inferSelect;
export type HostelRoom = typeof hostelRooms.$inferSelect;
export type HostelAllocation = typeof hostelAllocations.$inferSelect;
export type TransportRoute = typeof transportRoutes.$inferSelect;
export type TransportAssignment = typeof transportAssignments.$inferSelect;
export type SportsEquipment = typeof sportsEquipment.$inferSelect;
export type SportsEquipmentIssue = typeof sportsEquipmentIssues.$inferSelect;
