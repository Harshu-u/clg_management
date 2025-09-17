import { db } from "./db";
import { departments, users } from "@shared/schema";

export async function seedDatabase() {
  try {
    console.log("Seeding database...");
    
    // Create sample departments
    await db.insert(departments).values([
      {
        name: "Computer Science",
        code: "CS",
        description: "Computer Science and Engineering Department",
        headOfDepartment: "Dr. Smith"
      },
      {
        name: "Electronics & Communication",
        code: "ECE", 
        description: "Electronics and Communication Engineering",
        headOfDepartment: "Dr. Johnson"
      },
      {
        name: "Mechanical Engineering",
        code: "ME",
        description: "Mechanical Engineering Department", 
        headOfDepartment: "Dr. Wilson"
      },
      {
        name: "Civil Engineering",
        code: "CE",
        description: "Civil Engineering Department",
        headOfDepartment: "Dr. Davis"
      }
    ]).onConflictDoNothing();

    console.log("Sample departments created successfully");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}