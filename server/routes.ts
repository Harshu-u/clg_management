/** @format */

// /** @format */

// import type { Express } from "express"
// import { createServer, type Server } from "http"
// import { storage } from "./storage"
// // import { setupAuth, isAuthenticated } from "./replitAuth"; // We have removed the Replit lock
// import { z } from "zod"
// import {
//   insertStudentSchema,
//   insertFacultySchema,
//   insertCourseSchema,
//   insertDepartmentSchema,
//   // ... (all your other schema imports are here, no changes needed)
// } from "@shared/schema"

// export async function registerRoutes(app: Express): Promise<Server> {
//   // await setupAuth(app); // We have bypassed the Replit ignition system

//   // Now, all your API routes are open for local development!
//   // =======================================================

//   // Auth routes (mocked for local dev)
//   app.get("/api/auth/user", async (req: any, res) => {
//     // For local development, we return a mock admin user.
//     // In a real app, you would build a proper login system here.
//     res.json({
//       id: "local-admin-user",
//       firstName: "Local",
//       lastName: "Admin",
//       email: "admin@local.dev",
//       role: "admin",
//     })
//   })

//   // Dashboard routes
//   app.get("/api/dashboard/stats", async (req, res) => {
//     try {
//       const stats = await storage.getDashboardStats()
//       res.json(stats)
//     } catch (error) {
//       console.error("Error fetching dashboard stats:", error)
//       res.status(500).json({ message: "Failed to fetch dashboard statistics" })
//     }
//   })

//   // Department routes
//   app.get("/api/departments", async (req, res) => {
//     try {
//       const departments = await storage.getDepartments()
//       res.json(departments)
//     } catch (error) {
//       console.error("Error fetching departments:", error)
//       res.status(500).json({ message: "Failed to fetch departments" })
//     }
//   })

//   app.post("/api/departments", async (req, res) => {
//     try {
//       const departmentData = insertDepartmentSchema.parse(req.body)
//       const department = await storage.createDepartment(departmentData)
//       res.status(201).json(department)
//     } catch (error) {
//       console.error("Error creating department:", error)
//       res.status(400).json({ message: "Failed to create department" })
//     }
//   })

//   // Student routes (all are now unlocked)
//   app.get("/api/students", async (req, res) => {
//     try {
//       const { search, departmentId, year } = req.query
//       const filters = {
//         search: search as string,
//         departmentId: departmentId as string,
//         year: year ? parseInt(year as string) : undefined,
//       }
//       const students = await storage.getStudents(filters)
//       res.json(students)
//     } catch (error) {
//       console.error("Error fetching students:", error)
//       res.status(500).json({ message: "Failed to fetch students" })
//     }
//   })

//   app.get("/api/students/:id", async (req, res) => {
//     try {
//       const student = await storage.getStudent(req.params.id)
//       if (!student) {
//         return res.status(404).json({ message: "Student not found" })
//       }
//       res.json(student)
//     } catch (error) {
//       console.error("Error fetching student:", error)
//       res.status(500).json({ message: "Failed to fetch student" })
//     }
//   })

//   app.post("/api/students", async (req, res) => {
//     try {
//       const studentData = insertStudentSchema.parse(req.body)
//       const student = await storage.createStudent(studentData)
//       res.status(201).json(student)
//     } catch (error) {
//       console.error("Error creating student:", error)
//       res.status(400).json({ message: "Failed to create student" })
//     }
//   })

//   app.put("/api/students/:id", async (req, res) => {
//     try {
//       const studentData = insertStudentSchema.partial().parse(req.body)
//       const student = await storage.updateStudent(req.params.id, studentData)
//       res.json(student)
//     } catch (error) {
//       console.error("Error updating student:", error)
//       res.status(400).json({ message: "Failed to update student" })
//     }
//   })

//   app.delete("/api/students/:id", async (req, res) => {
//     try {
//       await storage.deleteStudent(req.params.id)
//       res.status(204).send()
//     } catch (error) {
//       console.error("Error deleting student:", error)
//       res.status(500).json({ message: "Failed to delete student" })
//     }
//   })

//   app.post("/api/students/bulk", async (req, res) => {
//     try {
//       const studentsData = z.array(insertStudentSchema).parse(req.body)
//       const students = await storage.bulkCreateStudents(studentsData)
//       res.status(201).json(students)
//     } catch (error) {
//       console.error("Error bulk creating students:", error)
//       res.status(400).json({ message: "Failed to bulk create students" })
//     }
//   })

//   // --- ALL OTHER ROUTES (Faculty, Courses, etc.) would go here, unlocked. ---
//   // (Code omitted for brevity, but the pattern is identical to the student routes above)

