import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    /** Set by pino-http. */
    id?: string | number | object;
    /** Validated request parts (see middleware/validate). */
    valid?: Record<string, unknown>;
    /** Authenticated user (Phase 3). */
    auth?: {userId: string; sessionFamily?: string};
  }
}
