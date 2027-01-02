// Explicit Vercel route for the Finance Owner overview endpoint.
// Delegate to the shared Express application so authentication and route logic
// remain centralized with the rest of the API.
import { app } from '../../../../backend/src/app';

export default app;
