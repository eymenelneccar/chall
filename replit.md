# Overview

Arabic Habits is a 50-day habit tracking and gamification application designed to help users build consistent daily routines. The app features a comprehensive point-based system where users earn rewards for completing daily tasks like studying, programming, trading, prayers, self-care, learning, exercise, Quran reading, and cold showers. The application includes progress tracking, achievement systems, before/after photo documentation, and a visual countdown to maintain motivation throughout the challenge.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a React-based frontend built with Vite and TypeScript. The component architecture follows a modular design with shadcn/ui components providing the foundation UI elements. The frontend implements:

- **State Management**: TanStack Query for server state management and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **UI Components**: Radix UI primitives wrapped in shadcn/ui components for accessibility and consistency

## Backend Architecture
The backend is built with Express.js and follows a RESTful API design pattern. Key architectural decisions include:

- **Server Framework**: Express.js with TypeScript for type safety
- **Request Handling**: JSON parsing middleware for API requests
- **Logging**: Custom request/response logging middleware for API monitoring
- **Error Handling**: Centralized error handling middleware

## Data Storage Architecture
The application uses a dual-storage approach for development and production:

- **Development**: In-memory storage implementation using Maps for rapid prototyping
- **Production**: PostgreSQL database with Drizzle ORM for schema management
- **Schema Design**: Normalized database structure with separate tables for users, habit tracking, daily tasks, before/after entries, and achievements

## Database Schema Design
The database schema includes:

- **Users Table**: Basic user authentication with username/password
- **Habit Tracking Table**: Core progress metrics including current day, total points, level progression, streaks
- **Daily Tasks Table**: JSON-based task completion tracking with flexible task structure
- **Before/After Entries Table**: Photo documentation with mental state and energy level tracking
- **Achievements Table**: Gamification system for milestone recognition

## Authentication Strategy
Currently implements a simplified authentication system using demo users for development. The architecture supports extension to full authentication with session management using connect-pg-simple for PostgreSQL session storage.

## API Design Patterns
The API follows RESTful conventions with:

- **Resource-based URLs**: `/api/habit-tracking/:userId`, `/api/daily-tasks/:userId/:date`
- **HTTP Methods**: GET for retrieval, PUT for updates, POST for creation
- **Error Handling**: Consistent HTTP status codes with JSON error responses
- **Data Validation**: Zod schemas for request/response validation

## Build and Deployment Architecture
The application uses a modern build pipeline:

- **Development**: Vite dev server with HMR and TypeScript checking
- **Production**: Vite builds frontend assets, esbuild bundles backend for Node.js
- **Asset Management**: Static file serving with proper caching headers
- **Environment Configuration**: Environment-based configuration for database connections

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting via `@neondatabase/serverless`
- **Drizzle ORM**: Type-safe database queries and schema management
- **Session Storage**: PostgreSQL-based session management with `connect-pg-simple`

## UI and Design Systems
- **Radix UI**: Comprehensive primitive components for accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide Icons**: Consistent icon library for UI elements
- **Embla Carousel**: Touch-friendly carousel components

## Development and Build Tools
- **Vite**: Fast development server and build tool with React plugin
- **TypeScript**: Static type checking across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind and Autoprefixer

## Data Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema parsing
- **Date-fns**: Date manipulation and formatting utilities

## Replit-Specific Integrations
- **Replit Cartographer**: Development environment integration
- **Runtime Error Modal**: Enhanced error reporting during development
- **Development Banner**: Replit environment detection and branding