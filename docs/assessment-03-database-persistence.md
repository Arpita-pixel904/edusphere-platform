# Assessment 03: Database Design & Persistence Layer

## Delivered Capabilities
- **Relational PostgreSQL Schema (`backend/prisma/schema.prisma`)**:
  - Normalized entity models: `Course`, `Lesson`, `QuizQuestion`, `Enrollment`, `QuizAttempt`, `AssignmentSubmission`, and `AiInteraction`.
  - Composite unique constraints (`@@unique([courseId, learnerName])`), cascading deletes, and composite query indexes for low-latency lookups.
- **Idempotent Database Seeding (`backend/prisma/seed.js`)**:
  - Uses Prisma `upsert` operations so repeated seed executions never create duplicate courses or enrollments.
- **Dual-Mode Repository Abstraction (`backend/src/repositories/lmsRepository.js`)**:
  - Switches seamlessly between PostgreSQL (`PERSISTENCE_MODE=postgres`) and deterministic in-memory storage for zero-dependency CI testing.