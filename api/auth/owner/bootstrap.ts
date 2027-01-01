// Explicit Vercel function route for the one-time Owner bootstrap endpoint.
// Keep this route separate from the catch-all so the production function matcher
// cannot turn /api/auth/owner/bootstrap into a platform-level 404.
import { app } from '../../../backend/src/app';

export default app;
