# College Management System

## Overview
A comprehensive web-based College Management System built with React and Express that handles academic administration including student management, faculty administration, course scheduling, attendance tracking, examinations, library operations, fee management, hostel/transport services, and sports equipment management. The application uses a modern tech stack with TypeScript, React Query for state management, shadcn/ui components, and PostgreSQL with Drizzle ORM.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built using React with TypeScript and follows a modern component-based architecture:

- **UI Framework**: React with TypeScript for type safety
- **Component Library**: shadcn/ui built on Radix UI primitives for consistent, accessible components
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack React Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod for schema validation
- **Charts**: Chart.js for data visualization and reporting

### Backend Architecture
The server follows a REST API architecture pattern:

- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit's OAuth integration with session-based auth
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **File Processing**: Papa Parse for CSV import/export functionality

### Database Design
Uses PostgreSQL with a normalized schema design:

- **User Management**: Central users table with role-based access (admin, faculty, student)
- **Academic Structure**: Departments, courses, and hierarchical relationships
- **Student Management**: Student profiles linked to departments and academic years
- **Faculty Management**: Faculty profiles with department assignments and course relationships
- **Scheduling**: Timetable system with conflict prevention
- **Attendance**: Granular attendance tracking per course and date
- **Examinations**: Exam scheduling and results management
- **Library**: Book management with issue/return tracking and fine calculation
- **Administrative**: Fee structures, payments, hostel/transport assignments, sports equipment management

### Authentication & Authorization
Implements a three-tier role-based access control:

- **Admin Role**: Full system access and management capabilities
- **Faculty Role**: Course management, attendance marking, grade entry
- **Student Role**: View-only access to personal academic information

Uses Replit's OpenID Connect authentication with secure session management.

### Data Import/Export
CSV-based bulk operations for efficient data management:

- **Import System**: Configurable CSV parsing with validation and error reporting
- **Export System**: Generate reports and data exports in CSV format
- **Bulk Operations**: Support for mass student/faculty enrollment and updates

### UI/UX Design
Modern, responsive interface following design system principles:

- **Design System**: Consistent component library with theme support
- **Responsive Design**: Mobile-first approach with Tailwind's responsive utilities
- **Accessibility**: Radix UI primitives ensure WCAG compliance
- **Dark/Light Themes**: CSS custom properties support theme switching
- **Loading States**: Skeleton components and loading indicators for better UX

### Development & Build Process
Optimized for development experience and production deployment:

- **Build Tool**: Vite for fast development and optimized production builds
- **Type Safety**: Full TypeScript coverage across frontend and backend
- **Development**: Hot module replacement and error overlay for rapid iteration
- **Production**: Optimized bundling with code splitting and asset optimization

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL driver for database connectivity
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect support
- **express**: Web application framework for REST API endpoints
- **@tanstack/react-query**: Server state management and caching solution

### UI & Styling Libraries
- **@radix-ui/***: Comprehensive set of accessible React components
- **tailwindcss**: Utility-first CSS framework with custom configuration
- **class-variance-authority**: Type-safe component variants
- **lucide-react**: Modern icon library with consistent styling

### Form & Validation
- **react-hook-form**: Performant forms with minimal re-renders
- **@hookform/resolvers**: Form validation resolvers
- **zod**: TypeScript-first schema validation library

### Development Tools
- **vite**: Build tool with fast HMR and optimized production builds
- **typescript**: Static type checking and enhanced developer experience
- **@replit/vite-plugin-***: Replit-specific development enhancements

### Data Processing
- **papaparse**: CSV parsing and generation library
- **chart.js**: Canvas-based charting for reports and analytics
- **date-fns**: Modern date utility library for date formatting and manipulation

### Authentication & Session Management
- **openid-client**: OpenID Connect client for Replit authentication
- **passport**: Authentication middleware for Express
- **connect-pg-simple**: PostgreSQL session store for persistent sessions
- **express-session**: Session middleware with secure cookie handling