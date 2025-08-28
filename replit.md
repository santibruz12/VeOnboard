# OnBoard HHRR - Sistema de Gestión de Recursos Humanos

## Overview

OnBoard HHRR is a comprehensive Human Resources management system specifically designed for the Venezuelan context. The application is built as a full-stack web application using modern technologies and follows a modular architecture with six main modules: Authentication & Role Management, Employee & Records Management, Contracts & Movements, Probation Periods, Employee Departures, and Dashboard & Reports.

The system is designed with a clean, modern interface inspired by BambooHR aesthetics, featuring a professional color palette and prioritizing usability. It includes Venezuelan-specific validations for identification documents (cédulas) and implements hierarchical role-based access control with granular permissions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, professional UI
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Build Tool**: Vite for fast development and optimized production builds
- **Component Architecture**: Modular component structure with reusable UI components in `/components/ui/`

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for full-stack type safety
- **API Design**: RESTful API with structured endpoints for each module
- **Authentication**: Role-based authentication system with six hierarchical levels
- **Middleware**: Custom authentication and authorization middleware for route protection
- **Error Handling**: Centralized error handling with proper HTTP status codes

### Database Architecture
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless hosting
- **Schema**: Shared schema definitions between frontend and backend using Zod for validation
- **Migrations**: Drizzle Kit for database schema management and migrations

### Authentication & Authorization
- **Role Hierarchy**: Six-level role system (Gerente RRHH, Admin RRHH, Especialista RRHH, Supervisor, Empleado Captación, Consulta)
- **Access Control**: Granular permissions based on user roles with middleware enforcement
- **Session Management**: Token-based authentication with localStorage persistence
- **Security**: Audit trail for all critical operations

### Data Models
- **Users**: Role-based user accounts with hierarchical permissions
- **Employees**: Complete employee lifecycle management with Venezuelan ID validation
- **Departments**: Organizational structure management
- **Contracts**: Labor contract management with Venezuelan legal compliance
- **Probation Periods**: Unified probation period management for new hires and internal movements
- **Departure Processes**: Employee exit workflow management

### UI/UX Design Patterns
- **Design System**: Professional, clean aesthetic inspired by BambooHR
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Color Scheme**: Corporate-friendly palette with CSS custom properties for theming
- **Navigation**: Collapsible sidebar with contextual navigation
- **Form Handling**: Comprehensive form validation with real-time feedback

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: TypeScript ORM for database operations
- **drizzle-zod**: Schema validation integration

### UI & Styling
- **@radix-ui/***: Comprehensive set of unstyled, accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Component variant management
- **clsx**: Conditional CSS class utility

### State Management & API
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight React router

### Development Tools
- **vite**: Build tool and development server
- **typescript**: Type safety across the stack
- **esbuild**: Fast JavaScript bundler for production builds

### Form & Validation
- **@hookform/resolvers**: Form validation resolvers
- **zod**: Runtime type validation

### Utilities
- **date-fns**: Date manipulation and formatting
- **lucide-react**: Icon library for consistent iconography

### Session Management
- **connect-pg-simple**: PostgreSQL session store (configured but not fully implemented)

The application is structured as a monorepo with shared type definitions and schemas between frontend and backend, ensuring type safety across the entire stack. The modular architecture allows for easy maintenance and feature expansion while maintaining clean separation of concerns.