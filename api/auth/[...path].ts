// Explicit Vercel route for the complete authentication API namespace.
// This takes precedence over the root API catch-all so login, session, logout,
// recovery, and Owner bootstrap requests reach the Express auth router.
import { app } from '../../backend/src/app';

export default app;
