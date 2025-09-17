import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";
import {
  insertStudentSchema,
  insertFacultySchema,
  insertCourseSchema,
  insertDepartmentSchema,
  insertTimetableSchema,
  insertAttendanceSchema,
  insertExaminationSchema,
  insertExamResultSchema,
  insertBookSchema,
  insertBookIssueSchema,
  insertFeeStructureSchema,
  insertFeePaymentSchema,
  insertHostelSchema,
  insertHostelRoomSchema,
  insertHostelAllocationSchema,
  insertTransportRouteSchema,
  insertTransportAssignmentSchema,
  insertSportsEquipmentSchema,
  insertSportsEquipmentIssueSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });

  // Department routes
  app.get('/api/departments', isAuthenticated, async (req, res) => {
    try {
      const departments = await storage.getDepartments();
      res.json(departments);
    } catch (error) {
      console.error("Error fetching departments:", error);
      res.status(500).json({ message: "Failed to fetch departments" });
    }
  });

  app.post('/api/departments', isAuthenticated, async (req, res) => {
    try {
      const departmentData = insertDepartmentSchema.parse(req.body);
      const department = await storage.createDepartment(departmentData);
      res.status(201).json(department);
    } catch (error) {
      console.error("Error creating department:", error);
      res.status(400).json({ message: "Failed to create department" });
    }
  });

  // Student routes
  app.get('/api/students', isAuthenticated, async (req, res) => {
    try {
      const { search, departmentId, year } = req.query;
      const filters = {
        search: search as string,
        departmentId: departmentId as string,
        year: year ? parseInt(year as string) : undefined,
      };
      const students = await storage.getStudents(filters);
      res.json(students);
    } catch (error) {
      console.error("Error fetching students:", error);
      res.status(500).json({ message: "Failed to fetch students" });
    }
  });

  app.get('/api/students/:id', isAuthenticated, async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ message: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      console.error("Error fetching student:", error);
      res.status(500).json({ message: "Failed to fetch student" });
    }
  });

  app.post('/api/students', isAuthenticated, async (req, res) => {
    try {
      const studentData = insertStudentSchema.parse(req.body);
      const student = await storage.createStudent(studentData);
      res.status(201).json(student);
    } catch (error) {
      console.error("Error creating student:", error);
      res.status(400).json({ message: "Failed to create student" });
    }
  });

  app.put('/api/students/:id', isAuthenticated, async (req, res) => {
    try {
      const studentData = insertStudentSchema.partial().parse(req.body);
      const student = await storage.updateStudent(req.params.id, studentData);
      res.json(student);
    } catch (error) {
      console.error("Error updating student:", error);
      res.status(400).json({ message: "Failed to update student" });
    }
  });

  app.delete('/api/students/:id', isAuthenticated, async (req, res) => {
    try {
      await storage.deleteStudent(req.params.id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting student:", error);
      res.status(500).json({ message: "Failed to delete student" });
    }
  });

  app.post('/api/students/bulk', isAuthenticated, async (req, res) => {
    try {
      const studentsData = z.array(insertStudentSchema).parse(req.body);
      const students = await storage.bulkCreateStudents(studentsData);
      res.status(201).json(students);
    } catch (error) {
      console.error("Error bulk creating students:", error);
      res.status(400).json({ message: "Failed to bulk create students" });
    }
  });

  // Faculty routes
  app.get('/api/faculty', isAuthenticated, async (req, res) => {
    try {
      const { search, departmentId } = req.query;
      const filters = {
        search: search as string,
        departmentId: departmentId as string,
      };
      const faculty = await storage.getFaculty(filters);
      res.json(faculty);
    } catch (error) {
      console.error("Error fetching faculty:", error);
      res.status(500).json({ message: "Failed to fetch faculty" });
    }
  });

  app.post('/api/faculty', isAuthenticated, async (req, res) => {
    try {
      const facultyData = insertFacultySchema.parse(req.body);
      const faculty = await storage.createFaculty(facultyData);
      res.status(201).json(faculty);
    } catch (error) {
      console.error("Error creating faculty:", error);
      res.status(400).json({ message: "Failed to create faculty" });
    }
  });

  app.put('/api/faculty/:id', isAuthenticated, async (req, res) => {
    try {
      const facultyData = insertFacultySchema.partial().parse(req.body);
      const faculty = await storage.updateFaculty(req.params.id, facultyData);
      res.json(faculty);
    } catch (error) {
      console.error("Error updating faculty:", error);
      res.status(400).json({ message: "Failed to update faculty" });
    }
  });

  app.post('/api/faculty/bulk', isAuthenticated, async (req, res) => {
    try {
      const facultyData = z.array(insertFacultySchema).parse(req.body);
      const faculty = await storage.bulkCreateFaculty(facultyData);
      res.status(201).json(faculty);
    } catch (error) {
      console.error("Error bulk creating faculty:", error);
      res.status(400).json({ message: "Failed to bulk create faculty" });
    }
  });

  // Course routes
  app.get('/api/courses', isAuthenticated, async (req, res) => {
    try {
      const { search, departmentId, year, semester } = req.query;
      const filters = {
        search: search as string,
        departmentId: departmentId as string,
        year: year ? parseInt(year as string) : undefined,
        semester: semester ? parseInt(semester as string) : undefined,
      };
      const courses = await storage.getCourses(filters);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post('/api/courses', isAuthenticated, async (req, res) => {
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(courseData);
      res.status(201).json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(400).json({ message: "Failed to create course" });
    }
  });

  app.post('/api/courses/bulk', isAuthenticated, async (req, res) => {
    try {
      const coursesData = z.array(insertCourseSchema).parse(req.body);
      const courses = await storage.bulkCreateCourses(coursesData);
      res.status(201).json(courses);
    } catch (error) {
      console.error("Error bulk creating courses:", error);
      res.status(400).json({ message: "Failed to bulk create courses" });
    }
  });

  // Timetable routes
  app.get('/api/timetable', isAuthenticated, async (req, res) => {
    try {
      const { departmentId, year, semester } = req.query;
      const filters = {
        departmentId: departmentId as string,
        year: year ? parseInt(year as string) : undefined,
        semester: semester ? parseInt(semester as string) : undefined,
      };
      const timetable = await storage.getTimetable(filters);
      res.json(timetable);
    } catch (error) {
      console.error("Error fetching timetable:", error);
      res.status(500).json({ message: "Failed to fetch timetable" });
    }
  });

  app.post('/api/timetable', isAuthenticated, async (req, res) => {
    try {
      const timetableData = insertTimetableSchema.parse(req.body);
      const entry = await storage.createTimetableEntry(timetableData);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating timetable entry:", error);
      res.status(400).json({ message: "Failed to create timetable entry" });
    }
  });

  // Attendance routes
  app.get('/api/attendance', isAuthenticated, async (req, res) => {
    try {
      const { studentId, courseId, date } = req.query;
      const filters = {
        studentId: studentId as string,
        courseId: courseId as string,
        date: date as string,
      };
      const attendance = await storage.getAttendance(filters);
      res.json(attendance);
    } catch (error) {
      console.error("Error fetching attendance:", error);
      res.status(500).json({ message: "Failed to fetch attendance" });
    }
  });

  app.post('/api/attendance', isAuthenticated, async (req, res) => {
    try {
      const attendanceData = z.array(insertAttendanceSchema).parse(req.body);
      const attendance = await storage.markAttendance(attendanceData);
      res.status(201).json(attendance);
    } catch (error) {
      console.error("Error marking attendance:", error);
      res.status(400).json({ message: "Failed to mark attendance" });
    }
  });

  app.get('/api/attendance/stats/:studentId?', isAuthenticated, async (req, res) => {
    try {
      const stats = await storage.getAttendanceStats(req.params.studentId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching attendance stats:", error);
      res.status(500).json({ message: "Failed to fetch attendance statistics" });
    }
  });

  // Examination routes
  app.get('/api/examinations', isAuthenticated, async (req, res) => {
    try {
      const { courseId, examType } = req.query;
      const filters = {
        courseId: courseId as string,
        examType: examType as string,
      };
      const examinations = await storage.getExaminations(filters);
      res.json(examinations);
    } catch (error) {
      console.error("Error fetching examinations:", error);
      res.status(500).json({ message: "Failed to fetch examinations" });
    }
  });

  app.post('/api/examinations', isAuthenticated, async (req, res) => {
    try {
      const examinationData = insertExaminationSchema.parse(req.body);
      const examination = await storage.createExamination(examinationData);
      res.status(201).json(examination);
    } catch (error) {
      console.error("Error creating examination:", error);
      res.status(400).json({ message: "Failed to create examination" });
    }
  });

  // Exam results routes
  app.get('/api/exam-results', isAuthenticated, async (req, res) => {
    try {
      const { examinationId, studentId } = req.query;
      const filters = {
        examinationId: examinationId as string,
        studentId: studentId as string,
      };
      const results = await storage.getExamResults(filters);
      res.json(results);
    } catch (error) {
      console.error("Error fetching exam results:", error);
      res.status(500).json({ message: "Failed to fetch exam results" });
    }
  });

  app.post('/api/exam-results', isAuthenticated, async (req, res) => {
    try {
      const resultData = insertExamResultSchema.parse(req.body);
      const result = await storage.createExamResult(resultData);
      res.status(201).json(result);
    } catch (error) {
      console.error("Error creating exam result:", error);
      res.status(400).json({ message: "Failed to create exam result" });
    }
  });

  // Library routes
  app.get('/api/books', isAuthenticated, async (req, res) => {
    try {
      const { search, category } = req.query;
      const filters = {
        search: search as string,
        category: category as string,
      };
      const books = await storage.getBooks(filters);
      res.json(books);
    } catch (error) {
      console.error("Error fetching books:", error);
      res.status(500).json({ message: "Failed to fetch books" });
    }
  });

  app.post('/api/books', isAuthenticated, async (req, res) => {
    try {
      const bookData = insertBookSchema.parse(req.body);
      const book = await storage.createBook(bookData);
      res.status(201).json(book);
    } catch (error) {
      console.error("Error creating book:", error);
      res.status(400).json({ message: "Failed to create book" });
    }
  });

  app.post('/api/books/bulk', isAuthenticated, async (req, res) => {
    try {
      const booksData = z.array(insertBookSchema).parse(req.body);
      const books = await storage.bulkCreateBooks(booksData);
      res.status(201).json(books);
    } catch (error) {
      console.error("Error bulk creating books:", error);
      res.status(400).json({ message: "Failed to bulk create books" });
    }
  });

  app.get('/api/book-issues', isAuthenticated, async (req, res) => {
    try {
      const { studentId, status } = req.query;
      const filters = {
        studentId: studentId as string,
        status: status as string,
      };
      const issues = await storage.getBookIssues(filters);
      res.json(issues);
    } catch (error) {
      console.error("Error fetching book issues:", error);
      res.status(500).json({ message: "Failed to fetch book issues" });
    }
  });

  app.post('/api/book-issues', isAuthenticated, async (req, res) => {
    try {
      const issueData = insertBookIssueSchema.parse(req.body);
      const issue = await storage.issueBook(issueData);
      res.status(201).json(issue);
    } catch (error) {
      console.error("Error issuing book:", error);
      res.status(400).json({ message: "Failed to issue book" });
    }
  });

  app.patch('/api/book-issues/:id/return', isAuthenticated, async (req, res) => {
    try {
      const { returnDate, fine } = req.body;
      const issue = await storage.returnBook(req.params.id, returnDate, fine);
      res.json(issue);
    } catch (error) {
      console.error("Error returning book:", error);
      res.status(400).json({ message: "Failed to return book" });
    }
  });

  // Fee routes
  app.get('/api/fee-structures', isAuthenticated, async (req, res) => {
    try {
      const { departmentId, year } = req.query;
      const filters = {
        departmentId: departmentId as string,
        year: year ? parseInt(year as string) : undefined,
      };
      const feeStructures = await storage.getFeeStructures(filters);
      res.json(feeStructures);
    } catch (error) {
      console.error("Error fetching fee structures:", error);
      res.status(500).json({ message: "Failed to fetch fee structures" });
    }
  });

  app.post('/api/fee-structures', isAuthenticated, async (req, res) => {
    try {
      const feeStructureData = insertFeeStructureSchema.parse(req.body);
      const feeStructure = await storage.createFeeStructure(feeStructureData);
      res.status(201).json(feeStructure);
    } catch (error) {
      console.error("Error creating fee structure:", error);
      res.status(400).json({ message: "Failed to create fee structure" });
    }
  });

  app.get('/api/fee-payments', isAuthenticated, async (req, res) => {
    try {
      const { studentId, status } = req.query;
      const filters = {
        studentId: studentId as string,
        status: status as string,
      };
      const payments = await storage.getFeePayments(filters);
      res.json(payments);
    } catch (error) {
      console.error("Error fetching fee payments:", error);
      res.status(500).json({ message: "Failed to fetch fee payments" });
    }
  });

  app.post('/api/fee-payments', isAuthenticated, async (req, res) => {
    try {
      const paymentData = insertFeePaymentSchema.parse(req.body);
      const payment = await storage.createFeePayment(paymentData);
      res.status(201).json(payment);
    } catch (error) {
      console.error("Error creating fee payment:", error);
      res.status(400).json({ message: "Failed to create fee payment" });
    }
  });

  // Hostel routes
  app.get('/api/hostels', isAuthenticated, async (req, res) => {
    try {
      const hostels = await storage.getHostels();
      res.json(hostels);
    } catch (error) {
      console.error("Error fetching hostels:", error);
      res.status(500).json({ message: "Failed to fetch hostels" });
    }
  });

  app.get('/api/hostel-rooms', isAuthenticated, async (req, res) => {
    try {
      const { hostelId } = req.query;
      const rooms = await storage.getHostelRooms(hostelId as string);
      res.json(rooms);
    } catch (error) {
      console.error("Error fetching hostel rooms:", error);
      res.status(500).json({ message: "Failed to fetch hostel rooms" });
    }
  });

  app.post('/api/hostels', isAuthenticated, async (req, res) => {
    try {
      const hostelData = insertHostelSchema.parse(req.body);
      const hostel = await storage.createHostel(hostelData);
      res.status(201).json(hostel);
    } catch (error) {
      console.error("Error creating hostel:", error);
      res.status(400).json({ message: "Failed to create hostel" });
    }
  });

  app.get('/api/hostel-allocations', isAuthenticated, async (req, res) => {
    try {
      const { studentId, status } = req.query;
      const filters = {
        studentId: studentId as string,
        status: status as string,
      };
      const allocations = await storage.getHostelAllocations(filters);
      res.json(allocations);
    } catch (error) {
      console.error("Error fetching hostel allocations:", error);
      res.status(500).json({ message: "Failed to fetch hostel allocations" });
    }
  });

  app.post('/api/hostel-allocations', isAuthenticated, async (req, res) => {
    try {
      const allocationData = insertHostelAllocationSchema.parse(req.body);
      const allocation = await storage.allocateHostelRoom(allocationData);
      res.status(201).json(allocation);
    } catch (error) {
      console.error("Error allocating hostel room:", error);
      res.status(400).json({ message: "Failed to allocate hostel room" });
    }
  });

  // Transport routes
  app.get('/api/transport-routes', isAuthenticated, async (req, res) => {
    try {
      const routes = await storage.getTransportRoutes();
      res.json(routes);
    } catch (error) {
      console.error("Error fetching transport routes:", error);
      res.status(500).json({ message: "Failed to fetch transport routes" });
    }
  });

  app.post('/api/transport-routes', isAuthenticated, async (req, res) => {
    try {
      const routeData = insertTransportRouteSchema.parse(req.body);
      const route = await storage.createTransportRoute(routeData);
      res.status(201).json(route);
    } catch (error) {
      console.error("Error creating transport route:", error);
      res.status(400).json({ message: "Failed to create transport route" });
    }
  });

  app.get('/api/transport-assignments', isAuthenticated, async (req, res) => {
    try {
      const { studentId, routeId } = req.query;
      const filters = {
        studentId: studentId as string,
        routeId: routeId as string,
      };
      const assignments = await storage.getTransportAssignments(filters);
      res.json(assignments);
    } catch (error) {
      console.error("Error fetching transport assignments:", error);
      res.status(500).json({ message: "Failed to fetch transport assignments" });
    }
  });

  app.post('/api/transport-assignments', isAuthenticated, async (req, res) => {
    try {
      const assignmentData = insertTransportAssignmentSchema.parse(req.body);
      const assignment = await storage.assignTransport(assignmentData);
      res.status(201).json(assignment);
    } catch (error) {
      console.error("Error assigning transport:", error);
      res.status(400).json({ message: "Failed to assign transport" });
    }
  });

  // Sports routes
  app.get('/api/sports-equipment', isAuthenticated, async (req, res) => {
    try {
      const { search, category } = req.query;
      const filters = {
        search: search as string,
        category: category as string,
      };
      const equipment = await storage.getSportsEquipment(filters);
      res.json(equipment);
    } catch (error) {
      console.error("Error fetching sports equipment:", error);
      res.status(500).json({ message: "Failed to fetch sports equipment" });
    }
  });

  app.post('/api/sports-equipment', isAuthenticated, async (req, res) => {
    try {
      const equipmentData = insertSportsEquipmentSchema.parse(req.body);
      const equipment = await storage.createSportsEquipment(equipmentData);
      res.status(201).json(equipment);
    } catch (error) {
      console.error("Error creating sports equipment:", error);
      res.status(400).json({ message: "Failed to create sports equipment" });
    }
  });

  app.get('/api/sports-equipment-issues', isAuthenticated, async (req, res) => {
    try {
      const { studentId, status } = req.query;
      const filters = {
        studentId: studentId as string,
        status: status as string,
      };
      const issues = await storage.getSportsEquipmentIssues(filters);
      res.json(issues);
    } catch (error) {
      console.error("Error fetching sports equipment issues:", error);
      res.status(500).json({ message: "Failed to fetch sports equipment issues" });
    }
  });

  app.post('/api/sports-equipment-issues', isAuthenticated, async (req, res) => {
    try {
      const issueData = insertSportsEquipmentIssueSchema.parse(req.body);
      const issue = await storage.issueSportsEquipment(issueData);
      res.status(201).json(issue);
    } catch (error) {
      console.error("Error issuing sports equipment:", error);
      res.status(400).json({ message: "Failed to issue sports equipment" });
    }
  });

  app.patch('/api/sports-equipment-issues/:id/return', isAuthenticated, async (req, res) => {
    try {
      const { returnDate, condition } = req.body;
      const issue = await storage.returnSportsEquipment(req.params.id, returnDate, condition);
      res.json(issue);
    } catch (error) {
      console.error("Error returning sports equipment:", error);
      res.status(400).json({ message: "Failed to return sports equipment" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
