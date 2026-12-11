# Assessment 05: Live Frontend–Backend Integration & Auth Session Hydration

## Delivered Capabilities
- **Typed Full-Stack API Client (`frontend/src/lib/apiClient.ts`)**:
  - Connects Next.js UI directly to Express REST endpoints (`/health`, `/api/auth/login`, `/api/courses`, `/api/assessments/submissions`, `/api/ai/ask`, `/api/ai/feedback`).
  - Preserves deterministic offline fallback behavior whenever the backend server is unreachable.
- **Role-Aware JWT Session Hydration**:
  - Switching between Learner, Instructor, and Admin workspaces automatically authenticates the corresponding role session and displays live API connectivity status in the navigation header.