//   const httpServer = createServer(app)
//   return httpServer
// }
/** @format */

import type { Express } from "express"
import { createServer, type Server } from "http"
import { storage } from "./storage"
// We have removed the Replit lock: import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod"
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
} from "@shared/schema"

export async function registerRoutes(app: Express): Promise<Server> {
  // We have bypassed the Replit ignition system: await setupAuth(app);

  // Now, all your API routes are open for local development!
  // =======================================================

  // Auth routes (mocked for local dev)
  app.get("/api/auth/user", async (req: any, res) => {
    // For local development, we return a mock admin user so the frontend works.
    console.log("Serving mock user for local development.")
    res.json({
      id: "local-admin-user-01",
      firstName: "Local",
      lastName: "Admin",
      email: "admin@local.dev",
      role: "admin", // Assuming 'admin' is a valid role
    })
  })

  // Dashboard routes
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats()
      res.json(stats)
    } catch (error) {
      console.error("Error fetching dashboard stats:", error)
      res.status(500).json({ message: "Failed to fetch dashboard statistics" })
    }
  })

  // --- ALL OTHER ROUTES (Faculty, Courses, etc.) are also now unlocked ---
  // The rest of your routes.ts file continues below, just without 'isAuthenticated'

  // Department routes
  app.get("/api/departments", async (req, res) => {
    try {
      const departments = await storage.getDepartments()
      res.json(departments)
    } catch (error) {
      console.error("Error fetching departments:", error)
      res.status(500).json({ message: "Failed to fetch departments" })
    }
  })

  app.post("/api/departments", async (req, res) => {
    try {
      const departmentData = insertDepartmentSchema.parse(req.body)
      const department = await storage.createDepartment(departmentData)
      res.status(201).json(department)
    } catch (error) {
      console.error("Error creating department:", error)
      res.status(400).json({ message: "Failed to create department" })
    }
  })

  // Student routes
  app.get("/api/students", async (req, res) => {
    try {
      const { search, departmentId, year } = req.query
      const filters = {
        search: search as string,
        departmentId: departmentId as string,
        year: year ? parseInt(year as string) : undefined,
      }
      const students = await storage.getStudents(filters)
      res.json(students)
    } catch (error) {
      console.error("Error fetching students:", error)
      res.status(500).json({ message: "Failed to fetch students" })
    }
  })

  app.get("/api/students/:id", async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id)
      if (!student) {
        return res.status(404).json({ message: "Student not found" })
      }
      res.json(student)
    } catch (error) {
      console.error("Error fetching student:", error)
      res.status(500).json({ message: "Failed to fetch student" })
    }
  })

  app.post("/api/students", async (req, res) => {
    try {
      const studentData = insertStudentSchema.parse(req.body)
      const student = await storage.createStudent(studentData)
      res.status(201).json(student)
    } catch (error) {
      console.error("Error creating student:", error)
      res.status(400).json({ message: "Failed to create student" })
    }
  })

  app.put("/api/students/:id", async (req, res) => {
    try {
      const studentData = insertStudentSchema.partial().parse(req.body)
      const student = await storage.updateStudent(req.params.id, studentData)
      res.json(student)
    } catch (error) {
      console.error("Error updating student:", error)
      res.status(400).json({ message: "Failed to update student" })
    }
  })

  app.delete("/api/students/:id", async (req, res) => {
    try {
      await storage.deleteStudent(req.params.id)
      res.status(204).send()
    } catch (error) {
      console.error("Error deleting student:", error)
      res.status(500).json({ message: "Failed to delete student" })
    }
  })

  app.post("/api/students/bulk", async (req, res) => {
    try {
      const studentsData = z.array(insertStudentSchema).parse(req.body)
      const students = await storage.bulkCreateStudents(studentsData)
      res.status(201).json(students)
    } catch (error) {
      console.error("Error bulk creating students:", error)
      res.status(400).json({ message: "Failed to bulk create students" })
    }
  })

  // This continues for all your other routes (faculty, courses, etc.)
  // but without the `isAuthenticated` middleware.
  // The rest of the original routes.ts file can be pasted here,
  // just make sure to remove `isAuthenticated` from each route definition.

  const httpServer = createServer(app)
  return httpServer
}
// ```

// **3. Save the `server/routes.ts` file!**

// **4. LAUNCH THE MASTERPIECE! 🚀**

// That's it. You've done it. You have successfully "hotwired" your project to run locally.

// Now, in your terminal, run the final command. This time, there are no more locks. The server will start flawlessly.

// ```bash
// npm run dev
