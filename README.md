# ClassRescue Nexus

**Intelligent Academic Operations & Timetable Recovery System**

An enterprise-grade academic operations command center that parses natural-language timetable disruptions deterministically, identifies affected classes, ranks constraint-compliant faculty/room/time replacements, independently verifies every scheduling constraint, supports sequential multi-incident recovery with atomic commits and rollback, and auto-generates student notices.

## Key Capabilities
- **Deterministic Natural-Language Incident Parser**: Normalizes phrasing and academic intervals (`10:00 AM – 1:00 PM`) with transparent extraction traces and clarification prompts for ambiguous inputs.
- **Constraint-Based Recovery Engine**: Evaluates teacher, class, room, availability, lab compatibility, and active disruption constraints. Never invents resources or compromises lab requirements.
- **Independent Verification Center**: Audits every schedule from scratch — teacher clashes, class clashes, room clashes, availability compliance, lab enforcement, and disruption isolation.
- **Multi-Incident & Atomic Recovery**: Carries forward active disruption windows, repairs earlier commitments when invalidated, blocks unsafe commits (`NO VALID SOLUTION`), and supports one-click undo with revalidation.
- **Student Announcements**: Generates ready-to-broadcast notices with Copy Notice support.
- **Persistent State**: Synced to `localStorage` with Reset Demo Data protection.

## Scripts
- `npm run dev` — Start local development server
- `npm test` — Run automated Vitest suite (11 tests covering clashes, lab compatibility, sequential Demo 1 & 2, cascade repair, no-solution handling, ambiguity)
- `npm run build` — Type-check and build production bundle (`dist/`)

## Deployment
Configured for zero-config Vercel SPA deployment via `vercel.json`.
